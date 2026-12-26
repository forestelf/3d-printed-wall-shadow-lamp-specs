#!/usr/bin/env node
/**
 * Zero-dependency specification & 3MF integrity validator for
 * 3d-printed-wall-shadow-lamp-specs (Node.js >= 18).
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let checks = 0;

function check(label, fn) {
  fn();
  checks += 1;
  console.log(`  [PASS] ${label}`);
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), "utf8"));
}

/**
 * Minimal ZIP reader for standard 3MF archives (supports stored=0 and deflate=8).
 */
function readZipEntryUtf8(buffer, targetName) {
  // Find End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  assert.ok(eocdOffset >= 0, "Invalid ZIP archive: EOCD not found");
  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  let cdOffset = buffer.readUInt32LE(eocdOffset + 16);

  for (let idx = 0; idx < totalEntries; idx += 1) {
    assert.equal(buffer.readUInt32LE(cdOffset), 0x02014b50, "Invalid ZIP central directory header");
    const method = buffer.readUInt16LE(cdOffset + 10);
    const compSize = buffer.readUInt32LE(cdOffset + 20);
    const nameLen = buffer.readUInt16LE(cdOffset + 28);
    const extraLen = buffer.readUInt16LE(cdOffset + 30);
    const commentLen = buffer.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buffer.readUInt32LE(cdOffset + 42);
    const entryName = buffer.toString("utf8", cdOffset + 46, cdOffset + 46 + nameLen);
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (entryName !== targetName) continue;
    assert.equal(buffer.readUInt32LE(localHeaderOffset), 0x04034b50, "Invalid ZIP local header");
    const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const raw = buffer.subarray(dataStart, dataStart + compSize);
    if (method === 0) return raw.toString("utf8");
    if (method === 8) return zlib.inflateRawSync(raw).toString("utf8");
    throw new Error(`Unsupported ZIP compression method ${method} for ${targetName}`);
  }
  throw new Error(`ZIP entry not found: ${targetName}`);
}

const ALLOWED_SLM_PATHS = new Set([
  "/",
  "/wall-shadow-lamp",
  "/shadow-lamp-stl",
  "/tolerance-test",
  "/optics-calculator",
  "/bom",
  "/usb-vs-battery-shadow-lamps",
  "/about",
  "/privacy",
  "/terms",
  "/refund",
  "/contact",
]);

console.log("[validate] Running 3D-Printed Wall Shadow Lamp Specifications suite...");

const optics = readJson("specs/optics-benchmarks.json");
const coupons = readJson("specs/tolerance-coupons.json");
const bom = readJson("specs/dual-power-bom.json");

check("Point-source penumbra equations match canonical values (<= 0.05 mm)", () => {
  const { z_emit, z_mid_wall, z_outer_edge } = optics.geometry_constants_mm;
  assert.equal(z_emit, 88.5);
  assert.equal(z_mid_wall, 42.0);
  assert.equal(z_outer_edge, 75.55);
  for (const emitter of optics.emitters) {
    const calcMid = (emitter.effective_diameter_mm * z_mid_wall) / (z_emit - z_mid_wall);
    const calcOuter = (emitter.effective_diameter_mm * z_outer_edge) / (z_emit - z_outer_edge);
    assert.ok(
      Math.abs(calcMid - emitter.mid_wall_penumbra_mm) <= 0.05,
      `${emitter.id}: mid-wall penumbra ${calcMid.toFixed(3)} vs ${emitter.mid_wall_penumbra_mm}`,
    );
    assert.ok(
      Math.abs(calcOuter - emitter.outer_edge_penumbra_mm) <= 0.05,
      `${emitter.id}: outer-edge penumbra ${calcOuter.toFixed(3)} vs ${emitter.outer_edge_penumbra_mm}`,
    );
  }
});

