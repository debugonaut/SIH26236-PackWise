# Requirements Traceability (SIH26236)

Links every problem-statement element to the requirement that implements it, the artifact that
satisfies it, and the test that demonstrates it. Element IDs match `00_COVERAGE_MATRIX.md`.

**Reading the table:** *PS element* → *requirement(s)* → *artifact* → *demonstration*.

---

## 1. Inputs

| Element | Requirement | Artifact | Demonstration |
|---|---|---|---|
| I-01 commodity type | FR-01, FR-10 | `DATA_MODEL.md` §3 commodity table | AC-1, AC-9 |
| I-02 moisture content | FR-01, FR-05 | `PHYSICS_SPEC.md` §2.2 | V-2 |
| I-03 oil/fat content | FR-01, FR-08 | `PHYSICS_SPEC.md` §4 | AC-7 |
| I-04 pH | FR-01, FR-03 | `DATA_MODEL.md` §4 validation ranges | AC-4 |
| I-05 respiration rate | FR-01, FR-16 | `PRODUCE_AND_MAP_DATA.md` §3, `PHYSICS_SPEC.md` §3.3 | V-6 |
| I-06 desired shelf life | FR-01, FR-05, FR-06 | `PHYSICS_SPEC.md` §2 | V-1, V-2 |
| I-07 storage temperature | FR-01, FR-07 | `PHYSICS_SPEC.md` §3.2 | AC-6 |
| I-08 relative humidity | FR-01, FR-07 | `PHYSICS_SPEC.md` §3.2, `UNITS_AND_CONVENTIONS.md` §3 | AC-6, AC-19 |
| I-09 transportation conditions | FR-01, FR-13 | `SELECTION_ALGORITHM_SPEC.md` §4 | AC-12 |
| I-10 storage type | FR-01, FR-08 | `DATA_MODEL.md` §3 storage-band table | AC-7 |

## 2. Outputs

| Element | Requirement | Artifact | Demonstration |
|---|---|---|---|
| O-01 material recommendation | FR-10, FR-11, FR-18 | `SELECTION_ALGORITHM_SPEC.md` §2–§7 | V-7, AC-9, AC-15 |
| O-02 OTR | FR-06 | `PHYSICS_SPEC.md` §2.1 | V-1 |
| O-03 WVTR | FR-05 | `PHYSICS_SPEC.md` §2.2 | V-2 |
| O-04 film thickness | FR-15 | `SELECTION_ALGORITHM_SPEC.md` §5 | AC-13 |
| O-05 sealability | FR-19, FR-15 | `FILM_PROPERTIES.md` §3 seal-temperature rows | AC-13, AC-16 |
| O-06 gas permeability | FR-09 | `PHYSICS_SPEC.md` §3.3 | AC-8 |
| O-07 mechanical strength | FR-13, FR-19 | `FILM_PROPERTIES.md` §3 mechanical rows | AC-12, AC-16 |
| O-08 MAP suitability | FR-16, FR-09 | `SELECTION_ALGORITHM_SPEC.md` §2.2 | V-6, AC-14 |

## 3. Produce-specific

| Element | Requirement | Artifact | Demonstration |
|---|---|---|---|
| P-01 consider respiration rate | FR-16 | `PRODUCE_AND_MAP_DATA.md` §2–4 | V-6 |
| P-02 breathable / micro-perforated | FR-15, FR-16 | `PRODUCE_AND_MAP_DATA.md` §5 | V-6 |
| P-03 MAP gas composition | FR-16, FR-17 | `PHYSICS_SPEC.md` §3.3 | V-6 |

## 4. Optional features

| Element | Requirement | Artifact | Demonstration |
|---|---|---|---|
| F-01 shelf-life prediction | FR-05, FR-06 | `PHYSICS_SPEC.md` §2 | V-1, V-2, V-3 |
| F-02 sustainability analysis | FR-13 | `COST_AND_SUSTAINABILITY_SPEC.md` §2 | AC-12 |
| F-03 cost optimization | FR-13 | `COST_AND_SUSTAINABILITY_SPEC.md` §3 | AC-12 |
| F-04 QR traceability | FR-20 | `TRACEABILITY_SPEC.md` | AC-17 |
| F-05 eco-friendly recommendations | FR-13, FR-10 | `COST_AND_SUSTAINABILITY_SPEC.md` §2, `ADR/0006` | AC-12 |

