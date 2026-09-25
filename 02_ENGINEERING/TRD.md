# Technical Requirements Document (SIH26236)

What the system is made of, why each component exists, and what technology each is built with.

---

## 1. System purpose

Turn a commodity description and a storage requirement into (a) a packaging **specification** expressed
as required barrier values, and (b) a ranked, explained shortlist of materials that meet it — or a
refusal naming what is missing.

## 2. Component breakdown

Five components. Each has one responsibility and a defined interface.

| # | Component | Responsibility | Depends on | Architecture ref |
|---|---|---|---|---|
| 1 | **Input validation** | Accept the ten parameters, enforce units and ranges, detect insufficiency | — | `ARCHITECTURE.md` §3 |
| 2 | **Requirement engine** | Compute required WVTR, OTR, CTR, OTR:CTR ratio, temperature-corrected film transmission, and the binding constraint | 1 | `PHYSICS_SPEC.md` |
| 3 | **Candidate engine** | Filter the material database by hard constraints; report eliminations | 1, 2 | `SELECTION_ALGORITHM_SPEC.md` §2 |
| 4 | **Ranking engine** | Normalize, run four MCDM methods, aggregate by DoM, compute sensitivity | 3 | `SELECTION_ALGORITHM_SPEC.md` §3–6 |
| 5 | **Response assembler** | Build the recommendation plus rationale and provenance; enforce the refusal contract | 2, 3, 4 | `API_CONTRACT.md` §§5–6 |

A sixth component exists only for respiring commodities:

| # | Component | Responsibility | Depends on |
|---|---|---|---|
| 6 | **MAP solver** | Coupled O₂/CO₂ mass balance, equilibrium composition, time to equilibrium, perforation design | 1, 2 |

**No component calls a language model.** `ADR/0007`.

## 3. Data interfaces

Three stores, one per kind of fact. Separated because their provenance requirements differ.

| Store | Holds | Key provenance rule |
|---|---|---|
| **Material property store** | Film properties: OTR, WVTR, CTR, thickness, seal temperature, mechanical, cost | Value + unit + method + conditions + source + entered_by/at (`PROVENANCE_POLICY.md` §5) |
| **Commodity store** | Commodity properties: moisture, fat, pH, respiration, critical a_w, critical moisture | Value + unit + source + basis (measured / literature / user-supplied) |
| **Parameter store** | Physical parameters: activation energies, the gas constant, STP conversion factors | Value + unit + source; changes here must invalidate cached results |

Detail: `DATA_MODEL.md`. Population: `DATA_ACQUISITION.md`.

## 4. Where machine learning belongs

The PS names machine learning as a technology. It is placed deliberately, in two slots, both *behind*
the deterministic core:

| Slot | What it does | Why here and not elsewhere |
|---|---|---|
| Parameter estimation | Estimate a commodity's respiration class or critical moisture from measurable proxies (composition, fat, pH) when the parameter itself is unknown | It estimates an **input**, and the estimate is returned labelled as an estimate with an uncertainty, so the user can overrule it |
| Property inference | Estimate a missing film property from related measured properties | Same rule: returned as an estimate with the model identified, never stored as a measured value |

**Prohibited:** any model that outputs a material name, a shelf life, or a barrier requirement. Those are
computed. A model that produced them would (a) be unverifiable, (b) fail NFR-02 because the user could
not recompute the answer, and (c) reintroduce exactly the "trust the machine" failure the PS complains
about. Rationale: `ADR/0001`, `ADR/0007`.

## 5. Technology choices

| Layer | Choice | Reason |
|---|---|---|
| Core computation | **Python** | Named in the PS. `numpy`/`scipy` for the MAP ODE integration and the MCDM linear algebra; `decimal`-free plain float64 with a stated rounding rule (NFR-07). |
| Data stores | **Relational (SQLite for single-machine, PostgreSQL for shared)** | The provenance requirement is a constraint problem: "no value without a source" is enforceable as a `NOT NULL` plus a foreign key, not as a code convention. `DATA_MODEL.md` §5. |
| API | **HTTP/JSON** | The interface to the Flutter client. Schema in `API_CONTRACT.md`. |
| Client | **Flutter** | Named in the PS. **Owned by the design half**; consumes the documented API only. |
| Estimation models | **scikit-learn**, small models, serialized with their training data hash | Only in the two slots in §4. Model artifact is versioned with the data it was trained on so an estimate can be traced. |
| Tests | **pytest**, with the validation targets as executable tests | `03_QUALITY/TEST_PLAN.md` |

### 5.1 Deliberate non-choices

| Not used | Reason |
|---|---|
| A vector database or embeddings | There is no retrieval problem here; the queries are numeric. |
| An LLM anywhere in the path | NFR-03. Prose can be generated for a user-facing summary **outside** the decision path, with the numbers injected as fixed strings, but no number may originate from it. |
| A microservice decomposition | One machine, one process, one database. A service mesh would add failure modes with no benefit at this scale. |
| Serverless functions | The MAP solver is CPU-bound and the response-time budget (NFR-10) is 2 s. |

## 6. Deployment

| Mode | Target | Notes |
|---|---|---|
| Demonstration | Single machine, local process, SQLite file | Must run with no network (NFR-11, NFR-14) |
| Institutional | One host, PostgreSQL, same process | Same code; only the connection string differs |

No cloud dependency is required for any function. The system reads no live external service at request
time — property and commodity data are loaded locally, which is what makes the offline requirement
satisfiable and the output reproducible.

## 7. Quality attributes

| Attribute | Target | Mechanism |
|---|---|---|
| Correctness | Every formula reproduces a published value | `VALIDATION_PLAN.md` as executable tests |
| Reproducibility | Same input + same data ⇒ same bytes | Pure functions, no clock or randomness in the decision path, explicit ordering, fixed float formatting |
| Auditability | Every returned number traceable to a source record | Provenance passthrough in the response assembler |
| Latency | ≤ 2 s per recommendation | Precomputed normalized criteria; MAP solve bounded by a fixed-step integrator with a documented tolerance |
| Operability | Runs from a cold start with no network | Local data load at boot |

## 8. Risks owned by engineering

| Risk | Mitigation |
|---|---|
| Rounding drift through the multi-step chain | Compute at double precision to the response boundary; state the rounding rule; test the chain end-to-end rather than only per function |
| Unit confusion between the two OTR conventions | `UNITS_AND_CONVENTIONS.md` is normative; the converters are the only permitted path between conventions and are unit-tested |
| Silently treating an estimate as a measurement | Estimates carry a distinct type in the schema and a distinct field in the response |
| The ODE solver producing a plausible-looking wrong equilibrium | Validate against measured values (V-6), not against the paper's predicted values alone |
| Cost data staleness | Cost rows carry an entry date and the response reports it |
