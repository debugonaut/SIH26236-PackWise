# Landing Page Content (SIH26236)

**What this is:** every piece of content in the documentation set that can be shown on a landing page —
headlines, quotes, numbers, claims, refusals, limits — with the document each item comes from.

**What this is not:** a design. No layout, component, colour, type or motion decision is made here.
Section order below is a *content grouping*, not a layout proposal.

**Provenance rule inherited from the docs.** `PROVENANCE_POLICY.md` and `TECHNICAL_DECK_CONTENT.md` §1
define a numbers sheet as the gate: a number that is not in the sheet does not get displayed. Every
number below carries its source. `TECHNICAL_DECK_CONTENT.md` §3 ("what must not be said") is reproduced
in §9 and is a **hard copy constraint** on this page.

---

## 1. Identity

| Field | Value | Source |
|---|---|---|
| Identifier | **SIH26236** | team-supplied, `PRD_TECHNICAL.md` §1.1 |
| Title | From a food commodity and a storage condition to a packaging specification | `TECHNICAL_DECK_CONTENT.md` slide 1 |
| Subtitle | An intelligent packaging recommendation system for SIH26236 | slide 1 |
| Category | Decision-support tool for food packaging material and specification selection | `PRD_TECHNICAL.md` §1 |
| Thesis (one line) | *Selection today runs on analogy to a familiar product. The specification should run on arithmetic.* | slide 1 |
| Evidence policy (one line) | No number appears without a source and a test method. | `README.md` §2 |
| Design principle (one line) | Return the strongest statement the evidence supports; when that statement is *"I cannot answer this without X"*, say exactly that and name X. | `ERROR_AND_REFUSAL_SPEC.md` §1 |

> **Caveat carried from `README.md` §1.** The problem statement text is **PROVISIONAL** — no portal URL,
> timestamp or hash accompanied it. Sponsoring organisation, theme and evaluation criteria are unknown.
> A landing page that quotes the problem statement must not imply an official endorsement.

---

## 2. Hero content

### Headline candidates

1. From a food commodity and a storage condition to a packaging specification. *(deck slide 1, verbatim)*
2. The specification should run on arithmetic, not on analogy. *(deck slide 1)*
3. It returns what the package must do — not just the name of a material. *(deck slide 5)*
4. A plain PET film is six to ten times too permeable for that biscuit pack. *(deck slide 8)*
5. Tell it your product and your climate. It tells you the barrier you need. *(derived from `PHYSICS_SPEC.md` §2–§3)*

### Subheadline candidates

1. Computes the required WVTR, OTR and gas-transmission ratio from your commodity, shelf life, temperature
   and humidity — then filters, ranks and structures candidate films against that requirement.
2. For small food industries, startups, farmers and researchers who need a barrier specification and do
   not have a packaging engineer.
3. Every returned number carries its formula, its inputs, its test method and the conditions it was
   measured at. You can recompute the answer by hand.

### Primary CTA candidates

| CTA | What it promises |
|---|---|
| Compute my barrier requirement | Runs `POST /requirement` — the durable, transferable output |
| Get a packaging recommendation | Runs `POST /recommend` — requirement plus ranked shortlist plus structure |
| See the refusal behaviour | Demos `R-02` on an underspecified commodity — the differentiating case |
| Try the worked example | Pre-loads the 200 g biscuit pack case, prints 0.51 g·m⁻²·day⁻¹ |

### Above-the-fold proof line

Pick one, exact numbers only:

- **0.51 g·m⁻²·day⁻¹** required for a 200 g biscuit pack — against **11.67** for plain LDPE. A **23×** gap.
- **9** reproduction targets, each with an expected value and a stated tolerance.
- **7** archived sources, hash-verified, with access status recorded for every source including the ones
  not obtained.
- **4.2×** — the spread between two credible published values for the same polymer at the same thickness.

---

## 3. Problem section

### Verbatim problem-statement quotes (safe to display)

> Packaging plays a very important role in maintaining the quality, safety, and shelf life of food
> products during storage, transportation, and distribution.

> Selection of improper packaging material may result in moisture absorption, oxidation, microbial
> spoilage, texture degradation, nutrient loss, and reduced shelf life.

> At present, packaging material selection is mostly dependent on expert knowledge and manual analysis.

