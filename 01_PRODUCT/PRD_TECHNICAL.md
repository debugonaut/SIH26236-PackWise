# PRD — Technical Product Requirements (SIH26236)

**Scope of this document:** the problem, the users, the functional scope, and the boundary of what is
being built. UI, UX and visual design are out of scope and owned by the design half of the team.

---

## 1. The problem statement, verbatim

**Provenance:** supplied by the team on 2026-09-25. No portal URL, retrieval timestamp or content hash
accompany it. Treated as **PROVISIONAL** — see `README.md` §1. This is the only copy of the text in this
folder; if the portal version differs, replace this section and re-check
`REQUIREMENTS_TRACEABILITY.md`.

> **Background**
>
> Packaging plays a very important role in maintaining the quality, safety, and shelf life of food
> products during storage, transportation, and distribution. Different food commodities require
> different packaging materials depending on their physical, chemical, and biological properties.
> Selection of improper packaging material may result in moisture absorption, oxidation, microbial
> spoilage, texture degradation, nutrient loss, and reduced shelf life. At present, packaging material
> selection is mostly dependent on expert knowledge and manual analysis. Small food industries,
> startups, farmers, and local manufacturers often face difficulties in selecting suitable packaging
> materials because of the lack of technical knowledge regarding barrier properties, permeability,
> storage conditions, and food-packaging compatibility. Fresh fruits and vegetables also continue
> respiration after harvesting, which further complicates packaging selection because oxygen and
> carbon dioxide transmission through packaging films must be properly controlled. Therefore, there is
> a need for an intelligent software system that can automatically recommend optimized packaging
> materials and packaging specifications according to the properties of food commodities and storage
> requirements.
>
> **Description**
>
> The proposed project aims to develop an AI-powered intelligent packaging recommendation application
> that suggests suitable packaging materials and packaging specifications for different food
> commodities. The system will take input parameters such as commodity type, moisture content, oil/fat
> content, pH, respiration rate, desired shelf life, storage temperature, relative humidity,
> transportation conditions, and storage type (ambient, chilled, or frozen). Based on these
> parameters, the system will analyze the food properties using an AI-based recommendation engine and
> a packaging material database. The software will recommend suitable packaging materials such as
> LDPE, HDPE, PET, metalized films, aluminum foil laminates, biodegradable films, or breathable films
> depending on the product requirements. The application will also recommend important packaging
> specifications including:
>
> Oxygen Transmission Rate (OTR)
> Water Vapor Transmission Rate (WVTR)
> Film thickness
> Sealability
> Gas permeability
> Mechanical strength
> Modified Atmosphere Packaging (MAP) suitability
>
> For fresh produce, the system will also consider respiration rate and suggest breathable or
> micro-perforated packaging materials along with recommended gas composition for MAP packaging. The
> proposed solution may further include shelf-life prediction, sustainability analysis, cost
> optimization, QR-based traceability, and eco-friendly packaging recommendations. The system can be
> developed as a web application or mobile application using technologies such as Python, Flutter,
> Machine Learning, and database systems.
>
> **Expected Solution**
>
> The expected solution is an intelligent software platform capable of automatically recommending
> optimized food packaging materials and packaging specifications for different commodities. The
> system should:
>
> - Provide packaging recommendations based on food properties and environmental conditions.
> - Predict suitable barrier and permeability requirements.
> - Suggest packaging structures and thickness.
> - Recommend sustainable and recyclable alternatives.
> - Assist industries, farmers, startups, and researchers in selecting proper packaging solutions.
> - Improve shelf life, reduce food wastage, and minimize packaging-related losses.
>
> The developed application should function as a smart decision-support tool for the food processing
> and packaging industry.

### 1.1 What the text does not contain

Recorded so the absence is explicit rather than assumed:

| Field | State |
|---|---|
| Sponsoring organisation / ministry | **UNKNOWN** — not present in the supplied text |
| Theme | **UNKNOWN** |
| Evaluation criteria | **UNKNOWN** — no metric, target or threshold appears anywhere |
| Dataset or licensing constraints | **UNKNOWN** |
| Team / submission rules | **UNKNOWN** |
| Confirmed identifier | SIH26236 (team-supplied) |
| Confirmed title | Not present in the supplied text; the text has three labelled sections only |

**There is no accuracy requirement in this problem statement.** Every clause is functional. This
matters for the deck: a performance number is not being asked for, and inventing one would be answering
a question that was not put.

## 2. The problem, restated as a mechanism

The PS states the outcome (*wrong material → spoilage*) and the cause of the wrong choice (*selection
depends on expert knowledge and manual analysis*). The technical restatement:

> The correct packaging specification is determined by a small set of mass-transfer and storage
> relationships. Those relationships need four inputs that a small producer often does not have to
> hand — the product's critical moisture content, its oxygen tolerance, its respiration rate and the
> film's property values at the actual storage conditions. The prevailing practice is therefore to
> select by analogy to a familiar product. Analogy is usually close enough for the material family and
> frequently wrong for the specification: the same product can need a film two orders of magnitude
> less permeable than the one currently in use.

Two consequences shape the whole design:

1. **The valuable output is the requirement, not the material name.** A producer who knows the required
   WVTR can evaluate any supplier. A producer who is told "use PET" learns one fact and cannot adapt
   when the supplier changes the grade.
2. **The system must be able to say "I cannot answer that".** Most of the PS's target users will not
   know their product's critical moisture content. A system that invents it is worse than one that
   asks.

