# Physics Specification (SIH26236)

The mathematics of the system: what is computed, in what order, from what source. Every equation is
attributed. Every worked example is either reproduced from an archived source or explicitly labelled
illustrative.

---

## 1. Notation and constants

| Symbol | Meaning | Unit | Source |
|---|---|---|---|
| `m` | product mass in the package | g | user input |
| `X_i`, `X_c`, `X_e` | initial, critical, equilibrium moisture content | `g/g` dry basis | commodity store / `R03_Gichau_2020` |
| `A` | permeable film area | m² | design output or user input |
| `t` | shelf life | days | user input |
| `c_O2,lim` | maximum oxygen tolerance of the product | mg·kg⁻¹ | commodity store / `P06_AMETEK_MOCON` assumption |
| `V_m,O2` | molar volume of an ideal gas at STP | `22 414 cm³·mol⁻¹` | physical constant |
| `M_O2` | molar mass of O₂ | `31.998 g·mol⁻¹` | physical constant |
| `y_O2` | volume fraction of O₂ in air | `0.209` | physical constant (source uses 20.9 %) |
| `P_w` | water vapour permeability of the film | `g·mm·m⁻²·day⁻¹·atm⁻¹` | material store |
| `P_c` | package permeability constant to moisture vapour | `kg·µm·m⁻²·day⁻¹·mmHg⁻¹` | `R03_Gichau_2020` (source's unit) |
| `L` | film thickness | mm (or µm) | material store |
| `R` | universal gas constant | `8.314 J·mol⁻¹·K⁻¹` | physical constant — see `UNITS_AND_CONVENTIONS.md` §6 for the source's unit string |
| `E_a` | activation energy of permeation or respiration | `kJ·mol⁻¹` | `P02_Mangaraj_2014` Eqs. 5–6 |
| `T` | absolute temperature | K | user input, converted |
| `W_p` | product fill weight | kg | user input |
| `A_p` | package film area | m² | design output |
| `R_O2`, `R_CO2` | respiration rates | `cm³·kg⁻¹·h⁻¹` | commodity store / `P02_Mangaraj_2014` |
| `Y_O2`, `Z_CO2` | in-package O₂, CO₂ volume fraction | – | solver state |
| `Y^a`, `Z^a` | ambient O₂, CO₂ volume fraction | – | `0.21`, `0.0003` |
| `Y^eq`, `Z^eq` | target equilibrium composition | – | design target |
| `V_f` | free volume in the package | cm³ | design input |
| `RQ_eq` | respiratory quotient at equilibrium | – | solver output |
| `TR_req` | required O₂:CO₂ transmission ratio of the film | – | Eq. 12 |

**Rule:** none of the constants above may be hard-coded in application code. Each is a row in
`physical_parameter` with its source, so that a reviewer can change one and see what moves
(`ARCHITECTURE.md` §3).

---

## 2. Shelf-life relationships

Two relationships govern, and **which one applies depends on the product**, not on preference. Getting
this choice wrong is the most consequential error the system can make.

| Failure mode | Applies to | Constraint direction | Model |
|---|---|---|---|
| Oxygen uptake / oxidation | high fat or oil content, oxygen-sensitive pigments and vitamins | **ceiling** on OTR | §2.1 |
| Moisture gain | dry, crisp, powdered products | **ceiling** on WVTR | §2.2 |
| Moisture loss | fresh produce, bakery, high-moisture products | **floor** on WVTR | §2.2 |
| Respiration | fresh produce | **band** on OTR and CTR | §3.3 |

### 2.1 Oxygen-limited shelf life and its inverse

Source: `P06_AMETEK_MOCON`, technical note TN-PPS-5010 (2025), three worked examples.

```
allowed_O2_mass   = m × c_O2,lim                                  [mg]
allowed_O2_volume = allowed_O2_mass × V_m,O2 / (M_O2 × 1000)      [cm³ at STP]
package_OTR_air   = OTR_film@100%O2 × A × y_O2                    [cm³·package⁻¹·day⁻¹]
t_shelf           = allowed_O2_volume / package_OTR_air           [days]

inverse:
film_OTR@air      = allowed_O2_volume / (t_target × A)
film_OTR@100%O2   = film_OTR@air / y_O2
```

**Worked example — reproduced exactly from the source.**

*Example 1 — from a known film OTR to shelf life:*

| Step | Value |
|---|---|
| allowed O₂ mass | 0.030 kg × 75 mg·kg⁻¹ = 2.25 mg |
| allowed O₂ volume | 2.25 mg → **1.58 cm³ at STP** |
| package OTR in air | 2.0 cm³·m⁻²·day⁻¹ × 0.0437 m² × 20.9 % = **0.0183 cm³·package⁻¹·day⁻¹** |
| shelf life | 1.58 / 0.0183 = **86 days** |

*Example 2 — from a desired shelf life to the required film OTR:*

| Step | Value |
|---|---|
| target | 6 months = 182 days |
| allowed package OTR | 1.58 / 182 = 0.0087 cm³·package⁻¹·day⁻¹ |
| film OTR at air driving force | 0.0087 / 0.0437 = **0.20 cm³·m⁻²·day⁻¹** |
| film OTR on the pure-O₂ basis | 0.20 / 0.209 = **0.96 cm³·m⁻²·day⁻¹** |

*Example 3 — from a measured package OTR to shelf life:*

| Step | Value |
|---|---|
| measured package OTR | 0.0085 cm³·package⁻¹·day⁻¹ |
| shelf life | 1.58 / 0.0085 = **186 days** |

**Assumptions the correlation depends on, stated by the source:** oxidation is the only reason shelf
life ends; the product consumes ingressed oxygen immediately so no oxygen accumulates inside the
package and **the permeation driving force is therefore constant**. Consequence to state in the output:
if oxygen accumulates in a headspace instead of being consumed, the driving force declines over time and
this correlation *over-predicts* shelf life. The system reports the assumption whenever it uses §2.1.

### 2.2 Moisture-limited shelf life

The mass-balance form:

```
allowable_gain   = m × (X_c − X_i)                    [g]      (moisture-gain-limited)
allowable_loss   = m × (X_i − X_c)                    [g]      (moisture-loss-limited)
required_WVTR   ≤ allowable_gain / (A × t)            [g·m⁻²·day⁻¹]   ceiling
required_WVTR   ≥ allowable_loss / (A × t)            [g·m⁻²·day⁻¹]   floor
```

**Worked example — illustrative inputs, labelled as such.**

Dry biscuit pack: `m` = 200 g, `X_i` = 0.02, `X_c` = 0.04, `A` = 0.0437 m², `t` = 180 days.

| Step | Value |
|---|---|
| allowable gain | 200 × (0.04 − 0.02) = **4.0 g** |
| required WVTR | 4.0 / (0.0437 × 180) = **0.51 g·m⁻²·day⁻¹** |

The arithmetic is exact. **The inputs are a scenario, not a measurement** — no archived source supplies
this particular product's critical moisture content, so this example demonstrates the method and is
listed in `OPEN_QUESTIONS.md` Q-03 rather than presented as evidence.

What the example shows, and why it is the pitch:

| Film | Typical WVTR at 38 °C/90 % RH | Meets 0.51? |
|---|---|---|
| PET | 3–5 (vendor range, `SOURCE_LIBRARY.md` S-07 grade C) | **no — 6–10× too permeable** |
| BOPP | 4.91 (measured, `P02_Mangaraj_2014` Table 3) | no |
| PVC | 34.8 (measured, same table) | no |
| LDPE | 11.67 (measured, same table) | no |
| Aluminium-foil laminate | ≈0.09–0.5 (vendor declarations, `R04_PNNL-26070` §4, grade C) | yes |

A plain polymer film is an order of magnitude too permeable for that requirement. **That is the fact the
tool exists to surface, and it is not obtainable from a lookup table.**

### 2.3 Time to reach the critical moisture content — Heiss–Eichner

Source: `R03_Gichau_2020`. Reproduced with the source's variable definitions verbatim:

```
sf = ln[ (X_e − X_i) / (X_e − X_c) ]  /  [ (P_c · A) / (W_s · P_o / S) ]
```

| Variable | Source definition |
|---|---|
| `sf` | estimated shelf life |
| `X_e` | equilibrium moisture content of the unpacked product left in contact with the atmosphere (g/g dry basis), influenced by temperature, RH and the product isotherm |
| `X_c` | moisture content corresponding to the safe storage a_w (a_w = 0.6 generally used) |
| `X_i` | initial moisture content (g/g dry basis) |
| `P_c` | package permeability constant to moisture vapour (kg H₂O·µm·m⁻²·day⁻¹·mmHg⁻¹) |
| `P_o` | vapour pressure at storage temperature (mmHg) |
| `A` | package surface area (m²) |
| `W_s` | product dry matter in the package (kg) |
| `S` | slope of the product isotherm between `X_e` and `X_c`, assumed linear |

**Relation to §2.2:** §2.2 is the ceiling form and assumes a constant driving force. Heiss–Eichner
accounts for the isotherm slope and the equilibrium the product would eventually reach, so it yields a
proper time-to-critical rather than a bound. **A correct implementation uses both**: §2.1 for the
oxygen-limited case, §2.2 and §2.3 for the moisture-limited case, and reports which was used.

**Reference case (to be reproduced):** the source reports **1 423 days at 25 °C** for its product at
5 g/100 g initial moisture in a 110 µm aluminium pouch, and **2–3× shorter at 35 °C**. The exact printed
grouping of the denominator extracted with rendering artefacts — flagged in `OPEN_QUESTIONS.md` Q-01,
to be confirmed against the PDF before implementation.

---

## 3. Environmental correction and MAP

### 3.1 Why correction is unavoidable

Film permeability is exponential in inverse absolute temperature and depends on humidity. The PS names
storage temperature and relative humidity as inputs precisely because they change the answer. A
temperature-blind recommendation is wrong in the range the PS cares about: cold storage versus ambient.

### 3.2 Temperature correction of gas transmission rate

Source: `P02_Mangaraj_2014` Eq. 6.

```
GTR(T) = GTR_p · exp( −E_a,GTR / (R · T) )
```

Fit from two measured temperature points (the archived table provides OTR and CTR at 10 °C and 25 °C for
each of three polymers), which is the minimum to determine a slope:

```
E_a,GTR = −R · ln( GTR(T_2) / GTR(T_1) ) / ( 1/T_2 − 1/T_1 )
```

**Rules:**
- Fit per polymer and per gas. Do not share an activation energy between O₂ and CO₂ without a measured
  pair for each — the archived table shows different temperature responses for the two gases.
- Extrapolation beyond the fitted range is reported as extrapolation. Interpolation inside
  10–25 °C is defensible; 4 °C cold-chain or 40 °C ambient is not.
- Humidity dependence of OTR is **not modelled** (limit L-2): no archived source provides it.

**Consistency check available in the source's own data:** BOPP OTR rises from 25.7 at 10 °C to 79.1 at
25 °C (`cm³·m⁻²·h⁻¹·ΔC⁻¹`), a factor of **3.08** over 15 K; PVC from 650.9 to 1 894.3, a factor of
**2.91**; LDPE from 164.7 to 502.7, a factor of **3.05**. The three polymers agreeing within 6 %
supports a single activation energy per gas for these polyolefins-and-halopolymer systems over this
range — but the fit is still computed per polymer from its own pair.

### 3.3 Modified-atmosphere packaging — the O₂/CO₂ system

Source: `P02_Mangaraj_2014`, Eqs. 7–14, 19.

**Mass balance (the pair of coupled ODEs):**

```
dY_O2/dt  = −(W_p/V_f)·R_O2  +  (A_p·P_O2/V_f)·(Y^a − Y_O2)
dZ_CO2/dt = +(W_p/V_f)·R_CO2 −  (A_p·P_CO2/V_f)·(Z_CO2 − Z^a)
```

**Respiration, Michaelis–Menten with uncompetitive CO₂ inhibition** (Eqs. 3–4):

```
R_O2  = V_m(O2)  · Y_O2 / ( k_m(O2)  + (1 + Z_CO2/k_i(O2))  · Y_O2 )
R_CO2 = V_m(CO2) · Y_O2 / ( k_m(CO2) + (1 + Z_CO2/k_i(CO2)) · Y_O2 )
```

Model parameters are temperature-dependent and follow the same Arrhenius form (Eq. 5).

**Required film transmission** (Eqs. 10–11):

```
OTR_req = W_p · R_O2^eq  / [ A_p · (Y^a − Y^eq) ]
CTR_req = W_p · R_CO2^eq / [ A_p · (Z^eq − Z^a) ]
```

**Required O₂:CO₂ transmission ratio** (Eq. 12):

```
TR_req = RQ_eq · (Y^a − Y^eq) / (Z^eq − Z^a)        where  RQ_eq = R_CO2^eq / R_O2^eq
```

**Design the film area for a target composition** (Eq. 9):

```
A_p = W_p · R_O2^eq / [ OTR_req · (Y^a − Y^eq) ]
```

**Equilibrium composition (Eqs. 13–14).** These follow from setting respiration equal to permeation and
dividing the two equilibrium conditions:

```
Y^eq = Y^a − (TR_req / RQ_eq) · (Z^eq − Z^a)
Z^eq = Z^a + (RQ_eq / TR_req) · (Y^a − Y^eq)
```

The second form is the first rearranged; both are consistent with Eq. 12 and with the source's ordered
data (see the verification below). The printed grouping in the extracted source text carries rendering
artefacts, so the implementation must confirm it visually against the PDF — `OPEN_QUESTIONS.md` Q-01.

**Verification of the equation set against the source's own design table.**

`P02_Mangaraj_2014` Table 1 reports, for W_p = 0.90 kg at 10 °C: `OTR_req = 587.4` and
`CTR_req = 2259.4` (`cm³·m⁻²·h⁻¹·ΔC⁻¹`), with `Y^a = 0.21`, `Z^a = 0.0003`, `Y^eq = 0.05`,
`Z^eq = 0.04`, `A_p = 0.0722 m²`.

| Check | Computation | Result |
|---|---|---|
| Ratio implied by the two requirements | 2259.4 / 587.4 | **3.846** |
| Ratio implied by Eq. 12 | `(Z^eq − Z^a)/(Y^a − Y^eq)` = 0.0397/0.160 = 0.2481 | RQ_eq = 3.846 × 0.2481 = **0.954** |
| Is RQ_eq = 0.954 credible? | guava respiring carbohydrate | Yes — the source's own respiration data bracket RQ near unity |
| Implied `R_O2^eq` from Eq. 10 | 587.4 × 0.0722 × 0.16 / 0.90 | **7.54 cm³·kg⁻¹·h⁻¹** |
| Is that inside the source's measured range? | source reports 2.3–14.5 over 10–25 °C | **Yes** |
| Implied `R_CO2^eq` from Eq. 11 | 2259.4 × 0.0722 × 0.0397 / 0.90 | **7.19 cm³·kg⁻¹·h⁻¹** |

The source's design table is internally consistent with its own equations, and the implied respiration
rates fall inside the measured range. **This is the consistency relation the implementation is tested
against** (`VALIDATION_PLAN.md` V-4a).

### 3.4 Thickness, permeance and structures

Permeance is permeability divided by thickness:

```
Π = P / L          [cm³·m⁻²·day⁻¹·atm⁻¹]  or  [g·m⁻²·day⁻¹·atm⁻¹]
```

For a laminate, resistances in series:

```
1/Π_total = Σ_i ( L_i / P_i )
```

So a 12 µm barrier layer at P = 0.1 dominates a 40 µm layer at P = 3.0 by a factor of
`(40/3.0)/(12/0.1) = 13.3/120`, i.e. the barrier layer contributes ~90 % of the total resistance. The
system must show this per-layer contribution, because "which layer is doing the work" is the design
question a converter actually asks.

For a perforated or micro-perforated film, the effective transmission is the area-weighted mixture of
the unperforated region and the open region, with the removed-disc area (source Eq. 19):

```
A_removed = (π/4) · Σ_j ( d_j² · N_j )
```

Fractional areas `a1 + a2 = 1` are carried explicitly in the design output, as the source does for
laminate codes LFR-3 and LFR-4.

Propagation of a thickness tolerance: because permeance is `∝ 1/L`, a ±10 % thickness tolerance on the
controlling layer moves the requirement by ≈ ∓9 %. The report states the thickness it designed for and
the direction the requirement moves if the delivered gauge differs.

### 3.5 Reporting rule for MAP

The system returns **both** the target composition and the predicted composition actually reached, plus
the predicted time to equilibrium. It never returns the target alone:

| Case (1.00 kg fill, V_f = 618 ml, 10 °C) | Y_eq O₂ | Z_eq CO₂ | t_eq |
|---|---|---|---|
| Target | 5.00 % | 4.00 % | — |
| Model prediction (source) | 4.97 % | 2.91 % | 24 h |
| Measured (source) | 5.20 % | 3.34 % | 26 h |

The CO₂ target is **not** reached, and the model says so. Reporting only "5 % / 4 %" would conceal a
known shortfall — the opposite of what this project's evidence policy requires.

---

## 4. Oxidation pathway and the oil/fat input

`oil/fat content` (I-03) selects the governing failure mode, and therefore which equation in §2 is
applied:

| Fat content | Typical governing mode | Equation |
|---|---|---|
| High (fried snacks, nuts, oil-based products) | oxidative rancidity before moisture reaches critical | §2.1 — oxygen-limited |
| Low, dry (flour, sugar, spices, crisp biscuits) | moisture gain | §2.2 / §2.3 |
| High moisture (fresh produce, dairy, bakery) | moisture loss and microbial | §2.2 floor + §3.3 if respiring |

**Rules:**
- The selection is made explicit in the output as the **binding constraint** (FR-08), never silently.
- If both pathways are plausible, both are computed and the tighter requirement is reported, with the
  other shown alongside so the user can see the margin.
- `c_O2,lim` must come from a source or the user. The archived note uses 75 mg·kg⁻¹ **as an assumption**
  and states the value must be determined per product by sensory study. The system must never present
  75 mg·kg⁻¹ as a measured property of a named commodity.

---

## 5. Summary table of relationships

| # | Relationship | Equation reference | Reproduced value | Where |
|---|---|---|---|---|
| 1 | Oxygen-limited shelf life and its inverse | §2.1 | 86 days · 0.96 cm³·m⁻²·day⁻¹ · 186 days | `VALIDATION_PLAN.md` V-1 |
| 2 | Moisture-limited requirement | §2.2 | 0.51 g·m⁻²·day⁻¹ (illustrative inputs) | V-2 |
| 3 | Time to critical moisture (Heiss–Eichner) | §2.3 | 1 423 days at 25 °C | V-3 |
| 4 | Temperature correction of GTR | §3.2 | factor 2.91–3.08 per 15 K, three polymers | V-4 |
| 5 | MAP transmission requirements and ratio | §3.3 | TR_req = 3.846, RQ_eq = 0.954 | V-5 |
| 6 | MAP equilibrium and equilibrium time | §3.5 | 4.97 / 2.91 % predicted vs 5.20 / 3.34 % measured; 24 h vs 26 h | V-6 |

## 6. Reference case used throughout

Unless a section states otherwise, worked examples use the archived guava study's design case:
**1.00 kg fill, 19 × 19 cm package (A_p = 0.0722 m²), V_f = 618 ml, Y^a = 0.21, Z^a = 0.0003,
Y^eq = 0.05, Z^eq = 0.04, temperatures 10/15/20/25 °C.** Using one case across documents means a
reviewer can follow a single thread of numbers from the PS clause to the returned value.
