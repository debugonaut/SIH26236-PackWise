"""Generate PackWise_Project_Overview.pdf at the repository root."""

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "PackWise_Project_Overview.pdf"

FONT_DIR = ROOT / "fonts"
try:
    pdfmetrics.registerFont(TTFont("Body", str(FONT_DIR / "GoogleSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("Bold", str(FONT_DIR / "GoogleSans-Bold.ttf")))
    BODY_FONT, BOLD_FONT = "Body", "Bold"
except Exception:
    BODY_FONT, BOLD_FONT = "Helvetica", "Helvetica-Bold"

ACCENT = colors.HexColor("#1F6F5C")
INK = colors.HexColor("#1A1A1A")
MUTED = colors.HexColor("#555555")
BOX_BG = colors.HexColor("#F3F6F4")
LINE = colors.HexColor("#D6DDD9")

styles = getSampleStyleSheet()
H1 = ParagraphStyle("H1", parent=styles["Heading1"], fontName=BOLD_FONT, fontSize=18, leading=22, textColor=INK, spaceAfter=6)
H2 = ParagraphStyle("H2", parent=styles["Heading2"], fontName=BOLD_FONT, fontSize=13, leading=17, textColor=ACCENT, spaceBefore=12, spaceAfter=5)
H3 = ParagraphStyle("H3", parent=styles["Heading3"], fontName=BOLD_FONT, fontSize=10.5, leading=14, textColor=INK, spaceBefore=8, spaceAfter=3)
P = ParagraphStyle("P", parent=styles["BodyText"], fontName=BODY_FONT, fontSize=9.5, leading=13.5, textColor=INK, spaceAfter=5)
SMALL = ParagraphStyle("SMALL", parent=P, fontSize=8.2, leading=11, textColor=MUTED)
MONO = ParagraphStyle("MONO", parent=styles["Code"], fontName="Courier", fontSize=7.6, leading=9.6, textColor=INK)
QUOTE = ParagraphStyle("QUOTE", parent=P, fontSize=8.8, leading=12.4, leftIndent=8, rightIndent=8, textColor=INK, spaceAfter=4)
CELL = ParagraphStyle("CELL", parent=P, fontSize=8.2, leading=10.8, spaceAfter=0)
CELL_B = ParagraphStyle("CELL_B", parent=CELL, fontName=BOLD_FONT)


def boxed(flowables, bg=BOX_BG):
    table = Table([[flowables]], colWidths=[170 * mm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), bg),
                ("BOX", (0, 0), (-1, -1), 0.6, LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    return table


def two_col_table(rows, widths=(46 * mm, 124 * mm)):
    data = [[Paragraph(a, CELL_B), Paragraph(b, CELL)] for a, b in rows]
    t = Table(data, colWidths=list(widths), repeatRows=1)
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.4, LINE),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7F9F8")]),
            ]
        )
    )
    return t


story = []

# ------------------------------------------------------------------ header
story.append(Paragraph("PackWise (SIH26236)", H1))
story.append(Paragraph("Project Overview: Product, Problem Statement, Approach and Folder Structure", H2))
story.append(Paragraph(
    "PackWise is an intelligent packaging recommendation system for food products. "
    "It turns a food product and its storage conditions into a packaging specification, "
    "a ranked shortlist of materials, and a clear reason for every rejected material.",
    P,
))
story.append(Spacer(1, 2 * mm))

# ------------------------------------------------------------------ 1
story.append(Paragraph("1. What the Website Is", H2))
story.append(Paragraph(
    "PackWise is a web application. A user enters what they are packing (commodity, moisture, fat, pH, "
    "respiration rate) and how it is stored (shelf life, temperature, humidity, storage type, transport time). "
    "The engine computes the barrier the package needs, checks its material database against that requirement, "
    "and returns a recommendation with two alternatives. The website has a landing page, a dashboard wizard, "
    "a test lab, market data pages, sign-in, and support for 10 Indian languages.",
    P,
))
story.append(Paragraph("Main user groups", H3))
for line in [
    "<b>Small food industries and startups</b> who lack packaging engineering staff.",
    "<b>Farmers and FPOs</b> who need simple, affordable guidance for produce packaging.",
    "<b>Researchers</b> who want the formula, inputs and sources behind every number.",
    "<b>Packaging suppliers and converters</b> who want to test a film against a real requirement.",
]:
    story.append(Paragraph(f"- {line}", P))

