# Units and Conventions (SIH26236)

**Status: normative.** Where any other document in this folder disagrees with this one about a unit, a
condition or a conversion, this document governs and the other document is wrong.

---

## 1. The principle

> A transmission-rate value without its temperature, its relative humidity and its driving force is
> not a number. It is a number-shaped object.

This is not pedantry. §5 demonstrates a **4.2× disagreement** between two credible published values for
the same polymer at the same thickness, entirely explained by conditions — and shows that the
disagreement disappears once the conditions are carried. The whole provenance machinery in this project
exists to make that class of error impossible.

## 2. Canonical units

| Quantity | Canonical unit | Also seen in sources | Rule |
|---|---|---|---|
| OTR | `cm³·m⁻²·day⁻¹` at stated conditions | `cm³·m⁻²·h⁻¹·ΔC⁻¹` (Mangaraj) | Store canonical; keep the source form verbatim in the source record |
| WVTR | `g·m⁻²·day⁻¹` at stated conditions | `g·100 in⁻²·day⁻¹`; `g·mm·m⁻²·day⁻¹·atm⁻¹` | Store canonical; conversion factors in §4 |
| CTR | `cm³·m⁻²·day⁻¹` at stated conditions | same as OTR | Same |
| Permeability | `cm³·mm·m⁻²·day⁻¹·atm⁻¹` or `g·mm·m⁻²·day⁻¹·atm⁻¹` | cm³·cm·cm⁻²·s⁻¹·cmHg⁻¹ | Permeability is a **material** property and is always stored with thickness normalised |
| Permeance | `cm³·m⁻²·day⁻¹·atm⁻¹` | — | What a datasheet reports for a specific thickness |
| Thickness | `µm` | `mm`, `mil` (1 mil = 25.4 µm) | Store µm |
| Temperature | `K` in calculations, `°C` in reports | — | Conversion at the boundary only; never mix inside a formula |
| Pressure / vapour pressure | `mmHg` in the isotherm and Heiss–Eichner equations (as the source defines them) | `kPa`, `atm` | Source form preserved; `1 atm = 760 mmHg = 101.325 kPa` |
| Relative humidity | `%` (0–100) | fraction (0–1) | Store percent; convert at the driving-force calculation |
| Respiration rate | `cm³·kg⁻¹·h⁻¹` | `ml·kg⁻¹·h⁻¹` | Numerically identical; store `cm³·kg⁻¹·h⁻¹` |
| Gas composition | `%` by volume | volume fraction | Store percent |
| Mass | `g` for product; `kg` where a source uses kg | — | Store `g`; convert for source-formula fidelity |
| Area | `m²` | `cm²` | Store `m²` |
| Time | `day` for transmission; `h` for respiration and equilibrium | — | Store both, tagged |
| Activation energy | `kJ·kg⁻¹·mol⁻¹` as the source states | `kJ·mol⁻¹` | **The source's unit is reproduced verbatim** — see §6 |

## 3. The three mandatory conditions

Every OTR, WVTR and CTR record carries all three. A record missing any one is rejected at insertion
(`DATA_MODEL.md` §5).

| Condition | Why it is mandatory | Evidence |
|---|---|---|
| **Temperature** | Permeability is exponential in `1/T`; the archived laboratory report states plainly that "the temperature at which the MVTR is measured should be given since the value is exponential in the inverse of the absolute temperature" | `R04_PNNL-26070` §4 |
| **Relative humidity** | Sets the driving force for water vapour, and for many polymers changes the polymer's own permeability | `UNITS_AND_CONVENTIONS.md` §5 |
| **Driving force basis** | Two values in the same units can be quoted at 100 % O₂ or at air, or at saturated vapour or at a stated RH. The basis changes the number by the ratio of the driving forces. | §4 below |

## 4. The two OTR conventions and the conversion between them

This is the single most dangerous conversion in the project, because both conventions use units that
look like a transmission rate.

### Convention A — "OTR at 100 % O₂"

The convention in test standards and on most datasheets, and the one used in the archived metrology
note. The film OTR is quoted for a **pure oxygen** driving force at a stated temperature and RH. To get
the flux in air:

```
flux_air = OTR × area × 0.209        (0.209 = volume fraction of O₂ in air)
```

The archived note uses exactly this: `2.0 cm³·m⁻²·day⁻¹ × 0.0437 m² × 20.9 % = 0.0183 cm³·package⁻¹·day⁻¹`.

### Convention B — "per unit ΔC"

Used in the archived MAP study, in `cm³·m⁻²·h⁻¹·ΔC⁻¹`, where ΔC is the **volume-fraction difference**
across the film. Because ΔC is a volume fraction and the total pressure is 1 atm, ΔC is numerically
equal to the partial pressure in atm. So:

```
P[cm³·m⁻²·day⁻¹·ΔC⁻¹]  =  P[cm³·m⁻²·h⁻¹·ΔC⁻¹] × 24
flux at ΔC = 1  (100 % O₂)  =  P[cm³·m⁻²·day⁻¹·ΔC⁻¹] × 1
flux in air                  =  flux at ΔC = 1 × 0.209
```

### The conversion, executed on a real value

`P02_Mangaraj_2014` Table 3, BOPP 45 µm, OTR at 10 °C and 90 % RH:

```
25.7 cm³·m⁻²·h⁻¹·ΔC⁻¹  × 24  =  617 cm³·m⁻²·day⁻¹  at ΔC = 1 (100 % O₂), 10 °C, 90 % RH
617 × 0.209                  =  129 cm³·m⁻²·day⁻¹  in air, 10 °C, 90 % RH
```

