# Architecture (SIH26236)

Five layers, one direction of data flow, and explicit refusal states. Written so a reviewer can trace
any returned number back to a stored record.

---

## 1. The five layers

```
┌──────────────────────────────────────────────────────────────────────┐
│ L5  PRESENTATION          owned by the design half                   │
│     Flutter client · map and card UI · consumes the HTTP API only     │
└───────────────────────────────▲──────────────────────────────────────┘
                                │  API_CONTRACT.md
┌───────────────────────────────┴──────────────────────────────────────┐
│ L4  RESPONSE ASSEMBLY                                                │
│     recommendation + rationale + provenance + refusal states          │
└───────────────────────────────▲──────────────────────────────────────┘
        ┌───────────────────────┼───────────────────────┐
┌───────┴────────┐   ┌──────────┴─────────┐   ┌─────────┴──────────┐
│ L3  SELECTION  │   │ L2b  MAP SOLVER    │   │ L2a  REQUIREMENT   │
│ filter · rank  │   │ equilibrium ·      │   │ WVTR · OTR · CTR   │
│ DoM · sensitivity│  │ t_eq · perforation │   │ binding constraint │
└───────▲────────┘   └──────────▲─────────┘   └─────────▲──────────┘
        └───────────────────────┼───────────────────────┘
┌───────────────────────────────┴──────────────────────────────────────┐
│ L1  DATA                                                             │
│ material properties · commodity properties · physical parameters      │
│ every row: value, unit, method, conditions, source, entered_by/at     │
└──────────────────────────────────────────────────────────────────────┘
```

**Direction of flow is upward only.** L1 never calls L2; L2 never calls L3. This is what makes each
layer testable in isolation and what makes a wrong answer attributable to a layer.

## 2. Why this decomposition

| Decision | Alternative rejected | Reason |
|---|---|---|
| Requirements computed before candidates are filtered | Filter candidates first, then check each one | Computing the requirement first produces a *specification* the user can take to any supplier. Filter-first only produces a shortlist from the films we happen to hold. |
| Physics separated from selection | One scoring function over everything | The physics produces a hard number with a right answer; the selection produces a preference ranking. Conflating them makes it impossible to say which part was wrong. |
| MAP as a peer of the requirement engine, not a step after it | Compute barrier, then special-case produce | For respiring produce the barrier requirement *is* the respiration-package solution; they are the same calculation. Splitting them would duplicate the mass balance. |
| Refusal as a first-class outcome | Return the best available guess with a low-confidence flag | A flagged guess is still a guess, and the PS's users are the ones least able to discount it. See §6. |

## 3. L1 — Data layer contracts

| Entity | Read by | Must provide |
|---|---|---|
| `material_property` | L2a, L3 | value, unit, conditions, method, source_id, grade, completeness |
| `material` | L3 | family, name, layers-compatible, recyclability class, cost row |
| `commodity_property` | L2a, L2b | value, unit, basis (measured/literature/estimate), source_id |
| `physical_parameter` | L2a, L2b | value, unit, source_id, validity range |
| `source` | L4 | citation, grade, locator, retrieved_at, sha256 where archived |

No layer may hold a numeric constant in code that belongs in `physical_parameter`. The gas constant,
the STP molar volume, the Arrhenius activation energies and the ambient O₂ fraction are all rows, not
literals, because each of them appears in a formula a reviewer will check.

## 4. L2a — Requirement engine

Order of operations, and why:

| Step | Operation | Output | Rule |
|---|---|---|---|
| 1 | Determine the failure mode that governs | moisture-gain / moisture-loss / oxidation | If more than one can bind, all are computed and the tightest is reported as binding |
| 2 | Standardise conditions | all properties expressed at the storage temperature and RH | Refuse if a required property has no value at or near that condition and cannot be corrected |
| 3 | Compute the requirement | required WVTR, OTR, CTR, OTR:CTR | Inversion of the shelf-life relation, not a table lookup |
| 4 | Attach provenance | each intermediate value carries its inputs | Enables the hand-recomputation promised by NFR-02 |

Full mathematics: `PHYSICS_SPEC.md`.

## 5. L2b — MAP solver

| Step | Operation |
|---|---|
| 1 | Select the respiration model and its temperature-corrected parameters |
| 2 | Integrate the coupled O₂/CO₂ mass balance to equilibrium |
| 3 | Compare the predicted equilibrium against the target composition |
| 4 | Report both — never the target alone |
| 5 | Solve for the film area, or the perforation area, that moves the equilibrium to target |
| 6 | Report the predicted time to equilibrium |

The reason step 4 is mandatory: the archived reference case targets 5 % O₂ / 4 % CO₂ and *predicts*
4.97 % / 2.91 % and *measures* 5.20 % / 3.34 % at 10 °C. Reporting only the target would hide the fact
that the CO₂ target is not reached. Reproducing both is the validation.

## 6. L4 — Refusal states

The system returns one of six outcomes. Four are refusals, and each names what is missing.

| State | Meaning | Returned with |
|---|---|---|
| **R-01 OK** | Recommendation produced, all constraints evaluated | Full rationale |
| **R-02 MISSING_PRODUCT_PARAMETER** | Critical moisture content or oxygen tolerance unknown and not estimable | The parameter named, and what would supply it (sorption isotherm study; sensory study) |
| **R-03 MISSING_RESPRIRATION_DATA** | Commodity respires but no respiration parameters are held | The commodity named; a class-based default offered **only** if a graded table source exists, and disclosed as a class default |
| **R-04 NO_CANDIDATE_MEETS_REQUIREMENT** | The requirement is correct but no held material satisfies it | The requirement, the closest candidate, and the constraint it fails |
| **R-05 INSUFFICIENT_PROPERTY_DATA** | Candidates exist but their property rows are incomplete at the required condition | The missing property rows |
| **R-06 CONTRADICTORY_CONSTRAINTS** | Two supplied constraints cannot both hold | Both constraints |

Detail, including response shape: `ERROR_AND_REFUSAL_SPEC.md`.

## 7. Determinism

| Source of nondeterminism | Treatment |
|---|---|
| Dictionary / set iteration order | Sorted keys at every boundary |
| Floating-point formatting | One formatting function, one rounding rule, applied only at L4 |
| Database row order | Every query has an explicit deterministic `ORDER BY` |
| Clock | Read once at entry, used only for the `evaluated_at` field; never inside a calculation |
| Randomness | None. The DoM aggregation is a weighted count, not a Monte Carlo estimate. |
| Model inference | Models are deterministic given a serialized artifact; the artifact hash is returned with any estimate |

## 8. What the architecture deliberately does not do

| Not done | Reason |
|---|---|
| Store or learn from user requests | Would create a second, unreviewed data source that could influence a recommendation |
| Fetch prices or market data at request time | Reproducibility; NFR-01 and NFR-11 |
| Generate prose that contains numbers | NFR-03 |
| Return a single "best" material with no alternatives | Hides the sensitivity that the archived study shows is material (a 14.1 % weight change reorders the ranking) |
| Cache across differing database state | A cached answer computed under different data is not reproducible |
