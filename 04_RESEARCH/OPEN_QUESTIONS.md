# Open Questions (SIH26236)

Eleven unresolved items. Each states what is missing, why it matters, what it blocks, and how to close
it. **Severity** is the effect on the deliverable if it is never closed.

| ID | Item | Severity | Blocks |
|---|---|---|---|
| Q-01 | Equation grouping and the primary Cooksey citation | **High** | The moisture-limited path's full validation (V-3) |
| Q-02 | Commodity respiration table | **High** | The produce path for anything but guava |
| Q-03 | Critical moisture content and oxygen tolerance per commodity | **High** | The moisture-limited and oxygen-limited paths for most commodities |
| Q-09 | Official SIH26236 problem-statement text | **High** | Confirmation of scope, organisation and evaluation criteria |
| Q-04 | Material service-temperature ranges | Medium | Constraints HC-06, HC-09 |
| Q-05 | Normalization methods and DoM expression, transcribed verbatim | Medium | Numeric assertions in V-7 and V-8 |
| Q-07 | Grade-A properties for PET, HDPE, metalized films, foil laminates | Medium | Limit L-1 for six of the seven PS families |
| Q-10 | Recyclability standard reference | Medium | Feature F-02's recyclability column |
| Q-06 | Licensing of archived PDFs | Medium | Whether the reference archive can be redistributed |
| Q-08 | pH source | Low | Input I-04 for commodities without a supplied value |
| Q-11 | Cost data basis and currency | Low | Feature F-03's realism |

---

## Q-01 — Equation grouping and the primary Cooksey citation

**Missing.** Two things:

1. The exact printed parenthesisation of the Heiss–Eichner denominator. Extracted text renders it as
   `(Pc·A)/(Ws·Po/S)`, and the placement of `S` inside or outside the inner grouping changes the result.
2. The **primary** citation for the Cooksey method of deriving a required WVTR from a critical moisture
   content. It currently reaches this folder through a secondary exposition; the original is not
   secured.

**Why it matters.** The moisture-limited path is the highest-value calculation in the tool — it is the
one that produces "PET is six to ten times too permeable for your biscuit". Its validation target V-3
(1 423 days) and its full implementation both depend on these two items.

**Blocks.** V-3 asserted as equality rather than direction; the Cooksey form's independent implementation.

**Route to close.** Open the archived `R03` article's HTML or PDF and read §Shelf Life Estimation
directly; for Cooksey, search the packaging-science literature for the primary source of the requirement
formula.

**Interim behaviour.** The mass-balance ceiling (`PHYSICS_SPEC.md` §2.2) and the Heiss–Eichner model are
implemented; V-3 is asserted for a direction and order-of-magnitude check only, and is labelled partial
in `VALIDATION_PLAN.md`.

## Q-02 — Commodity respiration table

**Missing.** Respiration rates and respiration classes for commodities other than guava `cv. Baruipur`.
The folder holds complete respiration parameters for exactly one commodity (`PRODUCE_AND_MAP_DATA.md`
§7).

**Why it matters.** The PS names fresh produce explicitly and its user group includes farmers. With one
commodity supported, the produce path demonstrates completely and refuses (`R-03`) for everything else —
which is correct behaviour under `ADR/0004`, but a narrow product.

**Blocks.** The produce path for all other commodities; `commodity.respiration_class` for the class-based
default allowed in `R-03`.

**Route to close.** `R05_USDA_ARS_2016_Agriculture_Handbook_66` is **archived in this folder** — 585
pages, 138 commodity summaries including postharvest behaviour. Extracting the respiration and storage
data is a bounded task and the single highest-value acquisition available. Second route: a published
respiration classification table (the Kader-type low/medium/high/very-high scheme).

**Note.** Closing this requires a **graded** table, not a blog summary. A class default is only offered
when a graded source defines the class (`ERROR_AND_REFUSAL_SPEC.md` §4, `R-03`).

## Q-03 — Critical moisture content and oxygen tolerance per commodity

**Missing.** The two parameters that decide which failure mode binds and what the ceiling is. Held for
one product (7.5 % at `a_w` 0.6) plus a declared assumption (75 mg·kg⁻¹).

**Why it matters.** This is limit L-3, the largest single limit in the project. Without these, the
moisture-limited and oxygen-limited paths refuse for most commodities — and the PS's users are the people
least able to supply them.

**Blocks.** `R-02` is the expected first response for a dry product whose commodity row lacks
`moisture_critical`.

**Route to close.** Sorption-isotherm studies by commodity category. Note that `a_w` = 0.6 is a
defensible default **threshold**, but the *moisture content corresponding to it* is product-specific and
cannot be defaulted. Also needed: sensory-study oxygen tolerances.

**Interim behaviour.** Refuse with an actionable remedy. Do not default. The moisture example in
`PHYSICS_SPEC.md` §2.2 is labelled illustrative for exactly this reason and is carried here as an
acknowledged scenario.

## Q-04 — Material service-temperature ranges

**Missing.** The minimum and maximum service temperature per material, and a storage-band compatibility
table (ambient / chilled / frozen).

**Why it matters.** Constraints HC-06 and HC-09 cannot be evaluated without them, so the system can
recommend a material that is brittle at frozen temperature. The PS names storage type as an input
precisely because it changes the appropriate material.

**Blocks.** HC-06, HC-09; the frozen storage path's material filtering.

**Route to close.** Polymer datasheets or a packaging handbook. This is standard material data, but the
folder holds no graded source for it — the archived studies report mechanical and barrier properties, not
service ranges.

**Interim behaviour.** The constraint is skipped and reported as unevaluated. **It must not be assumed to
pass** — `ERROR_AND_REFUSAL_SPEC.md` §6 lists exactly that as an anti-pattern.