## 5. Solution clauses

| Element | Requirement | Artifact | Demonstration |
|---|---|---|---|
| S-01 automatic recommendation | FR-11, FR-18 | `ARCHITECTURE.md` | AC-10, AC-15 |
| S-02 based on food properties and environmental conditions | FR-07, FR-08 | `PHYSICS_SPEC.md` §3.2 | AC-6, AC-7 |
| S-03 predict barrier and permeability requirements | FR-05, FR-06, FR-09 | `PHYSICS_SPEC.md` §2–§3 | V-1, V-2 |
| S-04 suggest structures and thickness | FR-15 | `SELECTION_ALGORITHM_SPEC.md` §7 | AC-13 |
| S-05 sustainable and recyclable alternatives | FR-13 | `COST_AND_SUSTAINABILITY_SPEC.md` §2 | AC-12 |
| S-06 assist the four user groups | FR-04, FR-14 | `ERROR_AND_REFUSAL_SPEC.md` §3 | AC-2, AC-26 |
| S-07 improve shelf life, reduce wastage, decision support | FR-05, FR-18 | `PRD_TECHNICAL.md` §6 | AC-5, AC-15 |

## 6. Named technologies

| Element | Requirement | Artifact |
|---|---|---|
| T-01 Python | — (constraint C-01) | `TRD.md` §5 |
| T-02 Flutter | — (interface only) | `API_CONTRACT.md` §2 |
| T-03 machine learning | NFR-03, ADR/0001, ADR/0007 | `TRD.md` §4 |
| T-04 database systems | NFR-04, NFR-05, NFR-12 | `DATA_MODEL.md` |

## 7. Premise clauses

| Element | Where the design is consistent with it |
|---|---|
| G-01 selection depends on expert knowledge and manual analysis | The derivation is returned with every recommendation (`API_CONTRACT.md` §6) |
| G-02 users lack knowledge of barrier properties and permeability | Refusal states name the missing item (`ERROR_AND_REFUSAL_SPEC.md` §3) |
| G-03 respiring produce complicates film selection | The MAP subsystem is a first-class path, not an add-on (`PHYSICS_SPEC.md` §3.3) |
| G-04 five named failure modes | Mapped one-to-one to the constraint set (`SELECTION_ALGORITHM_SPEC.md` §2) |

## 8. Non-functional coverage

| NFR | Demonstrated by |
|---|---|
| NFR-01 determinism | AC-18 |
| NFR-02 reproducibility | AC-15 and every target in `VALIDATION_PLAN.md` |
| NFR-03 no language model in the decision path | AC-18 plus code review |
| NFR-04 source and method mandatory | AC-16 |
| NFR-05 conditions mandatory | AC-19 |
| NFR-06 secondary sources not treated as record of truth | AC-20 |
| NFR-07 rounding discipline | AC-21 |
| NFR-08 refusals name the missing item | AC-2 |
| NFR-09 explicit units everywhere | AC-3 |
| NFR-10 response time | AC-22 |
| NFR-11 offline operation | AC-23 |
| NFR-12 who entered what, when | AC-19 |
| NFR-13 per-commodity completeness score | AC-24 |
| NFR-14 single-machine deployability | AC-25 |

## 9. Uncovered elements

**None.** Every element ID defined in `00_COVERAGE_MATRIX.md` — I-01…I-10, O-01…O-08, P-01…P-03,
F-01…F-05, S-01…S-07, T-01…T-04, G-01…G-04 — appears above with a requirement, an artifact and a
demonstration. The items in `00_COVERAGE_MATRIX.md` §H are exclusions with stated reasons, not gaps.

## 10. Change control

The PS text is PROVISIONAL (`README.md` §1). If the portal text differs:

1. Replace `PRD_TECHNICAL.md` §1 only.
2. Re-derive the element list in `00_COVERAGE_MATRIX.md`.
3. Re-check this file for orphaned or newly uncovered elements.
4. Re-run the count checks in `00_COVERAGE_MATRIX.md` §Verification and `REQUIREMENTS.md` §5.
