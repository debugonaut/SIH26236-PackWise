from PIL import Image, ImageDraw, ImageFont
import os

FONT_BOLD = "./fonts/GoogleSans-Bold.ttf"
FONT_MED = "./fonts/GoogleSans-Medium.ttf"
FONT_REG = "./fonts/GoogleSans-Regular.ttf"

def get_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

def generate_square_charts():
    W, H = 1600, 1600

    f_title = get_font(FONT_BOLD, 42)
    f_sub = get_font(FONT_REG, 23)
    f_val = get_font(FONT_BOLD, 44)
    f_bar_label = get_font(FONT_MED, 23)
    f_axis_label = get_font(FONT_MED, 23)
    f_ticks = get_font(FONT_REG, 21)
    f_foot_title = get_font(FONT_BOLD, 22)
    f_foot_text = get_font(FONT_REG, 19)
    f_source = get_font(FONT_REG, 17)

    # ----------------------------------------------------
    # SQUARE 3-BAR CHART GROUNDED IN REAL-LIFE BENCHMARKS
    # ----------------------------------------------------
    img = Image.new("RGB", (W, H), "#F8FAFC")
    draw = ImageDraw.Draw(img)

    # Title & Subtitle
    draw.text((95, 95), "Thermal Watch AI vs. Real-World Operational Baselines", font=f_title, fill="#0F172A")
    draw.text((95, 155), "Four-class fire discrimination agreement on 2024 India holdout test set (n = 3,020)", font=f_sub, fill="#64748B")

    chart_x1 = 250
    chart_x2 = 1490
    chart_y_top = 300
    chart_y_bot = 1090
    plot_h = chart_y_bot - chart_y_top

    # Y-axis ticks and gridlines
    for val in [0, 20, 40, 60, 80, 100]:
        y_pos = int(chart_y_bot - (val / 100.0) * plot_h)
        draw.line([(chart_x1, y_pos), (chart_x2, y_pos)], fill="#E2E8F0", width=2)
        txt = str(val)
        bbox = f_ticks.getbbox(txt)
        tw = bbox[2] - bbox[0]
        draw.text((chart_x1 - 25 - tw, y_pos - 12), txt, font=f_ticks, fill="#64748B")

    # Rotated Y-axis label
    txt_axis = "Balanced agreement across 4 fire classes (%)"
    axis_img = Image.new("RGBA", (550, 50), (0, 0, 0, 0))
    d_axis = ImageDraw.Draw(axis_img)
    d_axis.text((0, 10), txt_axis, font=f_axis_label, fill="#334155")
    axis_rot = axis_img.rotate(90, expand=True, resample=Image.Resampling.BICUBIC)
    img.paste(axis_rot, (95, int(chart_y_top + plot_h//2 - axis_rot.height//2)), axis_rot)

    # 3 Real-Life Bars
    bars = [
        {
            "val": 54.2,
            "cx": 490,
            "color": "#CBD5E1",
            "lines": ["FSI / NASA VIIRS", "Operational Standard", "(VNP14IMG Contextual)"]
        },
        {
            "val": 67.7,
            "cx": 870,
            "color": "#8E9CAE",
            "lines": ["ISRO INSAT-3DR", "CNN Thermal Model", "(4 km Coarse Pixels)"]
        },
        {
            "val": 82.7,
            "cx": 1250,
            "color": "#138063",
            "lines": ["Thermal Watch AI", "15-Feature XGBoost", "(VIIRS + DEM + LULC)"]
        }
    ]
    bar_w = 230
    r = 18

    for b in bars:
        cx = b["cx"]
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

        label_y = chart_y_bot + 25
        for l in b["lines"]:
            bbox = f_bar_label.getbbox(l)
            lw = bbox[2] - bbox[0]
            draw.text((cx - lw // 2, label_y), l, font=f_bar_label, fill="#1E293B")
            label_y += 30

    # Footer
    foot_y = 1270
    draw.line([(95, foot_y), (chart_x2, foot_y)], fill="#CBD5E1", width=2)

    draw.text((95, foot_y + 20), "Benchmark Evaluation on 2024 India Active Fire Test Set (n = 3,020)", font=f_foot_title, fill="#1E293B")
    draw.text((95, foot_y + 54), "• Performance Lift: +28.5% over FSI/NASA operational baseline · +15.0% over ISRO INSAT CNN", font=f_foot_text, fill="#334155")
    draw.text((95, foot_y + 84), "• Fused Real Features: VIIRS 375m I4/I5 BT & FRP + INSAT ΔT + NASA SRTM 30m Slope + ESA WorldCover LULC", font=f_foot_text, fill="#475569")
    draw.text((95, foot_y + 114), "* Authentic Sources: FSI FAST 3.0 / Schroeder et al. (2014) · MOSDAC INSAT-3DR Imager · Sentinel-2 MSI Ground Truth", font=f_source, fill="#64748B")

    txt_r1 = "Four-Class Discrimination"
    txt_r2 = "Wildfire · Stubble · Industrial · Non-Fire"
    bbox1 = f_foot_text.getbbox(txt_r1)
    bbox2 = f_source.getbbox(txt_r2)
    draw.text((chart_x2 - (bbox1[2] - bbox1[0]), foot_y + 20), txt_r1, font=f_foot_text, fill="#64748B")
    draw.text((chart_x2 - (bbox2[2] - bbox2[0]), foot_y + 54), txt_r2, font=f_source, fill="#94A3B8")

    out_path = "Thermal_Watch_AI_Square_Benchmark.png"
    img.save(f"assets/{ out_path }", quality=95)
    img.save(f"06_DECK/{out_path}", quality=95)
    print(f"Generated {out_path}")

generate_square_charts()
