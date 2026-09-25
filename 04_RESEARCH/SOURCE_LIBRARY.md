# Source Library (SIH26236)

Every source behind every value in this folder, graded, with what it can and cannot establish. Grades
are defined in `PROVENANCE_POLICY.md` §3.

**Archive:** seven PDFs are held in `05_REFERENCES/papers/` with sha256 recorded in
`05_REFERENCES/MANIFEST.json`.

---

## 1. Index

| ID | Source | Grade | Archive | Primary contribution |
|---|---|---|---|---|
| S-01 | Sanyang & Sapuan 2015 — expert system, biobased polymer selection | **A** | `P01_…pdf` | Rule-based selection with a normalized score; the biodegradability grading scale |
| S-02 | Mangaraj et al. 2014 — MAP design for guava `cv. Baruipur` | **A** | `P02_…pdf` | Film properties with ASTM methods; MAP equations; measured equilibrium values |
| S-03 | Mahajan, Singh & Arora 2023 — MCDM framework for biodegradable polymers | **A** | `P03_…pdf` | Four MCDM methods; DoM aggregation; most-critical-criterion analysis |
| S-04 | AMETEK MOCON TN-PPS-5010, 2025 — OTR and shelf life | **A** (method) | `P06_…pdf` | The OTR ↔ shelf-life correlation with three worked examples |
| S-05 | Gichau, Okoth & Makokha 2020 — moisture sorption and shelf life | **A** | read, **not archived** (PMC7026356) | Critical moisture 7.5 % at `a_w` 0.6; Heiss–Eichner model; 1 423-day reference |
| S-06 | Keller & Kouzes 2017 — PNNL-26070, water vapour permeation in plastics | **B** | `R04_…pdf` | Units and driving-force discipline; cross-check permeability table; pinhole note |
| S-07 | USDA ARS 2016 — Agriculture Handbook 66 | **A** | `R05_…pdf` | Commodity storage requirements and respiration behaviour; 138 commodity summaries |
| S-08 | NIN/ICMR 2017 — Indian Food Composition Tables | **A** | `R06_…pdf` | India-specific composition for 528 foods; the commodity-side spine |
| S-09 | Commercial film comparison article | **C** | not archived | Vendor OTR/WVTR ranges — cross-check only |
| S-10 | ASTM D3985 · F1249 · E96 · D1434 · F88 · D1003 · D2457 · D374 · ISO 15105 | **A** (by reference) | not held | The test methods cited per property |
| S-11 | Frontiers in Sustainable Food Systems 2026 — RL for packaging state transitions | **B** | not archived | State-of-the-art comparison point |
| S-12 | Packaging-science texts: Cooksey method (via Abbott, *Practical Coatings Science*); Robertson | **B** | not archived | The moisture-limited requirement derivation form |

## 2. Sources that carry the deliverable

### S-02 — Mangaraj, Goswami, Giri & Joshy 2014 (grade A) — **the load-bearing source**

*Design and development of modified atmosphere packaging system for guava (cv. Baruipur).*
J Food Sci Technol **51(11):2925–2946**, November 2014. Revised 7 Sep 2012, accepted 13 Sep 2012,
published online 26 Sep 2012.

| Provides | Detail |
|---|---|
| Film property table | Three polymers × thickness, tensile yield/break, elongation, tear, haze, dart impact, seal temperature, WVTR, OTR ×2 conditions, CTR ×2 conditions, **ASTM method per property** |
| MAP equations | Respiration (3)–(5), GTR temperature dependence (6), mass balance (7)–(8), area/OTR/CTR/ratio (9)–(12), equilibrium (13)–(14), perforation area (19) |
| Design tables | LFR-3 and LFR-4 design parameters at four temperatures and five fill weights |
| **Measured equilibrium values** | Predicted versus measured `Y^eq`, `Z^eq` and `t_eq` — a rare case of a source reporting both model and observation |
| Shelf-life outcome | 128–200 % extension over unpacked fruit, with baseline 2–3 days at 25 °C |

**Cannot establish:** properties for any polymer other than BOPP, PVC and LDPE; respiration parameters
for any commodity other than `cv. Baruipur` guava; humidity dependence of OTR; behaviour at temperatures
outside 10–25 °C.

**Citation correction recorded:** commonly cited as 2012 from its acceptance date; the imprint is **2014**.
The folder uses 2014.

