# Coverage Matrix — every element of the problem statement

**Purpose:** prove that nothing in the problem statement is unaccounted for. Every clause in the
supplied PS text is listed below and mapped to the document and section that handles it.

**Source of the element list:** the team-supplied PS text, reproduced verbatim in
`01_PRODUCT/PRD_TECHNICAL.md` §1. Provenance caveat in `README.md` §1.

**Element count:** 10 inputs + 8 outputs + 3 produce-specific + 5 optional + 7 solution clauses +
4 named technologies = **37**.

**Status vocabulary**

| Status | Meaning |
|---|---|
| **SPECIFIED** | The design and the mathematics for this element exist in this folder, with a worked example or reproduction where applicable. |
| **SPECIFIED — DATA PARTIAL** | The mechanism is specified, but the property data behind it is incomplete and the gap is named in `04_RESEARCH/OPEN_QUESTIONS.md`. |
| **SPECIFIED — OUT OF SCOPE** | The technical handling is specified; the presentation of it is owned by the design half of the team. |
| **DEFERRED** | Deliberately not in the first release. Reason stated. |

---

## A. The 10 named input parameters

PS wording: *"The system will take input parameters such as commodity type, moisture content, oil/fat
content, pH, respiration rate, desired shelf life, storage temperature, relative humidity,
transportation conditions, and storage type (ambient, chilled, or frozen)."*

| # | Input | Handled in | How | Status |
|---|---|---|---|---|
| I-01 | commodity type | `DATA_MODEL.md` §3; `FOOD_PROPERTIES.md` §2 | Primary key selecting the commodity property row; determines which constraint direction applies (moisture-gain-limited vs moisture-loss-limited) and which respiration class | SPECIFIED — DATA PARTIAL |
| I-02 | moisture content | `DATA_MODEL.md` §3; `FOOD_PROPERTIES.md` §4 | Initial moisture `X_i`, part of the allowable-gain budget in the moisture-limited calculation | SPECIFIED |
| I-03 | oil/fat content | `DATA_MODEL.md` §3; `PHYSICS_SPEC.md` §4 | Selects the oxidation pathway and therefore the oxygen tolerance ceiling; high fat ⇒ oxidation may be the limiting failure mode rather than moisture | SPECIFIED — DATA PARTIAL |
| I-04 | pH | `DATA_MODEL.md` §3; `ERROR_AND_REFUSAL_SPEC.md` §4 | Classification input for stability regime and material compatibility (acidic products restrict metal-adjacent structures) | SPECIFIED — DATA PARTIAL |
| I-05 | respiration rate | `PRODUCE_AND_MAP_DATA.md` §2–4; `PHYSICS_SPEC.md` §3 | Drives the MAP film-area equation; temperature-corrected by Arrhenius | SPECIFIED — DATA PARTIAL |
| I-06 | desired shelf life | `PHYSICS_SPEC.md` §2, §3 | The target time in both the oxygen-limited and moisture-limited inversions | SPECIFIED |
| I-07 | storage temperature | `PHYSICS_SPEC.md` §3.2; `UNITS_AND_CONVENTIONS.md` §4 | Corrects GTR by Arrhenius and shifts which constraint binds; every property value is temperature-tagged | SPECIFIED |
| I-08 | relative humidity | `PHYSICS_SPEC.md` §3.2; `UNITS_AND_CONVENTIONS.md` §3 | Sets the WVTR driving force; WVTR is not usable without it | SPECIFIED |
| I-09 | transportation conditions | `DATA_MODEL.md` §3; `SELECTION_ALGORITHM_SPEC.md` §4 | Recursive-scoring input: mechanical-strength, puncture-resistance and seal-integrity weightings | SPECIFIED — OUT OF SCOPE for presentation |
| I-10 | storage type (ambient / chilled / frozen) | `DATA_MODEL.md` §3; `PHYSICS_SPEC.md` §3.2 | Maps to a temperature band and a constraint set; frozen shifts the binding failure mode away from respiration entirely | SPECIFIED |

## B. The 8 named outputs

PS wording: *"recommend suitable packaging materials such as LDPE, HDPE, PET, metalized films,
aluminum foil laminates, biodegradable films, or breathable films … The application will also
recommend important packaging specifications including: Oxygen Transmission Rate (OTR), Water Vapor
Transmission Rate (WVTR), Film thickness, Sealability, Gas permeability, Mechanical strength, Modified
Atmosphere Packaging (MAP) suitability."*

