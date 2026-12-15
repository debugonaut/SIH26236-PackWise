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
    W, H = 2000, 1300
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    f_page_title = get_font(FONT_BOLD, 42)
    f_page_sub = get_font(FONT_REG, 22)
    f_badge = get_font(FONT_BOLD, 20)
    f_item_title = get_font(FONT_BOLD, 19)
    f_item_desc = get_font(FONT_REG, 15)

    # Title
    draw.text((80, 50), "Technology Stack with Official Logos", font=f_page_title, fill="#0F172A")
    draw.text((80, 105), "Core architecture stack across Datasets, ML Models, Backend, and Frontend", font=f_page_sub, fill="#64748B")

    # Grid of 4 Cards
    # Col 1: 80 to 980 (w=900)
    # Col 2: 1020 to 1920 (w=900)
    # Row 1: 160 to 690 (h=530)
    # Row 2: 720 to 1250 (h=530)

    categories = [
        {
            "title": "Dataset & Data Layer",
            "box": [80, 160, 980, 690],
            "badge_fill": "#1E3A8A",
            "items": [
                ("NASA FIRMS (VIIRS 375m)", "scratch/thermal_logos/nasa.png", "375m active thermal hotspots, brightness temp (T4/T11) & FRP"),
                ("ISRO INSAT-3DR", "scratch/thermal_logos/isro.png", "Geostationary meteorological thermal imager (15–30m cadence)"),
                ("OpenStreetMap", "scratch/thermal_logos/openstreetmap.png", "Vector road networks, industrial zones & settlement infrastructure"),
                ("Copernicus Sentinel-2", "scratch/thermal_logos/earth.png", "10m MSI optical validation of burn scars & ground-truth canopy"),
            ]
        },
        {
            "title": "ML & Modeling Layer",
            "box": [1020, 160, 1920, 690],
            "badge_fill": "#1E3A8A",
            "items": [
                ("XGBoost Classifier", "scratch/thermal_logos/xgboost.png", "15-feature gradient boosted tree (82.7% balanced agreement)"),
                ("PyTorch (1D-CNN)", "scratch/thermal_logos/pytorch.png", "Deep neural network processing INSAT diurnal radiance curves"),
                ("Scikit-Learn", "scratch/thermal_logos/scikitlearn.png", "Cross-validation, class re-balancing & threshold calibration"),
                ("NumPy & Pandas", "scratch/thermal_logos/numpy.png", "High-performance vector matrices and tabular spatial dataframes"),
            ]
        },
        {
            "title": "Backend & GIS Layer",
            "box": [80, 720, 980, 1250],
            "badge_fill": "#0F172A",
            "items": [
                ("FastAPI REST API", "scratch/thermal_logos/fastapi.png", "Asynchronous Python web framework for low-latency alerts"),
                ("Python 3.10+", "scratch/thermal_logos/python.png", "Core language runtime for spatial pipelines & data manipulation"),
                ("PostgreSQL & PostGIS", "scratch/thermal_logos/postgresql.png", "Geospatial database indexing millions of spatial coordinates"),
                ("Uvicorn ASGI", "scratch/logos/fastapi.png", "Lightweight, high-speed asynchronous production server"),
            ]
        },
        {
            "title": "Frontend & Dashboard",
            "box": [1020, 720, 1920, 1250],
            "badge_fill": "#0F172A",
            "items": [
                ("React 19", "scratch/thermal_logos/react.png", "Component-driven interactive tactical emergency response UI"),
                ("MapLibre GL JS", "scratch/thermal_logos/maplibre.png", "WebGL-accelerated vector map rendering dynamic heatmaps"),
                ("Tailwind CSS", "scratch/thermal_logos/tailwindcss.png", "Modern utility-first styling for dark/light emergency dashboards"),
                ("TypeScript", "scratch/logos/typescript.png", "Strict compile-time type safety preventing runtime state errors"),
            ]
        }
    ]

    for cat in categories:
        box = cat["box"]
        draw.rounded_rectangle(box, radius=16, fill="#FFFFFF", outline="#CBD5E1", width=2)
        draw_pill(draw, box[0] + 25, box[1] + 20, cat["title"], f_badge, fill=cat["badge_fill"])

        item_y = box[1] + 85
        for title, logo_path, desc in cat["items"]:
            # Card for each item
            item_box = [box[0] + 25, item_y, box[2] - 25, item_y + 90]
            draw.rounded_rectangle(item_box, radius=10, fill="#F8FAFC", outline="#E2E8F0", width=1)

            # Paste logo
            paste_logo(img, logo_path, box[0] + 40, item_y + 22, max_h=46, max_w=60)

            # Item text
            draw.text((box[0] + 120, item_y + 20), title, font=f_item_title, fill="#0F172A")
            draw.text((box[0] + 120, item_y + 52), desc, font=f_item_desc, fill="#475569")

            item_y += 102

    out_file = "Tech_Stack_With_Logos_Grid.png"
    img.save(f"assets/{ out_file }", quality=95)
    img.save(f"06_DECK/{out_file}", quality=95)
    print(f"Generated {out_file}")

generate()
