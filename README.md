# 3D-Printed Wall Shadow Lamp Specifications & 15-Minute Tolerance Coupons

[![Validate Specifications](https://github.com/forestelf/3d-printed-wall-shadow-lamp-specs/actions/workflows/validate.yml/badge.svg)](https://github.com/forestelf/3d-printed-wall-shadow-lamp-specs/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Open-source (**MIT**) calibration `.3mf` plates, machine-readable JSON datasets, point-source LED penumbra optics math, and Dual-Power hardware BOM specifications for 3D-printed wall shadow lamps — published and maintained by **[ShadowLampMaker](https://shadowlampmaker.com/)** (`shadowlampmaker.com`).

- **Free 15-minute 3MF tolerance test coupons** pre-centered for `180 mm` (Bambu Lab A1 mini / Prusa MINI+), `220 mm` (Prusa MK4S / Ender-3 V3), and `256 mm` (Bambu Lab P1S / X1C / A1) build plates — zero login required.
- **Point-source LED optics & Bambu LED Lamp Kit 001 blur analysis** proving why a `5 mm 0.5W` straw-hat LED (`~2.2 mm` die -> `2.0 mm` mid-wall penumbra) stays sharp while a `38 mm` diffused puck spreads `34.3 mm` of blur.
- **One-core, two-shell stepped rim geometry** (`Square 100`: `3.96 mm/side` blind rim, `-77%` vs `22.4 mm` flat battery boxes; `Round Ø133`: `5.27 mm` pure circular ring; `0.00 mm²` overhang support-free `1.80 mm` flat relief walls).
- **Dual-Power hardware BOM & safe resistor baseline**: **Dual-Power: 5V USB Wired (smart-plug ready, `33 Ω` 1/2W) or Cordless 3×AAA (rechargeable NiMH / alkaline, `22 Ω` 1/2W safe baseline)** sharing one central power pod.

All optics equations, Ohm's Law power bounds, 3MF ZIP/XML structure, vertex/triangle counts, plate bounding boxes, SHA-256 checksums, and spec hygiene gates are continuously verified by a zero-dependency Node.js validator (`npm run validate`).

---

## Repository Contents

| Path | Description |
| :--- | :--- |
| [`coupons/00_FIT_TEST_COUPON_bed180mm.3mf`](coupons/00_FIT_TEST_COUPON_bed180mm.3mf) | 15-min tolerance coupon centered on `180 × 180 mm` bed (`90, 90 mm`) — Bambu Lab A1 mini / Prusa MINI+ |
| [`coupons/00_FIT_TEST_COUPON_bed220mm.3mf`](coupons/00_FIT_TEST_COUPON_bed220mm.3mf) | 15-min tolerance coupon centered on `220 × 220 mm` bed (`110, 110 mm`) — Prusa MK4S / Ender-3 V3 / Neptune |
| [`coupons/00_FIT_TEST_COUPON_bed256mm.3mf`](coupons/00_FIT_TEST_COUPON_bed256mm.3mf) | 15-min tolerance coupon centered on `256 × 256 mm` bed (`128, 128 mm`) — Bambu Lab P1S / X1C / A1 / K1C |
| [`OPTICS_AND_TOLERANCE_SPEC.md`](OPTICS_AND_TOLERANCE_SPEC.md) | Full point-source penumbra math, `Square 100` vs `Round Ø133` rim benchmarks, Dual-Power resistor safety, and caliper redlines |
| [`specs/optics-benchmarks.json`](specs/optics-benchmarks.json) | Machine-readable emitter penumbra, rim blind shadow, and zero-overhang FDM slicer dataset |
| [`specs/tolerance-coupons.json`](specs/tolerance-coupons.json) | Machine-readable `.3mf` manifest (SHA-256, vertex/triangle counts, bed bounding boxes, caliper checkpoints) |
| [`specs/dual-power-bom.json`](specs/dual-power-bom.json) | Machine-readable 8-item Dual-Power hardware BOM & 3-mode Ohm's Law power table |
| [`scripts/validate-specs.mjs`](scripts/validate-specs.mjs) | Zero-dependency Node.js (`>= 18`) validator enforcing all math, 3MF ZIP/XML integrity, and link hygiene invariants |

---

## Quick Reference Snapshots

### 1. Free 15-Minute `.3mf` Tolerance Test Coupons (Verified SHA-256)

Each coupon includes `08_fit_test_coupon` (449 vertices / 910 triangles) and `08b_fit_test_wall_strip` (16 vertices / 28 triangles), testing `2.02 / 2.06 / 2.10 mm` wall-foot slots (for `1.80 mm` flat relief walls), `0.73%` XY leaf-spring snap fit, `Ø10.14 mm` 3-rib PMMA tube bore (`9.85–10.10 mm` OD pass range), and `Ø4.40 mm` USB cord pass gauge (`<= 3.8 mm` cord OD).

| Build Plate | File | Size | SHA-256 |
| :--- | :--- | ---: | :--- |
| `180 × 180 mm` | `coupons/00_FIT_TEST_COUPON_bed180mm.3mf` | `9,910 B` | `6daf408ef719c6fb70e17dcb89b5b8e8a46bd8d15f35e2f73c4e0c8179ff18a6` |
| `220 × 220 mm` | `coupons/00_FIT_TEST_COUPON_bed220mm.3mf` | `9,932 B` | `57b448ab37b9e2e70d00032ec7bc5c5f4814c48f98f7aa04f4f9789278e33d1f` |
| `256 × 256 mm` | `coupons/00_FIT_TEST_COUPON_bed256mm.3mf` | `9,927 B` | `94f062d7c18f866e1fb5ada5ddad62df5553658e9d13db7080f8bd164b829475` |

### 2. Why Wide LED Kits Blur Wall Shadows (`z_emit = 88.5 mm`)

| Light Source | Effective Diameter | Mid-Wall Penumbra (`z = 42 mm`) | Outer-Edge Penumbra (`z = 75.55 mm`) | Wall Outcome |
| :--- | :---: | :---: | :---: | :--- |
| **5 mm 0.5W Straw-Hat LED** (`v7.x` baseline) | `~2.2 mm` | **`2.0 mm`** | **`12.8 mm`** | Crisp silhouette across 640 mm wall span |
| **8 mm Mini COB LED** | `8.0 mm` | `7.2 mm` | `46.7 mm` | Soft edges; fine bridges wash out |
| **Bambu LED Lamp Kit 001** (diffused puck) | `~38.0 mm` | **`34.3 mm`** | **`221.7 mm`** | Blurry ambient glow; wall silhouette unreadable |

### 3. Dual-Power Safe Resistor Baseline (Never Connect USB and AAA Together)

| Power Mode | Voltage | Resistor (`1/2W`) | Est. LED Current | Est. LED Power | Tool-Free Cover |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **5V USB Wired (smart-plug ready)** | `5.0 V DC` | **`33 Ω`** | `~58 mA` | `~0.18 W` | `03b_usb_cord_door` |
| **Cordless 3×AAA NiMH Rechargeable** | `3.6 V` nom (`4.35 V` fresh) | **`22 Ω`** | `~27–61 mA` | `~0.08–0.19 W` | `03_battery_door` |
| **Cordless 3×AAA Alkaline** | `4.5 V` fresh | **`22 Ω`** | `~64 mA` | `~0.20 W` | `03_battery_door` |

---

## Interactive Browser Studio & Engineering Guides (Free, Zero Signup)

- **[Custom Wall Shadow Lamp Generator](https://shadowlampmaker.com/)**: Live browser CAD workbench (`manifold-3d` WebAssembly) with 41 single-connected presets (Frameless, Auto-bridge, or Framed cage), PNG/JPG silhouette upload, and darkroom preview (`Physically-Based Optical Preview`, ~5 lux optimal).
- **[Custom Wall Shadow Lamp: Square 100 vs Round Ø133 Guide](https://shadowlampmaker.com/wall-shadow-lamp)**: Room throw sizing and `3.96 mm/side` vs `5.27 mm` circular blind-rim breakdown.
- **[Shadow Lamp STL, 3MF & 3D Print Guide](https://shadowlampmaker.com/shadow-lamp-stl)**: Bed-matched 3MF plate manifests (`180 / 220 / 256 mm`), slicer settings, and zero-overhang `1.80 mm` relief wall specs.
- **[Shadow Lamp Optics Calculator & Blurry Bambu LED Kit 001 Fix](https://shadowlampmaker.com/optics-calculator)**: Interactive penumbra & rim-shadow calculator.
- **[Free 15-Minute Shadow Lamp Tolerance Test Guide](https://shadowlampmaker.com/tolerance-test)**: Full caliper troubleshooting matrix and Print-Fit Guarantee.
- **[Shadow Lamp LED & Dual-Power Hardware BOM](https://shadowlampmaker.com/bom)**: Complete 8-item off-the-shelf hardware BOM (`~$5–$8/lamp`) and caliper redlines.
- **[5V USB vs Battery 3×AAA Wall Shadow Lamp Comparison](https://shadowlampmaker.com/usb-vs-battery-shadow-lamps)**: Smart-plug wired vs cordless rechargeable NiMH/alkaline decision guide.

---

## Complementary Clearance Tools

While the `.3mf` coupons in this repository test wall-shadow-lamp slot, leaf-spring snap, acrylic-tube press-fit, and USB-cord pass fits, general moving-part clearances can be checked separately with an independent tool:

- **[BnB3D Tolerance Test Generator](https://bnb3d.eu/en/tolerance-test-generator)** (`BnB3D.eu`): Browser-based generator for print-in-place rotating-pin clearance plates across `0.05` to `0.8 mm` per-side gaps, exporting printable STL and 3MF files.

---

## Local Validation

Requires Node.js `>= 18` with zero third-party packages:

```bash
npm run validate
```

---

## Maintainer, Licensing & Brand Disambiguation

This open specification repository is maintained by **Richard Zhao** at **[ShadowLampMaker](https://shadowlampmaker.com/)** (`support@shadowlampmaker.com`). ShadowLampMaker is an independent browser-based 3D-printable wall shadow lamp CAD generator and is **not affiliated with MD Creations Labs (Shadow Lamp Maker) or ShadowLampGenerator**.

- **This repository (`coupons/*.3mf`, `specs/*.json`, docs, validator)**: released under the **[MIT License](LICENSE)** for free calibration, reuse, and citation.
- **Generated custom lamp kits on ShadowLampMaker.com**: 100% one-time pricing with zero auto-renewal (`$0` Free Fit-Test; Personal non-commercial `$3.99` Single / `$12.99` Maker 10-Pack; Commercial Pro physical-lamp license with named certificate `$15` 30-Day / `$79` Annual / `$199` Lifetime). Digital STL/3MF file resale is prohibited on all tiers; see [ShadowLampMaker Terms & Commercial License](https://shadowlampmaker.com/terms).
