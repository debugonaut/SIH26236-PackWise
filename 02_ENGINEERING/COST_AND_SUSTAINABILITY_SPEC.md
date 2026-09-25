# Cost and Sustainability Specification (SIH26236)

Covers optional features F-02, F-03 and F-05 from the problem statement. **Both are treated as
criteria with a stated basis, never as assessments.** Neither is an LCA and neither is a price quote.

---

## 1. Position on the two features

| Feature | What the system does | What it explicitly does not do |
|---|---|---|
| Cost optimization | Computes the function-versus-cost frontier across the candidate set, using costs the user or a dated source supplies | Fetch live prices, quote a supplier, or claim a price is current |
| Sustainability analysis | Reports a family-level, sourced recyclability class and biodegradability rating, and lets the user filter and weight by it | Perform a life-cycle assessment, quantify emissions, or make an environmental claim |

The discipline is the same one applied to accuracy (`PROVENANCE_POLICY.md` §7): report what was
computed and what its basis is; do not report a category of result the evidence cannot support.

## 2. Sustainability scoring

### 2.1 Data basis

| Attribute | Source of the scale | Values |
|---|---|---|
| Biodegradability rating | `P01_Sanyang_Sapuan_2015` — a five-point qualitative grading of biobased polymers | Excellent = 5 · Very good = 4 · Good = 3 · Fair = 2 · Poor = 1 |
| Recyclability class | **No archived source.** Requires a companion standard or policy reference | `RECYCLABLE_MONO_MATERIAL` · `RECYCLABLE_MULTI_MATERIAL_CAVEAT` · `NOT_CURRENTLY_RECYCLED` · `UNKNOWN` |

`UNKNOWN` is a valid and expected value for the recyclability column, and it must not be silently
treated as low.

### 2.2 The multi-material caveat

The highest-barrier structures the system will often recommend are laminates of incompatible polymers
(for example a BOPP/PVC or PET/Al/PE construction). These are frequently **not** recyclable in a
single-material stream, which means the best-performing answer and the most recyclable answer are
usually different materials. The system must surface that tension rather than resolve it silently:

```
"the top-ranked structure on barrier performance is a multi-material laminate;
 its recyclability class is RECYCLABLE_MULTI_MATERIAL_CAVEAT, while the second-ranked
 mono-material option meets the requirement with a <x>× higher WVTR margin"
```

### 2.3 Scoring behaviour

| Behaviour | Rule |
|---|---|
| Filtering | `sustainability_min_rating` (request field) removes candidates below the threshold and reports each removal in the elimination list, like any hard constraint |
| Weighting | Recyclability and biodegradability are criteria with weights under the selected weighting scheme (`SELECTION_ALGORITHM_SPEC.md` §4–§5) |
| Disclosure | Any sustainability value returned carries its scale's source and the word *family-level* |
| Sensitivity | Sustainability criteria participate in the sensitivity analysis, so the response can say whether a weight change on recyclability would change the pick |

### 2.4 What the system must never output

| Prohibited | Because |
|---|---|
| "eco-friendly" applied to a specific material without a stated basis | The term has no single definition; used bare it is marketing |
| A carbon footprint or any emission figure | No inventory data is held |
| A recyclability claim for a laminate as if it were mono-material | The caveat in §2.2 exists precisely because that inference is usually wrong |
| A sustainability score presented as the basis for the recommendation while the barrier requirement was the binding constraint | Misattributes which constraint decided the answer |

## 3. Cost optimization

### 3.1 Cost data model

| Field | Rule |
|---|---|
| `cost_per_kg` | Value in a stated currency |
| `currency` | ISO code |
| `basis` | `USER_SUPPLIED` \| `SUPPLIER_QUOTATION` \| `PUBLISHED_REFERENCE` |
| `entry_date` | Required. A cost without a date is not a number (NFR-09) |
| `quantity_break` | Optional; price per kg at a stated volume |
| `source_id` | Required unless `USER_SUPPLIED` |

Cost is treated as a **non-beneficial criterion** (lower is better) throughout, matching the archived
MCDM study's definition (`P03_Mahajan_2023` Table 1).

### 3.2 The frontier, not the cheapest

The useful question is not "what is cheapest" but "what does each increment of barrier cost". The
system computes, over the candidates that pass the hard constraints:

| Step | Computation |
|---|---|
| 1 | Per-unit-package cost, using fill mass and structure mass per package: `cost_package ≈ mass_per_package × cost_per_kg` |
| 2 | For each candidate, the parameter that measures how far it exceeds the requirement — for example `WVTR_film / WVTR_required` |
| 3 | Sort by cost; walk the list and mark each candidate that is **Pareto-dominant** (no other candidate is both cheaper and closer to the requirement) |
| 4 | Report the frontier: the trade-off, with the knee identified where the marginal cost of further barrier improvement jumps |

The output is a frontier with the requirement marked on it, so the user sees where their specification
sits relative to what the market offers. That is more decision-useful than a single cheapest option, and
it is more honest: it does not require the system to know which of cost or barrier the user actually
values.

### 3.3 Cost warnings and limits

| Condition | Response |
|---|---|
| Cost older than 180 days | `W-COST-STALE` |
| Cost basis `USER_SUPPLIED` | Labelled as such; excluded from any claim about the market |
| Missing cost for a candidate | Candidate remains in the ranking with cost **excluded** from its criteria, and the fact is stated — not treated as zero cost |
| All costs missing | The cost criterion is dropped from the run, and the response says the ranking is cost-blind |

Treating a missing cost as zero is prohibited: it would make every candidate with no price data look
cheapest, which inverts the meaning of the criterion.

## 4. Combined output

```json
"cost_and_sustainability": {
  "cost_basis": { "currency": "INR", "entry_date": "2026-09-20", "basis": "SUPPLIER_QUOTATION" },
  "candidates": [
    { "material_id": "LDPE", "cost_per_package": 1.42, "cost_per_kg": 148.0,
      "barrier_margin": 1.0, "pareto_dominant": true,
      "recyclability": "RECYCLABLE_MONO_MATERIAL", "biodegradability_rating": 1,
      "sustainability_source": "P01" }
  ],
  "frontier": ["LDPE", "METALLIZED_BOPP", "AL_FOIL_LAMINATE"],
  "knee": "METALLIZED_BOPP",
  "caveats": [
    "costs are user- or supplier-supplied and dated, not live market prices",
    "sustainability values are family-level ratings from a single study, not a life-cycle assessment",
    "the highest-barrier structure on the frontier is a multi-material laminate with a recyclability caveat"
  ]
}
```

## 5. Why these features are worth building

They are the three places where the system can say something the user could not get from a datasheet
search:

1. **The multi-material tension** — barrier and recyclability pull in opposite directions, and that is a
   real design decision the tool can expose.
2. **The barrier-versus-cost frontier with the requirement drawn on it** — turns "what should I buy"
   into "what am I paying for the last factor of two of barrier".
3. **The sensitivity on both criteria** — if the recommendation flips when recyclability's weight moves,
   that is worth knowing before specifying a structure, and it is exactly the behaviour the archived
   study found on the barrier criterion.

**None of the three requires inventing any data.** Each is a computation over values that already carry
sources.