story.append(Paragraph("What the user gets", H3))
for line in [
    "The <b>required specification</b>: WVTR (water vapour transmission rate), OTR (oxygen transmission rate), "
    "and for fresh produce, the predicted MAP (modified atmosphere packaging) gas mix.",
    "A <b>ranked material shortlist</b> with barrier fit, cost and sustainability scores.",
    "An <b>explanation for every rejected material</b>, for example: 'too permeable by 23x'.",
    "A <b>structured refusal</b> when a needed measurement is missing. It names the missing value, explains why it matters, "
    "and tells the user how to supply it. The system does not guess.",
]:
    story.append(Paragraph(f"- {line}", P))

# ------------------------------------------------------------------ 2
story.append(Paragraph("2. The Problem Statement", H2))
story.append(Paragraph(
    "The text below is reproduced from the team-supplied problem statement (01_PRODUCT/PRD_TECHNICAL.md, section 1). "
    "It is marked provisional because no portal URL or timestamp was supplied with it.",
    SMALL,
))
ps_paragraphs = [
    ("Background", [
        "Packaging plays a very important role in maintaining the quality, safety, and shelf life of food "
        "products during storage, transportation, and distribution. Different food commodities require "
        "different packaging materials depending on their physical, chemical, and biological properties. "
        "Selection of improper packaging material may result in moisture absorption, oxidation, microbial "
        "spoilage, texture degradation, nutrient loss, and reduced shelf life. At present, packaging material "
        "selection is mostly dependent on expert knowledge and manual analysis. Small food industries, "
        "startups, farmers, and local manufacturers often face difficulties in selecting suitable packaging "
        "materials because of the lack of technical knowledge regarding barrier properties, permeability, "
        "storage conditions, and food-packaging compatibility. Fresh fruits and vegetables also continue "
        "respiration after harvesting, which further complicates packaging selection because oxygen and "
        "carbon dioxide transmission through packaging films must be properly controlled. Therefore, there is "
        "a need for an intelligent software system that can automatically recommend optimized packaging "
        "materials and packaging specifications according to the properties of food commodities and storage "
        "requirements.",
    ]),
    ("Description", [
        "The proposed project aims to develop an AI-powered intelligent packaging recommendation application "
        "that suggests suitable packaging materials and packaging specifications for different food "
        "commodities. The system will take input parameters such as commodity type, moisture content, oil/fat "
        "content, pH, respiration rate, desired shelf life, storage temperature, relative humidity, "
        "transportation conditions, and storage type (ambient, chilled, or frozen). Based on these "
        "parameters, the system will analyze the food properties using an AI-based recommendation engine and "
        "a packaging material database. The software will recommend suitable packaging materials such as "
        "LDPE, HDPE, PET, metalized films, aluminum foil laminates, biodegradable films, or breathable films "
        "depending on the product requirements. The application will also recommend important packaging "
        "specifications including: Oxygen Transmission Rate (OTR), Water Vapor Transmission Rate (WVTR), "
        "Film thickness, Sealability, Gas permeability, Mechanical strength, and Modified Atmosphere "
        "Packaging (MAP) suitability.",
        "For fresh produce, the system will also consider respiration rate and suggest breathable or "
        "micro-perforated packaging materials along with recommended gas composition for MAP packaging. The "
        "proposed solution may further include shelf-life prediction, sustainability analysis, cost "
        "optimization, QR-based traceability, and eco-friendly packaging recommendations. The system can be "
        "developed as a web application or mobile application using technologies such as Python, Flutter, "
        "Machine Learning, and database systems.",
    ]),
    ("Expected Solution", [
        "The expected solution is an intelligent software platform capable of automatically recommending "
        "optimized food packaging materials and packaging specifications for different commodities. The "
        "system should: provide packaging recommendations based on food properties and environmental "
        "conditions; predict suitable barrier and permeability requirements; suggest packaging structures and "
        "thickness; recommend sustainable and recyclable alternatives; assist industries, farmers, startups, "
        "and researchers in selecting proper packaging solutions; improve shelf life, reduce food wastage, and "
        "minimize packaging-related losses. The developed application should function as a smart "
        "decision-support tool for the food processing and packaging industry.",
    ]),
]
quote_flow = []
for heading, paras in ps_paragraphs:
    quote_flow.append(Paragraph(f"<b>{heading}</b>", QUOTE))
    for para in paras:
        quote_flow.append(Paragraph(para, QUOTE))
