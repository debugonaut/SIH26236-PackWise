# Film Properties (SIH26236)

The property data behind every material recommendation, with its measurement conditions and test
methods. Values are transcribed from archived sources; nothing here is estimated.

---

## 1. The measured set — `P02_Mangaraj_2014` Table 3 (grade A)

The only source in this folder that reports a full property set with **ASTM methods named per property**.
This is the record-of-truth dataset for the material store.

### Identification

| Property | Unit | Method | BOPP | PVC | LDPE |
|---|---|---|---|---|---|
| Thickness | µm | ASTM D374 (source prints "ASTM D37") | **45** | **25** | **40** |

### Mechanical

| Property | Unit | Direction | BOPP | PVC | LDPE |
|---|---|---|---|---|---|
| Tensile strength at yield | MPa | MD / TD | 14.3 / 16.4 | 52.0 / 58.0 | 9.2 / 9.9 |
| Tensile strength at break | MPa | MD / TD | 14.9 / 16.3 | 52.0 / 53.0 | 18.5 / 20.1 |
| Elongation at yield | % | MD / TD | 4.7 / 3.0 | 2.2 / 2.0 | 7.5 / 5.4 |
| Elongation at break | % | MD / TD | 177 / 428 | 307 / 486 | 593 / 817 |
| Tear strength | g·µm⁻¹ | MD / TD | 0.81 / 3.79 | 0.47 / 0.60 | 1.93 / 18.6 |
| Dart impact | g·µm⁻¹ | ASTM D2457 | 0.78 (0.03) | 0.76 (0.05) | 2.6 (0.12) |

### Optical and sealing

| Property | Unit | Method | BOPP | PVC | LDPE |
|---|---|---|---|---|---|
| Haze | % | ASTM D1003 | 1.35 (0.09) | 1.38 (0.06) | 23.57 (0.31) |
| Seal temperature at 2 kg·cm⁻² | °C | ASTM F88 | **180–200** | **125–180** | **142–180** |

### Barrier — the properties that decide the recommendation

| Property | Unit | Method | BOPP | PVC | LDPE |
|---|---|---|---|---|---|
| WVTR at 38 °C, 90 % RH | g·m⁻²·day⁻¹ | ASTM E96 | **4.91** (0.13) | **34.8** (0.34) | **11.67** (0.23) |
| OTR at 10 °C, 90 % RH | cm³·m⁻²·h⁻¹·ΔC⁻¹ | ASTM D3985 | **25.7** (0.47) | **650.9** (22.3) | **164.7** (10.7) |
| OTR at 25 °C, 70 % RH | cm³·m⁻²·h⁻¹·ΔC⁻¹ | ASTM D3985 | **79.1** (6.5) | **1894.3** (41.9) | **502.7** (18.7) |
| CTR at 10 °C, 90 % RH | cm³·m⁻²·h⁻¹·ΔC⁻¹ | ASTM D3985 | **87.2** (6.2) | **3968.8** (53.8) | **912.3** (22.5) |
| CTR at 25 °C, 70 % RH | cm³·m⁻²·h⁻¹·ΔC⁻¹ | ASTM D3985 | **368.7** (10.6) | **11992.6** (65.8) | **2930.9** (29.6) |

Figures in parentheses are standard deviations over three replicates. MD = machine direction,
TD = transverse direction.

**Two things to notice in this table:**

1. **The units are `per unit ΔC`, not the datasheet convention.** Converting BOPP's 25.7 at 10 °C gives
   617 cm³·m⁻²·day⁻¹ on a 100 % O₂ basis and 129 on an air basis. Any comparison with a datasheet
   without this conversion is a factor-of-24 error. Verified in `UNITS_AND_CONVENTIONS.md` §4.
2. **The methods are cited per property.** Note the source's own inconsistency: the seal-temperature
   column is labelled ASTM F88, which is a seal-**strength** method, while the values are seal
   **temperatures**. The method attribution is preserved verbatim in the source record and the
   discrepancy noted — it is an error in the source, and correcting it silently would be worse than
   recording it.