| # | Output | Handled in | How | Status |
|---|---|---|---|---|
| O-01 | material recommendation | `SELECTION_ALGORITHM_SPEC.md` §2–§6 | Constraint filtering then four MCDM rankings aggregated by DoM; refusal when no material passes all constraints | SPECIFIED |
| O-02 | OTR | `PHYSICS_SPEC.md` §2, §3 | Computed as a **requirement** (film OTR needed to meet the shelf-life target), then matched against measured film values | SPECIFIED |
| O-03 | WVTR | `PHYSICS_SPEC.md` §3 | Computed as a requirement from the allowable moisture gain, package area and time | SPECIFIED |
| O-04 | film thickness | `PHYSICS_SPEC.md` §3.4; `DATA_MODEL.md` §2 | Thickness enters as permeance (P/L); recommendation reports the laminate and per-layer thickness, as the archived guava work does | SPECIFIED |
| O-05 | sealability | `DATA_MODEL.md` §2; `FILM_PROPERTIES.md` §1 | Seal-initiation temperature range per polymer, from the archived table; reported per layer because a laminate seals on its sealing layer | SPECIFIED |
| O-06 | gas permeability | `PHYSICS_SPEC.md` §3.3 | CO₂ transmission requirement and the required OTR:CTR ratio; reported with the O₂ value rather than separately | SPECIFIED |
| O-07 | mechanical strength | `FILM_PROPERTIES.md` §1; `DATA_MODEL.md` §2 | Tensile strength at yield and at break, machine and transverse direction, elongation, tear, dart impact | SPECIFIED — DATA PARTIAL |
| O-08 | MAP suitability | `SELECTION_ALGORITHM_SPEC.md` §2.2; `PRODUCE_AND_MAP_DATA.md` §5 | Boolean gate plus the required gas-transmission ratio; produce only | SPECIFIED |

## C. The 3 produce-specific requirements

PS wording: *"For fresh produce, the system will also consider respiration rate and suggest breathable
or micro-perforated packaging materials along with recommended gas composition for MAP packaging."*

| # | Requirement | Handled in | How | Status |
|---|---|---|---|---|
| P-01 | consider respiration rate | `PRODUCE_AND_MAP_DATA.md` §2–4; `PHYSICS_SPEC.md` §3.3 | Michaelis–Menten respiration model with CO₂ inhibition, temperature-corrected | SPECIFIED — DATA PARTIAL |
| P-02 | breathable or micro-perforated materials | `PRODUCE_AND_MAP_DATA.md` §5; `ADR/0006` | Perforation designed by removed-disc area; the archived work designs a laminate plus perforation rather than naming a product class | SPECIFIED |
| P-03 | recommended gas composition for MAP | `PRODUCE_AND_MAP_DATA.md` §4 | Target O₂ and CO₂ plus the predicted equilibrium actually reached, both reported — never the target alone | SPECIFIED |

## D. The 5 optional features

PS wording: *"The proposed solution may further include shelf-life prediction, sustainability analysis,
cost optimization, QR-based traceability, and eco-friendly packaging recommendations."* The PS marks
these as optional; they are treated as differentiation rather than requirement.

| # | Feature | Handled in | How | Status |
|---|---|---|---|---|
| F-01 | shelf-life prediction | `PHYSICS_SPEC.md` §2–§3; `VALIDATION_PLAN.md` V-1 to V-3 | Forward calculation in both directions; validated against published figures | SPECIFIED |
| F-02 | sustainability analysis | `COST_AND_SUSTAINABILITY_SPEC.md` §2 | Material-family classification with a recyclability and biodegradability score, carried as a criterion and disclosed as **not** an LCA | SPECIFIED |
| F-03 | cost optimization | `COST_AND_SUSTAINABILITY_SPEC.md` §3 | Cost per package as a non-beneficial criterion, plus the function-versus-cost frontier | SPECIFIED — DATA PARTIAL |
| F-04 | QR-based traceability | `TRACEABILITY_SPEC.md` | Payload schema carrying the recommendation, its inputs, and the provenance of every property value used | SPECIFIED |
| F-05 | eco-friendly packaging recommendations | `COST_AND_SUSTAINABILITY_SPEC.md` §2; `SELECTION_ALGORITHM_SPEC.md` §4 | Biobased and biodegradable families sit in the same candidate set as conventional films, not a separate one | SPECIFIED |

## E. The 7 solution clauses