### S-03 — Mahajan, Singh & Arora 2023 (grade A)

*An integrated multi-criteria decision-making framework for the selection of sustainable biodegradable
polymer for food packaging applications.* Environment, Development and Sustainability.
doi 10.1007/s10668-023-03052-z. Received 28 Sep 2022, accepted 15 Feb 2023. IIT Roorkee.

| Provides | Detail |
|---|---|
| Criteria hierarchy | Primary and secondary criteria with units and beneficial/non-beneficial direction |
| Four MCDM methods | WSM, WPM, WASPAS, TOPSIS with their equations |
| DoM aggregation | The rank-aggregation rule |
| Published rankings | Per-method and aggregated, for PLA, PBS, PBAT, PCL, PHB |
| **Sensitivity analysis** | Most critical criterion WVPR, criticality degree **14.1 %**, and the SCC ordering |
| Weighting schemes | EW-PC, EW-SC, entropy, CRITIC |

**Cannot establish:** measured film properties (its input data is literature-derived within the study);
costs (presented as a study input, not sourced market data); anything about conventional polymers — its
candidate set is biodegradable polymers only, which is why `ADR/0006` exists.

### S-04 — AMETEK MOCON TN-PPS-5010, 2025 (grade A for method)

*Simplified correlation between OTR data and food shelf life.* Vendor technical note, but the method is
standard practice and every assumption is declared in the document.

| Provides | Detail |
|---|---|
| Assumption set | 30 g product, 75 mg·kg⁻¹ oxygen tolerance, 437 cm² permeable area, constant driving force |
| Three worked examples | 86 days; 0.96 cm³·m⁻²·day⁻¹; 186 days — all reproduced |
| **The honest caveat, in the source's own words** | The maximum oxygen tolerance "is different for each food product, and should be decided by food scientists via sensory studies" |

**Grade treatment:** grade A for the arithmetic and the method; the 75 mg·kg⁻¹ figure is recorded as a
**labelled assumption**, not as a measured property of any commodity. This is the per-value grading that
`ADR/0002` exists for.

### S-05 — Gichau, Okoth & Makokha 2020 (grade A) — **not yet archived**

*Moisture sorption isotherm and shelf life prediction of complementary food based on amaranth–sorghum
grains.* J Food Sci Technol **57(3):962–970**, March 2020. doi 10.1007/s13197-019-04129-2.
PMC7026356, PMID 32123417. Open access.

| Provides | Detail |
|---|---|
| **Critical moisture content** | **7.5 %** at `a_w` 0.6 |
| Sorption isotherms | Measured at 25, 30, 35 °C over `a_w` 0.11–0.97; six models fitted with parameters and fit statistics |
| Model applicability ranges | The `a_w` range per model — the basis of `R-09` |
| WVTR of three package types | Kraft paper, kraft+PE, aluminium pouch, by ASTM F1249 |
| **Heiss–Eichner model** | With full variable definitions and the reference result **1 423 days at 25 °C**, 2–3× shorter at 35 °C |
| Stability thresholds | `a_w` 0.6 microbiological, 0.7 slowed, ≤0.3 for dried foods |

**Cannot establish:** anything about the commodity set the PS cares about beyond one product; the
denominator grouping of the Heiss–Eichner expression is ambiguous in extracted text (Q-01).

**Action:** archive the PDF from an open-access route and update the manifest.

### S-08 — NIN/ICMR IFCT 2017 (grade A)

*Indian Food Composition Tables 2017.* National Institute of Nutrition, ICMR, Hyderabad. 585 pages.
**151 discrete food components for 528 key foods**, all generated within India. First Indian FCT 1937,
continuously updated.

**Cannot establish:** pH (not tabulated); critical moisture content; anything about packaging.

## 3. Sources that establish discipline rather than values

### S-06 — Keller & Kouzes 2017, PNNL-26070 (grade B)

*Water Vapor Permeation in Plastics.* Pacific Northwest National Laboratory, January 2017, revision 1.
Prepared for the U.S. Department of Homeland Security under DOE contract DE-AC05-76RL01830.

