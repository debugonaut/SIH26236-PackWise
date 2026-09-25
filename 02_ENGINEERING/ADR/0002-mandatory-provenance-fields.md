# ADR 0002 — Provenance fields are mandatory and enforced in the schema

**Status:** accepted · 2026-09-25

## Context

The system's entire claim is that a recommendation is derived from cited values rather than recalled by
analogy. That claim is only true if every value in the database can be traced to a source, a test
method and a condition set.

The natural way to implement this is a convention: "always record the method". Conventions of this kind
survive until the first hurried entry, and the failure is silent — a value with no method looks exactly
like a value with one until someone audits it.

`DATA_MODEL.md` §2 already shows the schema form. This record is about *why* the constraint lives in the
database rather than in code.

## Decision

`material_property` and `commodity_property` carry the following as **`NOT NULL` columns with SQL `CHECK`
constraints**, not as documentation:

| Field | Constraint |
|---|---|
| `source_id` | `NOT NULL`, foreign key to `source` |
| `method` | `NOT NULL` |
| `grade` | `NOT NULL`, one of A/B/C/D |
| `completeness` | `NOT NULL` |
| `temp_c`, `rh_pct`, `driving_force_basis` | required for `OTR`, `WVTR`, `CTR` by `CHECK` |
| `entered_by`, `entered_at` | `NOT NULL` |
| `basis` (commodity) | `NOT NULL`; `estimate_model_id` required when `basis = 'ESTIMATED'` |

Additionally:

- A property value cannot be **updated** without updating `entered_at` and `entered_by`; the update is
  recorded rather than overwriting silently.
- The query layer exposes a completeness view so a value's reliability is visible at the point of use,
  not only in an audit script.

## Consequences

**Good**

- A value without provenance is not merely discouraged; it cannot be inserted. Tests can assert this by
  attempting the insert.
- The rationale object (`API_CONTRACT.md` §6) can be populated mechanically, because every input already
  carries its identifiers.
- Independent values can be corrected individually without invalidating unrelated values, since each row
  owns its source.
- The database can answer "which values came from a grade-C source?" as a query, which is what keeps
  NFR-06 (secondary sources excluded from constraint evaluation) true rather than aspirational.

**Bad**

- Data entry is slower and must be done through a scripted ingest path rather than by hand-editing rows.
- The mandatory condition fields reject a source that reports a property without conditions — which is
  the intended behaviour, but it does mean some otherwise useful literature cannot be entered as a
  record-of-truth value. Such values go in as `CROSS_CHECK_ONLY`, which is a useful outcome rather than
  a loss.
- Bulk import of a legacy table requires deciding the `method` for every column; where the source states
  no method, the row is entered with `method = 'UNKNOWN'`, `completeness = 'CROSS_CHECK_ONLY'`, and a
  note. It is never promoted to a record-of-truth value.

## Alternatives rejected

| Alternative | Why rejected |
|---|---|
| Provenance as a code convention | Silent failure mode; no test can prove a rule is always followed |
| A free-text `notes` field for provenance | Not queryable; cannot support the "show me all grade-C values" query that NFR-06 needs |
| Single `provenance` JSON blob per row | Flexible but unconstrained — a `CHECK` on a JSON field cannot require a temperature for a transmission value |
| Source-level grade only, without per-value grade | `P06_AMETEK MOCON` is grade A for its arithmetic and a labelled assumption for its oxygen-tolerance figure. A single document-level grade cannot express that, and would either over- or under-claim. |

## Evidence

- `PROVENANCE_POLICY.md` §1, §3, §4 — the five rules and the grade definitions.
- `DATA_MODEL.md` §2 — the constraint statements.
- `UNITS_AND_CONVENTIONS.md` §5 — the 4.2× cross-source discrepancy that a mandatory condition set is
  the only defence against.
- `NFR-04`, `NFR-05`, `NFR-12` in `REQUIREMENTS.md`.
