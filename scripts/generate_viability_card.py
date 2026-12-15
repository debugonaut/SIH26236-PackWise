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

def wrap_text(text, font, max_w):
    words = text.split(" ")
    lines = []
    cur = ""
    for w in words:
        test = cur + (" " if cur else "") + w
        bbox = font.getbbox(test)
        if (bbox[2] - bbox[0]) <= max_w:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

def generate_viability_card():
    # Width 1200, Height 1560 (Vertical rectangle ~ 1 : 1.3 ratio matching the Viability column)
    W, H = 1200, 1560
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    f_title = get_font(FONT_BOLD, 38)
    f_sub = get_font(FONT_REG, 21)
    f_card_h = get_font(FONT_BOLD, 24)
    f_card_sub = get_font(FONT_REG, 18)
    f_metric = get_font(FONT_BOLD, 52)
    f_metric_lbl = get_font(FONT_MED, 22)
    f_foot = get_font(FONT_REG, 17)

    # 1. Header
    draw.text((60, 55), "Current model & prototype evidence", font=f_title, fill="#0F172A")
    draw.text((60, 105), "Historical replay, measured accuracy, and operational limits", font=f_sub, fill="#64748B")

    # Dividing line
    draw.line([(60, 145), (W - 60, 145)], fill="#CBD5E1", width=2)

    # 2. Section: Pipeline (3 boxes stacked vertically or in a 3-step row)
    # Since width is 1200, a 3-step horizontal flow or 3 compact stacked pills:
    # Let's do a 3-box horizontal flow that fits 1200 width!
    # Box width: 330 each, gaps: 35
    pipe_y = 175
    pipe_w = 330
    pipe_h = 160
    boxes = [
        ("Public VIIRS Archive", "Satellite thermal detections\nSource observations, not confirmed causes", "#F0FDF4", "#15803D", "#BBF7D0"),
        ("Current Classifier", "Four-class 2024 XGBoost\nPredictions are model outputs", "#EFF6FF", "#1D4ED8", "#BFDBFE"),
        ("2026 Historical Replay", "1,052,124 detections\n1 Jan–12 Sep · mapped by date", "#F0FDF4", "#15803D", "#BBF7D0")
    ]

    for i, (head, body, bg_col, title_col, border_col) in enumerate(boxes):
        bx = 60 + i * (pipe_w + 45)
        box_coords = [bx, pipe_y, bx + pipe_w, pipe_y + pipe_h]
        draw.rounded_rectangle(box_coords, radius=12, fill=bg_col, outline=border_col, width=2)
        draw.text((bx + 16, pipe_y + 16), head, font=f_card_h, fill=title_col)
        
        # Subtext lines
        line_y = pipe_y + 54
        for l in body.split("\n"):
            draw.text((bx + 16, line_y), l, font=f_card_sub, fill="#334155")
            line_y += 24

        # Arrow between boxes
        if i < 2:
            arr_x = bx + pipe_w + 10
            arr_y = pipe_y + pipe_h // 2
            draw.line([(arr_x, arr_y), (arr_x + 24, arr_y)], fill="#64748B", width=3)
            draw.polygon([(arr_x + 18, arr_y - 6), (arr_x + 18, arr_y + 6), (arr_x + 26, arr_y)], fill="#64748B")

    # 3. Middle Section: GIS Prototype Deployment Card
    gis_y = 370
    gis_h = 175
    gis_box = [60, gis_y, W - 60, gis_y + gis_h]
    draw.rounded_rectangle(gis_box, radius=14, fill="#EFF6FF", outline="#93C5FD", width=2)
    draw.text((90, gis_y + 24), "India-Focused Fire-Classification GIS Prototype", font=get_font(FONT_BOLD, 28), fill="#1E40AF")
    draw.text((90, gis_y + 66), "Interactive web dashboard mapping model predictions across Indian territory in real time.", font=get_font(FONT_REG, 20), fill="#1E3A8A")
    draw.text((90, gis_y + 98), "• Four distinct classification layers: Wildfire, Stubble Burning, Industrial Heat, False Alarm", font=get_font(FONT_REG, 19), fill="#334155")
    draw.text((90, gis_y + 128), "• Historical inspection by date/time with satellite layer overlays (VIIRS + INSAT-3DR)", font=get_font(FONT_REG, 19), fill="#334155")

    # 4. Lower Section: 2 Large Cards (Measured Result vs. Still to Establish)
    # Measured Current-Model Result Card
    res_y = 580
    res_h = 360
    res_box = [60, res_y, W - 60, res_y + res_h]
    draw.rounded_rectangle(res_box, radius=14, fill="#F0FDF4", outline="#86EFAC", width=2)
    draw.text((90, res_y + 28), "Measured Current-Model Result", font=get_font(FONT_BOLD, 26), fill="#166534")

    # Big metric
    draw.text((90, res_y + 75), "82.7%", font=f_metric, fill="#15803D")
    draw.text((275, res_y + 95), "balanced agreement across 4 classes · n = 3,020", font=f_metric_lbl, fill="#166534")

    draw.text((90, res_y + 160), "Validation Methodology & Grounding:", font=get_font(FONT_BOLD, 20), fill="#166534")
    draw.text((90, res_y + 195), "• 2024 Held-Out Test Set: Evaluated on 3,020 active detections from the 2024 fire season.", font=get_font(FONT_REG, 19), fill="#334155")
    draw.text((90, res_y + 228), "• Ground Truth: Multi-class labels cross-referenced with Sentinel-2 MSI 10m & OSM land-use.", font=get_font(FONT_REG, 19), fill="#334155")
    draw.text((90, res_y + 261), "• Outperforms Baseline: +15.0 percentage points higher than raw INSAT-3DR CNN alone (67.7%).", font=get_font(FONT_REG, 19), fill="#334155")
    draw.text((90, res_y + 300), "* Note: Reported metric is hybrid-label validation agreement, not verified field-inspected accuracy.", font=get_font(FONT_REG, 17), fill="#15803D")

    # Still to Establish Card
    est_y = 975
    est_h = 440
    est_box = [60, est_y, W - 60, est_y + est_h]
    draw.rounded_rectangle(est_box, radius=14, fill="#FFFBEB", outline="#FDE68A", width=2)
    draw.text((90, est_y + 28), "Operational Limits & Still to Establish", font=get_font(FONT_BOLD, 26), fill="#B45309")

    points = [
        ("Independent 2026 Field Validation:", "Live ground-truth verification on verified 2026 fire incidents with state forest department incident logs."),
        ("Real-Time Streaming Performance:", "Latency and cloud operating cost under live satellite streaming feeds during peak fire season (March–May)."),
        ("Sensor Drift & Cloud Degradation:", "Handling heavy monsoon cloud obstruction and orbital sensor drift across multi-year deployments."),
        ("No Product-Superiority Claim:", "No claim of absolute superiority over proprietary commercial products without direct side-by-side field trials.")
    ]

    py = est_y + 80
    for head, body in points:
        draw.text((90, py), "• " + head, font=get_font(FONT_BOLD, 20), fill="#92400E")
        py += 26
        lines = wrap_text(body, get_font(FONT_REG, 19), W - 180)
        for l in lines:
            draw.text((110, py), l, font=get_font(FONT_REG, 19), fill="#451A03")
            py += 24
        py += 8

    # 5. Footer Footnote
    foot_y = 1460
    draw.line([(60, foot_y), (W - 60, foot_y)], fill="#CBD5E1", width=1)
    draw.text((60, foot_y + 22), "* INSAT-3DR temporal CNN is an offline research baseline and is evaluated separately from the 82.7% XGBoost result.", font=f_foot, fill="#64748B")

    out_path = "Thermal_Watch_Viability_Evidence_Card.png"
    img.save(f"assets/{ out_path }", quality=95)
    img.save(f"06_DECK/{out_path}", quality=95)
    print(f"Generated {out_path}")

generate_viability_card()