> Small food industries, startups, farmers, and local manufacturers often face difficulties in selecting
> suitable packaging materials because of the lack of technical knowledge regarding barrier properties,
> permeability, storage conditions, and food-packaging compatibility.

> Fresh fruits and vegetables also continue respiration after harvesting, which further complicates
> packaging selection because oxygen and carbon dioxide transmission through packaging films must be
> properly controlled.

### The mechanism, restated (the better copy)

> The correct specification is determined by a few mass-transfer relationships. Those relationships need
> four inputs a small producer rarely has to hand — the product's critical moisture content, its oxygen
> tolerance, its respiration rate, and the film's properties **at the actual storage conditions**. So
> selection defaults to analogy. Analogy is usually right about the material family and frequently wrong
> about the specification.

### The consequence

> A plain polymer film can be an order of magnitude too permeable for a dry product — and the same film
> can be perfectly suitable for another product. Nothing about the film's name tells you which case you
> are in.

### The structural gap (from `STATE_OF_THE_ART_AND_NOVELTY.md` §1)

> The physics literature assumes the material is already chosen. The selection literature assumes the
> requirement is already known. Neither closes the loop.

---

## 4. Solution content

### The four-stage chain

```
commodity + storage condition
   → REQUIRED SPECIFICATION     (WVTR, OTR, CTR, transmission ratio)
   → CONSTRAINT FILTER          (which materials can physically deliver it)
   → RANKED SHORTLIST           (four documented methods, aggregated)
   → STRUCTURE + THICKNESS      (which layer does the work, at what gauge)
```

Source: deck slide 4. Supporting line: *the arrow from left to right is the thing that does not exist
today.*

### The one-line formula you can check on stage

```
required WVTR = product mass × (critical moisture − initial moisture) ÷ (film area × shelf life)
```

Source: deck slide 5.

### The three relationships

| Mechanism | What it decides | Source |
|---|---|---|
| Oxidation | Required film OTR from allowable oxygen uptake over the target time | `P06_AMETEK_MOCON` |
| Moisture gain | Required WVTR from the allowable moisture gain | mass balance; `R03_Gichau_2020` |
| Respiration | Coupled O₂/CO₂ balance → required transmission ratio and equilibrium composition | `P02_Mangaraj_2014` |

The fourth piece of content: **the binding constraint is reported on every answer** — moisture gain,
moisture loss, oxidation or respiration. It is what tells the user whether their fat content or their
moisture content is deciding the answer.

### Specification versus material name

| A material name | A specification |
|---|---|
| Valid for the film we happened to hold | Valid for any supplier |
| Cannot be checked by the user | Checkable with a datasheet and a calculator |
| Changes meaning when the grade changes | Grade independent |
| Learns one fact | Transfers to every future purchase |

Source: deck slide 5.

### The seven material families

LDPE · HDPE · PET · metalized films · aluminium foil laminates · biodegradable films · breathable films.
Source: problem statement; coverage per family in `FILM_PROPERTIES.md` §5.

---

## 5. Numbers available for display

Every row is from `TECHNICAL_DECK_CONTENT.md` §1 (the numbers sheet) with its grade. **Do not display a
number that is not on this list.**

### Barrier arithmetic

| Number | What it says | Context |
|---|---|---|
| **0.51 g·m⁻²·day⁻¹** | Required WVTR for a 200 g biscuit pack | 2 % → 4 % moisture, 180 days, 437 cm² |
| **11.67 g·m⁻²·day⁻¹** | Measured LDPE WVTR at 38 °C / 90 % RH | fails the requirement |
| **23×** | Gap between LDPE's measured value and the requirement | same product, same film |
| **3–5 g·m⁻²·day⁻¹** | Vendor PET range | **fails by 6–10×** |
| **4.91 / 34.8** | BOPP / PVC WVTR at 38 °C / 90 % RH | both fail |
| **4.0 g** | Allowable moisture gain | 200 g × (4 % − 2 %) |
| **86 days** | Shelf life from a 2.0 cm³·m⁻²·day⁻¹ film | 30 g product, 75 mg/kg O₂ tolerance, 15 × 15 cm pouch |
| **1.58 cm³** | Oxygen the product may absorb | 0.03 kg × 75 mg/kg |
| **0.96 cm³·m⁻²·day⁻¹** | Film needed to reach 182 days | inverse of the above |
| **186 days** | From a measured package rate of 0.0085 | |