| Provides | Detail |
|---|---|
| The MVTR relationship | `MVTR = P(p₂−p₁)/x = P₀(p₂−p₁)/x · exp(−E_A/RT)` — linear in driving force and thickness, exponential in inverse temperature |
| **The key statement** | An MVTR given as mass per area per time carries **no reference to the pressure difference** |
| Conversion factors | Including the per-m² versus per-100-in² factor of 15.5 |
| Cross-check table | Water-vapour permeability coefficients for 13 polymers at 25 °C |
| **Self-recorded inconsistency** | Two of its own tables disagree by about 2× for PVC, attributed to temperature and material variation |
| Pinhole note | A leak equivalent to 1 ppm water vapour gives 0.01 g·m⁻²·day⁻¹ — enough to dominate a good barrier |

**Cannot establish:** food-packaging-specific values; anything at food-relevant temperatures. Its
permeability table is used as a cross-check only.

### S-10 — Test methods (grade A by reference, not held)

ASTM D3985 (OTR, coulometric) · ASTM F1249 (WVTR, modulated IR) · ASTM E96 (WVTR, gravimetric cup) ·
ASTM D1434 (gas permeability) · ASTM F88 (seal strength) · ASTM D1003 (haze) · ASTM D2457 (specular
gloss) · ASTM D374 (solid-plastics thickness) · ISO 15105 (gas transmission).

**Honest position:** the standards themselves are **paywalled and not held**. The folder cites them as
the method a value was measured by, taken from the source that reports the value. It does not claim to
have applied them. Where the database requires a method, the requirement is that the *source stated*
which method was used — not that this project holds the standard.

**A discrepancy this creates, recorded rather than hidden:** `P02` labels its seal-temperature column
"ASTM F88", which is a seal-strength method, while the values are seal temperatures. The label is
reproduced verbatim because it is what the source says; the mismatch is noted here and in
`FILM_PROPERTIES.md` §1.

## 4. State-of-the-art comparison source

### S-11 — Frontiers in Sustainable Food Systems, 2026

Applied reinforcement learning to packaging material selection framed as state transitions, reporting a
high self-reported performance score on a **synthetic state-transition function**. Read but not archived.

**Role in this folder:** it establishes what the current published frontier looks like, and it is the
comparison point in `STATE_OF_THE_ART_AND_NOVELTY.md` §3. Its internal limitation — synthetic transition
dynamics — is the thing this project's design avoids by computing from published physical relationships
rather than learning an environment.

## 5. Methodology references (grade B, not archived)

| Source | Provides | Status |
|---|---|---|
| Cooksey method for moisture-limited shelf life, via Prof Steven Abbott, *Practical Coatings Science* | The derivation form for a required WVTR from a critical moisture content and isotherm | Located; **primary citation not yet secured** (Q-01) |
| Robertson, *Food Packaging: Principles and Practice* | Standard treatment of the failure-mode logic | Located; not archived |
| Kays 1991 | The closed-system respiration measurement method, as cited by S-02 | Cited via S-02 |

**Q-01 note:** the primary citation for the Cooksey derivation remains to be secured. Until then the
folder relies on the mass-balance form and the Heiss–Eichner model, both of which are fully sourced.

## 6. Located but not obtained

Recorded so the gap is visible rather than implied. None of these is load-bearing.

| Source | What it would have added | Outcome |
|---|---|---|
| myengineeringtools — WVTR requirement derivation | An alternative statement of the moisture-limited requirement | Blocked by the reader's address resolution |
| polyprint — film properties table | A larger vendor comparison set | Same |
| labthink — barrier properties and shelf life | A second vendor cross-check | Same |
| NASA NTRS 20080010625 — comparative packaging study | Independent barrier data | Same |
| NC State CES — postharvest engineering | Respiration classification tables | Same |
| postharvest.net.au physiology summary tables | Respiration classes | Same |
| IOP conference series 1613 012014 | Packaging barrier data | Same |
| AFSJ 2024 review (Indian food packaging) | India-specific film data — would have closed part of L-1 | Same |
| `sciencedirect` / `mdpi` full texts | Adjacent reviews | 403 or blocked |
| SIH26236 official portal text | Organising body, theme, evaluation criteria | Not reachable from this environment (`README.md` §1) |

## 7. How to read a citation in this folder

Every cited value resolves as: **source ID → `05_REFERENCES/MANIFEST.json` → archived file (with sha256)
or an explicit access status → the table, equation or page named in the `locator`.**

If a value's citation does not resolve that far, the value is not a record-of-truth value and must carry
`completeness = 'CROSS_CHECK_ONLY'` (`PROVENANCE_POLICY.md` §4).
