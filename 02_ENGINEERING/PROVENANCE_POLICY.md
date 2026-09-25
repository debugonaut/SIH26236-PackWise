# Provenance Policy (SIH26236)

The rules that decide what may enter the system, how it is labelled, and what may be claimed from it.
Enforced at the schema level where possible (`DATA_MODEL.md`) and audited in §7.

---

## 1. The five rules

| # | Rule |
|---|---|
| 1 | **No value without a source.** Every numeric property carries a `source_id`. |
| 2 | **No value without a method.** Every measured property carries the test method or an explicit marker that it is an assumption. |
| 3 | **No value without its conditions.** Every transmission property carries temperature, RH and driving-force basis. |
| 4 | **No synthetic values.** No interpolated, generated, back-fitted or "representative" numbers presented as data. |
| 5 | **Absence is recorded.** A missing value is `NULL` plus an entry in `OPEN_QUESTIONS.md` — never a plausible substitute. |

Rule 4 is the one that is easy to violate accidentally: an interpolation between two measured
temperatures is a **computation**, and must be labelled as one and produced by the same code path that
any other computation goes through — never written into a property row as if measured.

## 2. What counts as a source

| Counts | Does not count |
|---|---|
| Peer-reviewed publication with method and conditions stated | A blog, a marketing page, an unsourced table |
| Standard test method (ASTM, ISO) | A number repeated across several secondary compilations |
| Government or national-institute publication | An LLM output |
| Manufacturer datasheet, with its test method stated | A number whose origin cannot be named |
| An explicit, labelled assumption in a source | A number "commonly used" without a citation |

## 3. Evidence grades

| Grade | Definition | May be used for |
|---|---|---|
| **A** | Peer-reviewed or official standard/official statistical publication, with the test method and conditions stated, and the primary data reported | Record-of-truth values; constraint evaluation; validation targets |
| **B** | Authoritative technical report (national laboratory, government agency) or peer-reviewed work reporting data at second hand, with conditions stated | Cross-checks; order-of-magnitude sanity; ranges where no A value exists — and the response says so |
| **C** | Manufacturer datasheet, commercial article, or compilation without a stated method | Displayed as context; **excluded from constraint evaluation** (NFR-06) |
| **D** | Inventories, facility lists, approximations, values that cannot be tied to a method | Not used as property values at all |

**The grade is attached to the value, not to the source document.** P06 is grade A for its method (the
worked arithmetic) and is treated as a labelled assumption for its oxygen-tolerance figure of
75 mg·kg⁻¹. R04 is grade B overall but its statement about units is definitional. The row carries which
of these applies.

### 3.1 Grade assignment this project applies

| Source | Grade for what it supplies | Note |
|---|---|---|
| P01 Sanyang & Sapuan 2015 | A (the grading scale, the criteria definitions) | Rule-based selection research |
| P02 Mangaraj et al. 2014 | A (film properties, design tables, equations, measured equilibrium) | Rich and primary |
| P03 Mahajan et al. 2023 | A (criteria hierarchy, methods, ranks, sensitivity) | Values are literature-derived within that study — see its limitation note |
| P06 AMETEK MOCON 2025 | A for the method; **labelled assumption** for 75 mg·kg⁻¹ | Vendor technical note, but the method is standard practice and the assumption is declared |
| R03 Gichau et al. 2020 | A (critical moisture, isotherm models, WVTR, shelf life) | One product only |
| R04 PNNL-26070 | B (permeability coefficients table, units discussion, pinhole note) | Its own tables disagree by ~2× for PVC; the source says so |
| R05 USDA ARS Handbook 66 | A (commodity storage and respiration data) | 138 commodity summaries |
| R06 NIN/ICMR IFCT 2017 | A (composition, India-specific) | 151 components × 528 foods |
| S-07 vendor film comparison | C | Cross-check only; excluded from constraint evaluation |

## 4. Mandatory fields

Every property value row, without exception:

| Field | Required for | Enforcement |
|---|---|---|
| `value`, `unit` | all | NOT NULL |
| `method` | all measured values | NOT NULL; an assumption is written as `ASSUMPTION` |
| `temp_c`, `rh_pct`, `driving_force_basis` | OTR, WVTR, CTR | SQL `CHECK` constraint (`DATA_MODEL.md` §2) |
| `source_id` | all except user-supplied | NOT NULL, FK |
| `grade` | all | NOT NULL |
| `completeness` | all | NOT NULL |
| `entered_by`, `entered_at` | all | NOT NULL (NFR-12) |

**Enforcement-in-schema is the point.** A rule that lives only in a coding convention is a rule that
survives until the first hurried commit.

## 5. The chain from a returned number to a source