check("Rim blind-shadow equations & -77% Square 100 reduction match canonical values", () => {
  const { z_emit } = optics.geometry_constants_mm;
  const byId = new Map();
  for (const h of optics.housings) {
    const calcRim = (h.outer_radius_mm * h.rim_height_mm) / (z_emit - h.rim_height_mm);
    const calcZone = h.outer_span_mm + 2 * calcRim;
    assert.ok(
      Math.abs(calcRim - h.blind_shadow_mm) <= 0.02,
      `${h.id}: rim shadow ${calcRim.toFixed(4)} vs ${h.blind_shadow_mm}`,
    );
    assert.ok(
      Math.abs(calcZone - h.center_dark_zone_mm) <= 0.1,
      `${h.id}: center dark zone ${calcZone.toFixed(3)} vs ${h.center_dark_zone_mm}`,
    );
    byId.set(h.id, calcRim);
  }
  const reductionPct = Math.round(
    ((byId.get("conventional_flat_battery_box") - byId.get("square_100")) /
      byId.get("conventional_flat_battery_box")) *
      100,
  );
  assert.equal(reductionPct, 77, `Expected 77% rim reduction, got ${reductionPct}%`);
});

check("Dual-Power Ohm's Law current & wattage bounds match safe 33 Ohm / 22 Ohm baseline", () => {
  assert.equal(bom.bom_items.length, 8, "Expected exactly 8 BOM items");
  assert.equal(bom.power_modes.length, 3, "Expected exactly 3 power modes");
  for (const mode of bom.power_modes) {
    const iNom = ((mode.supply_voltage_nominal_v - mode.led_vf_nominal_v) / mode.series_resistor_ohm) * 1000;
    const iPeak = ((mode.supply_voltage_peak_v - mode.led_vf_nominal_v) / mode.series_resistor_ohm) * 1000;
    const pLedPeak = (mode.led_vf_nominal_v * iPeak) / 1000;
    const pResPeak = ((iPeak / 1000) ** 2) * mode.series_resistor_ohm;
    assert.ok(Math.abs(iNom - mode.est_led_current_nominal_ma) <= 1.5, `${mode.id}: nom mA drift ${iNom}`);
    assert.ok(Math.abs(iPeak - mode.est_led_current_peak_ma) <= 1.5, `${mode.id}: peak mA drift ${iPeak}`);
    assert.ok(Math.abs(pLedPeak - mode.est_led_power_peak_w) <= 0.015, `${mode.id}: LED W drift ${pLedPeak}`);
    assert.ok(Math.abs(pResPeak - mode.est_resistor_power_peak_w) <= 0.015, `${mode.id}: R W drift ${pResPeak}`);
    assert.ok(pResPeak <= mode.resistor_rating_w * 0.35, `${mode.id}: resistor thermal margin too tight`);
    if (mode.id === "usb_5v_wired") assert.equal(mode.series_resistor_ohm, 33);
    else assert.equal(mode.series_resistor_ohm, 22);
  }
});

