# Error and Refusal Specification (SIH26236)

**A refusal is a product feature here.** The problem statement's users are explicitly the people who
lack the technical knowledge the system requires as input. A system that papers over a missing
parameter with a plausible default is worse than useless to them, because they cannot tell the
difference between a computed answer and an invented one.

---

## 1. Principle

> Return the strongest statement the evidence supports, and when that statement is *"I cannot answer
> this without X"*, say exactly that and name X.

Three consequences:

1. **A refusal is a 200 response.** Insufficient input is a valid, informative outcome, not a transport
   failure (`API_CONTRACT.md` §5).
2. **A refusal carries partial results where any exist.** If the oxygen-limited path is computable while
   the moisture-limited path is not, the response says so and computes what it can.
3. **A refusal is actionable.** It states what would unblock the request, in the terms of the domain,
   not in the terms of the schema.

## 2. States

| State | Kind | Meaning |
|---|---|---|
| `R-01_OK` | success | Recommendation produced; all constraints evaluated on comparable conditions |
| `R-02_MISSING_PRODUCT_PARAMETER` | refusal | A commodity property required by the governing failure mode is absent and not estimable |
| `R-03_MISSING_RESPIRATION_DATA` | refusal | The commodity respires but no respiration parameters are held |
| `R-04_NO_CANDIDATE_MEETS_REQUIREMENT` | refusal | The requirement is computed correctly; no held material satisfies it |
| `R-05_INSUFFICIENT_PROPERTY_DATA` | refusal | Candidates exist but their property rows are absent at the required condition |
| `R-06_CONTRADICTORY_CONSTRAINTS` | refusal | Two supplied constraints cannot hold simultaneously |
| `R-07_INPUT_OUT_OF_RANGE` | error | A supplied value is outside its plausible range (FR-03) |
| `R-08_INPUT_MALFORMED` | error | A value lacks a unit, or is physically impossible (zero or negative area, mass, volume) (FR-02) |
| `R-09_PARAMETER_OUT_OF_VALIDITY` | error | A stored parameter or model would be applied outside its stated validity range |

`R-01` is a success. `R-02` to `R-06` are refusals: the request was well formed, the system genuinely
cannot answer it, and the answer it gives is the most useful true statement available. `R-07` to `R-09`
are errors: the request or the data is defective and the user should fix it, not rephrase it.

## 3. The refusal contract

Every `R-02` … `R-06` response must contain all five fields. A refusal missing any of them is a defect.

| Field | Content | Requirement |
|---|---|---|
| `missing[]` | Each absent or unusable item, with `parameter`, `why_needed`, `how_to_supply`, `would_unblock[]` | NFR-08 |
| `partial_results` | Whatever *is* computable, computed | §1 point 2 |
| `next_best_action` | The single most useful thing the user could do next | §1 point 3 |
| `evaluated` | What was checked and passed before the refusal | Auditability |
| `not_claimed` | What the system did **not** assume | §6 |

### Example of a good refusal versus a bad one

**Bad:**

```json
{ "error": "insufficient data" }
```

**Good:**

```json
{
  "status": "R-02_MISSING_PRODUCT_PARAMETER",
  "missing": [{
    "parameter": "moisture_critical",
    "why_needed": "for a dry, low-fat product the shelf life is limited by moisture gain, and the ceiling on film WVTR is set by how much moisture the product can absorb before quality fails",
    "how_to_supply": "a moisture sorption isotherm at the storage temperature gives the critical moisture content directly; alternatively a published value for this commodity",
    "would_unblock": ["HC-01", "moisture-limited shelf life"],
    "not_estimable_because": "no composition proxy in the held data predicts it for this commodity category"
  }],
  "partial_results": {
    "oxidation_path": { "computable": true, "needs": ["o2_tolerance_mg_per_kg"] }
  },
  "next_best_action": "supply moisture_critical, or supply an oxygen tolerance and switch to the oxygen-limited path",
  "evaluated": ["input ranges", "unit consistency", "commodity exists", "storage conditions"],
  "not_claimed": ["no default critical moisture content was substituted", "no property was estimated"]
}
```

## 4. State catalogue

### R-02 — MISSING_PRODUCT_PARAMETER

| Aspect | Detail |
|---|---|
| Triggers | `moisture_critical` absent (moisture-limited product); `o2_tolerance_mg_per_kg` absent (oxygen-sensitive product); `isotherm_slope` absent when Heiss–Eichner is the required model |
| Never acceptable | Substituting a default, a class average, or another commodity's value |
| May be supplied by | A sorption isotherm study; a literature value for the same commodity; the user's own measurement |
| Note carried in the response | For oxygen tolerance, the archived source is explicit that the value is product-specific and must be determined by sensory study (`FEASIBILITY_AND_LIMITS.md` L-3). The response quotes that rather than inventing a number. |

### R-03 — MISSING_RESPIRATION_DATA

