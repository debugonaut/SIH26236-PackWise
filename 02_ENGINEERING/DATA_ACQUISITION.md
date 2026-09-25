# Data Acquisition (SIH26236)

Where each value comes from, how it is extracted, what its licence position is, and in what order to
ingest it.

---

## 1. Acquisition principles

| Principle | Consequence |
|---|---|
| A value is ingested only from a source that names a test method or an explicit assumption | No method ⇒ no row |
| The source's own conditions are copied verbatim, never normalised at ingestion | Normalisation happens at query time so the original is never lost |
| Extraction is reproducible | Every extraction step is a script with the source file's sha256 recorded, not a manual copy-paste |
| Absence is recorded | A property with no source is entered as absent and listed in `OPEN_QUESTIONS.md`, not filled with a plausible number |
| Grades are assigned at ingestion | `PROVENANCE_POLICY.md` §3 |

## 2. Source-by-source acquisition

### P01 — `P01_Sanyang_Sapuan_2015…pdf` (grade A, archived)

| Item | Detail |
|---|---|
| Extract | The four evaluation criteria groups (mechanical, thermal, gas barrier, water vapour barrier) plus compostability; the five-point qualitative grading scale (Excellent = 5 … Poor = 1); the scoring equations (1)–(4) |
| Used for | The `biodegradability_rating` column; the five-point ordinal scale's definition; a second, independent ranking method to compare against the MCDM result |
| Method | PDF text extraction of pages 2–3 and the results table on page 9 |
| Validation anchor | PLA scores 4.5395 (fruit), 4.0395 (dry food), 3.7564 (dairy) — `VALIDATION_PLAN.md` V-9 |

### P02 — `P02_Mangaraj_2014_MAP_Guava_Baruipur.pdf` (grade A, archived)

The single richest source. Four separate extractions:

| # | Extract | Where | Feeds |
|---|---|---|---|
| 1 | Film property table: thickness, tensile yield/break (MD/TD), elongation, tear, haze, dart impact, seal temperature range, WVTR, OTR ×2 conditions, CTR ×2 conditions — with the ASTM method named per property | Table 3 | `material_property` — the primary property dataset |
| 2 | Design parameters for laminates LFR-3 and LFR-4: `OTR_req`, `CTR_req`, equilibrium times, fractional areas, achieved film rates at four temperatures | Tables 1–2 | `structure`; validation V-5 |
| 3 | Predicted and measured equilibrium composition and equilibrium time, five fill weights × four temperatures | Table 4 | `commodity_property` and validation V-6 |
| 4 | The model equations: respiration (3)–(5), GTR temperature dependence (6), mass balance (7)–(8), area/OTR/CTR/ratio (9)–(12), equilibrium (13)–(14), perforation area (19) | §Modeling | `PHYSICS_SPEC.md`, `physical_parameter` |

**Caution recorded with the source:** values are for `cv. Baruipur` guava from a specific study; the
film values are for the batches tested. Both facts go in the source record's `limitations`.

### P03 — `P03_Mahajan_2023_MCDM_Biodegradable_Polymer.pdf` (grade A, archived)

| Extract | Where | Feeds |
|---|---|---|
| Criteria hierarchy: primary and secondary criteria with units and beneficial/non-beneficial direction | Table 1 | Criterion definitions |
| Decision-matrix normalization methods per technique | Table 2 | `SELECTION_ALGORITHM_SPEC.md` §3.2 — **must be transcribed verbatim** |
| Per-method scores and ranks for PLA, PBS, PBAT, PCL, PHB | Table 5 | Validation V-7 |
| DoM aggregated ranks under each weighting scheme | Figures 4–5 | Validation V-7 |
| Criterion weights under EW-PC, EW-SC, entropy, CRITIC | Table 8 | Validation for §5 |
| The full pairwise weight-change table | Table 9 | Validation V-8 (14.1 % on WVPR) |
| Sensitivity coefficient order | §4.3 | V-8 |

### P06 — `P06_AMETEK_MOCON_2025…pdf` (grade A for method, archived)

| Extract | Feeds |
|---|---|
| Assumptions block (30 g, 75 mg·kg⁻¹, 437 cm², constant driving force) | `PHYSICS_SPEC.md` §2.1 |
| The three worked examples and their intermediate values | Validation V-1 |
| The explicit warning that oxygen tolerance must be decided per product by sensory study | `FEASIBILITY_AND_LIMITS.md` L-3, commodity `basis` handling |