### Conditions are not a footnote

| Number | What it says |
|---|---|
| **4.2×** | Disagreement between two credible published LDPE 40 µm values: 11.67 (ASTM E96, 38 °C/90 % RH) vs 2.80 (25 °C basis) |
| **≈1.9×** | Contribution of the driving force to that spread |
| **≈2.2×** | Contribution of temperature activation over 13 K |
| **25.7 → 617 → 129 cm³·m⁻²·day⁻¹** | BOPP at 10 °C, converted to a 100 % O₂ basis then to air |
| **≈1 900** vs vendor **1 500–2 000** | The temperature-corrected figure validated against a foreign source |
| **3.08 / 2.91 / 3.05** | Measured OTR ratio per 15 K for BOPP / PVC / LDPE |
| **7 archived sources**, hash-verified | `MANIFEST.json` |
| **3 of 7 families** fully covered with method-attributed values | LIMIT L-1 |
| **1 ppm** water vapour leak → **0.01 g·m⁻²·d⁻¹** | Why high-barrier predictions are upper bounds |

### Fresh produce

| Number | What it says |
|---|---|
| **5 % / 4 %** | Design target O₂ / CO₂ |
| **4.97 % / 2.91 %** | What the model predicts, at 1.00 kg fill, 10 °C |
| **5.20 % / 3.34 %** | What was measured |
| **24 h / 26 h** | Predicted / measured time to equilibrium |
| **12.47–15.23 kg·m⁻²** | Design ratio W_p : A_p |
| **128–200 %** | Reported shelf-life extension — baseline **2–3 days at 25 °C** |
| **2.3–14.5 cc·kg⁻¹·h⁻¹** | Measured respiration range as O₂ falls 21 % → 4 % |
| **RQ_eq 0.954**, TR_req **3.846** | Solved equilibrium quantities |
| **7.5 % at a_w 0.6 · 1 423 days at 25 °C** | Measured critical moisture; Heiss–Eichner isotherm result |

### Selection and sensitivity

| Number | What it says |
|---|---|
| **4 methods** | WSM, WPM, WASPAS, TOPSIS, aggregated by degree of membership |
| **PLA first under 3 methods; PHB first under TOPSIS** | The dissent is returned, not averaged away |
| **14.1 %** | Reduce the WVPR weight by this much and the top pick flips to PHB |
| **WVPR > cost > EB > TS > OPR > MT > TM** | Sensitivity coefficient order |
| **4.5395 / 4.0395** | Independent check: PLA for fruit / dry food under a different method |
| **survives_all_three: false** | Returned whenever re-weighting changes the winner |

### Data and coverage

| Number | What it says |
|---|---|
| **151 components × 528 foods** | Indian Food Composition Tables, archived |
| **138 commodity summaries** | Archived, extraction pending — the named next step |
| **37 problem-statement elements** | 10 inputs + 8 outputs + 3 produce + 5 optional + 7 clauses + 4 technologies, all mapped |
| **34 numbered requirements** | 20 functional + 14 non-functional |
| **9 validation targets** | Each with an expected value and a stated tolerance |
| **9 documented limits** | `FEASIBILITY_AND_LIMITS.md` §3 |
| **7 architecture decision records** | `02_ENGINEERING/ADR/` |
| **6 refusal states + 3 error states** | `ERROR_AND_REFUSAL_SPEC.md` §2 |
| **7 warning codes** | `API_CONTRACT.md` §11 |
| **9 API endpoints** | `API_CONTRACT.md` §3 |
| **62 glossary terms** | `GLOSSARY.md` |

---

## 6. Features to showcase

Each of these is a novelty claim with a defence in `STATE_OF_THE_ART_AND_NOVELTY.md` §5. The defence line
is the copy — it is what makes the feature credible rather than a bullet.

