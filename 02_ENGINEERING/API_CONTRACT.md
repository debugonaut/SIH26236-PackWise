# API Contract (SIH26236)

**This document is the interface between the technical half of the project and the design half.** It
defines what data crosses the boundary and nothing about how it is presented. No layout, component,
colour or visual asset is specified here.

---

## 1. Scope

| In this document | Not in this document |
|---|---|
| Endpoints, methods, request and response schemas | Screens, navigation, layout |
| Field names, types, units, enumerations | Component structure, design system |
| Error and refusal contracts | Copy and tone of user-facing text |
| Provenance and rationale payloads | Visualisation choices |

## 2. Transport

HTTP/JSON over the institution's network or localhost. UTF-8. No authentication in the first release
(single-machine and demonstration deployment); the contract reserves an `X-Client-Id` header for a later
per-user attribution requirement.

| Property | Value |
|---|---|
| Base path | `/api/v1` |
| Content type | `application/json; charset=utf-8` |
| Time | ISO-8601 with timezone |
| Numbers | JSON numbers; **units are always a separate field, never encoded in the key or a string** |

## 3. Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Liveness and database-state hash |
| `GET` | `/commodities` | List commodities with per-commodity completeness (NFR-13) |
| `GET` | `/commodities/{id}` | One commodity with all known properties and each one's basis |
| `GET` | `/materials` | List materials with family, completeness, and available properties |
| `POST` | `/requirement` | Compute the barrier requirement only, without ranking |
| `POST` | `/recommend` | The full pipeline: validate → requirement → filter → rank → structure |
| `POST` | `/map/solve` | Passive-MAP equilibrium solve and perforation design, produce only |
| `GET` | `/provenance/{source_id}` | The source record behind any value returned elsewhere |
| `GET` | `/trace/{recommendation_id}` | The traceability payload for a previous recommendation |

`/requirement` and `/recommend` are separated deliberately: the requirement is the durable, transferable
output, and a user may want it without a shortlist.

## 4. Request schema — `POST /recommend`

Every numeric input is an object carrying `value` and `unit`. A bare number is a validation error
(FR-02, NFR-09).

```json
{
  "commodity": {
    "id": "guava",
    "or_overrides": {
      "moisture_initial":   { "value": 82.0, "unit": "%wb" },
      "moisture_critical":  { "value": 88.0, "unit": "%wb" },
      "fat_pct":            { "value": 0.6,  "unit": "%" },
      "ph":                 { "value": 4.1,  "unit": "pH" }
    }
  },
  "requirement": {
    "shelf_life":          { "value": 21,  "unit": "day" },
    "storage_temperature": { "value": 10,  "unit": "degC" },
    "relative_humidity":   { "value": 90,  "unit": "%" },
    "storage_type":        "chilled",
    "transport_conditions": "road_secondary"
  },
  "package": {
    "fill_weight":         { "value": 1.00, "unit": "kg" },
    "permeable_area":      { "value": 0.0722, "unit": "m2" },
    "free_volume":         { "value": 618, "unit": "cm3" }
  },
  "preferences": {
    "prioritise": "barrier",
    "allow_perforation": true,
    "sustainability_min_rating": 3
  },
  "options": { "include_eliminations": true, "include_sensitivity": true }
}
```

Field notes:

| Field | Required | Notes |
|---|---|---|
| `commodity.id` | yes | One of the commodity list |
| `commodity.or_overrides` | no | Highest precedence after user-supplied values; recorded as `basis: USER_SUPPLIED` |
| `requirement.storage_type` | yes | `ambient` \| `chilled` \| `frozen` (I-10) |
| `requirement.transport_conditions` | no | Enumerated; maps to mechanical thresholds (I-09) |
| `package.*` | conditionally | Required for the moisture-limited and MAP paths; optional for the oxygen-limited path if `permeable_area` is supplied |
| `preferences.allow_perforation` | no | Defaults true for produce, false otherwise |

## 5. Response envelope

```json
{
  "status": "R-01_OK",
  "evaluated_at": "2026-09-25T13:04:11+05:30",
  "database_state": "sha256:…",
  "units_policy": "SIH26236/UNITS_AND_CONVENTIONS.md@2026-09-25",
  "requirement": { },
  "candidates": { },
  "ranking": { },
  "sensitivity": { },
  "recommendation": { },
  "refusal": null,
  "warnings": [ ]
}
```

