# ADR 0007 — Deterministic outputs; no language model in the decision path

**Status:** accepted · 2026-09-25

## Context

The system's claim is that a recommendation is *derived and checkable*. Two properties must hold for
that claim to be true:

1. **Reproducibility** — the same inputs and the same data produce the same output, so a user can re-run
   and an auditor can re-derive (`NFR-01`, `NFR-02`).
2. **No number from an unverifiable source** — every returned number comes from a stored value or a
   stated formula (`PROVENANCE_POLICY.md` §1).

A language model in the calculation path breaks both. Its output is not a function of the inputs alone,
it cannot be recomputed by hand, and any number it emits has no provenance record behind it. The failure
is subtle rather than obvious: a model asked to *"summarise this recommendation"* can silently change
"0.5085 rounded to 0.51" into "about 0.5", and the user has no way to detect the shift.

At the same time, the problem statement names machine learning as a technology and describes the system
as AI-powered. Something must be learned, or the PS's technology clause is unmet.

## Decision

**Determinism in the decision path, learning confined to parameter estimation behind it.**

| Zone | Contents | Rules |
|---|---|---|
| **Decision path** (deterministic) | Input validation · requirement computation · constraint filtering · normalization · four MCDM methods · DoM · sensitivity · structure assembly | Pure functions. No clock, no randomness, no network, no model. Sorted iteration at every boundary. One rounding function, at the response boundary only. |
| **Estimation slots** (learned) | Commodity parameter estimation from composition proxies; film property inference from related measured properties | Deterministic given a serialized artifact; the artifact hash and training-data hash are returned with the estimate; the output is an **input**, labelled `basis: ESTIMATED` with an interval |
| **Presentation prose** (free) | Explanatory text for a human | May be generated **only outside** the decision path, and **only** by injecting numbers as fixed strings produced by the decision path. A number may never be produced by generated text. |

Additional rules:

- `database_state` (a hash) is returned with every response so a client can detect that the data moved.
- A formula change that alters a returned number is a major version bump and is recorded
  (`API_CONTRACT.md` §13).
- Any component that cannot be made deterministic is either removed or moved behind a labelled
  `ESTIMATED` result.

## Consequences

**Good**

- Reproduction is exact: the client can recompute, and `VALIDATION_PLAN.md`'s targets can be asserted as
  equality tests rather than tolerance tests (where the source's own rounding permits).
- Every number stays traceable through the rationale chain to a source row.
- Auditing is mechanical, because there is no step of "the system decided".
- Failure attribution is possible: a wrong answer belongs to a layer, and layers are independently
  testable (`ARCHITECTURE.md` §2).
- The PS's machine-learning clause is genuinely satisfied, in two slots where learning does something the
  rules cannot: filling a parameter gap with a labelled estimate.

**Bad**

- Generated summaries cannot be as fluent as a model's, because they are assembled from a fixed string
  set with injected numbers. Accepted: the client is responsible for presentation, and the API contract
  delivers structured data downstream, so there is little prose in the system at all.
- Estimation requires its own validation and a registered model artifact, which is more work than calling
  an API. Accepted: it is what makes an estimate traceable.
- Determinism constrains future features. Any proposal introducing a stochastic step — sampling,
  a Monte Carlo interval estimate, a learned ranker — must come back through this ADR.

## Alternatives rejected

| Alternative | Why rejected |
|---|---|
| LLM generates the recommendation text including numbers | Numbers would have no provenance; breaks NFR-02 and `PROVENANCE_POLICY.md` §1 |
| LLM as a "reasoning layer" over computed values | Its output is not a function of the inputs, so the response is not reproducible, and any inconsistency is undetectable |
| A learned ranker replacing the MCDM step | Would discard a published method with a published sensitivity analysis in favour of an unreproducible one, and would remove the ability to answer "which criterion decides this" |
| Probabilistic parameter estimation with a sampled interval | Introduces nondeterminism for no benefit; the interval can be reported analytically from the model's residual distribution |
| Skip machine learning entirely | Leaves the PS's technology clause unmet and forgoes the one slot where estimation is genuinely useful |

## Evidence

- `TRD.md` §4, §5.1 — the two estimation slots and the deliberate non-choices.
- `ARCHITECTURE.md` §7 — the enumeration of nondeterminism sources and their treatments.
- `PROVENANCE_POLICY.md` §5 — the traceability chain and the test that a reader can walk it.
- `NFR-01`, `NFR-02`, `NFR-03` in `REQUIREMENTS.md`, demonstrated by `AC-18`.