| # | Feature | Copy line | Why it is defensible |
|---|---|---|---|
| 1 | **The requirement is the primary output** | "We return what the package must do, computed from your product and your storage conditions." | The three predecessor studies output rankings of materials; their criteria are the materials' own properties, so the requirement never appears as an output. |
| 2 | **The binding constraint is named** | "Every answer states which failure mechanism decided it: moisture gain, moisture loss, oxidation or respiration." | No study in the source set attributes its ranking to a physical mechanism. |
| 3 | **Model versus measurement, both reported** | "Targets 5 %/4 %; predicts 4.97 %/2.91 %; measured 5.20 %/3.34 %. We print the prediction, not the target." | The source reports its own CO₂ miss in a research table; a product would normally print the target. |
| 4 | **Provenance per value, conditions mandatory** | "Every value carries its source, its test method, its grade, and the temperature, humidity and driving force it was measured at." | Demonstrated necessary by the 4.2× spread between two credible sources. Enforced as a database constraint, not a convention. |
| 5 | **Sensitivity as a returned field** | "Which of your input numbers, if wrong, changes the decision? We answer that on every recommendation." | The 14.1 % figure is a research finding in the literature; no product returns it. |
| 6 | **The two literatures joined** | "A computed barrier requirement becomes the constraint set that the selection methods rank against." | Structural gap: neither literature closes the loop. |
| 7 | **Refusal with an actionable remedy** | "When the data cannot support an answer we say so, and we name the measurement that would unblock it." | No source addresses the insufficient-input case — which is exactly the case the problem statement describes. |
| 8 | **India-specific composition basis** | "Commodity properties come from Indian national composition tables: 528 foods, 151 components." | Fat content selects the governing failure mode and moisture sets the budget; a foreign table makes the two most influential inputs approximate. |

### The five anti-features (framed as engineering discipline)

These are the behaviours the system **refuses to** perform. They read well on a landing page as a
differentiator because they are unusual:

- It will not substitute a default for a missing commodity parameter.
- It will not return a recommendation when a constraint could not be evaluated.
- It will not compare values across different measurement conditions without flagging it.
- It will not return a material name without the rationale object.
- It will not let prose generate a number.

Source: `ERROR_AND_REFUSAL_SPEC.md` §6.

---

## 7. Refusal, as a showcase section

This is the most differentiating content in the whole set, because the PS's own users are the people
least likely to have the inputs.

> **We refuse, and we name the measurement that would unblock it.**

The five fields every refusal carries — good landing-page copy because each one is concrete:

| Field | What it holds |
|---|---|
| `missing[]` | Each absent item, with `parameter`, `why_needed`, `how_to_supply`, `would_unblock[]` |
| `partial_results` | Whatever *is* computable, computed |
| `next_best_action` | The single most useful thing the user could do next |
| `evaluated` | What was checked and passed before the refusal |
| `not_claimed` | What the system did **not** assume |

### The bad-versus-good contrast (strong display pair)

Bad: `{ "error": "insufficient data" }`

Good, verbatim from the spec:

> `missing[0].why_needed`: *"for a dry, low-fat product the shelf life is limited by moisture gain, and the
> ceiling on film WVTR is set by how much moisture the product can absorb before quality fails"*
>
> `missing[0].how_to_supply`: *"a moisture sorption isotherm at the storage temperature gives the critical
> moisture content directly; alternatively a published value for this commodity"*
>
> `not_claimed`: *"no default critical moisture content was substituted", "no property was estimated"*

### Why it is a feature, not a shortcoming

- A default substituted here is a confident, specific, wrong number delivered to someone who cannot
  detect it.
- Refusal frequency by commodity is a **measurement**: it tells us exactly which parameter to go and
  source next.

### The nine statuses (display as a state catalogue, not an error list)

`R-01_OK` · `R-02_MISSING_PRODUCT_PARAMETER` · `R-03_MISSING_RESPIRATION_DATA` ·
`R-04_NO_CANDIDATE_MEETS_REQUIREMENT` · `R-05_INSUFFICIENT_PROPERTY_DATA` ·
`R-06_CONTRADICTORY_CONSTRAINTS` · `R-07_INPUT_OUT_OF_RANGE` · `R-08_INPUT_MALFORMED` ·
`R-09_PARAMETER_OUT_OF_VALIDITY`.

A refusal returns **HTTP 200** — it is a valid answer, not a transport failure.

---

## 8. Audience content

Four profiles, distinguished by what they can supply and therefore which refusal state they hit first.
Source: `PRD_TECHNICAL.md` §3 and `API_CONTRACT.md` §12.