### Average temperature response (built from the paired columns above)

| Polymer | OTR factor, 10 → 25 °C | CTR factor, 10 → 25 °C |
|---|---|---|
| BOPP | **3.08** | 4.23 |
| PVC | **2.91** | 3.02 |
| LDPE | **3.05** | 3.21 |

The O₂ pair gives 2.91–3.08 across three polymers — a tight cluster. **The CO₂ pair does not** (3.02 to
4.23), which is why the activation energy is fitted separately per gas
(`PHYSICS_SPEC.md` §3.2). This is not obvious from the table; it emerges only from computing both.

## 2. The laminate structures the source designed

| Code | Structure | Film designation |
|---|---|---|
| **LFR-3** | BOPP 45 µm + PVC 25 µm | A, B, C, D, E variants at different `OTR_req` levels |
| **LFR-4** | LDPE 40 µm + PVC 25 µm | A, B, C, D, E variants |

Example design points (1.00 kg fill unless noted; `A_p` = 0.0722 m²):

| Case | `OTR_req` | `CTR_req` | Equilibrium time designed / achieved | Achieved `OTR_fl` |
|---|---|---|---|---|
| LFR-3, 0.90 kg, 10 °C | 587.4 | 2259.4 | 32.8 / 32 | 585.2 |
| LFR-3, 0.90 kg, 15 °C | 659.7 | 2512.3 | 24.9 / 25 | 659.8 |
| LFR-3, 0.90 kg, 20 °C | 763.1 | 2854.5 | 20.1 / — | — |

Units: `cm³·m⁻²·h⁻¹·ΔC⁻¹`. Times in days. Fractional areas `a1`, `a2` describe the unperforated and
perforated portions of the laminate.

**These rows are the validation spine.** They exercise Eqs. 9–12 and let the implementation's design
output be compared with a published design (V-5).

## 3. Independent cross-check set — `R04_PNNL-26070` Table 4.3 (grade B)

Water-vapour permeability coefficients at 25 °C, from a national-laboratory technical report. Reported
in `g·mm·m⁻²·day⁻¹ at 1 atm`, so **thickness must be divided out** before comparison.

| Polymer | Permeability at 25 °C (g·mm·m⁻²·day⁻¹) | Implied WVTR at 40 µm |
|---|---|---|
| Plexiglas (PMMA) | 5.25 | 131 g·m⁻²·day⁻¹ |
| Natural rubber | 3.76 | 94.0 |
| Lexan (polycarbonate) | 2.3 | 57.5 |
| Neoprene G | 1.49 | 37.3 |
| PVC | 0.451 | 11.3 |
| PET | 0.213 | 5.33 |
| Butyl rubber | 0.181 | 4.53 |
| LDPE (0.914 g·cm⁻³) | 0.112 | **2.80** |
| PP (0.907 g·cm⁻³) | 0.0575 | 1.44 |
| HDPE (0.964 g·cm⁻³) | 0.0148 | 0.37 |
| PTFE | 0.00788 | 0.20 |
| PVDC (Saran) | 0.000821 | 0.021 |
| Kel-F81 | 0.000164 | 0.0041 |

**Use:** sanity ranges and ordering. **Not** a record-of-truth set for constraint evaluation
(NFR-06), for two reasons the source itself states: its values are at 25 °C on a loosely-defined driving
force, and two of its own tables disagree by about 2× for PVC.

### The cross-source discrepancy, and what it demonstrates

For LDPE at 40 µm:

| Source | Conditions | Value |
|---|---|---|
| `P02` Table 3 | 38 °C, 90 % RH | **11.67 g·m⁻²·day⁻¹** |
| `R04` Table 4.3, divided by thickness | 25 °C, "1 atm" | **2.80 g·m⁻²·day⁻¹** |
| Ratio | — | **4.2×** |