story.append(boxed(quote_flow))

# ------------------------------------------------------------------ 3
story.append(Paragraph("3. How We Approach It", H2))
story.append(Paragraph(
    "Selection today usually runs on analogy to a familiar product. We make the specification run on arithmetic. "
    "The core is a deterministic rule-and-constraint engine, not a language model or black-box classifier. "
    "The same inputs and the same database always give the same answer, and a user can recompute every number by hand.",
    P,
))

story.append(Paragraph("Step 1: Compute the requirement", H3))
story.append(Paragraph(
    "The engine starts from physics, not from a material list. It finds the failure mode that limits shelf life: "
    "moisture gain for dry foods, moisture loss for fresh produce, oxidation for high-fat foods, or respiration "
    "for living produce. It then computes the maximum transmission the package can allow.",
    P,
))
story.append(boxed([Preformatted(
    "Required WVTR = mass x (critical moisture - initial moisture) / (film area x shelf life)\n"
    "Required OTR  = allowed oxygen uptake / (area x shelf life x oxygen fraction in air)\n"
    "MAP gas mix   = steady-state balance of produce respiration and film transmission\n"
    "Temperature   = Arrhenius correction of film permeability between test and storage temperature",
    MONO,
)]))

story.append(Paragraph("Step 2: Filter the material database", H3))
story.append(Paragraph(
    "Each material has range values for WVTR and OTR, thickness, cost, fat resistance, recyclability and a source "
    "citation. A material is removed if it cannot physically meet the requirement. The response records the failed "
    "constraint, the required value, the actual value and the margin. For high-fat foods, films with poor grease "
    "resistance are removed. For frozen storage, films that become brittle in the cold are removed. For respiring "
    "produce, films that are too tight are removed unless micro-perforation is allowed.",
    P,
))

story.append(Paragraph("Step 3: Rank the survivors", H3))
story.append(Paragraph(
    "Surviving materials are scored from 0 to 100. The default weights are barrier fit (40%), cost (35%) and "
    "sustainability (25%). Users can reprioritise cost or sustainability. The top pick and two alternatives are "
    "returned with estimated shelf life, cost per square metre and plain-language reasoning.",
    P,
))

story.append(Paragraph("Step 4: Refuse when the evidence is not enough", H3))
story.append(Paragraph(
    "The users named in the problem statement often do not know a product's critical moisture content or oxygen "
    "tolerance. Substituting a default would give a confident wrong number. Instead the engine returns a "
    "structured refusal. A refusal is a normal HTTP 200 answer, not a crash.",
    P,
))
story.append(two_col_table(
    [
        ("Status / response", "Meaning and action"),
        ("R-01_OK", "Recommendation produced with full rationale and conditions."),
        ("R-02_MISSING_PRODUCT_PARAMETER", "A required product value is missing and has no safe default. The user is told how to supply it."),
        ("R-04_NO_CANDIDATE_MEETS_REQUIREMENT", "The requirement is valid but no stored material passes. The response returns the nearest candidate and its margin."),
        ("R-06_CONTRADICTORY_CONSTRAINTS", "Two inputs conflict, for example initial and critical moisture are equal."),
        ("R-07_INPUT_OUT_OF_RANGE", "A value is outside the plausible physical range, for example pH 22."),
        ("R-08_INPUT_MALFORMED", "A value has the wrong type or is physically impossible, for example zero mass or area."),
    ]
))
story.append(Spacer(1, 3 * mm))

story.append(Paragraph("Data and provenance", H3))
story.append(Paragraph(
    "Data lives in a local SQLite database with strict foreign keys and check constraints. Material properties come "
    "from archived literature with test methods (ASTM and ISO) and measurement conditions. Commodity composition "
    "values come from Indian Food Composition Tables (IFCT 2017). Every number carries its source; units and "
    "conditions travel with the value. The backend database is pre-seeded with 10 packaging materials, and the "
    "frontend catalogue holds 44 commodity entries from IFCT 2017 and research sources. "
    "The engine works offline and does not call any external service at request time.",
    P,
))