| Profile | What they can supply | First failure point | What the page should say |
|---|---|---|---|
| Small food industry / startup | commodity, target shelf life, storage temperature | Does not know critical moisture content → `R-02` | "Bring what you have. We will tell you exactly which measurement is missing and what it unblocks." |
| Farmer / FPO | commodity, storage temperature, sometimes a respiration class | Does not know respiration rate → `R-03` | "A class-based default is offered only where a graded source defines the class — and it is labelled as a default." |
| Researcher | full parameters, wants the derivation | none | "The derivation output is the product: formula, every input, its provenance, and the result." |
| Packaging converter / supplier | film data, thickness options, structure design | Property row missing at the required condition → `R-05` | "Values without a method and test conditions are rejected at the schema, not quietly accepted." |

---

## 9. Honesty section — limits and non-claims

Display this on the landing page. The documentation treats disclosure as the differentiator, and a page
that hides it contradicts the entire project.

### What is claimed versus not claimed (deck slide 16, verbatim structure)

| Claimed | Not claimed |
|---|---|
| Required WVTR/OTR computed from your product and reproduced from a published correlation | That a packaged product will last as predicted — **no physical testing was done** |
| A ranked shortlist across all seven material families the problem statement names | That the property values match the specific film you will buy |
| Regeneration of a published MAP equilibrium and equilibrium time, checked against the measurement | Behaviour at humidities or temperatures outside the archived data |
| A rank sensitivity figure and a named binding constraint | A life-cycle assessment or a food-contact clearance |

### The nine limits, in display form

| # | Limit | One-line display |
|---|---|---|
| L-1 | Property data covers three polymers in full | One of the seven named families is fully covered; the rest are partial and flagged. |
| L-2 | Values at a few measurement conditions, not continuous functions | Interpolation between two temperature points is defensible; extrapolation is reported as extrapolation. Humidity dependence is not modelled and this is stated, not approximated. |
| L-3 | Commodity parameters for a handful of products | The largest limit, and the reason refusal states exist. |
| L-4 | Respiration data for one commodity | The MAP path is fully demonstrated for guava and parameterised for nothing else. |
| L-5 | Homogeneous-film assumptions, defects not modelled | A leak equivalent to 1 ppm water vapour gives 0.01 g·m⁻²·d⁻¹, which can dominate a good barrier. High-barrier predictions are upper bounds. |
| L-6 | Cost data is not in the archived sources | Cost enters as manual entry with a date and a named source — never "tell me what this costs". |
| L-7 | Sustainability is a family-level score, not an assessment | A published five-point grading scale, with its basis stated. **Not** an LCA. |
| L-8 | Validation is arithmetic reproduction, not physical testing | No film was measured and no package was stored. |
| L-9 | No Indian market-grade mapping and no food-contact adjudication | The system flags the food-contact constraint and names the regime; it does not clear a material. |

### The floor-line disclaimer (must appear near any number)

> Values are published figures under the stated conditions. They are not measurements of your actual film.

---

## 10. Copy constraints — what must not be said

Reproduced from `TECHNICAL_DECK_CONTENT.md` §3. This is a **hard constraint** on landing page copy.

| Never say | Say instead |
|---|---|
| An accuracy, precision or confidence percentage | "The nine reproduction targets and their expected values" |
| "Validated" without qualification | "The arithmetic reproduces the published results; no physical testing was performed" |
| "Predicts your product's shelf life" | "Computes the shelf life implied by the stated assumptions for these inputs" |
| "The best material" | "The highest-ranked material under these criteria, and here is the sensitivity" |
| "Eco-friendly" / "carbon footprint" | "Family-level recyclability and biodegradability ratings with a stated source" |
| "5 % O₂ / 4 % CO₂ maintained" | "Targets 5 %/4 %; predicts 4.97 %/2.91 %; measured 5.20 %/3.34 %" |
| "AI-powered" as the headline | Name what is computed and what is estimated, and where |
| "Works for all food products" | "Fully demonstrated for the supported commodity set; refuses correctly outside it" |
| "We handle every packaging material" | "Three families with method-attributed properties; the rest flagged by completeness" |

Plus two from `PRD_TECHNICAL.md` §1.1 and `PROVENANCE_POLICY.md` §7:

- **There is no accuracy requirement in this problem statement.** Every clause is functional. A
  performance number is not being asked for, and inventing one would be answering a question that was
  not put.
- Do not claim the problem statement is complete or current.

---

## 11. FAQ content