| # | PS clause | Handled in | How | Status |
|---|---|---|---|---|
| S-01 | *"intelligent software system that can automatically recommend optimized packaging materials and packaging specifications according to the properties of food commodities and storage requirements"* | `ARCHITECTURE.md`; `API_CONTRACT.md` | Four-stage pipeline: validate → derive requirements → filter candidates → rank and explain | SPECIFIED |
| S-02 | *"Provide packaging recommendations based on food properties and environmental conditions"* | `PHYSICS_SPEC.md` §3.2; `TRD.md` §2 | Environmental conditions enter through the temperature-corrected GTR and the WVTR driving force, not as a lookup | SPECIFIED |
| S-03 | *"Predict suitable barrier and permeability requirements"* | `PHYSICS_SPEC.md` §2–§3 | The inversion step: from product and shelf life to a **required** OTR, WVTR and OTR:CTR ratio | SPECIFIED |
| S-04 | *"Suggest packaging structures and thickness"* | `SELECTION_ALGORITHM_SPEC.md` §7; `PHYSICS_SPEC.md` §3.4 | Structures assembled from layers; thickness carried per layer and tied to the permeance calculation | SPECIFIED |
| S-05 | *"Recommend sustainable and recyclable alternatives"* | `COST_AND_SUSTAINABILITY_SPEC.md` §2 | Sustainability is a reported criterion and a filter option, with its evidence basis stated | SPECIFIED |
| S-06 | *"Assist industries, farmers, startups, and researchers in selecting proper packaging solutions"* | `PRD_TECHNICAL.md` §3; `API_CONTRACT.md` §12 | Four user profiles distinguished by what they can supply and therefore which refusal state they are likely to hit | SPECIFIED — OUT OF SCOPE for presentation |
| S-07 | *"Improve shelf life, reduce food wastage, and minimize packaging-related losses"* + *"should function as a smart decision-support tool"* | `PRD_TECHNICAL.md` §2; `API_CONTRACT.md` §9 | Impact stated as a mechanism per recommendation (X days more shelf life, Y g of material avoided) with no aggregate claim | SPECIFIED |

## F. The 4 named technologies

| # | Technology | Handled in | How | Status |
|---|---|---|---|---|
| T-01 | Python | `TRD.md` §5 | Implementation language for the calculation and ranking core | SPECIFIED |
| T-02 | Flutter | `TRD.md` §5; `API_CONTRACT.md` §2 | Client-facing client; consumes the documented HTTP API. **Implementation owned by the design half.** | SPECIFIED — OUT OF SCOPE |
| T-03 | machine learning | `TRD.md` §4; `ADR/0001`; `ADR/0007` | Placed where it is measurable and reversible: respiration-parameter estimation and property inference, behind the deterministic core, never inventing a property value | SPECIFIED |
| T-04 | database systems | `DATA_MODEL.md`; `DATA_ACQUISITION.md` | Two relational stores with mandatory provenance columns and constraint enforcement | SPECIFIED |

---

## G. Premise clauses from Background and Description

These are the PS's own framing statements. They are not deliverables, but the design must be consistent
with them.

| # | PS statement | Consistent because |
|---|---|---|
| G-01 | *"packaging material selection is mostly dependent on expert knowledge and manual analysis"* | The system derives rather than recalls: every recommendation is produced by stated equations, and the derivation is returned with it (`API_CONTRACT.md` §6). |
| G-02 | *"Small food industries, startups, farmers, and local manufacturers often face difficulties … because of the lack of technical knowledge regarding barrier properties, permeability, storage conditions, and food-packaging compatibility"* | This is the reason the refusal states exist: the system names the missing input instead of silently substituting a default (`ERROR_AND_REFUSAL_SPEC.md`). |
| G-03 | *"Fresh fruits and vegetables also continue respiration after harvesting, which further complicates packaging selection because oxygen and carbon dioxide transmission through packaging films must be properly controlled"* | Directly implemented as the MAP subsystem; the archived guava study is the reference case. |
| G-04 | *"Selection of improper packaging material may result in moisture absorption, oxidation, microbial spoilage, texture degradation, nutrient loss, and reduced shelf life"* | These five failure modes map one-to-one onto the constraint set in `SELECTION_ALGORITHM_SPEC.md` §2. |

---

## H. Deliberately narrowed or excluded

Stated here so the narrowing is visible rather than accidental.

| Item | Treatment | Reason |
|---|---|---|
| Full life-cycle assessment | Not implemented. Sustainability is a family-level recyclability and biodegradability score. | An LCA is a separate discipline needing inventory data this project does not have. Claiming one would be a fabrication of exactly the kind the evidence policy prohibits. |
| Regulatory food-contact compliance | Referenced, not adjudicated. | Food-contact approval depends on jurisdiction, migration testing and specific grades. The system can flag the constraint and name the applicable regime; it cannot clear a material. |
| Actual film-property measurement | Not performed. | The system reproduces and uses published values. `03_QUALITY/VALIDATION_PLAN.md` states plainly that validation is arithmetic reproduction, not physical testing. |
| Abrasion, flex-crack and ageing of barrier layers | Not modelled. | No archived source provides data. Listed in `OPEN_QUESTIONS.md`. |
| Cold-chain logistics simulation | Not modelled. | Out of scope for a recommendation engine; transportation enters as a weight in scoring. |
| Mobile and web presentation | Out of the technical scope. | Owned by the design half; interface defined by `API_CONTRACT.md`. |

---

## Verification

- Every row above names a document that exists in this folder.
- The element counts in the header were recounted against the sections above: 10, 8, 3, 5, 7, 4 = 37.
- No element of the supplied PS text appears only in this matrix — each row's target document contains
  the actual treatment.