story.append(Paragraph("Validation and honest limits", H3))
story.append(Paragraph(
    "Correctness is shown by reproducing published arithmetic examples, not by claiming accuracy percentages. "
    "The test suite has 22 passing tests. Examples include: 0.51 g/(m2 day) required WVTR for a 200 g biscuit pack, "
    "86 days oxygen-limited shelf life, a predicted MAP mix of 4.97% O2 / 2.91% CO2 against 5.20% / 3.34% measured, "
    "and refusal/range checks. Validation is arithmetic reproduction only. No physical film was measured and no "
    "package was stored in a shelf-life trial. Property data covers a limited set of materials and conditions, and "
    "the system states these limits instead of hiding them.",
    P,
))

# ------------------------------------------------------------------ 4
story.append(PageBreak())
story.append(Paragraph("4. Project Folder Structure", H2))
story.append(Paragraph(
    "The backend now follows a standard SaaS layout: routes in api, cross-cutting code in middleware, "
    "business logic in services, request/response models in schemas, formula code in core, and data/seed in data. "
    "The frontend already follows the standard Next.js App Router layout.",
    P,
))
tree = """SIH26236/
|-- backend/                     FastAPI calculation engine
|   |-- main.py                  Entry point (uvicorn main:app)
|   |-- app/
|   |   |-- main.py              Creates the app, wires middleware and routers
|   |   |-- api/routes/          HTTP endpoint handlers
|   |   |-- middleware/          CORS and request middleware
|   |   |-- schemas/             Pydantic request/response models
|   |   |-- services/            Business logic (recommendation, database)
|   |   |-- core/                Pure physics formulas
|   |   `-- data/                SQLite DB, schema and seed scripts
|   |-- tests/                   Physics and API tests (pytest)
|   |-- requirements.txt         Python dependencies
|   |-- Dockerfile               Container build
|   `-- vercel.json              Serverless build config
|-- 07_LANDING/web/              Next.js 16 web application
|   |-- app/                     Pages, layouts and API proxy route
|   |-- components/              UI, dashboard, wizard, sections
|   |-- lib/                     API client, commodities, helpers
|   |-- hooks/                   Reusable React hooks
|   |-- i18n/  messages/         Translation setup and 10 languages
|   |-- public/                  Market data and images
|   `-- next.config.ts           Next.js configuration
|-- 01_PRODUCT/                  PRD, requirements, roadmap, limits
|-- 02_ENGINEERING/              Architecture, specs, API contract, ADRs
|-- 03_QUALITY/                  Test plan, validation plan, acceptance criteria
|-- 04_RESEARCH/                 Source library, property data, open questions
|-- 05_REFERENCES/               Archived source papers and manifest
|-- 06_DECK/                     Presentation content and images
|-- scripts/                     Market data, image and PDF generation scripts
|-- assets/                      Deck and landing visual assets
|-- fonts/                       Local font files
|-- package.json                 Root dev/build commands
|-- README.md                    Documentation index and evidence policy
`-- render.yaml                  Render deployment blueprint"""
story.append(boxed([Preformatted(tree, MONO)]))

story.append(Spacer(1, 4 * mm))
story.append(Paragraph("What each folder does", H3))
story.append(two_col_table(
    [
        ("Folder", "What it contains and why it exists"),
        ("backend/app/api/routes", "Endpoint definitions: health and diagnostics, materials list, and recommendation (POST /recommend, GET /recommend, /api/v1 aliases). Keeps HTTP request handling separate from business logic."),
        ("backend/app/middleware", "Cross-cutting request handling. Currently CORS setup so the browser or proxy can call the engine."),
        ("backend/app/schemas", "Pydantic models that define the exact request and response shape, including recommendations, eliminations, warnings and refusal payloads."),
        ("backend/app/services", "Business logic. recommendation.py validates inputs, computes requirements, filters and ranks materials. database.py manages SQLite connections, seeding and app startup."),
        ("backend/app/core", "Pure physics functions with no web or database code: WVTR, OTR, MAP gas composition, Arrhenius temperature correction and rounding rules."),
        ("backend/app/data", "Data layer: SQLite schema, the seeded database file, and seed scripts for materials, commodities and sources."),
        ("backend/tests", "Automated tests for physics examples and API behaviour, including refusals and edge cases."),
        ("07_LANDING/web/app", "Next.js App Router pages and the same-origin API proxy that forwards /api/engine/* to the FastAPI engine."),
        ("07_LANDING/web/components", "Reusable interface pieces: landing sections, dashboard wizard, result panel, design-system UI components."),
        ("07_LANDING/web/lib", "Shared frontend logic: typed API client, commodity catalogue, market index and utility helpers."),
        ("07_LANDING/web/i18n + messages", "Translation configuration and message files for 10 Indian languages."),
        ("07_LANDING/web/public", "Static files, market data JSON and images served by the web app."),
        ("01_PRODUCT", "Product definition: the PRD with the verbatim problem statement, numbered requirements, feasibility limits and roadmap."),
        ("02_ENGINEERING", "Technical design: architecture, physics and selection specifications, API contract, error and refusal specification, decisions (ADRs)."),
        ("03_QUALITY", "How quality is checked: test plan, validation plan with expected arithmetic values, acceptance criteria."),
        ("04_RESEARCH", "Research evidence: source library, film and food property data, state of the art, open questions."),
        ("05_REFERENCES", "Archived papers and the manifest with checksums and access status."),
        ("06_DECK", "Presentation content and slide images."),
        ("scripts", "Utility scripts for market data, images, charts and this PDF."),
        ("assets", "Deck and landing visual assets kept out of the project root."),
        ("fonts", "Local font files used by the web app and PDF output."),
    ]
))