check("All three 3MF tolerance coupons pass byte-length, SHA-256, XML mesh, and bed-center checks", () => {
  assert.equal(coupons.coupons.length, 3, "Expected exactly 3 bed-size coupons");
  for (const c of coupons.coupons) {
    const fullPath = path.join(rootDir, c.path);
    assert.ok(fs.existsSync(fullPath), `Missing coupon file: ${c.path}`);
    const buf = fs.readFileSync(fullPath);
    assert.equal(buf.length, c.bytes, `${c.path}: byte size mismatch`);
    const hash = crypto.createHash("sha256").update(buf).digest("hex");
    assert.equal(hash, c.sha256, `${c.path}: SHA-256 mismatch`);

    const xml = readZipEntryUtf8(buf, "3D/3dmodel.model");
    assert.ok(xml.includes('unit="millimeter"'), `${c.path}: expected millimeter unit`);
    assert.ok(xml.includes('name="08_fit_test_coupon"'), `${c.path}: missing 08_fit_test_coupon`);
    assert.ok(xml.includes('name="08b_fit_test_wall_strip"'), `${c.path}: missing 08b_fit_test_wall_strip`);

    const vertexRe = /<vertex\s+x="([^"]+)"\s+y="([^"]+)"\s+z="([^"]+)"\s*\/>/g;
    let m;
    let vCount = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    while ((m = vertexRe.exec(xml)) !== null) {
      const x = Number(m[1]), y = Number(m[2]), z = Number(m[3]);
      vCount += 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const tCount = (xml.match(/<triangle\s+/g) || []).length;
    assert.equal(vCount, 449 + 16, `${c.path}: unexpected total vertices (${vCount})`);
    assert.equal(tCount, 910 + 28, `${c.path}: unexpected total triangles (${tCount})`);
    assert.ok(Math.abs(minX - c.bbox_mm.x[0]) < 0.02 && Math.abs(maxX - c.bbox_mm.x[1]) < 0.02, `${c.path}: X bbox mismatch`);
    assert.ok(Math.abs(minY - c.bbox_mm.y[0]) < 0.02 && Math.abs(maxY - c.bbox_mm.y[1]) < 0.02, `${c.path}: Y bbox mismatch`);
    assert.ok(Math.abs(minZ - c.bbox_mm.z[0]) < 0.02 && Math.abs(maxZ - c.bbox_mm.z[1]) < 0.02, `${c.path}: Z bbox mismatch`);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    assert.ok(Math.abs(cx - c.plate_center_mm[0]) < 0.02, `${c.path}: plate X center ${cx} != ${c.plate_center_mm[0]}`);
    assert.ok(Math.abs(cy - c.plate_center_mm[1]) < 0.02, `${c.path}: plate Y center ${cy} != ${c.plate_center_mm[1]}`);
  }
});

check("Brand, power-wording, stale-spec, privacy, and Wave 0 URL whitelist hygiene gates pass", () => {
  const legacyBrand = ["Lumen", "Edge"].join("");
  const legacyDomain = ["lumen", "edge", ".app"].join("");
  const legacyRe = new RegExp(`${legacyBrand}|${legacyDomain.replace(".", "\\.")}`, "i");
  const powerWord = ["wire", "less"].join("");
  const powerRe = new RegExp(`\\b${powerWord}\\b`, "i");
  const privateEmailRe = /@(163\.com|gmail\.com|qq\.com|outlook\.com|icloud\.com)\b/i;

  const textFiles = [
    "README.md",
    "OPTICS_AND_TOLERANCE_SPEC.md",
    "CITATION.cff",
    "LICENSE",
    "package.json",
    "specs/optics-benchmarks.json",
    "specs/tolerance-coupons.json",
    "specs/dual-power-bom.json",
    ".github/workflows/validate.yml",
  ];

  const slmUrlRe = /https?:\/\/shadowlampmaker\.com[^\s)"'`>\]|]*/gi;
  for (const rel of textFiles) {
    const content = fs.readFileSync(path.join(rootDir, rel), "utf8");
    assert.ok(!legacyRe.test(content), `${rel}: forbidden legacy brand/domain token`);
    assert.ok(!powerRe.test(content), `${rel}: forbidden standalone power adjective`);
    assert.ok(!/10[–-]22\s*(?:Ω|Ohm)/i.test(content), `${rel}: stale 10-22 Ohm resistor range`);
    assert.ok(!/1\.20\s*mm\s+relief\s+(?:wall|panel)/i.test(content), `${rel}: stale 1.20 mm relief wall spec`);
    assert.ok(!privateEmailRe.test(content), `${rel}: private personal email exposed`);

    let match;
    while ((match = slmUrlRe.exec(content)) !== null) {
      const cleaned = match[0].replace(/[.,;:*`]+$/, "");
      const parsed = new URL(cleaned);
      assert.equal(parsed.protocol, "https:", `${rel}: non-HTTPS ShadowLampMaker URL ${cleaned}`);
      assert.equal(parsed.search, "", `${rel}: unexpected query/UTM string on ${cleaned}`);
      const normPath = parsed.pathname === "/" ? "/" : parsed.pathname.replace(/\/+$/, "");
      assert.ok(ALLOWED_SLM_PATHS.has(normPath), `${rel}: URL not in Wave 0 public whitelist: ${cleaned}`);
    }
  }
});

console.log(`[validate] ALL SPECIFICATION CHECKS PASSED (${checks} suites).`);