`status` is one of the six outcomes in `ERROR_AND_REFUSAL_SPEC.md`. **A refusal returns HTTP 200 with
`status` set and `refusal` populated** — an insufficient-input condition is a valid, informative answer,
not a transport error. HTTP error codes are reserved for malformed requests and server faults.

## 6. The rationale object

This is the field the design half should build around, because it is what makes the tool different from
a datasheet search.

```json
"requirement": {
  "binding_constraint": "MOISTURE_GAIN",
  "wvtr_required":  { "value": 0.51, "unit": "g/(m2.day)", "direction": "ceiling", "significant_figures": 2 },
  "otr_required":   { "value": 0.96, "unit": "cm3/(m2.day)", "basis": "100PCT_O2", "direction": "ceiling" },
  "conditions":     { "temp_c": 10, "rh_pct": 90 },
  "derivation": {
    "formula_id": "PHYSICS_SPEC§2.2",
    "inputs": [
      { "name": "product_mass",  "value": 200.0, "unit": "g",    "provenance": "request" },
      { "name": "moisture_initial","value": 0.02, "unit": "g/g",  "provenance": "USER_SUPPLIED" },
      { "name": "moisture_critical","value": 0.04,"unit": "g/g",  "provenance": "LITERATURE", "source_id": "R03" },
      { "name": "area",          "value": 0.0437,"unit": "m2",   "provenance": "request" },
      { "name": "shelf_life",    "value": 180,   "unit": "day",  "provenance": "request" }
    ],
    "result": { "value": 0.5085, "unit": "g/(m2.day)", "rounded_to_returned": 0.51 },
    "assumptions": ["DIRECTIONAL_MOISTURE_GAIN_ONLY", "ISOTHERM_SLOPE_NOT_APPLIED"]
  }
}
```

**Rule for the client:** display `derivation.inputs` and `derivation.result` together with
`value`. The point of the tool is that the user can recompute the answer, and a UI that shows only
`0.51` throws away the reason the number is trustworthy.

## 7. Candidate and ranking payload

```json
"candidates": {
  "evaluated": 42,
  "survived": 6,
  "eliminated": [
    { "material_id": "PET", "family": "PET", "constraint": "HC-01_WVTR_CEILING",
      "required": { "value": 0.56, "unit": "g/(m2.day)" },
      "actual":   { "value": 3.5,  "unit": "g/(m2.day)", "temp_c": 38, "rh_pct": 90, "source_id": "S-07" },
      "margin": "6.3x too permeable", "conditions_comparable": false,
      "note": "actual measured at 38C/90%RH; required at 10C/90%RH - margin is indicative" }
  ]
},
"ranking": {
  "wsm":    [ { "material_id": "LDPE", "score": 0.71 } ],
  "wpm":    [ { "material_id": "LDPE", "score": 0.68 } ],
  "waspas": [ { "material_id": "LDPE", "score": 0.695 } ],
  "topsis": [ { "material_id": "LDPE", "score": 0.58 } ],
  "aggregated": [ { "material_id": "LDPE", "dom": 0.83, "ranks": { "wsm": 1, "wpm": 1, "waspas": 1, "topsis": 2 } } ]
}
```

Two fields deserve attention:

- **`conditions_comparable`** — when a candidate's stored value was measured at different conditions
  from the requirement, the comparison is flagged. The margin is then labelled indicative, because
  `UNITS_AND_CONVENTIONS.md` §5 shows how large the resulting error can be. **The system must never
  present a cross-condition comparison as a like-for-like one.**
- **`ranks`** — the per-method ranks are returned alongside the aggregate so a dissenting method is
  visible. The archived study's own result shows a method dissenting (TOPSIS ranks PHB first while the
  other three rank PLA first), so concealing it would be misrepresenting the method.

## 8. Sensitivity payload

```json
"sensitivity": {
  "most_critical_criterion": "WVPR",
  "criticality_degree_pct": 14.1,
  "scc_order": ["WVPR","cost","elongation_break","tensile_strength","OPR","melting_temperature","tensile_modulus"],
  "rank_survival": {
    "ew_pc": "PLA", "entropy": "PLA", "critic": "PHB",
    "survives_all_three": false,
    "note": "top pick changes under CRITIC weighting"
  }
}
```

A recommendation whose top pick does not survive re-weighting is still returned, but
`survives_all_three: false` must be surfaced. It is the single most decision-relevant fact about the
result.

