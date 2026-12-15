# PackWise (SIH26236) — Intelligent Food Packaging Recommendation System

PackWise is a full-stack web application that recommends food packaging materials and
specifications from food properties and storage conditions. A user enters moisture, fat, pH,
respiration rate, shelf life, temperature, humidity and storage type. The engine computes the
required barrier (WVTR, OTR, MAP gas mix), filters a material database, explains every rejected
material with its margin, and ranks the survivors. When a required value is missing, it refuses
with an actionable message instead of guessing.

The project contains the product and engineering documentation, the Next.js web application, the
FastAPI calculation engine, tests, research evidence, presentation content and generated PDFs.

---

## 1. Repository Layout

```
SIH26236/
├── backend/                        FastAPI calculation engine
│   ├── main.py                     Entry point (uvicorn main:app)
│   ├── app/
│   │   ├── main.py                 App creation, middleware and routers
│   │   ├── api/routes/             HTTP routes (infra, materials, recommend)
│   │   ├── middleware/             CORS middleware
│   │   ├── schemas/                Pydantic request/response models
│   │   ├── services/               Recommendation logic and database helpers
│   │   ├── core/                   Pure physics formulas
│   │   └── data/                   SQLite schema, database and seed scripts
│   ├── tests/                      pytest suites (22 tests)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── vercel.json
├── 07_LANDING/web/                 Next.js 16 web application
│   ├── app/                        Pages, layouts and /api/engine proxy route
│   ├── components/                 Landing sections, dashboard wizard, UI system
│   ├── lib/                        Typed API client, commodities, helpers
│   ├── hooks/                      Reusable React hooks
│   ├── i18n/ and messages/         10 Indian languages (next-intl)
│   ├── public/                     Market data and static images
│   └── next.config.ts
├── 01_PRODUCT/                     PRD, requirements, limits, roadmap
├── 02_ENGINEERING/                 Architecture, specs, API contract, ADRs
├── 03_QUALITY/                     Test plan, validation plan, acceptance criteria
├── 04_RESEARCH/                    Source library, property data, open questions
├── 05_REFERENCES/                  Archived papers and manifest
├── 06_DECK/                        Presentation content and images
├── scripts/                        Market data, image and PDF scripts
├── assets/                         Deck and landing visual assets
├── fonts/                          Local font files
├── PackWise_Project_Overview.pdf   Product, problem, approach and folder guide
├── PackWise_Viva_Preparation.pdf   Viva guide and full 60-question bank answers
├── package.json                    Root dev/build/backend commands
└── render.yaml                     Render deployment blueprint
```

### Backend folders (SaaS style)

| Folder | Purpose |
|---|---|
| `backend/app/api/routes` | HTTP endpoints: `/`, `/health`, `/debug`, `/materials`, `/recommend` |
| `backend/app/middleware` | Cross-cutting request handling (CORS) |
| `backend/app/schemas` | Pydantic request and response models, including refusal payloads |
| `backend/app/services` | Business logic: validation, filtering, ranking; database connection and seeding |
| `backend/app/core` | Pure physics functions with no web or database code |
| `backend/app/data` | SQLite schema, seeded database and seed scripts |
| `backend/tests` | Physics reproduction and API behaviour tests |

### Frontend folders

| Folder | Purpose |
|---|---|
| `07_LANDING/web/app` | Next.js App Router pages and the same-origin engine proxy |
| `07_LANDING/web/components` | Landing sections, dashboard wizard, result panel and UI components |
| `07_LANDING/web/lib` | Typed API client, commodity catalogue, market index and helpers |
| `07_LANDING/web/messages` | Translation files for 10 Indian languages |

---

## 2. Quick Start

Requirements: Node.js 20+, Python 3.10+ (the local venv uses `python3.14` for packages).

```bash
# 1. Run the FastAPI engine (from repo root)
npm run backend
# or from backend/:
./.venv/bin/python3.14 -m uvicorn main:app --host 127.0.0.1 --port 8000

# 2. Run the Next.js web app (from repo root)
npm run dev          # http://localhost:3000

# 3. Run tests (from repo root)
PYTHONPATH=. backend/.venv/bin/python3.14 -m pytest backend/tests -q

# 4. Frontend typecheck
cd 07_LANDING/web && npx tsc --noEmit
```

Note: `backend/.venv/bin/python` points to Python 3.9, while packages are installed for Python
3.14. Use `python3.14` explicitly for tests. The `uvicorn` launcher and `npm run backend` already
use Python 3.14.

The web app sends requests to `/api/engine/*`, which Next.js forwards to the engine. In
development it uses `http://127.0.0.1:8000`; in production it defaults to the hosted engine.
Set `ENGINE_URL` to override the target.

---

## 3. Verification and Recent Fixes

- 22 automated tests pass: physics reproductions (0.51 WVTR biscuit example, 86-day oxygen shelf
  life, 0.96 film OTR, MAP gas composition, Arrhenius factors) and API scenarios (refusals,
  nested contract units, priority ranking, perforation toggle, frozen storage, malformed input).
- Fixes made during end-to-end testing:
  - Moisture values below 1% (for example 0.3% ghee) were treated as fractions; now always
    converted from percentage.
  - Zero values (0 °C, pH 0, 0% RH) were replaced by defaults; now preserved.
  - Invalid inputs caused HTTP 500 crashes; now return structured `R-06`, `R-07` or `R-08`
    responses. Invalid JSON returns HTTP 400.
  - `R-04` now reports the nearest candidate; tiny WVTR values are displayed correctly.
  - Backend reorganised into `api`, `middleware`, `schemas`, `services`, `core` and `data`
    folders. Root images moved into `assets/`.