| Aspect | Detail |
|---|---|
| Triggers | Commodity is flagged as respiring; no `RESPIRATION_RATE_*` or Michaelis–Menten parameters at the storage temperature |
| Permitted partial answer | A class-based default **only if** a graded source defines the class, and then returned with `basis: LITERATURE`, the class named, the source cited, and `W-ESTIMATED-INPUT` raised |
| Forbidden | Inventing a respiration rate from the commodity name |
| Where the gap is tracked | `OPEN_QUESTIONS.md` Q-02 — the commodity respiration table is the highest-value acquisition |

### R-04 — NO_CANDIDATE_MEETS_REQUIREMENT

| Aspect | Detail |
|---|---|
| Triggers | Every candidate in the material store fails at least one hard constraint |
| Required content | The computed requirement, the **nearest** candidate per failing constraint, and the margin |
| Why the margin matters | "PET is 6–10× too permeable for this requirement" teaches the user something;"no match found" teaches nothing |
| Sanity rule | If **no** held material passes, the system must also state that this may indicate a requirement that no single polymer can meet, in which case the answer is a laminate or a coated structure |
| Forbidden | Relaxing a hard constraint to produce a result |

### R-05 — INSUFFICIENT_PROPERTY_DATA

| Aspect | Detail |
|---|---|
| Triggers | A candidate exists but its transmission value is absent at (or correctable to) the required temperature and RH; or the would-be controlling layer's property row has `completeness: PARTIAL` (`SELECTION_ALGORITHM_SPEC.md` §7) |
| Required content | The specific missing rows: material × property × required condition |
| Related | `W-CROSS-CONDITION-COMPARISON` is the warning raised when a comparable-but-not-identical row exists; the system may answer under warning only for candidates that pass on that basis, and must label the margin indicative |

### R-06 — CONTRADICTORY_CONSTRAINTS

| Aspect | Detail |
|---|---|
| Examples | A WVTR ceiling from a crisp product combined with a WVTR floor from a respiring one in the same package; a shelf-life target longer than the product's own limiting mechanism permits; a frozen storage temperature with a material whose service range excludes it and no alternative in the store |
| Required content | Both constraints, their sources, and the fact that no material can satisfy both |
| Required behaviour | Do not pick one and proceed. Present the conflict; a user with a genuinely conflicting requirement needs to know that, not to be given the smaller half of it. |

### R-07 — INPUT_OUT_OF_RANGE

| Aspect | Detail |
|---|---|
| Triggers | Any input outside the plausibility range in `DATA_MODEL.md` §4 |
| Required content | The field, the supplied value, the accepted range, and the basis for the range |
| Note | These ranges are deliberately wide. They catch unit errors and typos, not unusual products. The response says so, so a legitimate outlier is not treated as an error. |

### R-08 — INPUT_MALFORMED

| Aspect | Detail |
|---|---|
| Triggers | A numeric input without a `unit`; a non-positive area, mass or free volume; an unparseable value |
| Required content | The field and the specific defect |
| Requirement | FR-02, NFR-09 — no implicit unit convention exists anywhere in the interface |

### R-09 — PARAMETER_OUT_OF_VALIDITY

| Aspect | Detail |
|---|---|
| Triggers | Applying an Arrhenius correction outside the temperature range it was fitted over; applying a sorption model outside its stated a_w range (the archived source gives explicit ranges: BET below 0.43, Smith above 0.6, GAB below 0.95, Oswin and Caurie below 0.98, Kühn below 0.75); applying a permeance relation to a thickness outside the measured set |
| Required content | The parameter or model, its validity range, and the value requested |
| Permitted alternative | Answer with the correction **disabled** and the uncorrected figure labelled, when that is more useful than refusing — but only with the limitation stated, never silently |

## 5. Warnings

Warnings accompany a successful response and are enumerated in `API_CONTRACT.md` §11. The two that
change how a result should be read:

| Warning | Effect on interpretation |
|---|---|
| `W-CROSS-CONDITION-COMPARISON` | The margin is indicative, not like-for-like — the same class of comparison shown to produce a 4.2× error in `UNITS_AND_CONVENTIONS.md` §5 |
| `W-ESTIMATED-INPUT` | The answer rests on a model output, not a measurement; the model and its interval are attached |

## 6. Anti-patterns — behaviours that are defects

| Anti-pattern | Why it is prohibited |
|---|---|
| Substituting a default for a missing commodity parameter | Produces a confident wrong answer for the exact user who cannot detect it |
| Returning a recommendation when a constraint could not be evaluated | Silently converts "unknown" into "passes" |
| Comparing values across different condition sets without the warning | A 4.2× error demonstrated on the most common polymer |
| Returning a material name without the rationale object | Indistinguishable from a datasheet lookup; discards the entire differentiator |
| Presenting the MAP target composition without the predicted composition | Conceals a known shortfall — the archived reference case misses its CO₂ target |
| Reporting the top pick without `survives_all_three` | Conceals that re-weighting changes the answer, which the archived study shows happens |
| Generating explanatory prose that contains a number | NFR-03; prose may quote a number injected as a fixed string, never produce one |
| Rounding inside the calculation chain | Accumulates error and breaks hand-reproducibility |
| Treating an estimate as a measurement anywhere in the response | Collapses the distinction the whole provenance design exists to preserve |
