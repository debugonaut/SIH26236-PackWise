"""Generate PackWise_Viva_Preparation.pdf — course 2304333T viva prep."""

from html import escape as esc
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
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
OUT = ROOT / "PackWise_Viva_Preparation.pdf"

try:
    pdfmetrics.registerFont(TTFont("Body", str(ROOT / "fonts/GoogleSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("Bold", str(ROOT / "fonts/GoogleSans-Bold.ttf")))
    BODY_FONT, BOLD_FONT = "Body", "Bold"
except Exception:
    BODY_FONT, BOLD_FONT = "Helvetica", "Helvetica-Bold"

ACCENT = colors.HexColor("#1F6F5C")
ACCENT_LIGHT = colors.HexColor("#E8F1ED")
INK = colors.HexColor("#1A1A1A")
MUTED = colors.HexColor("#555555")
BOX_BG = colors.HexColor("#F4F7F5")
LINE = colors.HexColor("#D3DDD7")
CODE_BG = colors.HexColor("#F0F0F0")

H1 = ParagraphStyle("H1", fontName=BOLD_FONT, fontSize=19, leading=23, textColor=INK, spaceAfter=4)
H2 = ParagraphStyle("H2", fontName=BOLD_FONT, fontSize=13.5, leading=18, textColor=ACCENT, spaceBefore=14, spaceAfter=5)
H3 = ParagraphStyle("H3", fontName=BOLD_FONT, fontSize=10.5, leading=14, textColor=INK, spaceBefore=8, spaceAfter=3)
P = ParagraphStyle("P", fontName=BODY_FONT, fontSize=9.2, leading=13.2, textColor=INK, spaceAfter=4)
SMALL = ParagraphStyle("SMALL", fontName=BODY_FONT, fontSize=7.8, leading=10.5, textColor=MUTED, spaceAfter=3)
QST = ParagraphStyle("Q", fontName=BOLD_FONT, fontSize=9.2, leading=12.8, textColor=INK, spaceBefore=5, spaceAfter=2)
ANS = ParagraphStyle("A", fontName=BODY_FONT, fontSize=9.0, leading=12.8, textColor=INK, leftIndent=8, spaceAfter=4)
BUL = ParagraphStyle("BUL", parent=P, leftIndent=10, bulletIndent=2, spaceAfter=2)
MONO = ParagraphStyle("MONO", fontName="Courier", fontSize=7.4, leading=9.4, textColor=INK)
CELL = ParagraphStyle("CELL", parent=P, fontSize=7.9, leading=10.4, spaceAfter=0)
CELL_B = ParagraphStyle("CELL_B", parent=CELL, fontName=BOLD_FONT)
CELL_HEAD = ParagraphStyle("CELL_HEAD", parent=CELL, fontName=BOLD_FONT, textColor=colors.white)

story = []


def h1(t):
    story.append(Paragraph(esc(t), H1))


def h2(t):
    story.append(Paragraph(esc(t), H2))


def h3(t):
    story.append(Paragraph(esc(t), H3))


def p(t):
    story.append(Paragraph(esc(t), P))


def small(t):
    story.append(Paragraph(esc(t), SMALL))


def bullets(items):
    for it in items:
        story.append(Paragraph(esc(it), BUL, bulletText="-"))


def qa(q, a):
    story.append(KeepTogether([Paragraph(esc(q), QST), Paragraph(esc(a), ANS)]))


def code(text):
    t = Table([[Preformatted(text.strip("\n"), MONO)]], colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), CODE_BG),
        ("BOX", (0, 0), (-1, -1), 0.4, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(t)
    story.append(Spacer(1, 1.5 * mm))


def table(headers, rows, widths=None):
    if widths is None:
        widths = [170 * mm / len(headers)] * len(headers)
    data = [[Paragraph(esc(h), CELL_HEAD) for h in headers]]
    for r in rows:
        data.append([Paragraph(esc(str(c)), CELL) for c in r])
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
        ("GRID", (0, 0), (-1, -1), 0.4, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7F9F8")]),
    ]))
    story.append(t)
    story.append(Spacer(1, 2 * mm))


def box(text):
    t = Table([[Paragraph(esc(text), P)]], colWidths=[170 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BOX_BG),
        ("BOX", (0, 0), (-1, -1), 0.6, LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(t)
    story.append(Spacer(1, 2 * mm))


# =====================================================================
# COVER
# =====================================================================
h1("PackWise (SIH26236) - Viva Preparation Guide")
h2("Fundamentals of Full Stack Development - Course 2304333T")
p("TY BTech Computer Engineering, Semester V. Course credits: 2. Total marks: 75 "
  "(IA 15 + MSE 20 + ESE 40). This guide covers the project, the syllabus, the full "
  "60-question course question bank, and project-specific viva questions.")
box("How to use this guide: First learn the 60-second pitch and the demo flow. Then study the "
    "project-specific questions and answers. Then read the syllabus mapping table. Finally use "
    "the 60 question-bank answers as revision. Every answer links back to the project where possible.")

h2("1. The 60-Second Pitch")
box("PackWise is an intelligent packaging recommendation system for food products. "
    "A user gives the food properties (moisture, fat, pH, respiration rate) and storage conditions "
    "(shelf life, temperature, humidity, storage type). The engine computes the barrier the package needs "
    "using mass-transfer physics: required WVTR, required OTR, and for fresh produce the MAP gas mix. "
    "It filters a material database against those hard constraints, explains every rejected material with "
    "its margin, and ranks the survivors by barrier fit, cost and sustainability. When a required value "
    "is missing, it refuses with a clear message instead of guessing. "
    "The stack is Next.js 16 and React 19 on the front end, FastAPI in Python and SQLite on the back end. "
    "It is deterministic: same inputs and same data give the same answer, and every number can be recomputed by hand.")

h2("2. Project at a Glance")
table(["Item", "Detail"], [
    ("Project name / ID", "PackWise / SIH26236"),
    ("Type", "Web application: decision-support tool for food packaging"),
    ("Frontend", "Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Motion, next-intl (10 languages), Firebase Auth"),
    ("Backend", "Python 3.10+, FastAPI 0.115, Uvicorn, Pydantic v2"),
    ("Database", "SQLite with foreign keys and CHECK constraints, 10 seeded packaging materials"),
    ("Core engine", "Deterministic mass-balance physics, rule-based filtering, weighted ranking"),
    ("Main endpoints", "GET /, GET /health, GET /debug, GET /materials, GET /api/v1/materials, POST /recommend, POST /api/v1/recommend, GET /recommend"),
    ("Frontend to backend path", "Browser -> /api/engine/[...path] Next.js proxy -> FastAPI engine (ENGINE_URL)"),
    ("Tests", "22 passing tests: physics reproduction + API behaviour (pytest)"),
    ("Deployment", "Frontend on Vercel; backend via Docker on Render/Render blueprint; serverless config in vercel.json"),
], widths=[40 * mm, 130 * mm])

h2("3. Demo Flow (2-3 minutes)")
bullets([
    "Open the landing page. Show the headline, the problem section, and the language switcher (10 Indian languages).",
    "Open the dashboard. Pick the preset 'A 200 g biscuit pack' (2% to 4% moisture, 180 days).",
    "Submit. Point out: required WVTR = 0.51 g/(m2 day), binding constraint = MOISTURE_GAIN, top pick = Metalized BOPP, rejected materials with margins (for example LDPE 19.6x too permeable).",
    "Open 'How this was worked out' to show derivation notes.",
    "Pick the guava preset. Show MAP path: predicted gas mix and respiration binding constraint.",
    "Show a refusal: clear the critical moisture for a high-moisture product. Show R-02 with why needed and how to supply.",
    "Mention tests: 22 passing, including 0.51 WVTR, 86 days O2 shelf life, 4.97/2.91% MAP prediction.",
    "Mention refactor: clean backend layout (api, middleware, schemas, services, core, data, tests).",
])

# =====================================================================
# PROJECT SPECIFIC VIVA
# =====================================================================
story.append(PageBreak())
h2("4. Project-Specific Viva Questions and Answers")

project_qa = [
("Q1. What problem does PackWise solve?",
 "Packaging material selection today depends on expert knowledge and manual analysis. Small food businesses, startups, farmers and local manufacturers often do not know barrier properties, permeability or storage effects. A wrong film causes moisture gain, oxidation, spoilage, texture loss and shorter shelf life. PackWise computes the required barrier from physics and recommends suitable materials with reasons, so a non-expert can choose and check the answer."),
("Q2. Is this AI or machine learning? The problem statement says AI-powered.",
 "The decision path is deterministic physics and rules, not a trained model. We made this choice on purpose: a learned answer cannot be recomputed by the user, and the problem statement asks for correct, explainable recommendations. The engine computes WVTR and OTR from equations, filters by hard constraints, and ranks by a weighted score. No language model is in the decision path. Input validation and future estimation of missing parameters are possible ML slots, but they are labelled estimates and never presented as measurements."),
("Q3. Explain the full request flow from browser to database and back.",
 "1) User submits the dashboard form. React state holds strings and validates ranges. 2) lib/api.ts sends POST /api/engine/recommend. 3) Next.js route app/api/engine/[...path]/route.ts forwards the request server-side to ENGINE_URL (local FastAPI on port 8000, or hosted engine in production, or the value of ENGINE_URL). 4) FastAPI route app/api/routes/recommend.py reads the JSON, supports flat and nested contract formats, and calls services/recommendation.py. 5) The service validates inputs (R-07/R-08), checks missing values (R-02), checks contradictions (R-06), computes WVTR/OTR/MAP with core/physics.py, queries SQLite through services/database.py, filters and ranks materials. 6) The response model validates the JSON. 7) The proxy returns it unchanged to the browser, which parses it with typed narrowing and renders requirement, recommendation, alternatives and eliminations."),
("Q4. What is the backend folder structure and why?",
 "It follows a standard SaaS layout. app/api/routes holds endpoint handlers only. app/middleware holds cross-cutting request code (CORS). app/schemas holds Pydantic request/response models. app/services holds business logic: recommendation and database. app/core holds pure physics formulas with no web or database code. app/data holds the SQLite schema, database file and seed scripts. tests holds pytest suites. backend/main.py is only an entry point that imports app.main:app. This separation makes layers testable alone and keeps HTTP code out of the physics."),
("Q5. How does the frontend talk to the backend? Why use a proxy?",
 "The browser calls same-origin /api/engine/*. The Next.js route handler forwards to the engine. A direct call to http://127.0.0.1:8000 only works on the machine running the browser, so deployments failed and localhost versus 127.0.0.1 caused confusing errors. The proxy keeps the engine address a server-side setting. ENGINE_URL overrides it. In production the default is the hosted engine; in development it is 127.0.0.1:8000. The proxy also re-labels failures: 502 engine_unreachable and 504 engine_timeout, with a timeout of 25 seconds."),
("Q6. What is CORS and where is it handled in your project?",
 "CORS (Cross-Origin Resource Sharing) is a browser security rule. A page on one origin (scheme + host + port) cannot read a response from a different origin unless the server allows it with Access-Control-Allow-Origin. Our FastAPI app adds CORSMiddleware in app/middleware/cors.py with allow_origins=['*'], all methods and all headers. The main frontend path uses the same-origin proxy, so the browser does not make a cross-origin request at all. CORS is still enabled for direct clients and testing."),
("Q7. Which REST principles does your API follow?",
 "Client-server separation: React UI and FastAPI server are independent. Statelessness: each request carries all inputs; the server stores no session. Cacheability: recommendation responses set no-store because they are computations. Uniform interface: resource paths and standard HTTP verbs; /recommend is an action-style RPC endpoint, while /materials and /health are resource reads. Layered system: the Next proxy is a layer between browser and engine. The API returns JSON and uses status codes 200, 400, 422/400 validation, 404, 500."),
("Q8. Why are refusals returned with HTTP 200?",
 "The error and refusal specification says an insufficient-input condition is a valid informative answer, not a transport error. If we returned 400, the UI would treat it as a failure and show a generic error. With HTTP 200 and status R-02 or R-04, the user gets a structured refusal: what is missing, why it is needed, how to supply it, and what would be unblocked. HTTP error codes are kept for malformed requests (for example invalid JSON or a non-object body returns 400) and server faults."),
("Q9. List the status codes your API can return and what each means.",
 "R-01_OK: recommendation produced. R-02_MISSING_PRODUCT_PARAMETER: required value missing with no safe default. R-04_NO_CANDIDATE_MEETS_REQUIREMENT: requirement computed but no material passes, nearest candidate returned with margin. R-06_CONTRADICTORY_CONSTRAINTS: for example initial and critical moisture are equal. R-07_INPUT_OUT_OF_RANGE: value outside plausible physical range. R-08_INPUT_MALFORMED: wrong type or non-positive mass, area, volume, or invalid storage type. The full spec also defines R-03 missing respiration data, R-05 insufficient property data and R-09 parameter out of validity. Invalid JSON returns HTTP 400."),
("Q10. What is WVTR and how is the requirement computed? Give the biscuit example.",
 "WVTR is Water Vapour Transmission Rate: grams of water vapour passing through one square metre of film per day. The moisture budget is: allowable gain = mass x (critical moisture - initial moisture). Divide by film area x shelf life. Example: 200 g biscuit pack, 2% initial, 4% critical, area 0.0437 m2 (437 cm2, a 15 x 15 cm pouch), shelf life 180 days. Allowable gain = 200 x (0.04 - 0.02) = 4.0 g. Required WVTR = 4.0 / (0.0437 x 180) = 0.5085, rounded half-up to 0.51 g/(m2 day)."),
("Q11. What is OTR and how is it computed?",
 "OTR is Oxygen Transmission Rate: cubic centimetres of oxygen through one square metre per day. For non-respiring food, the engine computes the maximum film OTR from the allowed oxygen uptake. The reference tolerance is 75 mg O2 per kg product. Allowed O2 mass = mass in kg x 75 mg/kg. Convert to volume using STP molar volume 22414 cm3/mol and O2 molar mass 31.998 g/mol. Then divide by shelf life and area, and convert from air basis to 100% O2 basis using the 0.209 oxygen fraction in air. For respiring produce, the requirement comes from respiration: daily O2 use divided by area and the driving force (ambient O2 minus target O2, for example 20.9% - 5%)."),
("Q12. Explain the MAP calculation for fresh produce.",
 "Fresh produce keeps respiring and consumes O2 while producing CO2. A film controls gas exchange. At steady state, O2 entering through the film equals O2 consumed by respiration. The engine computes the required OTR from respiration rate, package mass, area and target O2 percentage (5%). It also predicts the equilibrium gas mix: O2, CO2 and N2, with N2 balanced to 100%. For the guava reference case at 10 C it predicts about 4.97% O2 and 2.91% CO2, while the source measured 5.20% and 3.34%. We report the prediction, not the target. If the required O2 flux is higher than intact film can pass, the response warns that micro-perforation is needed."),
("Q13. What is the Arrhenius correction and why does it matter?",
 "Film permeability depends strongly on temperature. The Arrhenius equation corrects a transmission rate from the test temperature to the storage temperature: GTR(T) = GTR_ref x exp[-(Ea/R) x (1/T - 1/T_ref)]. Ea is activation energy in J/mol, R is 8.314 J/(mol K), temperatures are in Kelvin. In the source data, raising temperature by 15 K increased OTR about 3.08 times for BOPP, 2.91 times for PVC and 3.05 times for LDPE. This matters because comparing a value measured at 38 C with a requirement at 10 C without correction can create a large error; the project documents a 4.2x spread from conditions alone."),
("Q14. Why does the system sometimes refuse instead of using a default?",
 "Most target users do not know their product's critical moisture content or respiration rate. A default would produce a confident but wrong number that the user cannot detect. For dry foods we do have a documented safe-storage fallback at water activity 0.60 (about 7% critical moisture), and we return a warning that says it is an assumption. For high-moisture products (above 20% moisture) that fallback would mean catastrophic dehydration, so the engine refuses with R-02 and asks for critical_moisture_pct. The refusal tells the user exactly which measurement unblocks the request."),
("Q15. What are the hard constraints for filtering materials?",
 "1) Fat resistance: if fat/oil > 15%, materials with poor fat resistance are removed (HC-11). 2) Frozen compatibility: at frozen storage or sub-zero temperature, BOPP and Metalized BOPP are removed because BOPP becomes brittle near its glass transition (HC-09). 3) WVTR ceiling: if a film's lowest WVTR is above the required WVTR, it is removed (HC-01) with a ratio such as '19.6x too permeable'. 4) Respiration: for respiring produce, very hermetic films are removed because they suffocate the produce (HC-04); if perforation is disabled, films below the required OTR are removed. 5) Oxygen ceiling for high-fat or long-shelf-life foods (HC-03). Each elimination returns the constraint code, required value, actual value, margin and reason."),
("Q16. How is the ranking score calculated?",
 "Each survivor gets a 0 to 100 score. Default weights: barrier fit 40%, cost 35%, sustainability 25%. Barrier score is 1.0 when the safety margin (required WVTR divided by film minimum WVTR) is between 1 and 4, 0.5 below 1, and penalised logarithmically above 4 to avoid over-engineering. Cost score maps the INR range 5 to 35 per square metre to 0.1-1.0. Sustainability score: biodegradable/compostable 1.0, mono-material recyclable 0.85, recyclable with caveats 0.65, else 0.30. The user can choose prioritise='cost' or 'sustainability' to change weights. Top pick plus two alternatives are returned."),
("Q17. What is the API request format?",
 "Flat JSON keys: commodity_name, moisture_pct, critical_moisture_pct, fat_oil_pct, ph, respiration_rate, desired_shelf_life_days, storage_temp_c, relative_humidity_pct, storage_type, transport_duration_hrs, package_mass_g, package_area_m2, package_volume_cm3, optionally prioritise and allow_perforation. The API also accepts the nested API_CONTRACT.md envelope with commodity.or_overrides, requirement and package blocks carrying value and unit, and converts units such as months to days, kg to g, cm2 to m2 and litres to cm3. A GET /recommend query version exists for quick testing."),
("Q18. How is data stored and how does provenance work?",
 "SQLite holds tables: source, materials, material, material_property, commodity, commodity_property, physical_parameter, structure and material_layer. The materials table has names, common name, example products, OTR/WVTR ranges with units, thickness range, approximate cost, sustainability tag, fat resistance, confidence grade and source citation. CHECK constraints enforce valid enumerations and require temperature, humidity and driving force for OTR/WVTR/CTR rows. Seed scripts populate data. On startup the app copies the bundled DB to a writable temp path, runs schema init and seeds if needed, so it works on read-only serverless hosts too."),
("Q19. What is the difference between this project and a simple lookup table?",
 "A lookup returns a film for a commodity. PackWise first computes the requirement from the user's mass, area, shelf life, moisture limits and storage conditions. The same commodity gives different requirements when shelf life or pack size changes. It also shows the binding failure mode, elimination margins, alternatives, and structured refusals. The output is a specification the user can take to any supplier, not a single material name."),
("Q20. How did you test the project?",
 "Two layers. Physics unit tests reproduce published arithmetic: 86 days oxygen shelf life, 0.96 cm3/(m2 day) film OTR, 186 days from measured package OTR, 0.51 WVTR biscuit example, low-moisture fallback, MAP gas composition, Arrhenius temperature factors. API tests use FastAPI TestClient with an in-process client: biscuit recommendation, fat filter, refusals R-02/R-04/R-06/R-07/R-08, MAP, nested contract with unit conversion, priority change, perforation toggle, frozen storage and 0 C preservation. There are 22 passing tests. We also ran live HTTP end-to-end probes and frontend proxy checks. We do not claim accuracy percentages because the problem statement asks for none."),
("Q21. What bugs did you find and fix during testing?",
 "1) Moisture below 1% (for example 0.3% ghee) was misinterpreted as a fraction, giving 100x wrong WVTR; fixed by always dividing percentage by 100. 2) Zero values such as 0 C, pH 0 and 0% RH were replaced by defaults because of the Python 'or' pattern; fixed with explicit None checks. 3) Bad inputs caused HTTP 500 crashes (negative values, strings, equal moisture levels); fixed with structured R-06/R-07/R-08 responses. 4) Invalid JSON returned a misleading R-02; now returns HTTP 400. 5) R-04 nearest-candidate selection was wrong; now picks the smallest margin. 6) A refactor briefly placed a helper function in the wrong module; tests caught it and it was moved."),
("Q22. What are the limitations of the project?",
 "Validation is arithmetic reproduction of published results, not physical testing; no film was measured and no package was stored. Material property data covers a limited set of conditions and materials. Commodity data is partial for many foods, so refusals are common outside the supported set. High-barrier predictions do not model pinholes, humidity dependence is not modelled, cost is approximate and manual, sustainability is a family-level tag not a life-cycle assessment, and the system does not give food-contact legal clearance. These limits are documented and shown in the UI."),
("Q23. Security: how do you handle auth and secrets?",
 "The web app uses Firebase Authentication with Google, GitHub, email/password and anonymous guest login. The dashboard/lab route works without login for evaluation. Firebase config is read from NEXT_PUBLIC_* environment variables with safe fallbacks. No private keys or passwords are committed. The backend API has no authentication in this demo, as per the API contract first release. For production we would add token verification, rate limiting, HTTPS termination and restrictive CORS."),
("Q24. Explain the internationalisation feature.",
 "The frontend uses next-intl with a middleware that matches locale prefixes for 10 Indian languages: English, Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam and Punjabi. Unprefixed routes like /dashboard redirect to the default locale. Message files live in messages/*.json. UI text is translated; scientific units, ASTM codes and refusal codes stay in technical English form. Page titles and metadata are localised."),
("Q25. How is the project deployed?",
 "The frontend is a Next.js app deployable to Vercel. The backend has a Dockerfile (python:3.11-slim, uvicorn main:app on PORT) and a render.yaml blueprint with health check /health, rootDir backend and build filter backend/**. A backend/vercel.json exists for serverless Python builds. Environment variables: ENGINE_URL points the frontend proxy at the engine; Firebase NEXT_PUBLIC_* variables configure auth; PORT sets the container port. The frontend proxy defaults to the hosted engine in production, so deployment works without extra config."),
("Q26. Why did you use FastAPI and SQLite instead of Node.js, Express and MongoDB taught in the course?",
 "The core is numerical physics and deterministic calculations. Python has clear numeric code and the team was strong in Python; FastAPI gives automatic validation with Pydantic, typed OpenAPI docs and good performance. SQLite fits a small, read-heavy, single-file dataset that must work offline and deploy anywhere, and gives strong relational constraints and foreign keys. Concept-for-concept the syllabus still applies: FastAPI routers are like Express routes, CORS middleware is like Express middleware, Pydantic schemas are like Mongoose schemas, services are like controllers, and the SQLite database is like a relational Mongo replacement. If we ported to the course stack, Express routes would map one-to-one and MongoDB collections would replace the relational tables."),
("Q27. What happens if the engine is down?",
 "The Next.js proxy fetch fails or times out after 25 seconds. It returns HTTP 502 with error 'engine_unreachable' or HTTP 504 with 'engine_timeout', plus the address it tried in the x-engine-target header and detail. The frontend api.ts detects this failure envelope, throws a typed RequestFailure with kind network or timeout, and the UI shows a clear error with a retry button instead of crashing."),
("Q28. How is the temperature correction applied in recommendations?",
 "The physics module provides temperature_corrected_gtr and fit_activation_energy. The recommendation path uses storage temperature for the MAP equilibrium composition (O2/CO2 variation with temperature) and for frozen compatibility checks. The documented Arrhenius factors are validated in tests. The project warns that O2 and CO2 activation energies differ for the same polymer (BOPP 3.08 versus 4.23 factor), so activation energy is not shared blindly between gases."),
]
for q, a in project_qa:
    qa(q, a)

# =====================================================================
# SYLLABUS MAPPING
# =====================================================================
story.append(PageBreak())
h2("5. Syllabus Mapping: Course Units to This Project")
table(["Unit", "Syllabus topics", "Where it appears in PackWise"], [
    ("Module 1: Internet and Web Fundamentals",
     "Client-server architecture, DNS, hosting, HTTP/HTTPS, URL, browsers, developer tools, Git/GitHub, VS Code",
     "Next.js client + FastAPI server (client-server). Vercel/Render deployment and ENGINE_URL (hosting). HTTP methods and status codes across /recommend, /health, /materials; JSON over HTTPS. Git repository; VS Code. Proxy route and IP/port concepts."),
    ("Module 2: HTML5 and CSS3",
     "Semantic HTML5, lists, tables, forms, multimedia, CSS selectors and specificity, box model, Flexbox, Grid, responsive design, media queries, Tailwind (self study)",
     "React components render semantic HTML (header, nav, main, section, footer). Dashboard form uses input types and validation. Result panel uses tables/lists/cards. Tailwind CSS v4 utility classes implement Flexbox/Grid and responsive breakpoints. Theme and design tokens. Accessibility labels and aria attributes."),
    ("Module 3: JavaScript Programming",
     "Variables, data types, functions and scope, objects/arrays, DOM, events, ES6, promises, async, form validation, dynamic content, Fetch API (self study)",
     "TypeScript (typed JavaScript) in the whole Next.js frontend. Async/await and AbortController in lib/api.ts requestRecommendation. Fetch API with timeout and error handling. Array methods for commodity search and category medians. Form validation in requirement-form.tsx. Dynamic rendering with React state. JSON for API payloads."),
    ("Module 4: Backend Fundamentals",
     "Node.js event loop, npm and packages, Express server, routing, route parameters, middleware, request/response, REST, CRUD, error handling, API testing, JWT (self study)",
     "FastAPI replaces Express, Uvicorn runs the server. Routers in app/api/routes (health, materials, recommendation) with path and query parameters (GET /recommend). Middleware in app/middleware (CORS, same role as Express middleware). Pydantic request/response models (like request validation middleware). Central error handling via validation statuses and HTTP 400/502/504. pytest + TestClient does API testing. Firebase Auth is used instead of JWT."),
    ("Module 5: Database Integration and Deployments",
     "MongoDB, NoSQL, BSON, CRUD, data modelling, Mongoose, integration with REST, mini full-stack app, env variables, Render/Netlify/Vercel, MongoDB Atlas, CI/CD",
     "SQLite database in app/data with schema.py, seed scripts and migrations. CRUD queries in database.py and recommendation.py. Data modelling with foreign keys and CHECK constraints. Node-style ODM concept is Pydantic schemas. Env vars ENGINE_URL and NEXT_PUBLIC_FIREBASE_*. Render blueprint (render.yaml), Vercel config, Docker. Full-stack request flow verified end to end."),
], widths=[36 * mm, 62 * mm, 72 * mm])
box("If the examiner asks why the stack differs from the syllabus: say the course teaches full-stack concepts, and the project "
    "implements the same concepts with another production stack. Be ready to map each term: Express middleware -> FastAPI CORS "
    "middleware; Express route -> FastAPI router function; Mongoose model -> Pydantic schema; MongoDB collection -> SQLite table; "
    "npm scripts -> package.json scripts and Python venv.")

# =====================================================================
# FULL QUESTION BANK
# =====================================================================
story.append(PageBreak())
h2("6. Question Bank Answers: Unit 1 - Web Fundamentals, Client-Server, DNS and Hosting")

u1 = [
("Q1. Explain the client-server architecture with a neat diagram. Discuss components, working, advantages, limitations and applications.",
 "The client-server model splits work between service requester (client) and service provider (server). Components: client device and browser/app, network (LAN/Internet), server software (web server, app server, database), and protocol (HTTP/HTTPS, TCP/IP). Working: client sends a request over the network to the server's address and port; the server processes it, accesses data if needed, and returns a response; the client renders the result. Diagram: [Client Browser/App] --HTTP request--> [Network: Internet/DNS/TCP] --> [Web/App Server] --> [Database]; response returns along the same path. Advantages: centralised data and control, security management, easier backups, scalability, shared resources, thin clients. Limitations: network dependency, server is a single point of failure unless replicated, server load and cost, latency. Applications: websites, e-commerce, email, banking, social media, cloud apps, APIs, online learning."),
("Q2. Differentiate between 2-tier, 3-tier and n-tier architectures with suitable diagrams and examples.",
 "2-tier (client-server): client talks directly to database/server. Diagram: [Client UI] <-> [Database/Server]. Example: small desktop app connecting to a local database; a simple PHP page querying MySQL. Pros simple; cons poor scalability, business logic tied to client, weak security. 3-tier: presentation tier (browser/UI), application/business logic tier (API server), data tier (database). Diagram: [Client] <-> [Application Server] <-> [Database]. Example: this web app (Next.js -> FastAPI -> SQLite). Pros separation of concerns, security, scalability, reuse logic across clients. n-tier: more layers such as load balancer, API gateway, cache, microservices, message queue, CDN, authentication service. Example: large e-commerce with CDN, load balancer, microservices and distributed database. Pros high scale and availability; cons complexity, latency, operational cost."),
("Q3. Explain the complete DNS resolution process with a neat diagram, naming the role of the resolver, root, TLD and authoritative servers.",
 "DNS translates domain names to IP addresses. Steps: 1) User types www.example.com. Browser cache, OS cache and hosts file are checked. 2) Stub resolver on the device sends a query to the configured recursive resolver (ISP or 8.8.8.8/1.1.1.1). 3) Resolver checks its cache; if missing, it asks a root server. 4) Root server replies with a referral to the .com TLD name servers. 5) TLD server refers to the domain's authoritative name servers. 6) Authoritative server returns the final answer (A/AAAA record) for www.example.com. 7) Resolver caches the record for the TTL period and returns it to the client, which connects to the IP. Diagram: Client -> Resolver -> Root -> TLD (.com) -> Authoritative -> Resolver -> Client. Roles: resolver handles full lookup and caching; root points to TLDs; TLD points to the domain's nameservers; authoritative holds the actual records for the domain."),
("Q4. Domain www.techstart.in shows 'Site Cannot Be Reached'. Analyse causes and explain A, CNAME, NS, MX records.",
 "Possible causes: DNS records missing or wrong (no A record for www or @, wrong IP), nameservers not changed to the hosting provider's NS, DNS propagation still pending, expired domain, server is down or firewall/security group blocks ports 80/443, TLS/HTTPS misconfiguration, web server not listening, or client network issue. Checks: use nslookup/dig for A and NS, check DNS propagation, verify web server is reachable by IP, check hosting logs and firewall. Records: A record maps a host name to an IPv4 address (example: www -> 203.0.113.10). AAAA maps to IPv6. CNAME maps one name to another name (alias), for example blog.techstart.in -> techstart.in or www -> hosting CDN target; cannot be used at zone apex in many providers. NS records define which name servers are authoritative for the domain (example: ns1.host.com). MX records define mail servers for the domain (priority + host). For the error: ensure NS points to the provider, A record matches server IP, and web server and firewall allow traffic."),
("Q5. Startup expects traffic spikes. Compare shared, VPS, dedicated and cloud hosting and recommend.",
 "Shared hosting: many sites on one server, low cost, limited resources, neighbours affect performance, little control. VPS: virtual private server with dedicated share of CPU/RAM, root access, scalable vertically to a point, good for predictable moderate traffic. Dedicated: whole physical server, highest control and performance, expensive, fixed capacity, manual scaling. Cloud hosting: virtual resources on a provider network, on-demand scaling, pay as you use, load balancing, managed databases, high availability across zones. Recommendation: cloud hosting or a PaaS (Render, AWS, Azure, Google Cloud) because traffic spikes need automatic horizontal scaling, load balancing and pay-per-use cost. Add a CDN, autoscaling group and managed database. This project uses Render/Vercel style managed deployment."),
("Q6. List HTTP request methods and the five classes of HTTP status codes with one example each.",
 "Methods: GET (read), POST (create/submit), PUT (replace), PATCH (partial update), DELETE (remove), HEAD (headers only), OPTIONS (capabilities/CORS preflight). Status classes: 1xx Informational (100 Continue, 101 Switching Protocols); 2xx Success (200 OK, 201 Created, 204 No Content); 3xx Redirection (301 Moved Permanently, 302 Found, 304 Not Modified); 4xx Client Error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 422 Validation Error, 429 Too Many Requests); 5xx Server Error (500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout). In PackWise: 200 for successful answers and structured refusals, 400 for malformed JSON, 502/504 from the proxy when the engine is unreachable or slow."),
("Q7. Explain the structure of an HTTP request and response with an example.",
 "Request: request line (method, path, HTTP version), headers (key: value pairs), blank line, optional body. Example: POST /recommend HTTP/1.1; Host: 127.0.0.1:8000; Content-Type: application/json; Content-Length: 87; blank line; {\"commodity_name\":\"Biscuit\",\"moisture_pct\":2}. Response: status line (HTTP version, status code, reason), headers, blank line, body. Example: HTTP/1.1 200 OK; Content-Type: application/json; blank line; {\"status\":\"R-01_OK\",...}. Headers carry metadata: content type, length, cache control, cookies, authorization, CORS headers."),
("Q8. Define a web server and a web browser. State the role of each in serving a web page.",
 "A web browser is the client application. It provides the interface, resolves URLs, sends HTTP requests, parses HTML/CSS, executes JavaScript, renders pages and stores cookies/cache. A web server is software (or the machine running it) that listens on a port, accepts HTTP requests, maps paths to files or application code, runs server-side logic, and sends responses. Depending on architecture, the web server serves static files and forwards dynamic requests to an application server (for example Nginx reverse-proxy to a FastAPI/Node process). In this project the Next.js server serves the UI and proxies API paths to the FastAPI engine."),
("Q9. Analyse what happens from typing a URL until the page is displayed. Show steps in a diagram.",
 "Steps: 1) Browser parses URL (scheme, host, port, path, query). 2) DNS lookup resolves host to IP (cache -> resolver -> root -> TLD -> authoritative). 3) Browser opens TCP connection to server port 80/443 (three-way handshake). 4) For HTTPS, TLS handshake establishes encryption and validates certificate. 5) Browser sends HTTP GET request with headers. 6) Server (or proxy/CDN) routes the request, runs application logic, queries database, and returns HTML. 7) Browser parses HTML and fetches sub-resources (CSS, JS, images) in parallel, building the DOM and CSSOM, running scripts. 8) Render tree, layout and paint show the page. 9) JavaScript may call APIs with fetch (for example our /api/engine/recommend) and update the DOM. Diagram: URL -> Parse -> DNS -> TCP -> TLS -> HTTP Request -> Server -> Response -> DOM/CSSOM -> Render -> JS/API."),
("Q10. Evaluate static versus dynamic website for an online shopping portal. Justify with at least four criteria.",
 "Dynamic is the right choice for an online shopping portal; static is not suitable beyond a small catalogue preview. Criteria: 1) Personalisation and state: portal needs user accounts, cart, orders, inventory; dynamic pages generated per user. 2) Data volume and updates: products, prices and stock change often and are stored in a database; rebuilding static pages constantly is impractical. 3) Transactions and security: payments, authentication and order processing require server-side logic and secure APIs. 4) Search and filtering: dynamic queries and personalisation. 5) Scalability: static sites scale well with CDN, but a portal can combine both: static/CDN for marketing pages and dynamic APIs for catalogue, cart and checkout (hybrid, exactly like our Next.js front end with dynamic API). Static wins only on speed, cost and simple hosting for fixed content."),
]
for q, a in u1:
    qa(q, a)

story.append(PageBreak())
h2("7. Question Bank Answers: Unit 2 - HTML5 and CSS3")
u2 = [
("Q11. Explain HTML tags with syntax and examples: <p>, <strong>, <h1>-<h6>, <img>, <ul>, <a>, <br/>.",
 "HTML tags mark content meaning and come in opening/closing pairs or void elements. Examples:\n"
 "<p>This is a paragraph.</p> defines a paragraph block.\n"
 "<strong>Important</strong> marks important text (bold by default).\n"
 "<h1>Main heading</h1> ... <h6>Smallest heading</h6> define heading levels 1 to 6.\n"
 "<img src=\"logo.png\" alt=\"Company logo\" width=\"120\"> embeds an image; alt text is for accessibility and when image fails.\n"
 "<ul><li>Item 1</li><li>Item 2</li></ul> creates an unordered (bulleted) list.\n"
 "<a href=\"https://example.com\" target=\"_blank\" rel=\"noopener\">Visit</a> creates a hyperlink.\n"
 "<br/> inserts a line break inside text. Note: use CSS for layout spacing, not br."),
("Q12. Explain ordered, unordered and description lists with syntax and examples.",
 "Unordered list <ul>: bulleted items, order does not matter: <ul><li>Milk</li><li>Bread</li></ul>. Ordered list <ol>: numbered items, order matters: <ol type=\"1\" start=\"1\"><li>Mix</li><li>Bake</li></ol>. Description list <dl>: terms <dt> and descriptions <dd>: <dl><dt>WVTR</dt><dd>Water vapour transmission rate</dd><dt>OTR</dt><dd>Oxygen transmission rate</dd></dl>. Lists can be nested inside <li> elements."),
("Q13. Develop an HTML table for a weekly timetable using rowspan, colspan, thead, tbody and caption.",
 "Use <caption> for the table title, <thead> for the header row, <tbody> for data rows, rowspan to merge cells vertically and colspan horizontally. Example:\n"
 "<table border=\"1\"><caption>Weekly Timetable</caption>\n"
 "<thead><tr><th>Time</th><th>Mon</th><th>Tue</th><th>Wed</th></tr></thead>\n"
 "<tbody>\n"
 "<tr><td rowspan=\"2\">9-10</td><td rowspan=\"2\">Maths</td><td>Physics</td><td>FSD</td></tr>\n"
 "<tr><td colspan=\"2\">Lab (Physics + FSD)</td></tr>\n"
 "<tr><td>10-11</td><td colspan=\"3\">Break</td></tr>\n"
 "</tbody></table>. CSS border-collapse can make borders clean. Avoid tables for page layout; use them for tabular data."),
("Q14. Design a page layout using semantic HTML5 tags and explain each role.",
 "<header>: site/header block, logo, navigation; <nav>: major navigation links; <main>: unique main content of the page; <section>: thematic grouping with heading; <article>: self-contained content (a post, card, product); <aside>: side content such as filters, ads or related links; <footer>: bottom block with legal, links, contact. Example structure: <header><nav>...</nav></header><main><section><article>...</article><aside>...</aside></section></main><footer>...</footer>. Semantic tags improve accessibility, screen reader navigation, SEO and code readability. PackWise dashboard uses semantic sections for the requirement form and result cards."),
("Q15. Develop a student registration form using HTML5 input types and validation attributes.",
 "Example:\n"
 "<form action=\"/register\" method=\"post\">\n"
 "<label>Name <input type=\"text\" name=\"name\" required minlength=\"2\"></label>\n"
 "<label>Email <input type=\"email\" name=\"email\" required></label>\n"
 "<label>Password <input type=\"password\" name=\"password\" required minlength=\"8\"></label>\n"
 "<label>Date of birth <input type=\"date\" name=\"dob\" max=\"2010-01-01\"></label>\n"
 "<p>Gender: <label><input type=\"radio\" name=\"gender\" value=\"male\" required>Male</label> <label><input type=\"radio\" name=\"gender\" value=\"female\">Female</label></p>\n"
 "<label><input type=\"checkbox\" name=\"terms\" required> I accept terms</label>\n"
 "<label>Branch <select name=\"branch\" required><option value=\"\">Select</option><option>CE</option><option>IT</option></select></label>\n"
 "<label>Roll No <input type=\"text\" pattern=\"[0-9]{7}\" required></label>\n"
 "<button type=\"submit\">Register</button></form>. Validation attributes: required, pattern, minlength/maxlength, min/max, type checks email/number/date. Always validate again on the server."),
("Q16. Demonstrate inline, internal and external CSS with snippets.",
 "Inline CSS uses the style attribute on one element: <p style=\"color:blue; font-size:16px;\">Hello</p>. Internal CSS uses a <style> block in <head>: <style> p { color: blue; } </style>. External CSS is in a separate .css file linked with <link rel=\"stylesheet\" href=\"styles.css\"> and keeps style reusable and cacheable. Best practice: external CSS for the whole site; internal for page-specific or critical inline styles; inline only for dynamic one-off values. Priority when conflicts happen: inline overrides internal/external (unless !important), and later rules win on equal specificity."),
("Q17. Explain CSS selectors with examples.",
 "Element selector: p { color: teal; } selects all <p>. Class: .card { border: 1px solid #ccc; } selects class=\"card\". ID: #main { width: 100%; } selects id=\"main\" (unique). Group: h1, h2, h3 { font-weight: 700; }. Descendant: nav a { text-decoration: none; } selects links inside nav. Child: ul > li { margin: 4px; }. Attribute: input[type=\"email\"] { border-color: blue; }. Pseudo-class: a:hover, button:focus-visible, li:first-child. Pseudo-element: p::first-line. Combine for precision, for example .dashboard .result h2."),
("Q18. Explain the CSS box model with a diagram and show how margin, border and padding affect element size.",
 "Every element is a rectangular box with four layers: content (text/image), padding (space between content and border, inside the box), border (line around padding), margin (space outside the border between elements). Diagram from inside out: Margin | Border | Padding | Content. Default box-sizing: content-box means total width = content width + left/right padding + left/right border; total occupied width also adds left/right margin. Example: width 200px, padding 10px each side, border 2px each side: total rendered width = 200 + 20 + 4 = 224px; with margin 10px each side it needs 244px of layout space. With box-sizing: border-box, the declared width includes padding and border, so width 200px stays 200px. Tailwind and modern CSS resets often set border-box globally."),
("Q19. Write HTML and CSS for a responsive three-column layout using Flexbox that stacks on mobile.",
 "HTML: <div class=\"row\"><div class=\"col\">A</div><div class=\"col\">B</div><div class=\"col\">C</div></div>. CSS: .row { display: flex; gap: 16px; flex-wrap: wrap; } .col { flex: 1 1 240px; padding: 12px; border: 1px solid #ddd; } @media (max-width: 700px) { .row { flex-direction: column; } .col { flex: 1 1 auto; width: 100%; } }. Explanation: flex: 1 1 240px makes columns grow and shrink around a 240px basis; flex-wrap allows wrapping; on small screens a media query changes direction to column so the cards stack in one column. This is the same approach used for the responsive dashboard grid in PackWise."),
("Q20. Compare Flexbox and Grid. Which for a navigation bar and a photo gallery?",
 "Flexbox is one-dimensional: it lays items in a row or column, good for distributing space and aligning items along one axis. CSS Grid is two-dimensional: defines rows and columns together, good for complex page layouts and galleries. Navigation bar: Flexbox (items in one row, space-between or gap, wrap on mobile). Photo gallery: Grid (auto-fill/auto-fit columns with minmax, uniform rows and gaps). Examples: nav { display:flex; justify-content:space-between; align-items:center; } .gallery { display:grid; grid-template-columns:repeat(auto-fill, minmax(180px,1fr)); gap:12px; }. They can be combined: flex for a card's inner row, grid for the page of cards."),
("Q21. List five CSS text and font properties and their purpose.",
 "font-family sets the typeface list (for example 'Google Sans', Arial, sans-serif). font-size sets text size (px, rem, em). font-weight sets thickness (400 normal, 700 bold). font-style sets normal/italic. line-height sets vertical spacing between lines (readability). color sets text colour. text-align sets left/center/right/justify. letter-spacing adjusts space between letters. text-decoration adds or removes underline (often none on links). text-transform changes case (uppercase). Pick any five; use rem or clamp for responsive typography."),
("Q22. Explain CSS specificity and the cascade. Which style wins?",
 "The cascade decides between competing rules by origin and importance (!important user agent > author etc; normal author rules), then specificity, then source order. Specificity is computed as (inline, IDs, classes/attributes/pseudo-classes, elements/pseudo-elements). Inline style has highest specificity (1000), then ID (100), class/attribute/pseudo-class (10), element (1), universal 0. Example: <p id=\"p1\" class=\"text\">Hello</p> with rules p {color:black}, .text {color:blue}, #p1 {color:green}, and inline style=\"color:red\" -> red wins (inline, unless an !important rule exists). If inline is removed, #p1 green wins; without ID, .text blue wins; without class, p black wins. Equal specificity -> later rule in source order wins. Avoid !important except for utilities/overrides."),
]
for q, a in u2:
    qa(q, a)

story.append(PageBreak())
h2("8. Question Bank Answers: Unit 3 - JavaScript and MongoDB")
u3 = [
("Q23. Demonstrate five JavaScript data types and write a program for even or odd.",
 "Common types: number (let n = 42), string ('hello' or \"hello\"), boolean (true/false), object ({name:'A', age:20}), array ([1,2,3], technically object), null (intentional empty), undefined (not assigned), bigint (123n), symbol (unique key). JavaScript is dynamically typed; const/let are preferred over var. Even/odd program:\nfunction isEven(n) { return n % 2 === 0; }\nfor (let i = 1; i <= 5; i++) console.log(i, isEven(i) ? 'Even' : 'Odd');\nOutput: 1 Odd, 2 Even, 3 Odd, 4 Even, 5 Odd."),
("Q24. Differentiate var, let and const with scope, hoisting and re-assignment.",
 "var: function-scoped (or global if declared at top level), hoisted and initialised to undefined before execution, can be redeclared and reassigned; confusing inside loops and blocks. let: block-scoped ({ } including loops and if blocks), hoisted but in a temporal dead zone until declaration, can be reassigned but not redeclared in the same scope. const: block-scoped, hoisted in TDZ, must be initialised at declaration, cannot be reassigned; however the contents of an object or array declared with const can still be mutated (const arr = []; arr.push(1) works). Modern style: use const by default, let when reassignment is needed, avoid var."),
("Q25. Explain function declarations, expressions and arrow functions with examples.",
 "Declaration: function add(a, b) { return a + b; } — hoisted, can be called before its definition. Function expression: const add = function(a, b) { return a + b; }; — assigned to a variable; not usable before initialisation (unless var with undefined). Arrow function: const add = (a, b) => a + b; — shorter syntax, implicit return for single expression, no own this (inherits this from enclosing scope), no arguments object, cannot be used as constructor with new. Arrow functions are common in React callbacks and array methods: items.map(x => x * 2)."),
("Q26. JavaScript program to compute total and average of five subject marks using an array.",
 "const marks = [78, 85, 92, 66, 74];\nlet total = 0;\nfor (let i = 0; i < marks.length; i++) total += marks[i];\nconst average = total / marks.length;\nconsole.log('Total:', total); // 395\nconsole.log('Average:', average.toFixed(2)); // 79.00.\nAlternative with reduce: const total = marks.reduce((s, m) => s + m, 0). Always check length is not zero before dividing."),
("Q27. Use map(), filter() and reduce() on student marks to find pass list and class average.",
 "const marks = [35, 72, 18, 90, 45, 60];\nconst passList = marks.filter(m => m >= 40); // [72, 90, 45, 60]\nconst average = marks.reduce((sum, m) => sum + m, 0) / marks.length; // 320/6 = 53.33\nconst withGrace = marks.map(m => Math.min(100, m + 5)); // add 5 grace marks capped at 100\nconsole.log(passList, average.toFixed(2), withGrace).\nmap transforms each item and returns a new array; filter keeps items that pass a test; reduce folds all items to one value. None of them modify the original array. This pattern is used in PackWise commodity search and medians."),
("Q28. Explain DOM. Write a script that changes text and background colour of a paragraph on button click.",
 "DOM (Document Object Model) is the browser's tree representation of an HTML document. Each element is an object (node) with properties and methods; JavaScript can read and change content, attributes and styles, and attach events. Example:\n<p id=\"msg\">Hello</p><button id=\"btn\">Change</button>\n<script>\nconst btn = document.getElementById('btn');\nbtn.addEventListener('click', () => {\n  const p = document.getElementById('msg');\n  p.textContent = 'Text changed by JavaScript';\n  p.style.backgroundColor = 'lightyellow';\n  p.style.color = 'darkgreen';\n});\n</script>. In React we do not manipulate DOM directly for normal rendering; state changes cause React to update the DOM efficiently through the virtual DOM."),
("Q29. Evaluate client-side validation using JavaScript. Advantages, limitations, role in UX and data integrity.",
 "Advantages: instant feedback without a round trip, better user experience, fewer obvious bad requests to the server, less server load, can guide with inline errors. Limitations: client code can be disabled or bypassed (DevTools, direct API calls), advanced checks need server data (unique email, stock), and duplicate validation logic must stay in sync. Role: first line of defence for UX; never the only defence for integrity. Server must repeat all critical validation (type, range, authorization). In PackWise the form validates ranges (for example pH 0-14, moisture 0-100, shelf life 1-1095) for immediate UX, and FastAPI repeats validation and returns R-07/R-08 structured errors — defence in depth."),
("Q30. JavaScript function to validate a registration form and show error messages.",
 "function validateForm() {\n  const name = document.getElementById('name').value.trim();\n  const email = document.getElementById('email').value.trim();\n  const pass = document.getElementById('password').value;\n  const errors = [];\n  if (!name) errors.push('Name is required');\n  const emailRe = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\n  if (!emailRe.test(email)) errors.push('Email is not valid');\n  if (pass.length < 8) errors.push('Password must be at least 8 characters');\n  const box = document.getElementById('errors');\n  box.textContent = errors.join('. ');\n  return errors.length === 0;\n}\ndocument.getElementById('regForm').addEventListener('submit', (e) => { if (!validateForm()) e.preventDefault(); });\nThe server must also validate. The regex is a simple format check, not proof the email exists."),
("Q31. Explain event handling and event bubbling/capturing.",
 "Event handling attaches a listener to an element: element.addEventListener('click', handler). The browser creates an event object with target, type, coordinates, key, etc. Propagation has three phases: capturing (from window/document down to the target), target, and bubbling (from target up to ancestors). By default listeners run in the bubbling phase. Example: <div id=\"outer\"><button id=\"inner\">Click</button></div>; clicking the button fires the button listener first (target), then the div listener (bubble). With addEventListener('click', fn, true) the div listener runs in capture before the target. event.stopPropagation() stops further propagation; event.preventDefault() stops default behaviour (for example link navigation or form submit). Event delegation attaches one listener to a parent and uses event.target to handle children."),
("Q32. Explain callbacks, Promises and async/await. Give output order for setTimeout and Promise.",
 "A callback is a function passed to another function and executed later (for example setTimeout(fn, 1000)). Promises represent a future result with states pending, fulfilled, rejected; .then/.catch/.finally attach handlers. async/await is syntactic sugar over Promises: an async function returns a Promise and await pauses inside it until the Promise settles; errors handled with try/catch. Example order:\nconsole.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');\nOutput: A, D, C, B. Synchronous code runs first (A, D). Promise callbacks go to the microtask queue (C) and run after the current stack before macrotasks. setTimeout callback goes to the task/macrotask queue (B) and runs after microtasks."),
("Q33. Explain MongoDB internal architecture and the database/collection/document relationship with an example.",
 "MongoDB is a NoSQL document database. Data is stored as BSON documents (key-value, nested objects, arrays). A document belongs to a collection; a collection belongs to a database; a server can host many databases (mongod process, storage engine WiredTiger, indexes, replication via replica sets, sharding across clusters). Documents have a unique _id (ObjectId). Example: database school, collection students, document { \"_id\": ObjectId(\"...\"), \"name\": \"Asha\", \"age\": 20, \"marks\": [78, 85], \"address\": { \"city\": \"Pune\" } }. Collections are schema-flexible: documents in the same collection may have different fields. Indexes on fields speed queries; aggregation pipelines transform data; replication and sharding give high availability and scale."),
("Q34. Compare relational database and MongoDB. Which is better for social media? Justify.",
 "Relational (MySQL/PostgreSQL/SQLite): tables with fixed rows and columns, strict schema, SQL, joins, ACID transactions, strong consistency, great for structured relational data and financial/transactional integrity. MongoDB: document model, flexible schema, nested data, horizontal sharding, good for rapidly changing data and high write volumes. Social media application: MongoDB is often a better fit because posts, comments, reactions and user profiles vary, feeds are read-heavy and denormalised, and data grows very fast; store a post with comments/reactions embedded or with references and cache feeds. Use a relational or graph database for parts needing strong transactions or relationships (payments, friend graph). So a hybrid: MongoDB for content/feeds, relational/Redis for critical transactional and caching parts."),
("Q35. Demonstrate MongoDB CRUD operations on a students collection.",
 "insertOne: db.students.insertOne({ name: \"Asha\", age: 20, course: \"CE\" }); output: { acknowledged: true, insertedId: ObjectId(\"...\") }.\nfind: db.students.find({ course: \"CE\" }); returns a cursor of matching documents; db.students.findOne({ name: \"Asha\" }); returns one.\nupdateOne: db.students.updateOne({ name: \"Asha\" }, { $set: { age: 21 } }); output: { matchedCount: 1, modifiedCount: 1 }.\ndeleteOne: db.students.deleteOne({ name: \"Asha\" }); output: { acknowledged: true, deletedCount: 1 }.\nAlso insertMany, find with projection/sort/limit, updateMany, deleteMany, and replaceOne exist. In Mongoose: await Student.create(), Student.find(), Student.updateOne(), Student.deleteOne()."),
("Q36. Design a MongoDB schema for a student-course management system. Discuss embedding vs referencing.",
 "Collections: students { _id, rollNo (unique index), name, email, branch, year, profile: { phone, address } }; courses { _id, code (unique), title, credits, facultyId }; enrollments { _id, studentId: ObjectId ref students, courseId: ObjectId ref courses, semester, grade, enrolledAt } with compound unique index on { studentId, courseId, semester }. Embed small, bounded data owned by one document (profile inside student, a few address fields). Reference shared or unbounded data (courses referenced by enrollments; students referenced by enrollments). Do not embed the whole list of courses inside a student because courses are shared, can change, and a student may have many over time. Enrollments as their own collection carry grades per term. Choice rule: embed when 1-to-few, read together and bounded; reference when many-to-many, shared, large or independently updated."),
]
for q, a in u3:
    qa(q, a)

story.append(PageBreak())
h2("9. Question Bank Answers: Unit 4 - Node.js, Express.js and REST APIs")
u4 = [
("Q37. Explain Node.js architecture: single-threaded event loop and non-blocking I/O, with diagram.",
 "Node.js runs JavaScript on the V8 engine with libuv for asynchronous I/O. Main thread runs the event loop. File system, network, DNS and crypto operations are delegated to libuv's thread pool or the OS asynchronous mechanisms, so the main thread is not blocked while waiting. When an operation finishes, its callback is queued. Event loop phases: timers (setTimeout/setInterval), pending callbacks, idle/prepare, poll (I/O events), check (setImmediate), close callbacks; microtasks (process.nextTick and Promises) run between phases. Diagram: [Requests] -> [Event Queue] -> [Event Loop (single thread)] -> registers async work -> [libuv thread pool/OS] -> completion callback -> [Event Loop] -> response. Good for I/O-heavy real-time apps; CPU-heavy work blocks the loop unless moved to worker threads or child processes."),
("Q38. Simple Express app listening on port 3000 returning 'Hello, Express!' at /.",
 "const express = require('express');\nconst app = express();\napp.get('/', (req, res) => { res.send('Hello, Express!'); });\napp.listen(3000, () => console.log('Server running at http://localhost:3000'));\nRun with node app.js. For ES modules use import express from 'express' and set \"type\":\"module\" in package.json."),
("Q39. Explain middleware in Express. Write a logging middleware for method, URL and time.",
 "Middleware is a function (req, res, next) with access to request, response and the next middleware. It runs in registration order for every matching request; it can read/modify req/res, end the response, or call next() to pass control. Types: application-level app.use, router-level, route handlers, error middleware (4 arguments), built-in (express.json) and third-party (cors, morgan). Logging middleware:\napp.use((req, res, next) => {\n  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);\n  next();\n});\nOur FastAPI project uses app/middleware/cors.py in the same conceptual role (cross-cutting request processing)."),
("Q40. Explain routing in Express with route parameters and query strings for GET, POST, PUT, DELETE.",
 "app.get('/students', (req, res) => { const { page, limit } = req.query; ... }); query string /students?page=2&limit=10. Route parameter: app.get('/students/:id', (req, res) => { const id = req.params.id; ... }); POST: app.post('/students', express.json(), (req, res) => { const student = req.body; ... }); PUT: app.put('/students/:id', (req, res) => {...}); DELETE: app.delete('/students/:id', (req, res) => {...}). Use express.Router() to group routes in separate files: const router = express.Router(); router.get('/:id', handler); app.use('/students', router). Return proper status codes (200, 201, 204, 404)."),
("Q41. Develop a Student Management REST API with Express, CRUD, logging middleware and centralised error handling.",
 "const express = require('express'); const app = express(); app.use(express.json());\nlet students = [{ id: 1, name: 'Asha' }]; let nextId = 2;\napp.use((req, res, next) => { console.log(req.method, req.url, new Date().toISOString()); next(); });\napp.get('/students', (req, res) => res.json(students));\napp.get('/students/:id', (req, res, next) => { const s = students.find(x => x.id === Number(req.params.id)); if (!s) return next({ status: 404, message: 'Not found' }); res.json(s); });\napp.post('/students', (req, res) => { if (!req.body.name) throw { status: 400, message: 'name required' }; const s = { id: nextId++, ...req.body }; students.push(s); res.status(201).json(s); });\napp.put('/students/:id', (req, res) => { const i = students.findIndex(x => x.id === Number(req.params.id)); if (i < 0) throw { status: 404, message: 'Not found' }; students[i] = { ...students[i], ...req.body }; res.json(students[i]); });\napp.delete('/students/:id', (req, res) => { students = students.filter(x => x.id !== Number(req.params.id)); res.status(204).end(); });\napp.use((req, res, next) => next({ status: 404, message: 'Route not found' }));\napp.use((err, req, res, next) => { res.status(err.status || 500).json({ error: err.message || 'Server error' }); });\napp.listen(3000);"),
("Q42. Role of centralised error-handling middleware in Express. Show 404 and 500 handling.",
 "Centralised error middleware is registered after all routes with four parameters (err, req, res, next). Any thrown error or next(err) skips normal middleware and reaches it, so responses are consistent JSON and logging happens in one place. 404 handler: app.use((req, res, next) => next({ status: 404, message: 'Not found' })); or app.use((req, res) => res.status(404).json({ error: 'Not found' })). Error handler: app.use((err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ error: err.message || 'Internal server error' }); }); For async middleware wrap with try/catch or an async handler. In FastAPI the equivalent is exception handling plus structured response models and HTTPException (for example invalid JSON -> 400)."),
("Q43. Explain the six architectural principles of REST API with examples.",
 "1) Client-server: separate UI from data storage; client (React) calls server (FastAPI) over HTTP. 2) Stateless: each request contains all information needed; no client session stored on server; auth token sent per request. 3) Cacheable: responses declare whether they can be cached (Cache-Control); our recommendation responses are no-store. 4) Uniform interface: resources identified by URIs (/materials, /students/5), manipulation through representations (JSON), self-descriptive messages (Content-Type, status codes), HATEOAS optional. 5) Layered system: client cannot tell whether it talks directly to the server or through proxies (our Next.js API proxy is a layer). 6) Code on demand (optional): server can send executable code such as JavaScript. These principles give loose coupling, scalability and independent evolution."),
("Q44. API uses GET /getUsers and POST /deleteUser?id=5 and stores login state on the server. Evaluate violations and corrections.",
 "Violations: 1) DELETE operation done with POST is not uniform; deleting must use HTTP DELETE on a resource URI. 2) /deleteUser?id=5 puts the identifier in a query string and uses a verb in the path; REST uses /users/5 with the method expressing the action. 3) GET /getUsers has a verb; better /users; GET itself is fine for reading. 4) Storing login state on the server between requests violates statelessness: any server node must serve any request. Corrections: use GET /users to list, DELETE /users/5 to delete, POST /users to create, PUT/PATCH /users/5 to update. Remove server session state; return a signed JWT on login and require Authorization: Bearer token on every request, or use a shared token store explicitly if needed. Return 200/204 for delete and 201 for create."),
("Q45. Block diagram showing Frontend, Express.js backend and MongoDB flow.",
 "[Browser: React/HTML/CSS/JS] --HTTP/JSON (fetch, Authorization header)--> [Express.js server: routes -> middleware -> controllers -> Mongoose models] --MongoDB driver protocol--> [MongoDB: database -> collection -> documents]. Response travels back: MongoDB returns documents -> Express converts to JSON -> browser updates DOM. Each layer's role: frontend presents UI and collects input; Express handles validation, business logic, auth and API endpoints; MongoDB stores and retrieves persistent data. In PackWise: Next.js frontend -> FastAPI service layer -> SQLite database (same three-layer idea)."),
("Q46. Analyse login request-response flow using Express, MongoDB and JWT. State role of each layer.",
 "1) User submits email and password in the React login form. Frontend validates and sends POST /api/login. 2) Express route receives the request; body parsing middleware gives req.body. 3) Express controller queries MongoDB: User.findOne({ email }). MongoDB returns the user document including password hash. 4) Express compares the hash with bcrypt.compare (never store plain passwords). 5) On success Express signs a JWT with a secret: jwt.sign({ userId, role }, SECRET, { expiresIn: '1h' }). 6) Express returns { token, user } (no password). 7) Browser stores the token securely (HttpOnly cookie or memory) and sends Authorization: Bearer <token> on later requests. 8) Auth middleware verifies the signature and expiry, attaches req.user; protected routes proceed. 9) On failure return 401. Layer roles: frontend collects and stores credentials/token; Express validates and issues token; MongoDB stores user records."),
("Q47. How REST APIs enable communication between web and mobile applications.",
 "The same HTTP JSON API serves both. The backend exposes platform-neutral endpoints (for example POST /recommend, GET /materials). The web app calls them with fetch/axios from the browser or server; an Android/iOS app calls the same URLs with Retrofit/OkHttp or URLSession. Both send JSON and receive JSON, and both use the same authentication token. The backend does not care about the client platform, so business logic and data stay in one place. The web uses a Next.js proxy for same-origin benefit; mobile calls the engine URL directly. Versioning (/api/v1) allows older mobile apps to keep working while the API evolves."),
("Q48. Express + Mongoose connect, Student schema/model, POST route to insert.",
 "const mongoose = require('mongoose'); const express = require('express'); const app = express(); app.use(express.json());\nawait mongoose.connect('mongodb://127.0.0.1:27017/school');\nconst studentSchema = new mongoose.Schema({\n  rollNo: { type: String, required: true, unique: true },\n  name: { type: String, required: true },\n  email: { type: String, required: true, match: /.+@.+\\..+/ },\n  marks: [Number]\n}, { timestamps: true });\nconst Student = mongoose.model('Student', studentSchema);\napp.post('/students', async (req, res, next) => {\n  try { const s = await Student.create(req.body); res.status(201).json(s); }\n  catch (err) { next(err); }\n});\napp.use((err, req, res, next) => res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: err.message }));\napp.listen(3000);"),
("Q49. HTTP methods used in REST API mapped to CRUD with one example URL each.",
 "Create -> POST /students (201 Created). Read all -> GET /students (200 OK). Read one -> GET /students/5 (200 OK). Update or replace -> PUT /students/5 (200 OK) full replace; partial update -> PATCH /students/5 (200 OK). Delete -> DELETE /students/5 (204 No Content or 200). HEAD and OPTIONS are also used (metadata, CORS preflight). In PackWise: GET /materials lists materials, POST /recommend performs a computation (it is an action endpoint, not pure CRUD, which is acceptable for RPC-style operations; pure REST could model POST /recommendations)."),
("Q50. Design REST API endpoints for an online library system (books, members, issue, return).",
 "Endpoints: GET /api/books?query=algorithms&page=1 (200 list); POST /api/books (201 created; body title, author, isbn, copies); GET /api/books/{id} (200 or 404); PUT /api/books/{id} (200); DELETE /api/books/{id} (204). Members: GET /api/members (200), POST /api/members (201), GET /api/members/{id} (200), DELETE /api/members/{id} (204). Issue: POST /api/issues with body {\"bookId\":\"B101\",\"memberId\":\"M22\",\"dueDate\":\"2026-12-30\"} returns 201 {\"issueId\":\"I9\",\"status\":\"issued\",\"bookId\":\"B101\",\"memberId\":\"M22\",\"issueDate\":\"2026-12-15\",\"dueDate\":\"2026-12-30\"}. Return: POST /api/issues/{issueId}/return returns 200 {\"issueId\":\"I9\",\"returnedAt\":\"2026-12-20\",\"fine\":0} or 404 if not found; 409 Conflict if no copies available; 400 for validation errors. Use GET /api/issues?memberId=M22 for history."),
]
for q, a in u4:
    qa(q, a)

story.append(PageBreak())
h2("10. Question Bank Answers: Additional Questions Q51-Q60")
u5 = [
("Q51. Difference between HTTP and HTTPS. How SSL/TLS secures communication.",
 "HTTP sends data in plain text; anyone on the path can read or modify it. HTTPS is HTTP over TLS (formerly SSL). Before HTTP data flows, a TLS handshake happens: client and server agree on protocol/cipher, server presents a certificate signed by a trusted CA, the client verifies the certificate chain and domain name, and both derive session keys using asymmetric cryptography (for example ECDHE) then switch to fast symmetric encryption (AES-GCM). This provides confidentiality (encryption), integrity (message authentication, tamper detection) and authentication (server identity). HTTPS uses port 443 and modern browsers mark HTTP as not secure. In deployment, Vercel/Render terminate TLS automatically."),
("Q52. Website slows during major events. How do load balancer and CDN improve performance and availability?",
 "A load balancer sits in front of multiple servers and distributes incoming requests using algorithms such as round robin, least connections or IP hash. It performs health checks and stops sending traffic to failed servers, giving horizontal scalability and high availability; sticky sessions or stateless APIs avoid session loss. A CDN is a network of edge servers close to users that caches static content (images, CSS, JS, video) and sometimes API responses at the edge, reducing latency and offloading the origin. Diagram: User -> DNS -> CDN edge (cache hit returns directly; miss forwards) -> Load Balancer -> App Server 1/2/3 -> Database/cache. During an event, CDN absorbs most static traffic, load balancer scales app servers horizontally; add caching (Redis), autoscaling and rate limiting."),
("Q53. Explain HTML5 multimedia and embedding: audio, video, iframe with syntax and examples.",
 "<audio controls><source src=\"song.mp3\" type=\"audio/mpeg\">Your browser does not support audio.</audio>. <video width=\"640\" controls poster=\"thumb.jpg\"><source src=\"clip.mp4\" type=\"video/mp4\"><track src=\"subtitles.vtt\" kind=\"subtitles\">Fallback text</video>. Attributes: controls, autoplay (often blocked), muted, loop, preload, poster (video). <iframe src=\"https://example.com/embed\" width=\"600\" height=\"400\" title=\"Embedded page\" loading=\"lazy\"></iframe> embeds another HTML page (maps, videos, forms). Security: use sandbox and allow attributes where needed, avoid untrusted iframes, set title for accessibility. In React, use <iframe title=...> and keep video/audio with controls."),
("Q54. Responsive navigation bar using HTML and CSS with hover and small-screen vertical menu.",
 "HTML: <nav class=\"navbar\"><div class=\"brand\">PackWise</div><ul class=\"nav-links\"><li><a href=\"/\">Home</a></li><li><a href=\"/dashboard\">Dashboard</a></li><li><a href=\"/about\">About</a></li></ul></nav>.\nCSS: .navbar { display:flex; justify-content:space-between; align-items:center; padding:12px 20px; background:#1f6f5c; color:white; } .nav-links { display:flex; gap:18px; list-style:none; margin:0; padding:0; } .nav-links a { color:white; text-decoration:none; padding:4px 6px; } .nav-links a:hover { border-bottom:2px solid white; } @media (max-width: 700px) { .navbar { flex-direction:column; align-items:flex-start; } .nav-links { flex-direction:column; width:100%; } }\nMedia query changes flex direction to column on small screens; hover adds underline. Add aria-current for active link and a button for mobile menu with keyboard support."),
("Q55. Explain JavaScript objects and JSON. Use JSON.stringify and JSON.parse with examples.",
 "A JavaScript object is a collection of key-value pairs: const food = { name: 'Guava', moisture: 82, respires: true }; access with food.name or food['name']; objects can hold methods. JSON (JavaScript Object Notation) is a language-independent text format for data exchange: keys must be double-quoted strings, values are string, number, boolean, null, array, object; no functions or undefined. JSON.stringify(food) -> '{\"name\":\"Guava\",\"moisture\":82,\"respires\":true}'. JSON.parse('{\"name\":\"Guava\"}') -> { name: 'Guava' }. Use stringify before storing in localStorage or sending with fetch; use parse when reading text. Our API sends JSON; FastAPI validates it with Pydantic."),
("Q56. Fetch API with async/await to get data from REST endpoint and display a list, with error handling.",
 "async function loadUsers() {\n  const list = document.getElementById('list');\n  try {\n    const res = await fetch('https://api.example.com/users');\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    const users = await res.json();\n    list.innerHTML = '';\n    users.forEach(u => { const li = document.createElement('li'); li.textContent = u.name; list.appendChild(li); });\n  } catch (err) {\n    list.textContent = 'Could not load users: ' + err.message;\n  }\n}\nloadUsers();\nError handling: check res.ok, catch network and JSON errors, show a message, optionally retry. In PackWise lib/api.ts uses fetch with AbortController for timeout and typed error handling."),
("Q57. Explain MongoDB aggregation pipeline. Write $match, $group, $sort to find total marks per student.",
 "An aggregation pipeline passes documents through stages; each stage transforms the stream. Example on results collection with documents { studentId, name, subject, marks }:\ndb.results.aggregate([\n  { $match: { marks: { $gte: 0 } } },\n  { $group: { _id: '$studentId', name: { $first: '$name' }, totalMarks: { $sum: '$marks' }, subjects: { $sum: 1 } } },\n  { $sort: { totalMarks: -1 } }\n]);\n$match filters early; $group groups by studentId and sums marks; $sort orders descending. Other stages: $project, $lookup (join), $unwind, $limit, $facet. This is similar to SQL WHERE, GROUP BY and ORDER BY."),
("Q58. Evaluate Cookies, localStorage and sessionStorage for storing user data. Best for login token?",
 "Cookies: small (~4KB per cookie), sent automatically with every same-origin HTTP request, can be HttpOnly (not readable by JS), Secure (HTTPS only) and SameSite (CSRF protection); server can set expiry; good for sessions and auth tokens. localStorage: about 5-10MB, persists until cleared, only accessible in JS for that origin, not sent automatically; vulnerable to XSS theft of tokens. sessionStorage: same as localStorage but cleared when the tab closes; good for temporary form/wizard state. Recommendation: for a login token use a Secure, HttpOnly, SameSite cookie (often short-lived access token plus refresh token or server session), not localStorage, because JavaScript cannot read an HttpOnly cookie, reducing XSS token theft. For non-sensitive UI state use sessionStorage/localStorage. Our app uses Firebase Auth SDK, which manages token persistence."),
("Q59. Purpose of npm, package.json and node_modules in a Node.js project.",
 "npm (Node Package Manager) installs, updates and removes packages and runs scripts. package.json is the project manifest: name, version, scripts (dev, build, start, test), dependencies (needed at runtime) and devDependencies (build/test tools), engines, metadata. package-lock.json pins exact resolved versions for reproducible installs. node_modules stores the downloaded package code and its dependencies; it is large and should be ignored in Git (.gitignore), then recreated by npm install / npm ci. Example scripts: npm run dev -> next dev; npm run build -> next build. Our root package.json forwards scripts to 07_LANDING/web and starts the backend."),
("Q60. Frontend on port 5173 gets CORS error calling Express API on port 3000. Cause and fix with cors middleware.",
 "Cause: browsers enforce the same-origin policy. Origin = scheme + host + port. http://localhost:5173 and http://localhost:3000 differ in port, so the browser treats the request as cross-origin. For non-simple requests it sends an OPTIONS preflight; if the server response lacks Access-Control-Allow-Origin for the frontend origin, the browser blocks the response. Fix in Express: const cors = require('cors'); app.use(cors({ origin: 'http://localhost:5173', methods: ['GET','POST','PUT','DELETE'], credentials: true })); If cookies are used, set credentials: true on client fetch and do not use origin '*'. Also make sure the server listens on 0.0.0.0/host as needed and preflight OPTIONS is handled (cors middleware does it). In PackWise we avoid browser CORS in the normal path by using the same-origin Next.js proxy; the FastAPI engine still has CORS middleware for direct calls."),
]
for q, a in u5:
    qa(q, a)

# =====================================================================
# QUICK REVISION + TRAPS
# =====================================================================
story.append(PageBreak())
h2("11. Quick Revision Sheet (One-Liners)")
table(["Topic", "Must-remember point"], [
    ("HTTP status classes", "1xx info, 2xx success, 3xx redirect, 4xx client error, 5xx server error"),
    ("REST principles", "Client-server, stateless, cacheable, uniform interface, layered system, code-on-demand"),
    ("CORS origin", "scheme + host + port; different port = different origin"),
    ("Safe HTTP methods", "GET, HEAD, OPTIONS are safe/idempotent; POST is neither safe nor idempotent"),
    ("DNS records", "A = IPv4, AAAA = IPv6, CNAME = alias, NS = name servers, MX = mail, TXT = verification"),
    ("CSS specificity", "inline > id > class/attribute/pseudo-class > element; then source order"),
    ("Box model", "content + padding + border + margin; border-box includes padding/border in width"),
    ("Flexbox vs Grid", "Flex = 1D (navbar); Grid = 2D (gallery, page layout)"),
    ("var vs let vs const", "var function-scoped hoisted; let/const block-scoped TDZ; const no reassignment"),
    ("Event order", "capture -> target -> bubble; setTimeout task after Promise microtask"),
    ("Promise output order", "sync code -> microtasks (Promise.then) -> macrotasks (setTimeout)"),
    ("Node.js", "Single-threaded event loop, non-blocking I/O via libuv, great for I/O-bound apps"),
    ("Express middleware", "(req, res, next); error middleware has 4 args (err, req, res, next)"),
    ("MongoDB terms", "database -> collection -> document (BSON) with _id"),
    ("Mongo vs SQL", "Flexible documents and horizontal scale vs strict schema, joins and ACID"),
    ("localStorage vs cookie", "Cookie auto-sent, HttpOnly/Secure protects token; localStorage vulnerable to XSS"),
    ("JWT flow", "Login -> verify password -> sign token -> client sends Bearer -> middleware verifies"),
    ("npm files", "package.json manifest, package-lock exact versions, node_modules installed code"),
    ("Our stack", "Next.js 16 + React 19 + TypeScript + Tailwind + next-intl + FastAPI + SQLite"),
    ("Our main math", "WVTR = m*(Xc-Xi)/(A*t); biscuit example = 0.51 g/(m2 day)"),
    ("Our refusal states", "R-01 OK, R-02 missing parameter, R-04 no candidate, R-06 contradiction, R-07 range, R-08 malformed"),
    ("Our tests", "22 passing pytest tests: physics reproductions + API scenarios"),
    ("Our key numbers", "0.51 WVTR; 86 days; 0.96 OTR; 4.97%/2.91% predicted MAP vs 5.20%/3.34% measured"),
], widths=[38 * mm, 132 * mm])

h2("12. Likely Follow-Up Traps and Safe Answers")
traps = [
("Trap: Your course is Node/Express/MongoDB, but you used Python/FastAPI/SQLite. Is that wrong?",
 "No. The course teaches web development concepts; the project implements them with another production stack. Map each concept: routing, middleware, schemas, controllers, database, REST, deployment. Give a concrete reason (numeric physics in Python, offline portable SQLite, Pydantic validation). Offer to port: Express routers map to FastAPI routers; Mongoose schemas map to Pydantic models."),
("Trap: Where is the AI? The problem statement says AI-powered.",
 "The decision path is deterministic physics and rules, on purpose. AI is not required for arithmetic; a model would be hard to audit. We can add labelled ML estimators later for missing commodity values, but they would not replace the physics core. This matches the 'explainable, reproducible' design goal."),
("Trap: Is 0.51 WRONG because it uses an illustrative critical moisture?",
 "The formula and arithmetic are exact for the given inputs. The critical moisture 4% is an example value from the worked example; the engine warns when it substitutes the aw=0.60 default and refuses for high-moisture foods where the default would be unsafe. The validation plan explicitly separates arithmetic validation from input validity."),
("Trap: Why is a refusal HTTP 200? Should it be 400?",
 "The contract treats an insufficient-input answer as a valid result, so the UI can render the structured refusal. Malformed requests do get HTTP 400 (invalid JSON, non-object body). Validation failures R-07/R-08 still return a structured status payload, and HTTP 500 only for unexpected server faults."),
("Trap: Database has only 10 materials. Is that enough?",
 "It covers the main families named in the problem statement with range values and provenance. The architecture separates data from code, so adding materials is a seed data change, not a code change. We show the gap honestly instead of inventing values; more verified data is the next step."),
("Trap: Why does a material get eliminated using its lowest WVTR and not average?",
 "Using the best-case (lowest) WVTR is conservative: if even the most favourable value fails the ceiling, the material definitely cannot meet the requirement. When it passes, the safety margin is computed against the minimum value."),
("Trap: How do you know the recommendation is correct if there is no physical test?",
 "We do not claim physical shelf-life proof. We claim the arithmetic reproduces published results (9 validation targets in the plan; 22 automated tests). That proves the implementation of the equations is correct. Physical testing is stated as a limit and future work."),
("Trap: Why use a Next.js proxy? Isn't that extra latency?",
 "One extra local hop is tiny compared with the benefit: same-origin requests avoid CORS problems in the browser, the engine address stays a server-side secret/config, and deployments work without public backend URLs. It also normalises errors (502/504) and adds a timeout."),
("Trap: What if both frontend and backend are down? How does the user know?",
 "The frontend shows a typed failure state with retry when the proxy reports engine_unreachable or timeout. The backend has /health for liveness and the deployment platforms use it as a health check."),
("Trap: Explain a bug you fixed and how you found it.",
 "During end-to-end testing, a 0.3% moisture input (ghee) returned a WVTR 100 times too high; the code treated values <= 1 as fractions. We changed the conversion to always divide by 100. We also fixed zero values being replaced by defaults, 500 crashes on bad input, and invalid JSON returning the wrong status. Each fix got a regression test; the suite is now 22 tests."),
]
for q, a in traps:
    qa(q, a)

h2("13. Commands to Remember")
code("""
# Backend (from backend folder)
./.venv/bin/python3.14 -m uvicorn main:app --host 127.0.0.1 --port 8000
# or from repo root
npm run backend

# Frontend (from repo root)
npm run dev              # http://localhost:3000

# Tests (from repo root)
PYTHONPATH=. backend/.venv/bin/python3.14 -m pytest backend/tests -q

# TypeScript check
cd 07_LANDING/web && npx tsc --noEmit

# Quick API checks
curl http://127.0.0.1:8000/health
curl -X POST http://127.0.0.1:8000/recommend -H "Content-Type: application/json" \\
  -d '{"commodity_name":"Biscuit","moisture_pct":2,"critical_moisture_pct":4,"desired_shelf_life_days":180}'
""")

h2("14. Final Checklist Before Walking In")
bullets([
    "Say the one-line pitch without notes.",
    "Know the three numbers: 0.51 WVTR (biscuit), 86 days (oxygen shelf life), 4.97/2.91% MAP prediction.",
    "Know the 4-stage chain: requirement -> filter -> rank -> structure/refusal.",
    "Know the folder mapping: api, middleware, schemas, services, core, data, tests.",
    "Know the stack and be able to map each piece to the syllabus stack.",
    "Know at least three bugs you fixed and how tests caught them.",
    "Know two honest limits (no physical testing; partial data coverage).",
    "Do not claim accuracy percentages or AI/ML in the decision path.",
    "Speak slowly; write formulas on paper if asked; show the derivation.",
])


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont(BODY_FONT, 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20 * mm, 12 * mm, "PackWise (SIH26236) - Viva Preparation Guide (2304333T)")
    canvas.drawRightString(190 * mm, 12 * mm, f"Page {doc.page}")
    canvas.setStrokeColor(LINE)
    canvas.line(20 * mm, 15 * mm, 190 * mm, 15 * mm)
    canvas.restoreState()


doc = SimpleDocTemplate(
    str(OUT), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm,
    topMargin=18 * mm, bottomMargin=20 * mm,
    title="PackWise - Viva Preparation Guide", author="Team SIH26236",
)
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")