---

## 4. Evidence Policy

Full rules: `02_ENGINEERING/PROVENANCE_POLICY.md`. Short form:

1. **No number appears without a source and a test method.** Every material property carries the
   method it was measured by (ASTM D3985, F1249, E96, D1434, F88, D1003, D2457, D374, ISO 15105).
2. **No value is comparable without its driving force.** OTR and WVTR are only meaningful with
   temperature and relative humidity.
3. **No fabricated data.** No synthetic property values are presented as measured, and no accuracy
   percentage is claimed.
4. **Refusal over guessing.** Insufficient inputs return a structured refusal naming the missing
   item (`02_ENGINEERING/ERROR_AND_REFUSAL_SPEC.md`).
5. **Validation is arithmetic reproduction, not physical testing.** The nine targets are in
   `03_QUALITY/VALIDATION_PLAN.md`. No film was measured and no package was stored.

---

## 5. Provenance of the Problem Statement

The problem-statement text was supplied by the team on 2026-09-25. No portal URL, retrieval
timestamp or content hash was provided with it. It is therefore treated as **PROVISIONAL**.
The verbatim text lives in `01_PRODUCT/PRD_TECHNICAL.md` §1. If the portal text differs, update
that section and re-check `01_PRODUCT/REQUIREMENTS_TRACEABILITY.md`.

---

## 6. Documentation Reading Order

1. `00_COVERAGE_MATRIX.md` — every problem-statement element mapped to a document.
2. `01_PRODUCT/PRD_TECHNICAL.md` — what is built and why, with the verbatim statement.
3. `02_ENGINEERING/ARCHITECTURE.md` and `TRD.md` — how it is built.
4. `02_ENGINEERING/PHYSICS_SPEC.md` and `SELECTION_ALGORITHM_SPEC.md` — the mathematics.
5. `03_QUALITY/VALIDATION_PLAN.md` — reproduction targets and expected values.
6. `04_RESEARCH/SOURCE_LIBRARY.md` — the graded evidence behind every value.
7. `06_DECK/TECHNICAL_DECK_CONTENT.md` — presentation content.
8. `PackWise_Project_Overview.pdf` — product, problem, approach, folder guide.
9. `PackWise_Viva_Preparation.pdf` — viva questions, syllabus mapping and full question bank.

---

## 7. Documentation Status

| Document | Phase | Status |
|---|---|---|
| `00_COVERAGE_MATRIX.md` | index | complete — 37 problem-statement elements mapped |
| `GLOSSARY.md` | index | complete — 62 terms |
| `01_PRODUCT/PRD_TECHNICAL.md` | product | complete — problem statement verbatim in §1 |
| `01_PRODUCT/REQUIREMENTS.md` | product | complete — 34 numbered requirements |
| `01_PRODUCT/REQUIREMENTS_TRACEABILITY.md` | product | complete |
| `01_PRODUCT/FEASIBILITY_AND_LIMITS.md` | product | complete — 9 limits stated |
| `01_PRODUCT/ROADMAP_AND_BACKLOG.md` | product | complete |
| `02_ENGINEERING/TRD.md` | engineering | complete |
| `02_ENGINEERING/ARCHITECTURE.md` | engineering | complete |
| `02_ENGINEERING/DATA_MODEL.md` | engineering | complete |
| `02_ENGINEERING/DATA_ACQUISITION.md` | engineering | complete |
| `02_ENGINEERING/UNITS_AND_CONVENTIONS.md` | engineering | complete |
| `02_ENGINEERING/PHYSICS_SPEC.md` | engineering | complete |
| `02_ENGINEERING/SELECTION_ALGORITHM_SPEC.md` | engineering | complete |
| `02_ENGINEERING/COST_AND_SUSTAINABILITY_SPEC.md` | engineering | complete |
| `02_ENGINEERING/TRACEABILITY_SPEC.md` | engineering | complete |
| `02_ENGINEERING/API_CONTRACT.md` | engineering | complete |
| `02_ENGINEERING/ERROR_AND_REFUSAL_SPEC.md` | engineering | complete |
| `02_ENGINEERING/PROVENANCE_POLICY.md` | engineering | complete |
| `02_ENGINEERING/ADR/0001–0007` | engineering | complete |
| `03_QUALITY/TEST_PLAN.md` | quality | complete |
| `03_QUALITY/VALIDATION_PLAN.md` | quality | complete |
| `03_QUALITY/ACCEPTANCE_CRITERIA.md` | quality | complete |
| `04_RESEARCH/` | research | complete |
| `05_REFERENCES/MANIFEST.json` | references | complete — 7 archived, 5 not obtained |
| `06_DECK/TECHNICAL_DECK_CONTENT.md` | deck | complete |

---

## 8. Non-Claims

This project does **not** claim:

- that the problem statement is complete or current;
- any accuracy or performance percentage for the recommendation engine;
- that recommended materials were validated by physical testing;
- that the property database is complete;
- anything about competitors' solutions.

Limits are documented in `01_PRODUCT/FEASIBILITY_AND_LIMITS.md` and shown in the interface.