Decomposed: ≈1.9× from driving force (saturated vapour at 25 °C versus 90 % RH at 38 °C) and ≈2.2× from
thermal activation. **Both values are correct.** They are simply different measurements, and a system
that compares them without conditions is wrong by a factor of four on the most common packaging polymer.
Full arithmetic: `UNITS_AND_CONVENTIONS.md` §5.

## 4. Vendor cross-check set (grade C)

A commercial film-comparison article gives, for the same families:

| Film | OTR (cc·m⁻²·day⁻¹) | WVTR (g·m⁻²·day⁻¹) |
|---|---|---|
| PET | 45–65 | 3–5 |
| BOPP | 1500–2000 | 2–4 |
| LDPE | 2000–8000 | 10–30 |
| PVC | 500–600 | 5–10 |
| PA (nylon) | 10–20 | 30–100 |
| EVOH | 0.1–1 | 0.5–5 |
| Al foil and PET/Al/PE laminates | ≈0 | ≈0–2 |

**How this set is used.** Only for two things:

1. **Plausibility ranges** shown alongside a recommendation so a user can see where the measurement sits.
2. **The V-4b conversion check.** Converting the archived BOPP value to the vendor's convention gives 617
   at 10 °C and ≈1 900 after extrapolating to 25 °C by the polymer's own measured factor — which lands
   **inside the vendor's 1 500–2 000 range**. An independent source therefore confirms the unit
   conversion, the 24× time base and the temperature correction simultaneously.

Stored with `method = 'VENDOR_DATASHEET'`, `completeness = 'CROSS_CHECK_ONLY'`, and excluded from
constraint evaluation.

## 5. Coverage against the seven families the PS names

| Family named in the PS | Status in this dataset | Source |
|---|---|---|
| **LDPE** | **Full** — all properties, two OTR conditions, two CTR conditions, ASTM methods | P02 Table 3 |
| **PET** | **Partial** — WVTR and OTR ranges only, no method stated | R04 Table 4.3, S-07 |
| **HDPE** | **Partial** — permeability coefficient only | R04 Table 4.3 |
| **Metalized films** | **Absent** as a class; a multilayer PE/Al/polyester film is reported at 0.5 g·m⁻²·day⁻¹ | R04 §4 |
| **Aluminium foil laminates** | **Partial** — two vendor declarations (0.5 and 0.09 g·m⁻²·day⁻¹) and a PET/Al/PE structure; no OTR | R04 §4 |
| **Biodegradable films** | **Partial** — PHA/PHB/PBS/PBAT/PCL and PLA appear as *alternatives* with barrier ratings, not as measured permeabilities; PLA/CS blends appear with a normalized score | P03, P01 |
| **Breathable films** | **Absent** as a product class; the archived route to high transmission is **perforation of a laminate**, designed by removed-disc area | P02 |

**This table is the honest inventory of limit L-1**, and it is the single most important thing to know
about the data position: the system can make a fully evidenced recommendation for LDPE and for the two
archived laminates, and must flag everything else.

**Highest-value acquisitions**, in order: a grade-A set for PET and HDPE at a stated method and
condition; a metalized-film datasheet set with the metallization optical density stated; and a
standard hygiene requirement on the foil-laminate values. Tracked in `OPEN_QUESTIONS.md` Q-04, Q-07.

## 6. Data-entry rules for this dataset

| Rule | Reason |
|---|---|
| Store the source's units verbatim alongside the canonical value | §1 rule 1; enables the conversion audit |
| Store `temp_c`, `rh_pct`, `driving_force_basis` for every barrier row | `UNITS_AND_CONVENTIONS.md` §3 |
| Store the standard deviation where the source gives replicates | It is the tolerance for the D-05 ingestion check |
| Keep MD and TD separate; combine only by a stated rule | Combining them silently discards anisotropy, which is the design-relevant property |
| Record the seal-temperature method discrepancy | The source mislabels it; correcting silently would lose the information |
| Never promote a grade-C value to a record-of-truth row because it fills a gap | NFR-06 |
