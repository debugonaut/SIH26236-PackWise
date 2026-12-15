import os
from PIL import Image, ImageDraw, ImageFont

FONT_BOLD = "./fonts/GoogleSans-Bold.ttf"
FONT_MED = "./fonts/GoogleSans-Medium.ttf"
FONT_REG = "./fonts/GoogleSans-Regular.ttf"

def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

def draw_pill(draw, x, y, text, font, fill="#1E3A8A", text_color="#FFFFFF", pad_x=14, pad_y=6, radius=12):
    bbox = font.getbbox(text)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    box = [x, y, x + tw + 2*pad_x, y + th + 2*pad_y]
    draw.rounded_rectangle(box, radius=radius, fill=fill)
    draw.text((x + pad_x, y + pad_y - bbox[1]), text, font=font, fill=text_color)
    return box

def paste_logo(canvas, path, x, y, max_h=44, max_w=65):
    if os.path.exists(path):
        logo = Image.open(path).convert("RGBA")
        ratio = min(max_w / logo.width, max_h / logo.height)
        new_size = (max(1, int(logo.width * ratio)), max(1, int(logo.height * ratio)))
        logo = logo.resize(new_size, Image.Resampling.LANCZOS)
        canvas.paste(logo, (x + (max_w - new_size[0]) // 2, y + (max_h - new_size[1]) // 2), logo)

def generate():
    W, H = 2000, 1320
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    f_page_title = get_font(FONT_BOLD, 42)
    f_page_sub = get_font(FONT_REG, 22)
    f_badge = get_font(FONT_BOLD, 20)
    f_item_title = get_font(FONT_BOLD, 19)
    f_item_desc = get_font(FONT_REG, 15)

    # Title
    draw.text((80, 50), "PackWise (SIH 26236) — Technology Stack with Logos", font=f_page_title, fill="#0F172A")
    draw.text((80, 105), "Deterministic Food-Packaging Physics, Mass-Transfer Solvers & Multilingual Web Platform", font=f_page_sub, fill="#64748B")

    categories = [
        {
            "title": "Dataset & Standards Layer",
            "box": [80, 160, 980, 710],
            "badge_fill": "#1E3A8A",
            "items": [
                ("ICMR-NIN IFCT 2017", "scratch/logos/icmr.png", "Indian Food Composition Tables (151 nutrient parameters × 528 Indian foods)"),
                ("Open Food Facts India", "scratch/logos/openfoodfacts_logo.png", "15,828 packaged Indian food SKUs for commercial packaging baselines"),
                ("ASTM & ISO Standards", "scratch/logos/astm_iso.png", "Standard barrier test metrology (ASTM D3985 OTR, ASTM F1249/E96 WVTR)"),
                ("DuckDB + Parquet", "scratch/logos/duckdb_icon.png", "In-memory analytical engine querying remote multi-gigabyte product catalogues"),
                ("SQLite 3 Relational Store", "scratch/logos/sqlite.png", "Strict relational schemas with SHA-256 evidence digests and CHECK constraints")
            ]
        },
        {
            "title": "Modeling & Physics Engine",
            "box": [1020, 160, 1920, 710],
            "badge_fill": "#1E3A8A",
            "items": [
                ("Inverted Mass-Balance Solvers", "scratch/logos/sympy.png", "Deterministic physical equations computing required OTR and WVTR barrier limits"),
                ("Coupled Non-Linear MAP Solver", "scratch/logos/numpy.png", "Gas equilibrium engine maintaining 5% O2 / 3–4% CO2 targets for fresh produce"),
                ("Arrhenius Temperature Engine", "scratch/logos/scipy.png", "Gas transmission rate temperature activation correction across 10°C → 38°C"),
                ("MCDM Ranking (TOPSIS/WSM)", "scratch/logos/python.png", "Multi-criteria material scoring with Degree of Membership (DoM) aggregation"),
                ("Python Decimal Arithmetic", "scratch/logos/python.png", "High-precision ROUND_HALF_UP arithmetic preventing floating-point drift")
            ]
        },
        {
            "title": "Backend & API Services",
            "box": [80, 740, 980, 1270],
            "badge_fill": "#0F172A",
            "items": [
                ("FastAPI (v0.115)", "scratch/logos/fastapi.png", "High-speed asynchronous Python REST API for recommendation endpoints"),
                ("Uvicorn ASGI Server", "scratch/logos/uvicorn.png", "Lightweight, production-grade asynchronous server handling concurrent requests"),
                ("Pydantic v2 Validation", "scratch/logos/pydantic.png", "Strict input contracts, type coercion, and zero-overhead schema enforcement"),
                ("Firebase Auth (v12)", "scratch/logos/firebase.png", "Google OAuth, GitHub, Email/Pass, and 1-click anonymous guest evaluator mode"),
                ("Pytest Validation Suite", "scratch/logos/pytest_color.png", "Automated test suite enforcing 9 exact published arithmetic reproduction targets")
            ]
        },
        {
            "title": "Frontend & Client Delivery",
            "box": [1020, 740, 1920, 1270],
            "badge_fill": "#0F172A",
            "items": [
                ("Next.js 16 (App Router)", "scratch/logos/nextjs.png", "Modern React Server Components architecture with Turbopack and dynamic routing"),
                ("React 19 & TypeScript", "scratch/logos/react.png", "Component architecture with strict type safety eliminating runtime UI errors"),
                ("Tailwind CSS v4 & shadcn/ui", "scratch/logos/tailwindcss.png", "New York style accessible component system built on Radix UI primitives"),
                ("Three.js & React Three Fiber", "scratch/logos/threejs.png", "Interactive WebGL 3D packaging geometry viewer for realistic pouch inspection"),
                ("next-intl (10 Indian Languages)", "scratch/logos/i18n.png", "Full native localization (Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, etc.)")
            ]
        }
    ]

    for cat in categories:
        box = cat["box"]
        draw.rounded_rectangle(box, radius=16, fill="#FFFFFF", outline="#CBD5E1", width=2)
        draw_pill(draw, box[0] + 25, box[1] + 18, cat["title"], f_badge, fill=cat["badge_fill"])

        item_y = box[1] + 75
        for title, logo_path, desc in cat["items"]:
            item_box = [box[0] + 25, item_y, box[2] - 25, item_y + 80]
            draw.rounded_rectangle(item_box, radius=10, fill="#F8FAFC", outline="#E2E8F0", width=1)

            paste_logo(img, logo_path, box[0] + 35, item_y + 18, max_h=44, max_w=58)

            draw.text((box[0] + 110, item_y + 16), title, font=f_item_title, fill="#0F172A")
            draw.text((box[0] + 110, item_y + 44), desc, font=f_item_desc, fill="#475569")

            item_y += 88

    out_file = "PackWise_Tech_Stack_With_Logos.png"
    img.save(f"assets/{ out_file }", quality=95)
    img.save(f"06_DECK/{out_file}", quality=95)
    print(f"Generated {out_file}")

generate()