## Q-05 — Normalization methods and the DoM expression, verbatim

**Missing.** Two verbatim transcriptions from `P03_Mahajan_2023`: the per-technique normalization
formulas in its Table 2, and the exact printed form of the degree-of-membership aggregation.

**Why it matters.** The archived study states explicitly that the wrong normalization choice "can
significantly impact the final ranking" and cites 31 published methods. The standard forms used in
`SELECTION_ALGORITHM_SPEC.md` §3.2 are therefore an interim choice, and the DoM expression's exact
coefficients determine the aggregate order.

**Blocks.** Numeric score assertions in V-7 (ranks are still assertable) and the exact criticality degree
in V-8.

**Route to close.** Read Tables 2 and 5 and §3.3 of the archived PDF and transcribe both expressions.

**Interim behaviour.** Normalization is a stored configuration value, and the configuration in use is
returned in the response, so the interim choice is visible rather than implicit.

## Q-06 — Licensing of the archived PDFs

**Missing.** An established position on whether the seven archived PDFs may be redistributed — relevant
if this folder is ever pushed to a public repository.

**Position as it stands.** Four are government or national-laboratory publications (USDA, NIN/ICMR,
PNNL, and the DOE disclaimer); three are journal articles under a publisher copyright line whose
open-access status is not established for all three. The folder holds them as **internal working
references with the source cited**.

**Why it matters.** The value proposition is that a reviewer can check a number against its source. The
manifest and the extracted values can be redistributed freely; the PDFs may not be.

**Route to close.** Check each article's licence. The safe default if publishing: keep
`MANIFEST.json` and the extracted values, and exclude `papers/`.

## Q-07 — Grade-A properties for the remaining families

**Missing.** Record-of-truth properties with a stated method and conditions for **PET, HDPE, metalized
films and foil laminates**, and a standardised breathable-film definition.

**Why it matters.** Limit L-1: the PS names seven families, one of which (LDPE) is fully covered. Six are
partial or absent (`FILM_PROPERTIES.md` §5).

**Blocks.** Constraint evaluation for those families — they currently fall to `R-05` or are flagged
`CROSS_CHECK_ONLY`.

**Route to close.** Supplier datasheets that state a test method, or a published packaging handbook.
Also needs: thickness tolerance per family, so the "requirement moves by ≈9 % per 10 % gauge change"
statement in `PHYSICS_SPEC.md` §3.4 can be sourced rather than derived.

## Q-08 — pH source

**Missing.** A pH source for commodities. **IFCT 2017 does not tabulate pH.**

**Why it matters.** Input I-04 is named in the PS. pH affects the stability regime and the material
compatibility rules (acidic products restrict metal-adjacent structures).

**Blocks.** I-04 for any commodity where the user does not supply it.

**Route to close.** A food-science pH table, or accept it as a user-supplied field with a stated basis
and a range check.

## Q-09 — The official problem-statement text

**Missing.** The portal text for SIH26236: sponsoring organisation, theme, full description, expected
solution, deliverables, dataset and licensing constraints, evaluation criteria, team rules.

**Why it matters.** Everything in this folder is built against a **PROVISIONAL** text supplied by the
team (`README.md` §1). If the portal text differs, `PRD_TECHNICAL.md` §1 is replaced and
`REQUIREMENTS_TRACEABILITY.md` is re-checked.

**Notable absence in the supplied text:** no accuracy requirement, no metric, no threshold. That absence
is consequential for the deck — a performance number is not being asked for.

**Route to close.** Retrieve the text from the official portal and record its URL and hash.

## Q-10 — Recyclability standard reference

**Missing.** A standard or policy reference to ground the recyclability classification
(`COST_AND_SUSTAINABILITY_SPEC.md` §2.1). The biodegradability side has a source (a five-point grading
scale); the recyclability side does not.

**Why it matters.** Feature F-02 would otherwise report an unsourced classification, which is exactly the
category of claim the provenance policy forbids.

**Interim behaviour.** `UNKNOWN` is a valid value and is used where no source exists. It must not be read
as "low".

## Q-11 — Cost data basis

**Missing.** A dated, sourced cost basis. The archived MCDM study reports cost as a study input
(US $/kg), not as market data, and no Indian-market cost set is held.

**Why it matters.** Feature F-03's frontier is only as meaningful as its cost inputs. The design already
handles this by requiring a currency, a basis and an entry date, and by raising `W-COST-STALE` after 180
days.

**Interim behaviour.** Cost is user-supplied or supplier-quoted, dated, and never described as a market
price. When no cost exists, the candidate stays in the ranking with cost excluded — never treated as zero
(`COST_AND_SUSTAINABILITY_SPEC.md` §3.3).

---

## What is deliberately not on this list

| Not asked | Why it is a decision, not a question |
|---|---|
| How to improve the recommendation without more property data | Cannot be done; the answer is more data (Q-02, Q-03, Q-07) |
| Whether to report an accuracy figure | Decided: no. `PROVENANCE_POLICY.md` §7 |
| Whether to use a language model in the decision path | Decided: no. `ADR/0007` |
| Whether to include the biobased and conventional families together | Decided: yes. `ADR/0006` |
| Whether to substitute defaults for missing commodity parameters | Decided: no. `ADR/0004` |
| Which shelf-life relationship to implement | Decided: both, by case. `ADR/0003` |

## Closure discipline

When an item closes:

1. The value enters the store with its source, method, conditions and grade (`DATA_ACQUISITION.md` §5).
2. The affected validation target is re-run; a failure rejects the ingestion.
3. The corresponding limit in `FEASIBILITY_AND_LIMITS.md` is revised, and if it is no longer a limit it is
   removed rather than left in place.
4. This file is updated, with the closing source recorded.