## 3. Users

| Profile | What the PS says about them | What they typically can supply | Likely first failure point |
|---|---|---|---|
| Small food industry / startup | lacks technical knowledge of barrier properties and permeability | commodity, target shelf life, storage temperature | Does not know critical moisture content or oxygen tolerance → refusal state R-02 |
| Farmer / FPO | named in the assist clause; fresh produce is the respiring case | commodity, storage temperature, sometimes respiration class | Does not know respiration rate → refusal state R-03, but can be offered a class-based default **only** with the default disclosed |
| Researcher | named in the assist clause | full parameters, and may want the derivation | None; the derivation output is the value |
| Packaging converter / supplier | implied by the material database | film property data, thickness options | Needs to supply method and test conditions with each value or the value is rejected → `PROVENANCE_POLICY.md` |

Design consequence: the API must work with partial input and return the specific missing item, not a
generic error. Spec: `ERROR_AND_REFUSAL_SPEC.md`.

## 4. Functional scope

### 4.1 In scope — first release

| ID | Function |
|---|---|
| F-1 | Accept the ten named input parameters, with per-parameter validation and unit handling |
| F-2 | Derive required OTR, WVTR and OTR:CTR ratio from product properties and target shelf life |
| F-3 | Compute the temperature correction of film gas transmission |
| F-4 | Filter the material database by hard constraints |
| F-5 | Rank surviving candidates by four MCDM methods, aggregate by DoM, and report the sensitivity |
| F-6 | Design a laminate structure and per-layer thickness from the requirement |
| F-7 | For produce: solve the passive-MAP equilibrium, predict the equilibrium gas composition and the time to reach it, and design micro-perforation |
| F-8 | Return a structured rationale with every recommendation, including the binding constraint |
| F-9 | Refuse, with the missing input named, when the data does not support a recommendation |
| F-10 | Search and retrieve commodity properties from the food database, indicating completeness |
| F-11 | Emit a traceability payload for a recommendation |

### 4.2 In scope — after the first release

| ID | Function |
|---|---|
| F-12 | Cost-versus-barrier frontier computation |
| F-13 | Sustainability filtering and disclosure |
| F-14 | Scenario comparison: same product, several shelf-life targets or storage temperatures |

### 4.3 Out of scope

| Item | Reason |
|---|---|
| UI, UX, visual design, frontend implementation | Owned by the design half of the team; interface defined by `API_CONTRACT.md` |
| Physical testing of recommended materials | Not available; validation is arithmetic reproduction |
| Life-cycle assessment | Needs inventory data not held; separately declared as not implemented |
| Regulatory food-contact clearance | The system flags the constraint and names the regime; it does not clear a material |
| Automatic supplier price retrieval | Prices are manual-entry data with a retrieval date, because scraped prices are unverifiable and change without notice |
| Image-based commodity identification | Not asked for by the PS; would be a guess dressed as an input |

## 5. Non-functional requirements

Stated fully in `REQUIREMENTS.md` §4. The three that shape the architecture:

| ID | Requirement | Why it is non-negotiable |
|---|---|---|
| NFR-1 | Determinism: identical inputs and identical database state produce byte-identical output | A recommendation that changes without a data change cannot be audited, and the PS's users cannot re-run it |
| NFR-2 | Every returned number carries the value, unit, test method, source and the conditions it was measured at | This is the only thing separating the output from a datasheet search |
| NFR-3 | No component of the decision path calls a language model | Reproducibility and NFR-2 both fail if prose generation can alter a number |

## 6. Success criteria

The PS gives no metric, so success is defined by what the problem statement asks for, in the order it
asks for it:

| # | Criterion | Evidence |
|---|---|---|
| 1 | A recommendation is produced for a fully specified commodity, and is refused for an underspecified one | `03_QUALITY/ACCEPTANCE_CRITERIA.md` AC-1, AC-2 |
| 2 | The barrier requirement is computed, not looked up, and reproduces published arithmetic | `VALIDATION_PLAN.md` targets V-1 to V-6 |
| 3 | The MAP prediction reproduces measured equilibrium values from the archived study | `VALIDATION_PLAN.md` V-6 |
| 4 | The ranking survives a weight-sensitivity test, and the critical criterion is identifiable | `VALIDATION_PLAN.md` V-7, V-8 |
| 5 | Every value in the output traces to a source with a method | `PROVENANCE_POLICY.md` §5, §6 |
| 6 | The material families named in the PS are all representable in the database | `FILM_PROPERTIES.md` §5 |

**Deliberately absent:** an accuracy percentage. There is no model to be accurate here; there is a
calculation to be correct, and correctness is demonstrated by reproduction.

## 7. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Property data is incomplete, especially Indian-market film grades and cost | Recommendation quality is capped by data, not by method | Completeness flags on every result; the gap is named in `OPEN_QUESTIONS.md` rather than filled with estimates |
| Critical moisture content is unavailable for most commodities | The moisture-limited calculation is the most valuable one and the most input-hungry | Refusal state with the specific missing item, plus a curated reference set for common commodities |
| Users over-trust the output | A wrong recommendation is acted on at commercial scale | Rationale output including the binding constraint and the sensitivity; explicit disclaimer that values are published figures, not measurements of the user's actual film |
| Tier-list framing creeps in | Reduces a calculation to an opinion | Never return a bare ranking: always the requirement first, then the candidates that meet it |
