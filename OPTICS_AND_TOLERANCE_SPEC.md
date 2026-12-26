# Point-Source Optics, Tolerance & Dual-Power Hardware Specification (`v7.x`)

Open hardware reference specification published under the MIT License by **[ShadowLampMaker](https://shadowlampmaker.com/)** (`shadowlampmaker.com`). All formulas and benchmark figures below are machine-verified in CI via `npm run validate` against `specs/*.json` and the 3MF coupons in `coupons/`.

---

## 1. Point-Source Penumbra Math (Why Bambu LED Lamp Kit 001 Blurs Wall Shadows)

Wall shadow edge blur (penumbra width `W_penumbra`) scales linearly with effective light-source diameter `L_die`:

```text
W_penumbra = L_die * z / (z_emit - z)
```

Where:
- `L_die`: effective emitting diameter (`mm`)
- `z_emit`: LED-to-wall throw distance (`88.5 mm` on the ShadowLampMaker `v7.x` chassis)
- `z`: height of the shadow-casting feature above the wall plane (`42.0 mm` at mid-wall, `75.55 mm` at outer relief-wall edge)

### Emitter Sharpness Benchmark (`z_emit = 88.5 mm`, 640 mm Wall Span)

| Light Source | Effective Diameter (`L_die`) | Mid-Wall Penumbra (`z = 42.0 mm`) | Outer-Edge Penumbra (`z = 75.55 mm`) | Wall Shadow Result |
| :--- | :---: | :---: | :---: | :--- |
| **5 mm 0.5W Short-Body Straw-Hat LED** (`v7.x` baseline) | `~2.2 mm` | **`2.0 mm`** | **`12.8 mm`** | Crisp silhouette across 640 mm darkroom wall span |
| **8 mm Mini COB LED Emitter** | `8.0 mm` | `7.2 mm` | `46.7 mm` | Soft edges; thin filigree bridges wash out |
| **Bambu LED Lamp Kit 001** (diffused puck) | `~38.0 mm` | **`34.3 mm`** | **`221.7 mm`** | Diffuse ambient glow; fine silhouettes unreadable |

> Even removing the diffuser cap on a multi-LED PCB ring leaves discrete emitters spaced `~30–35 mm` apart, producing overlapping ghost shadows instead of a single crisp outline.

Interactive calculator for custom throw distances and third-party LEDs: [Shadow Lamp Optics Calculator](https://shadowlampmaker.com/optics-calculator).

---

## 2. One-Core, Two-Shell Stepped Rim Optics (`Square 100` vs `Round Ø133`)

Blind rim shadow width projected around the lamp base follows:

```text
W_rim = R_box * z_rim / (z_emit - z_rim)
```

Recessing the shared `73.6 × 73.6 × 21.0 mm` chamfered power core inside the optical cone keeps the outer snap rim at `z_rim = 6.5 mm` at `z_emit = 88.5 mm`:

| Housing Architecture | Outer Span & Rim Height (`z_rim`) | Blind Shadow Width (`W_rim`) | Total Center Dark Zone | Monochrome Plates (`256 / 220 / 180 mm`) | Est. PLA |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Square 100** (4 flat walls) | `100 × 100 mm`, `z_rim = 6.5 mm` | **`3.96 mm / side`** (`-77%`) | `107.9 × 107.9 mm` square | `2 / 3 / 6` plates | `~72–79 g` |
| **Round Ø133** (8 flat walls) | `Ø133.0 mm`, `z_rim = 6.5 mm` | **`5.27 mm` circular ring** | `Ø143.5 mm` pure circle | `2 / 3 / 5` plates | `~82–96 g` |
| Conventional flat-top battery box | `100 × 100 mm`, `z_rim = 22.4 mm` | `16.94 mm / side` | `133.9 × 133.9 mm` | Baseline | — |

### Zero-Overhang FDM Flat-Print Profile
- **Nozzle & layer height**: `0.4 mm` nozzle, `0.20 mm` layer height, `3` wall loops, `15%` Gyroid or Grid infill.
- **Supports**: **OFF** (`0.00 mm²` unsupported overhang across all printed parts).
- **Relief walls**: uniform **`1.80 mm`** flat-printed panels (`0.90 mm` min optical holes, `1.20 mm` fine detail ribs, `1.80 mm` structural auto-bridges, `5 mm` outer brim recommended) — delivering `~3.38×` higher bending stiffness than `1.20 mm` panels and avoiding vertical-cylinder overhang failures.
- **Materials**: Matte Black PLA for housings and relief walls (`01–05`); Dark/Black PETG (`~4 g`) for `06_led_plug` and `07_glare_cap` next to the LED dome; manual `M600` pause at `Z = 0.60 mm` (layer 4) or AMS swap for optional `09` box-floor inlay.

Full shell comparison and slicer guide: [Custom Wall Shadow Lamp Guide](https://shadowlampmaker.com/wall-shadow-lamp) · [Shadow Lamp STL, 3MF & 3D Print Guide](https://shadowlampmaker.com/shadow-lamp-stl).

---

## 3. Dual-Power Safe Resistor & Hardware BOM Baseline

> **Safety Rule**: Never connect 5V USB power while 3×AAA batteries are installed. Treat **5V USB Wired** and **Cordless 3×AAA** as strictly mutually exclusive power inputs.

| Power Mode | Supply Voltage | Series Resistor (`1/2W`, 1%) | Est. LED Current | Est. LED / Resistor Power | Tool-Free Rear Cover |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **5V USB Wired (smart-plug ready)** | `5.0 V DC` (certified adapter) | **`33 Ω`** | `~58 mA` | `~0.18 W / 0.11 W` | `03b_usb_cord_door` |
| **Cordless 3×AAA NiMH Rechargeable** (safe baseline) | `3.6 V` nominal (`4.35 V` fresh peak) | **`22 Ω`** | `~27 mA` nom (`~61 mA` fresh peak) | `~0.08–0.19 W / 0.02–0.08 W` | `03_battery_door` |
| **Cordless 3×AAA Alkaline** | `4.5 V` fresh | **`22 Ω`** | `~64 mA` | `~0.20 W / 0.09 W` | `03_battery_door` |

Why **`22 Ω`** is the sole safe baseline for both NiMH and alkaline 3×AAA builds: freshly charged 3×AAA NiMH cells (e.g., IKEA LADDA / Eneloop) start at `3 × 1.45 V = 4.35 V`, where lower `10 Ω` resistors can push LED current above `130 mA`.

### Critical Caliper Pass/Fail Redlines
- **Clear PMMA acrylic tube**: `OD 10.0 mm × ID 8.0 mm × Length 74.0 mm` (pass OD `9.85–10.10 mm`, ID `>= 7.90 mm`; never permanently glue both ends).
- **LED flange**: 5 mm short-body 0.5W warm-white (`2700K–3000K`, `120°`) straw-hat LED with flange OD `< 5.95 mm`.
- **Wire gauge**: `34AWG` QA-1 enameled copper magnet wire (`Ø0.15 mm`, enamel OD `<= 0.18 mm`) inside the clear PMMA tube ONLY + flexible `28AWG` silicone wire (`OD <= 1.2 mm`) inside the chassis.
- **Power hardware**: 2-core 5V USB cord `<= 3.8 mm` jacket OD (`Ø4.40 mm` arch pass gauge); OR fixed open 3×AAA holder `<= 53.0 × 37.5 × 13.5 mm` (e.g., Hammond `BH3AAAW` or DFRobot `FIT0626`).
- **Switch & mounting**: `SS12D00G3` side-slide switch (`8.6 × 4.3 × 3.8 mm`, locks via `01b_switch_baffle_cap` with zero glue); `52.0 mm` wall-bracket spacing using `M4` pan-head screws (`OD <= 8.6 mm`, head height `<= 2.5 mm`; never use `90°` countersunk screws on PLA brackets).

Complete 8-item caliper BOM & power comparison: [Shadow Lamp LED & Dual-Power Hardware BOM](https://shadowlampmaker.com/bom) · [5V USB vs Battery 3×AAA Wall Shadow Lamps](https://shadowlampmaker.com/usb-vs-battery-shadow-lamps).

---

## 4. 15-Minute Tolerance Fit-Test Coupon (`00_FIT_TEST_COUPON.3mf`)

Each pre-centered `.3mf` plate in `coupons/` contains two parts (`08_fit_test_coupon` and `08b_fit_test_wall_strip`, footprint `113.0 × 28.0 × 6.5 mm`, ~15 min print at `0.20 mm` layers) testing:
1. **3-tier wall foot slots**: `2.02 / 2.06 / 2.10 mm` stepped channels mating against `1.80 mm` flat-printed optical relief wall feet.
2. **In-plane XY leaf-spring snap**: `0.73%` peak flex strain along XY toolpaths (no Z-layer delamination).
3. **3-rib PMMA tube socket**: `Ø10.14 mm` nominal bore (`9.85–10.10 mm` tube OD snug press-fit range).
4. **USB cord arch pass gauge**: `Ø4.40 mm` clearance bore for standard `<= 3.8 mm` OD 5V USB cords.

*(Note: `08c_petg_wire_test` with `0.56 / 0.70 / 0.80 mm` PETG wire-groove gauges ships inside full generated lamp ZIP kits.)*

Full caliper troubleshooting guide: [Free 15-Minute Shadow Lamp Tolerance Test](https://shadowlampmaker.com/tolerance-test).

---

## 5. Honest Scope & Optical Boundaries
- **Darkroom / evening ambiance**: A single `~0.18–0.20 W` point-source LED is tuned for evening and darkroom contrast (`~5 lux` optimal); bright daytime rooms naturally wash out wall projections.
- **Digital specifications only**: This repository distributes open MIT `.3mf` calibration files and engineering specifications, not physical hardware or pre-wired AC fixtures.