The deck already writes these answers. Display them near the claim they defend.

| Question | Answer |
|---|---|
| "Where is the accuracy number?" | There is no classifier — this is a computation, and the problem statement specifies no metric. Correctness is demonstrated by reproducing published results: nine targets, each with an expected value. |
| "Where is the machine learning?" | In two slots behind the deterministic core — estimating a missing commodity parameter or film property, always returned as a labelled estimate with its model and interval. It is not in the decision path, because a learned answer cannot be recomputed by the user. |
| "Isn't this just a lookup table?" | No. A lookup returns a film for a commodity. This returns the requirement the film must meet, computed from your shelf life, area, mass and storage conditions — and the same commodity changes requirement when any of those changes. |
| "What if I don't know my critical moisture content?" | The system refuses, tells you why that parameter decides the answer, and tells you that a sorption isotherm measurement supplies it. We do not guess it. |
| "Why do you have data for only a few polymers?" | Because values without a stated test method and conditions are not usable — the 4.2× slide. We would rather flag a gap than import a vendor number and call it measured. |
| "Can it tell me what film to buy?" | It tells you the specification to buy to. The commercial decision stays with you, and saying so is more useful than pretending otherwise. |
| "Does it work offline?" | Yes. Local data, no network dependency at request time — which is also what makes the output reproducible. |
| "What is the single best thing about it?" | The user can check the answer. Every number comes with its formula and its inputs, so a recommendation can be recomputed by hand or by a second supplier. |

---

## 12. Supporting content available

| Content block | Available from | State |
|---|---|---|
| API endpoint list (9 endpoints with methods and purposes) | `API_CONTRACT.md` §3 | complete |
| Request/response JSON examples, real values | `API_CONTRACT.md` §4–§9 | complete |
| The rationale object (the field to build the UI around) | `API_CONTRACT.md` §6 | complete |
| Candidate/elimination payload with margins and `conditions_comparable` | `API_CONTRACT.md` §7 | complete |
| Sensitivity payload with `survives_all_three` | `API_CONTRACT.md` §8 | complete |
| Laminate structure payload with per-layer permeance and resistance share | `API_CONTRACT.md` §9 | complete |
| Provenance chain diagram: value → formula → inputs → source | deck slide 13 | complete |
| Roadmap and next steps (4 items, in order) | deck slide 18, `ROADMAP_AND_BACKLOG.md` | complete |
| Novelty claims with defences (8 claims) | `STATE_OF_THE_ART_AND_NOVELTY.md` §5 | complete |
| Explicit list of what is **not** novel | `STATE_OF_THE_ART_AND_NOVELTY.md` §6 | complete — and useful for the honesty section |
| Architecture decision records (7) | `02_ENGINEERING/ADR/` | complete |
| Source library with grades A/B/C | `SOURCE_LIBRARY.md` | complete — 7 archived, 5 located but not archived |
| Glossary (62 terms) — for a defined-terms section or tooltips | `GLOSSARY.md` | complete |

### Architecture decision content (strong "how it was designed" section)

| ADR | Decision | Landing-page value |
|---|---|---|
| 0001 | A rule-and-constraint engine, not a learned model, is the core | "The answer is computable, so we compute it." |
| 0002 | Provenance fields are mandatory and enforced in the schema | "Enforced as a database constraint, because a convention survives until the first hurried entry." |
| 0003 | Both shelf-life correlations, selected by case, not one of them | The binding-constraint feature |
| 0004 | Refusal over guessing when the inputs will not support an answer | The refusal section |
| 0005 | Units and test conditions travel with every value | The 4.2× story |
| 0006 | Conventional and biobased films share one candidate set | "Biodegradable films sit in the same candidate set as conventional films, not a separate one." |
| 0007 | Deterministic outputs; no language model in the decision path | "Identical inputs and identical database state produce byte-identical output." |

---

## 13. Content that must be deliberately absent

Recorded so the absence is a decision, not an oversight:

- Any accuracy, precision or confidence percentage.
- Any invented film price, vendor name or supplier claim.
- Any testimonial, logo or customer name — none exist.
- Any aggregate impact claim ("reduces food waste by X"). Impact is stated per recommendation as a
  mechanism, never as an aggregate.
- Any life-cycle assessment language.
- Any emoji.
- Any claim that the recommended structure was physically tested.