### R03 — Gichau et al. 2020, `10.1007/s13197-019-04129-2` (grade A, **read but not archived**)

| Extract | Feeds |
|---|---|
| Critical moisture content 7.5 % at a_w 0.6; water-activity stability discussion | `commodity_property.completeness`, the critical-a_w reference set |
| Monolayer moisture content (BET 2.875–3.146, GAB 2.903–3.236 g/100 g), isosteric heat 2.6–16.1 kJ·mol⁻¹ | Reference values, and evidence that the isotherm is a real, measurable object rather than a lookup constant |
| Six sorption models with their a_w applicability ranges | The rule that a model may not be applied outside its range |
| WVTR of kraft paper, kraft+PE and aluminium pouch, ASTM F1249 | `material_property` rows for paper-based and foil structures |
| Heiss–Eichner model and its variables | `PHYSICS_SPEC.md` §2.3 |
| Shelf life 1 423 days at 25 °C, 2–3× shorter at 35 °C | Validation V-3 |
| **Not extracted:** the Heiss–Eichner denominator's exact printed grouping | `OPEN_QUESTIONS.md` Q-01 — must be confirmed against the article's HTML/PDF before implementation |

**Access route for archiving:** the article is open access via PMC (PMC7026356). The PDF was not
retrieved in this session because the reader tool does not return PDFs; the HTML was read in full. A
copy should be archived in `05_REFERENCES/papers/` and the manifest updated.

### R04 — `R04_PNNL-26070_Keller_2017…pdf` (grade B, archived)

| Extract | Feeds |
|---|---|
| The MVTR relationship and the statement that a rate without a pressure reference is incomplete | `UNITS_AND_CONVENTIONS.md` §1, §3 |
| Unit conversion factors, including the 15.5× per-m² versus per-100-in² factor | `UNITS_AND_CONVENTIONS.md` §2, §4 |
| Water vapour permeability coefficients at 25 °C for 13 polymers | Independent cross-check values, recorded as grade B/C cross-checks only |
| The note that two of its own tables disagree by ~2× for PVC, with the explanation | `UNITS_AND_CONVENTIONS.md` §5 |
| The pinhole observation (1 ppm leak ⇒ 0.01 g·m⁻²·d⁻¹) | `FEASIBILITY_AND_LIMITS.md` L-5 |

### R05 — `R05_USDA_ARS_2016_Agriculture_Handbook_66…pdf` (grade A for storage data, archived)

585 pages, 17 chapters and 138 commodity summaries covering storage requirements and postharvest
behaviour. This is the intended acquisition route for the commodity respiration and storage table
identified as the highest-value gap (`OPEN_QUESTIONS.md` Q-02).

| Extract | Feeds |
|---|---|
| Per-commodity storage temperature and RH | Default storage conditions offered to a user who does not know theirs, **with the default disclosed** |
| Respiration behaviour by commodity class | `commodity.respiration_class` — the input that unlocks the produce path for commodities other than guava |
| Ethylene sensitivity and compatibility | Not required by the PS; recorded as available |

### R06 — `R06_NIN_ICMR_2017_IFCT2017…pdf` (grade A, archived)

Indian Food Composition Tables: **151 discrete food components for 528 key foods**, all data India-specific
and generated within India. This is the composition spine for inputs I-02, I-03 and I-04.

| Extract | Feeds |
|---|---|
| Moisture, fat/oil, protein, ash per 100 g for 528 foods | `commodity_property` for I-02 and I-03 |
| pH is **not** tabulated in IFCT | pH must come from another source or the user — recorded as a gap |
| Food-name mapping to the commodity list | `commodity.name_local` |

**Why this source matters disproportionately:** it is national, official, and India-specific, so the
commodity parameters do not depend on a Western composition table being a reasonable proxy. Contrast the
situation for film properties, where no Indian equivalent exists.

### S-07 — vendor film comparison article (grade **C**, located, not archived)

