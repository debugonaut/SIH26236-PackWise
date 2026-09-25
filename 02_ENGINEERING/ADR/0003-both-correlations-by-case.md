# ADR 0003 — Use both shelf-life correlations, selected by case, not one of them

**Status:** accepted · 2026-09-25

## Context

Two relationships are available for shelf-life-limited packaging, and they are **not interchangeable**:

| | `P06_AMETEK_MOCON` correlation | `R03_Gichau_2020` Heiss–Eichner model |
|---|---|---|
| Governs | oxygen uptake | moisture gain |
| Driving force | assumed **constant** — the product consumes ingressed O₂ immediately so none accumulates | declines as the product approaches equilibrium |
| Accounts for the sorption isotherm? | no | yes — the isotherm slope `S` between `X_e` and `X_c` appears explicitly |
| Accounts for the equilibrium the product can reach? | no | yes — via `X_e` |
| Output | a shelf-life estimate under stated assumptions | a time to reach the critical moisture content |
| Conditions required | mass, O₂ tolerance, film OTR, area | mass, `X_i`, `X_c`, `X_e`, `S`, package permeability, area, vapour pressure |

A single implementation of one of them would be wrong for half the products the problem statement names.
Choosing only the OTR correlation makes crisp products, flour, spices and powders unsupported — which is
most of the dry-goods market the PS's small producers operate in. Choosing only the isotherm model makes
oxygen-sensitive products unsupported, and it is also input-hungry in a way that produces more refusals.

## Decision

Implement **both**, and select by the product's governing failure mode, which is determined from the
inputs (principally oil/fat content and initial moisture) and reported as the **binding constraint**
(FR-08).

| Product character | Model used |
|---|---|
| High fat/oil, oxygen-sensitive | MOCON correlation (§2.1 of `PHYSICS_SPEC.md`) |
| Dry, crisp, low fat | Heiss–Eichner (§2.3) for time-to-critical, and the mass-balance ceiling (§2.2) as the fast bound |
| Fresh produce | neither alone — the MAP system (§3.3) |
| Both mechanisms plausible | compute both, report the tighter requirement as binding and the other alongside |

**Additional requirement:** whenever the MOCON correlation is used, the response states the constant-
driving-force assumption and the fact that oxidation is assumed to be the only end-of-shelf-life reason.
Whenever Heiss–Eichner is used, the response states that the isotherm is assumed linear between `X_e`
and `X_c`.

## Consequences

**Good**

- Both major product classes in the problem statement are supported with a model that actually applies to
  them.
- The two models act as cross-checks: for a dry low-fat product, the simple ceiling from §2.2 and the
  isotherm-based time from §2.3 should be consistent in direction. A gross disagreement between them
  indicates a data-entry error rather than a physical result, and is a useful internal check.
- The binding-constraint output becomes meaningful: it names *which* mechanism decides the answer, which
  is the single most instructive fact in a recommendation for a non-specialist.

**Bad**

- Two code paths, two sets of assumptions, two sets of validation targets.
- More refusals, because Heiss–Eichner needs two moisture contents and an isotherm slope. This is
  accepted: `PROVENANCE_POLICY.md` §1 rule 5 makes absence a recorded state, and `R-02` exists
  precisely for this.
- The isotherm model's printed grouping carries extraction artefacts and must be confirmed against the
  source PDF before implementation (`OPEN_QUESTIONS.md` Q-01). Until then the mass-balance ceiling is the
  only moisture path.

## Alternatives rejected

| Alternative | Why rejected |
|---|---|
| Implement only the OTR correlation | Leaves dry products — the majority of the PS's small-producer market — unmodelled, and the correlation's constant-driving-force assumption is explicitly invalid for a product that does not consume O₂ immediately |
| Implement only the isotherm model | Oxygen-sensitive products unmodelled; also far more input-hungry, producing refusals where an answer was available |
| Fit one empirical model to both | Would require a labelled dataset that does not exist, and would discard two published methods in favour of an unreproducible curve |
| Let the user choose the model | The user is explicitly the person without the expertise to choose (`PRD_TECHNICAL.md` §3). The system selects and *states* the selection; the user may override it in `options`. |

## Evidence

- `P06_AMETEK_MOCON` TN-PPS-5010 — assumptions block, three worked examples, and the explicit statement
  that the product consumes ingressed O₂ immediately.
- `R03_Gichau_2020` — critical moisture 7.5 % at a_w 0.6, six sorption models with stated a_w ranges,
  and the Heiss–Eichner model with 1 423 days at 25 °C as the reference value.
- `PHYSICS_SPEC.md` §2 — both relationships with variables and worked examples.
- `VALIDATION_PLAN.md` V-1, V-2, V-3.