## 9. Recommendation payload

```json
"recommendation": {
  "structure": {
    "name": "BOPP 45um / PVC 25um (LFR-3 analogue)",
    "is_laminate": true,
    "perforated": false,
    "layers": [
      { "position": 1, "role": "OUTER", "family": "BOPP", "thickness_um": 45,
        "permeance": 25.7, "unit": "cm3/(m2.h.deltaC)", "resistance_share": 0.72,
        "source_id": "P02" },
      { "position": 2, "role": "SEAL",  "family": "PVC",  "thickness_um": 25,
        "permeance": 650.9, "unit": "cm3/(m2.h.deltaC)", "resistance_share": 0.28,
        "source_id": "P02" }
    ],
    "controlling_layer": 1,
    "predicted_values": { "wvtr": 4.91, "otr_at_conditions": 129.0 },
    "predicted_conditions": { "temp_c": 10, "rh_pct": 90 }
  },
  "confidence_notes": [
    "Actual film values are published measurements at stated conditions, not measurements of your supplied film.",
    "Thickness tolerance of the controlling layer moves the requirement by approximately 9% per 10% gauge variation."
  ]
}
```

## 10. Refusal payload

```json
{
  "status": "R-02_MISSING_PRODUCT_PARAMETER",
  "requirement": null,
  "refusal": {
    "missing": [
      { "parameter": "moisture_critical", "why_needed": "governs the moisture-gain ceiling for a dry product",
        "how_to_supply": "a moisture sorption isotherm study at the storage temperature, or a literature value for this commodity",
        "would_unblock": ["HC-01", "moisture-limited shelf life"] }
    ],
    "partial_results": { "oxidation_path": { "computable": true, "note": "oxygen-limited shelf life can be computed if an oxygen tolerance is supplied" } },
    "next_best_action": "supply moisture_critical, or switch the target to the oxygen-limited path"
  }
}
```

**Contractual requirement:** `refusal.missing[].how_to_supply` must be actionable. The PS names
small producers, farmers and startups as the users least able to infer what to do — a refusal that only
says "insufficient data" fails the requirement it exists for (NFR-08).

## 11. Warnings

Non-fatal conditions, returned even on `R-01_OK`:

| Code | Meaning |
|---|---|
| `W-CROSS-CONDITION-COMPARISON` | A candidate value was measured at conditions different from the requirement |
| `W-EXTRAPOLATED` | A temperature correction was extrapolated beyond the fitted range |
| `W-ESTIMATED-INPUT` | An input was supplied by a model rather than measured; the model and its interval are attached |
| `W-LOW-COMPLETENESS` | A property row used in the answer has `completeness: PARTIAL` |
| `W-HIGH-BARRIER-PINHOLE` | The recommended barrier exceeds ~1 g·m⁻²·day⁻¹, where a single pinhole can dominate (limit L-5) |
| `W-COST-STALE` | A cost value is older than 180 days |
| `W-NO-HUMIDITY-MODEL` | OTR was required at an RH where no measured value exists and humidity dependence is not modelled |

## 12. User profiles at the API level

The four groups the PS names differ in what they can supply, which determines the refusal state they
will most often hit (`PRD_TECHNICAL.md` §3):

| Profile | Typical request | Likely status | Why the contract handles it |
|---|---|---|---|
| Industry / startup | full parameters, cold-chain spec | `R-01_OK` | standard path |
| Farmer / FPO | commodity, temperature, shelf life | `R-03` if respiration data is absent | a class-based default may be offered **only** if a graded source exists for the class, and it is returned as `basis: LITERATURE` with the source |
| Researcher | full parameters plus overrides | `R-01_OK` with `derivation` | the derivation is the product for this user |
| Converter / supplier | film data entry, structure design | `R-01_OK` or `R-05` | `R-05` names the missing property rows and their required conditions |

## 13. Versioning and compatibility

| Rule | Reason |
|---|---|
| The response is additive-only within a major version | The design half builds against it |
| Removing or renaming a field requires a major version bump | Same |
| New `warnings` codes may be added in a minor version | The client must ignore unknown codes |
| Any change to a formula that changes a returned number bumps the major version and is recorded | A number that silently changes is worse than an API break, because nobody notices |
| `derivation.formula_id` names the section of `PHYSICS_SPEC.md` | So a returned number can always be traced to the formula that produced it, even across versions |