**These are the numbers the database stores, with the basis recorded.** Any code path that compares a
Convention-A value with a Convention-B value without passing through this converter is a defect.

## 5. Worked discrepancy: why conditions are mandatory

Two credible values for **low-density polyethylene at 40 µm**:

| Source | Value | Stated conditions | Basis |
|---|---|---|---|
| `P02_Mangaraj_2014` Table 3 (ASTM E96) | **11.67 g·m⁻²·day⁻¹** | 38 °C, 90 % RH | measured at those conditions |
| `R04_PNNL-26070` Table 4.3 (from Bhadha 1999) | **0.112 g·mm·m⁻²·day⁻¹ at 25 °C, 1 atm** | 25 °C, "1 atm" | permeability with thickness normalised |

Putting the second on the same footing as the first, for a 40 µm (0.040 mm) film:

```
WVTR = 0.112 / 0.040  =  2.80 g·m⁻²·day⁻¹   at 25 °C, saturated-vapour basis
```

**Face-value disagreement: 11.67 / 2.80 = 4.2×.**

Decomposing it:

| Contribution | Factor | Reasoning |
|---|---|---|
| Driving force: saturated vapour at 25 °C versus 90 % RH at 38 °C | ≈ **1.9×** | Saturation vapour pressure rises from 23.8 mmHg at 25 °C to 49.7 mmHg at 38 °C; at 90 % RH the 38 °C driving force is 0.90 × 49.7 = 44.7 mmHg versus 23.8 mmHg. Ratio 1.88. |
| Temperature activation of permeation over 13 K | ≈ **2.2×** | The residual after the driving-force term. A factor of 2.22 over 13 K corresponds to a Q₁₀ of about 1.9, which is within the ordinary range for moisture permeation in polyolefins. |
| Product | **≈ 4.2×** | Reconciles the two values |

**Neither measurement is wrong.** A system that compared them without conditions would be wrong by a
factor of four on the single most common packaging polymer — and would recommend a film four times too
permeable, or refuse a film four times too good.

**A second instance, recorded by the source itself.** `R04_PNNL-26070` notes that where its Table 4.2
and Table 4.3 overlap for PVC, the two values differ by about a factor of two, and attributes it to
different temperatures and possible material variation. Two internal tables of one document, disagreeing
by 2×, for the same reason. This is the norm in this domain, not an exception.

**Consequence for the design:** `NFR-05` makes the condition set mandatory at the schema level, and the
converter in §4 is the only permitted path between conventions.

## 6. Unit traps that have already occurred in this project's sources

| Trap | Where | Handling |
|---|---|---|
| The archived MAP study writes activation energy as `kJ/kg-mole-K` for the universal gas constant while also describing `R` as `8.314 kJ/kg-mole-K`, which is numerically the gas constant in `J·mol⁻¹·K⁻¹` | `P02_Mangaraj_2014` Eqs. 5–6 | The numeric value 8.314 is used, and the source's unit string is preserved verbatim in the source record. The dimensional inconsistency in the source is documented rather than silently corrected. |
| The same unit `cm³·m⁻²·h⁻¹·ΔC⁻¹` describes both OTR and CTR, so the values are not directly comparable without their gas | `P02_Mangaraj_2014` Table 3 | Gas is part of the property key, not a label |
| `g·100 in⁻²·day⁻¹` versus `g·m⁻²·day⁻¹` differ by 15.5× | `R04_PNNL-26070` §4 | Conversion factor stored as a parameter, not a literal |
| The Heiss–Eichner model's printed grouping of `(Pc·A)/(Ws·Po/S)` is ambiguous in extraction | `R03_Gichau_2020` | Reproduce the variable definitions verbatim and verify the grouping in implementation against a reproduced shelf-life value; tracked as `OPEN_QUESTIONS.md` Q-01 |
| `mil` versus `µm` | `R04_PNNL-26070` (3.6-mil bag) | 1 mil = 25.4 µm, conversion is a parameter |

## 7. Rounding and significant figures

| Situation | Rule |
|---|---|
| Internal computation | IEEE-754 double throughout. No intermediate rounding. |
| Requirement values returned to the user (WVTR, OTR, CTR) | **2 significant figures**, because the dominant uncertainty is the input tolerance (a critical moisture content known to two significant figures cannot support a four-figure requirement) |
| Computed intermediate values shown in the rationale | **Full precision**, so the user can reproduce the arithmetic |
| Temperature | 1 decimal place in °C |
| Thickness | Whole µm for films, matching how films are specified |
| Money | 2 decimal places, with the currency and the entry date shown |
| Ratios (W_p:A_p, OTR:CTR) | 3 significant figures |
| Rounding mode | Half-up at the response boundary only |

The rule is stated in the response so the user knows what was rounded: `API_CONTRACT.md` §6.

## 8. Prohibited operations

These are defects, not style preferences.

| Prohibited | Because |
|---|---|
| Comparing two transmission rates with different condition sets | §5 — a 4.2× error |
| Storing a transmission rate without temperature, RH and basis | Same |
| Mixing Convention A and Convention B without the §4 converter | Same |
| Treating `ΔC` as a pressure in kPa without converting | ΔC is a volume fraction; at 1 atm total it is numerically atm |
| Using `°C` inside an Arrhenius expression | The exponential requires absolute temperature |
| Normalising criteria before unit standardisation | Normalization is dimensionless only after units are canonical |
| Converting currencies without a dated rate | A cost from an undated source is not a number |
| Applying a source's numeric constant to a condition outside its stated validity range | The archived sorption models each carry an explicit a_w applicability range, e.g. BET below 0.43, Smith above 0.6 |