```
returned number
   └─ rationale entry            (API_CONTRACT.md §6)
        └─ formula_id             (PHYSICS_SPEC.md §… / SELECTION_ALGORITHM_SPEC.md §…)
             └─ inputs[]
                  ├─ provenance: "request"        → the user's own value
                  ├─ provenance: "USER_SUPPLIED"  → an override, labelled
                  ├─ provenance: "LITERATURE"     → source_id
                  └─ provenance: "ESTIMATED"      → estimate_model_id + interval
                       └─ source_id              (data_model §6)
                            ├─ citation
                            ├─ locator              (table / equation / page)
                            ├─ grade
                            ├─ sha256               (when archived in this folder)
                            └─ limitations
```

**Test of the policy:** for any number the system returns, a reader can walk this chain to a page in an
archived PDF or to the user's own input, with no step of "the system decided". `VALIDATION_PLAN.md`
demonstrates the walk for six returned values.

## 6. What may be claimed

| May be claimed | May not be claimed |
|---|---|
| "The required film WVTR for these inputs is 0.51 g·m⁻²·day⁻¹, computed as shown" | "This film will keep your biscuits fresh for six months" |
| "Under the archived correlation, 2.0 cm³·m⁻²·day⁻¹ gives 86 days for these assumptions" | "Our system predicts 86 days for your product" |
| "PET is 6–10× too permeable for this requirement" | "PET is unsuitable for biscuits" (without the conditions) |
| "The published values used reproduce as shown" | "The system is validated" (without the qualifier) |
| "Re-weighting changes the top pick, so the recommendation is weight-sensitive" | "The recommended material is the best choice" |
| "The MAP model predicts 2.91 % CO₂ against a 4 % target" | "The package maintains 5 % O₂ / 4 % CO₂" |

The pattern: **claims are about the computation and its inputs; claims are never about physical
outcomes in service.** The four statements in the right column are the ones a careless deck produces,
and each asserts something no evidence in this folder supports.

## 7. Refusal to claim — the accuracy question

This project does not report an accuracy figure, and the absence is deliberate rather than an oversight:

| Why a number would be wrong | Explanation |
|---|---|
| There is no classifier | The system calculates; it does not classify. Accuracy is a property of a classifier. |
| Correctness here is demonstrable by reproduction | Every formula reproduces a published value (`VALIDATION_PLAN.md`); a reproduced arithmetic result needs no confidence interval |
| A fabricated metric would be the exact failure the PS complains about | The PS's premise is that selection currently relies on unexamined expert judgement. Inventing a percentage would be a new instance of the same problem, dressed as rigour. |
| The PS asks for no metric | Recorded in `PRD_TECHNICAL.md` §1.1 — a performance number is not among the deliverables |

Where a *statement about the reliability of a specific output* is warranted, the system gives one:
the binding constraint, the criticality degree, the rank survival, the completeness flags and the
warnings. Those are properties of the individual answer and they are checkable. A global percentage
would not be.

## 8. Audit procedure

Every claim in the deck, the README and any folder document is checked as follows:

| Step | Action | Fail condition |
|---|---|---|
| 1 | Locate the number in `06_DECK/TECHNICAL_DECK_CONTENT.md`'s numbers sheet | Number present on a slide but absent from the sheet |
| 2 | Follow its formula reference into `PHYSICS_SPEC.md` or `SELECTION_ALGORITHM_SPEC.md` | No formula, or the formula does not produce the number |
| 3 | Follow its source reference into `SOURCE_LIBRARY.md` and then the archived PDF | Source does not contain the value, or the value differs |
| 4 | Check the conditions match between source and use | Conditions differ and are not disclosed (§5, `UNITS_AND_CONVENTIONS.md` §5) |
| 5 | Check the grade is adequate for the use (§3) | A C value used in constraint evaluation |
| 6 | Check the claim wording against §6 | A claim about performance in service |

A number that fails any step is removed from the deck. It is not replaced with a similar-looking
number.

## 9. Statement of limitations

Carried in the folder so it cannot be separated from the numbers:

1. Every property value is a **published measurement at stated conditions**, not a measurement of any
   particular film the user will buy.
2. Validation in this project is **arithmetic reproduction of published results**, not physical testing
   (limit L-8).
3. Property coverage is **three polymers in full**; the other families named in the PS are covered only
   where a graded source exists, and the absence is flagged (limit L-1).
4. Humidity dependence of OTR is **not modelled** (limit L-2).
5. Pinhole and defect effects are **not modelled**, so high-barrier predictions are upper bounds
   (limit L-5).
6. No food-contact, regulatory or life-cycle claim is made (limits L-7, L-9).
