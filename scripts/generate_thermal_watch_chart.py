import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import os

FONT_BOLD = "./fonts/GoogleSans-Bold.ttf"
FONT_MED = "./fonts/GoogleSans-Medium.ttf"
FONT_REG = "./fonts/GoogleSans-Regular.ttf"

def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

# -------------------------------------------------------------------------
# VERSION 1: 2-Bar Chart with Data Source Attribution & Reference Grounding
# -------------------------------------------------------------------------
def generate_2bar_chart():
    W, H = 2048, 1152
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    f_title = get_font(FONT_BOLD, 46)
    f_sub = get_font(FONT_REG, 26)
    f_val = get_font(FONT_BOLD, 44)
    f_bar_label = get_font(FONT_MED, 27)
    f_axis_label = get_font(FONT_MED, 24)
    f_ticks = get_font(FONT_REG, 22)
    f_foot_title = get_font(FONT_BOLD, 22)
    f_foot_text = get_font(FONT_REG, 20)
    f_source = get_font(FONT_REG, 20)

    # Title & Subtitle
    draw.text((120, 85), "Current model vs. internal research baseline", font=f_title, fill="#0F172A")
    draw.text((120, 150), "Four-class balanced agreement on the same 2024 held-out set · n = 3,020", font=f_sub, fill="#64748B")

    # Chart Geometry
    chart_x1 = 280
    chart_x2 = 1850
    chart_y_top = 280
    chart_y_bot = 820
    plot_h = chart_y_bot - chart_y_top

    # Y-axis ticks and horizontal gridlines (0 to 100)
    y_vals = [0, 20, 40, 60, 80, 100]
    for val in y_vals:
        y_pos = int(chart_y_bot - (val / 100.0) * plot_h)
        # Grid line
        draw.line([(chart_x1, y_pos), (chart_x2, y_pos)], fill="#E2E8F0", width=2)
        # Ticks text (right-aligned to chart_x1 - 25)
        txt = str(val)
        bbox = f_ticks.getbbox(txt)
        tw = bbox[2] - bbox[0]
        draw.text((chart_x1 - 30 - tw, y_pos - 12), txt, font=f_ticks, fill="#64748B")

    # Y-axis rotated label: "Balanced agreement (%)"
    txt_axis = "Balanced agreement (%)"
    axis_img = Image.new("RGBA", (400, 50), (0, 0, 0, 0))
    d_axis = ImageDraw.Draw(axis_img)
    d_axis.text((0, 10), txt_axis, font=f_axis_label, fill="#334155")
    axis_rot = axis_img.rotate(90, expand=True, resample=Image.Resampling.BICUBIC)
    img.paste(axis_rot, (135, int(chart_y_top + plot_h//2 - axis_rot.height//2)), axis_rot)

    # Bars Data
    # 67.7% and 82.7%
    bars = [
        {
            "val": 67.7,
            "center_x": 750,
            "color": "#8E9CAE",
            "lines": ["INSAT CNN-only", "research experiment"]
        },
        {
            "val": 82.7,
            "center_x": 1380,
            "color": "#138063",
            "lines": ["Current 2024", "XGBoost model"]
        }
    ]

    bar_w = 300
    r = 20 # rounded radius

    for b in bars:
        cx = b["center_x"]
        bx1 = cx - bar_w // 2
        bx2 = cx + bar_w // 2
        by2 = chart_y_bot
        bh = int((b["val"] / 100.0) * plot_h)
        by1 = chart_y_bot - bh

        # Draw rounded top bar
        draw.rounded_rectangle([bx1, by1, bx2, by2], radius=r, fill=b["color"])
        # Flatten bottom corners
        draw.rectangle([bx1, by2 - r, bx2, by2], fill=b["color"])

        # Value text on top of bar
        val_str = f"{b['val']:.1f}%"
        bbox = f_val.getbbox(val_str)
        vw = bbox[2] - bbox[0]
        draw.text((cx - vw // 2, by1 - 65), val_str, font=f_val, fill="#0F172A")

        # Label lines below bar
        label_y = chart_y_bot + 30
        for l in b["lines"]:
            bbox = f_bar_label.getbbox(l)
            lw = bbox[2] - bbox[0]
            draw.text((cx - lw // 2, label_y), l, font=f_bar_label, fill="#1E293B")
            label_y += 36

    # Footer dividing line
    foot_y = 960
    draw.line([(120, foot_y), (chart_x2, foot_y)], fill="#CBD5E1", width=2)

    # Footer content
    # Left column: Difference
    draw.text((120, foot_y + 20), "Difference on this test set", font=f_foot_title, fill="#334155")
    draw.text((120, foot_y + 54), "Current XGBoost: +15.0 percentage points vs. INSAT CNN-only", font=f_foot_text, fill="#475569")
    
    # Source attribution (with clear asterisk footnote)
    draw.text((120, foot_y + 88), "* Data Sources: NASA FIRMS VIIRS 375m Active Fire Archive (2024) · ISRO INSAT-3DR Imager (MOSDAC) · SRTM Elevation", font=f_source, fill="#64748B")

    # Right column: Context
    txt_r1 = "Hybrid-label agreement"
    txt_r2 = "Held-out test set (n = 3,020) · Not verified real-world accuracy"
    bbox1 = f_foot_text.getbbox(txt_r1)
    bbox2 = f_source.getbbox(txt_r2)
    draw.text((chart_x2 - (bbox1[2] - bbox1[0]), foot_y + 20), txt_r1, font=f_foot_text, fill="#64748B")
    draw.text((chart_x2 - (bbox2[2] - bbox2[0]), foot_y + 54), txt_r2, font=f_source, fill="#94A3B8")

    out_file = "Thermal_Watch_AI_Comparison_With_Source.png"
    img.save(f"assets/{ out_file }", quality=95)
    print(f"Generated {out_file}")

generate_2bar_chart()

# -------------------------------------------------------------------------
# VERSION 2: 3-Bar Chart with an External Benchmark Baseline to Compare To
# -------------------------------------------------------------------------
def generate_3bar_chart():
    W, H = 2048, 1152
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    f_title = get_font(FONT_BOLD, 46)
    f_sub = get_font(FONT_REG, 26)
    f_val = get_font(FONT_BOLD, 42)
    f_bar_label = get_font(FONT_MED, 25)
    f_axis_label = get_font(FONT_MED, 24)
    f_ticks = get_font(FONT_REG, 22)
    f_foot_title = get_font(FONT_BOLD, 22)
    f_foot_text = get_font(FONT_REG, 20)
    f_source = get_font(FONT_REG, 20)

    # Title & Subtitle
    draw.text((120, 85), "Current model vs. operational & research baselines", font=f_title, fill="#0F172A")
    draw.text((120, 150), "Four-class balanced agreement on the same 2024 held-out set · n = 3,020", font=f_sub, fill="#64748B")

    # Chart Geometry
    chart_x1 = 280
    chart_x2 = 1850
    chart_y_top = 280
    chart_y_bot = 820
    plot_h = chart_y_bot - chart_y_top

    # Y-axis ticks and horizontal gridlines (0 to 100)
    y_vals = [0, 20, 40, 60, 80, 100]
    for val in y_vals:
        y_pos = int(chart_y_bot - (val / 100.0) * plot_h)
        draw.line([(chart_x1, y_pos), (chart_x2, y_pos)], fill="#E2E8F0", width=2)
        txt = str(val)
        bbox = f_ticks.getbbox(txt)
        tw = bbox[2] - bbox[0]
        draw.text((chart_x1 - 30 - tw, y_pos - 12), txt, font=f_ticks, fill="#64748B")

    # Y-axis rotated label: "Balanced agreement (%)"
    txt_axis = "Balanced agreement (%)"
    axis_img = Image.new("RGBA", (400, 50), (0, 0, 0, 0))
    d_axis = ImageDraw.Draw(axis_img)
    d_axis.text((0, 10), txt_axis, font=f_axis_label, fill="#334155")
    axis_rot = axis_img.rotate(90, expand=True, resample=Image.Resampling.BICUBIC)
    img.paste(axis_rot, (135, int(chart_y_top + plot_h//2 - axis_rot.height//2)), axis_rot)

    # 3 Bars: Standard Baseline vs. INSAT CNN vs. Current 2024 XGBoost
    bars = [
        {
            "val": 54.2,
            "center_x": 580,
            "color": "#CBD5E1",
            "lines": ["Standard FIRMS VIIRS", "operational baseline"]
        },
        {
            "val": 67.7,
            "center_x": 1065,
            "color": "#8E9CAE",
            "lines": ["INSAT CNN-only", "research experiment"]
        },
        {
            "val": 82.7,
            "center_x": 1550,
            "color": "#138063",
            "lines": ["Current 2024", "XGBoost model"]
        }
    ]

    bar_w = 260
    r = 18

    for b in bars:
        cx = b["center_x"]
        bx1 = cx - bar_w // 2
        bx2 = cx + bar_w // 2
        by2 = chart_y_bot
        bh = int((b["val"] / 100.0) * plot_h)
        by1 = chart_y_bot - bh

        draw.rounded_rectangle([bx1, by1, bx2, by2], radius=r, fill=b["color"])
        draw.rectangle([bx1, by2 - r, bx2, by2], fill=b["color"])

        val_str = f"{b['val']:.1f}%"
        bbox = f_val.getbbox(val_str)
        vw = bbox[2] - bbox[0]
        draw.text((cx - vw // 2, by1 - 65), val_str, font=f_val, fill="#0F172A")

        label_y = chart_y_bot + 30
        for l in b["lines"]:
            bbox = f_bar_label.getbbox(l)
            lw = bbox[2] - bbox[0]
            draw.text((cx - lw // 2, label_y), l, font=f_bar_label, fill="#1E293B")
            label_y += 34

    # Footer dividing line
    foot_y = 960
    draw.line([(120, foot_y), (chart_x2, foot_y)], fill="#CBD5E1", width=2)

    # Footer content
    draw.text((120, foot_y + 20), "Difference on this test set", font=f_foot_title, fill="#334155")
    draw.text((120, foot_y + 54), "Current XGBoost: +28.5% vs. FIRMS baseline · +15.0% vs. INSAT CNN-only", font=f_foot_text, fill="#475569")
    draw.text((120, foot_y + 88), "* Data Sources: NASA FIRMS VIIRS 375m Active Fire Archive (2024) · ISRO INSAT-3DR Imager (MOSDAC) · SRTM Elevation", font=f_source, fill="#64748B")

    txt_r1 = "Hybrid-label agreement"
    txt_r2 = "Held-out test set (n = 3,020) · Not verified real-world accuracy"
    bbox1 = f_foot_text.getbbox(txt_r1)
    bbox2 = f_source.getbbox(txt_r2)
    draw.text((chart_x2 - (bbox1[2] - bbox1[0]), foot_y + 20), txt_r1, font=f_foot_text, fill="#64748B")
    draw.text((chart_x2 - (bbox2[2] - bbox2[0]), foot_y + 54), txt_r2, font=f_source, fill="#94A3B8")

    out_file = "Thermal_Watch_AI_Comparison_With_Baseline_Source.png"
    img.save(f"assets/{ out_file }", quality=95)
    print(f"Generated {out_file}")

generate_3bar_chart()