Used **only** as a plausibility cross-check on measured values, never as a record-of-truth row. Its
values differ from the ASTM-measured set by a factor explained by test temperature and driving force
(`UNITS_AND_CONVENTIONS.md` §4 shows the reconciliation for BOPP, where the measured value
extrapolated 15 K lands inside the vendor's range). Any vendor row is stored with
`method = 'VENDOR_DATASHEET'` and `completeness = 'CROSS_CHECK_ONLY'`, and the query layer excludes it
from constraint evaluation (NFR-06).

## 3. Retrieval summary

| Source | Status | Grade | In manifest |
|---|---|---|---|
| P01 Sanyang & Sapuan 2015 | archived | A | yes |
| P02 Mangaraj et al. 2014 | archived | A | yes |
| P03 Mahajan et al. 2023 | archived | A | yes |
| P06 AMETEK MOCON TN-PPS-5010 | archived | A (method) | yes |
| R03 Gichau et al. 2020 | read, not archived — open access at PMC7026356 | A | yes, with `access_status` |
| R04 PNNL-26070 Keller & Kouzes 2017 | archived | B | yes |
| R05 USDA ARS Handbook 66 (2016) | archived | A | yes |
| R06 NIN/ICMR IFCT 2017 | archived | A | yes |
| S-07 vendor film comparison (Polfilm) | located, not archived | C | yes, as cross-check |
| PNNL-26070 via `pnnl.gov` (initial attempt) | 403 unless a browser user agent is sent | — | recorded |
| `osti.gov` copy of PNNL-26070 | unreachable from this environment | — | recorded |
| myengineeringtools WVTR derivation · polyprint film table · labthink · NASA NTRS study | blocked by the reader's address resolution | — | recorded as not obtained |

Full detail and hashes: `05_REFERENCES/MANIFEST.json`.

## 4. Licensing position — stated, not assumed

| Source | Position |
|---|---|
| R05 USDA Handbook 66 | U.S. Government work. Public domain in the U.S. |
| R06 NIN/ICMR IFCT 2017 | Indian government institute publication. Terms of reuse not established from this environment. |
| R04 PNNL-26070 | DOE/Battelle technical report. The report itself carries only a disclaimer; redistribution terms not established. |
| P01, P02, P03 | Published by Springer Nature under an Association of Food Scientists & Technologists (India) copyright line. **Open-access status is not established for all three.** |
| S-07 | Commercial vendor article. Quoted as a cross-check value only. |

**Consequence, stated plainly:** the PDFs archived in `05_REFERENCES/papers/` are held as **internal
working references with the source cited**. Whether they may be redistributed — for example if this
folder is ever pushed to a public repository — is **not established**, and is recorded as
`OPEN_QUESTIONS.md` Q-06. The safe default, if the folder is published, is to keep the manifest and the
extracted values and exclude the PDFs themselves.

This is a real constraint on the deliverable, not a formality: the entire value proposition is that a
reviewer can check a number against its source, and the ability to hand over the source file is part of
that.

## 5. Ingestion order

Strictly ordered, because later steps depend on earlier ones:

| Order | Step | Why here |
|---|---|---|
| 1 | `source` rows for all 9 sources, with grades and access status | Everything else foreign-keys to this |
| 2 | `physical_parameter` rows (constants) | The formulas need them; each needs a source row |
| 3 | `material` rows and the seven PS families | `.material_property` needs parents |
| 4 | `material_property` from P02 Table 3 — full, with methods and conditions | Largest single dataset; unlocks HC-01 to HC-07 |
| 5 | `material_property` cross-check rows from R04, R03, S-07, flagged `CROSS_CHECK_ONLY` | Enables NFR-06 behaviour and the §5 units demonstration |
| 6 | `commodity` rows, with `completeness` computed after step 7 | |
| 7 | `commodity_property` from R06 (moisture, fat) and R03 (critical moisture, a_w) | Unlocks the moisture-limited path |
| 8 | Respiration parameters from P02 for guava; from R05 for commodity classes | Unlocks the produce path beyond guava |
| 9 | Seed the validation harness and run it | Nothing is accepted into the store before the arithmetic reproduces |
| 10 | `estimate_model` and `estimate` rows if and when estimation is implemented | Last, because it depends on a populated store to train against |

## 6. Acquisition quality gates

A batch is rejected if any of the following is true:

1. Any inserted property row lacks `temp_c`, `rh_pct` or `driving_force_basis` for a transmission
   property.
2. Any inserted row's `method` is absent or `UNKNOWN`.
3. Any numeric value differs from the source's printed value beyond the source's own reported standard
   deviation.
4. Any extraction script's recorded source-file sha256 does not match the archived file.
5. A validation target fails after ingestion.

Gate 5 is the important one: **the store is not accepted until the arithmetic it will be used in
reproduces the published numbers.** That ordering is what makes the validation a gate rather than a
report.