# ------------------------------------------------------------------ 5
story.append(PageBreak())
story.append(Paragraph("5. Tech Stack", H2))
story.append(two_col_table(
    [
        ("Layer", "Technology"),
        ("Frontend", "Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Motion, Lenis, next-intl (10 Indian languages), Firebase Auth."),
        ("Backend API", "Python 3.10+, FastAPI 0.115, Uvicorn, Pydantic v2."),
        ("Engine", "Deterministic Python physics: mass balance for WVTR and OTR, respiration and MAP equilibrium, Arrhenius correction, weighted ranking."),
        ("Database", "SQLite with foreign keys and CHECK constraints; seeded materials, commodities, sources and properties."),
        ("Testing", "pytest with FastAPI TestClient; physics reproduction tests and endpoint tests."),
        ("Deployment", "Next.js app deployable to Vercel; FastAPI engine via Docker on Render or similar; serverless config included."),
    ]
))

# ------------------------------------------------------------------ 6
story.append(Paragraph("6. How to Run and Test", H2))
story.append(boxed([Preformatted(
    "Web app (from repo root):\n"
    "  npm run dev          -> http://localhost:3000\n\n"
    "Backend engine (from backend/):\n"
    "  ./.venv/bin/python3.14 -m uvicorn main:app --host 127.0.0.1 --port 8000\n"
    "  (or npm run backend from the repo root)\n\n"
    "Tests (from repo root):\n"
    "  PYTHONPATH=. backend/.venv/bin/python3.14 -m pytest backend/tests -q\n\n"
    "Note: the venv python symlink points to Python 3.9; use python3.14 for tests.",
    MONO,
)]))

# ------------------------------------------------------------------ 7
story.append(Paragraph("7. Current Status", H2))
story.append(Paragraph(
    "The website, engine, tests and documentation are in place for presentation. "
    "End-to-end checks cover the landing page, dashboard route, API proxy, health check and recommendation API. "
    "The API returns correct refusals and input errors instead of crashing. Main remaining limits are data coverage "
    "(more materials and commodity parameters would reduce refusals), no physical shelf-life testing, and no "
    "life-cycle assessment. These limits are documented in the project files and shown in the interface.",
    P,
))
story.append(Paragraph(
    "Key references: README.md, 01_PRODUCT/PRD_TECHNICAL.md, 02_ENGINEERING/ARCHITECTURE.md, "
    "02_ENGINEERING/API_CONTRACT.md, 03_QUALITY/VALIDATION_PLAN.md, 02_ENGINEERING/ERROR_AND_REFUSAL_SPEC.md.",
    SMALL,
))


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont(BODY_FONT, 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20 * mm, 12 * mm, "PackWise (SIH26236) - Project Overview")
    canvas.drawRightString(190 * mm, 12 * mm, f"Page {doc.page}")
    canvas.setStrokeColor(LINE)
    canvas.line(20 * mm, 15 * mm, 190 * mm, 15 * mm)
    canvas.restoreState()


doc = SimpleDocTemplate(
    str(OUT),
    pagesize=A4,
    leftMargin=20 * mm,
    rightMargin=20 * mm,
    topMargin=18 * mm,
    bottomMargin=20 * mm,
    title="PackWise (SIH26236) - Project Overview",
    author="Team SIH26236",
)
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")
