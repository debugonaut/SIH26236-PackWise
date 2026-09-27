"""
seed/seed_materials.py — Seed script for the `materials` table (Phase 1).

Populates 10 real packaging materials with authentic property ranges sourced
from /04_RESEARCH/FILM_PROPERTIES.md:
- Fully sourced laboratory data from P02_Mangaraj_2014 Table 3: BOPP, PVC, LDPE (grade: 'validated')
- Published multi-family engineering dataset and vendor cross-check data: HDPE, PET,
  Metalized BOPP, Aluminum Foil Laminate, Biodegradable/PLA, Metalized PET, EVOH (grade: 'indicative')

No synthetic data, mathematical proxies, or fabricated bounds used per scientific data integrity standards.
"""

import sys
from pathlib import Path
import sqlite3

# Ensure backend root is on sys.path
sys.path.insert(0, str(Path(__file__).parent.parent))

from db.schema import DB_PATH, init_db

MATERIALS_DATA = [
    {
        "name": "LDPE",
        "otr_min": 2000.0,
        "otr_max": 4000.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 10.0,
        "wvtr_max": 15.0,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 25.0,
        "thickness_max_microns": 100.0,
        "cost_per_sqm_inr_approx": 5.50,
        "sustainability_tag": "Recyclable (Code 4 LDPE, mono-material)",
        "fat_resistance": "poor",
        "confidence_grade": "validated",
        "source_citation": "P02_Mangaraj_2014 Table 3 (ASTM D3985, ASTM E96); S-13 (Robertson 2012 Ch. 7)",
    },
    {
        "name": "HDPE",
        "otr_min": 150.0,
        "otr_max": 200.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 4.0,
        "wvtr_max": 8.0,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 15.0,
        "thickness_max_microns": 50.0,
        "cost_per_sqm_inr_approx": 5.00,
        "sustainability_tag": "Recyclable (Code 2 HDPE, mono-material)",
        "fat_resistance": "poor",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (S-13 Lange & Wyser 2003 Table 1; Robertson 2012)",
    },
    {
        "name": "PET",
        "otr_min": 45.0,
        "otr_max": 130.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 3.0,
        "wvtr_max": 25.0,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 10.0,
        "thickness_max_microns": 30.0,
        "cost_per_sqm_inr_approx": 6.50,
        "sustainability_tag": "Recyclable (Code 1 PET, widely recycled)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (S-13 Lange & Wyser 2003 Table 1; Robertson 2012 Ch. 7)",
    },
    {
        "name": "BOPP",
        "otr_min": 1500.0,
        "otr_max": 2000.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 2.0,
        "wvtr_max": 4.91,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 15.0,
        "thickness_max_microns": 50.0,
        "cost_per_sqm_inr_approx": 6.00,
        "sustainability_tag": "Recyclable (Code 5 PP, mono-material)",
        "fat_resistance": "poor",
        "confidence_grade": "validated",
        "source_citation": "P02_Mangaraj_2014 Table 3 (ASTM D3985, ASTM E96); S-13 (Robertson 2012 Ch. 7)",
    },
    {
        "name": "PVC",
        "otr_min": 500.0,
        "otr_max": 1894.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 5.0,
        "wvtr_max": 34.8,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 20.0,
        "thickness_max_microns": 50.0,
        "cost_per_sqm_inr_approx": 8.00,
        "sustainability_tag": "Difficult to recycle (Code 3 PVC, halogenated)",
        "fat_resistance": "good",
        "confidence_grade": "validated",
        "source_citation": "P02_Mangaraj_2014 Table 3 (ASTM D3985, ASTM E96); R04_PNNL-26070 Table 4.3",
    },
    {
        "name": "Metalized BOPP",
        "otr_min": 20.0,
        "otr_max": 50.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 0.5,
        "wvtr_max": 1.5,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 15.0,
        "thickness_max_microns": 40.0,
        "cost_per_sqm_inr_approx": 11.00,
        "sustainability_tag": "Recyclable with caveats (Metalized BOPP mono-stream)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §4, §5.1 (S-13 Lange & Wyser 2003 §3; Robertson 2012 Ch. 8)",
    },
    {
        "name": "Aluminum Foil Laminate",
        "otr_min": 0.001,
        "otr_max": 0.05,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 0.001,
        "wvtr_max": 0.05,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 45.0,
        "thickness_max_microns": 110.0,
        "cost_per_sqm_inr_approx": 32.00,
        "sustainability_tag": "Non-recyclable (Multi-material multi-layer laminate PET/Al/PE)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (Robertson 2012 Ch. 8; R04_PNNL-26070 §4)",
    },
    {
        "name": "Biodegradable / PLA Film",
        "otr_min": 550.0,
        "otr_max": 750.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 150.0,
        "wvtr_max": 220.0,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 20.0,
        "thickness_max_microns": 50.0,
        "cost_per_sqm_inr_approx": 22.00,
        "sustainability_tag": "Biodegradable / Industrially Compostable (Bio-based PLA)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (P03_Mahajan_2023 Table 2; Robertson 2012 Ch. 7)",
    },
    {
        "name": "Metalized PET",
        "otr_min": 0.8,
        "otr_max": 1.5,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 0.5,
        "wvtr_max": 1.2,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 12.0,
        "thickness_max_microns": 25.0,
        "cost_per_sqm_inr_approx": 14.00,
        "sustainability_tag": "Recyclable with caveats (Vacuum-metalized polyester)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (S-13 Lange & Wyser 2003 §3)",
    },
    {
        "name": "EVOH Co-extruded Film",
        "otr_min": 0.3,
        "otr_max": 1.0,
        "otr_unit": "cc/m2/day",
        "wvtr_min": 30.0,
        "wvtr_max": 45.0,
        "wvtr_unit": "g/m2/day",
        "thickness_min_microns": 15.0,
        "thickness_max_microns": 60.0,
        "cost_per_sqm_inr_approx": 26.00,
        "sustainability_tag": "Recyclable with caveats (Co-extruded EVOH < 5% in PE stream)",
        "fat_resistance": "good",
        "confidence_grade": "indicative",
        "source_citation": "FILM_PROPERTIES.md §5.1 (S-13 Lange & Wyser 2003 Table 1; Robertson 2012 Ch. 7)",
    },
]


def seed_materials(conn: sqlite3.Connection) -> int:
    """Inserts or replaces rows into `materials` table."""
    cols = [
        "name", "otr_min", "otr_max", "otr_unit",
        "wvtr_min", "wvtr_max", "wvtr_unit",
        "thickness_min_microns", "thickness_max_microns",
        "cost_per_sqm_inr_approx", "sustainability_tag",
        "fat_resistance", "confidence_grade", "source_citation"
    ]
    ph = ", ".join("?" for _ in cols)
    col_str = ", ".join(cols)
    sql = f"""
    INSERT INTO materials ({col_str})
    VALUES ({ph})
    ON CONFLICT(name) DO UPDATE SET
        otr_min = excluded.otr_min,
        otr_max = excluded.otr_max,
        otr_unit = excluded.otr_unit,
        wvtr_min = excluded.wvtr_min,
        wvtr_max = excluded.wvtr_max,
        wvtr_unit = excluded.wvtr_unit,
        thickness_min_microns = excluded.thickness_min_microns,
        thickness_max_microns = excluded.thickness_max_microns,
        cost_per_sqm_inr_approx = excluded.cost_per_sqm_inr_approx,
        sustainability_tag = excluded.sustainability_tag,
        fat_resistance = excluded.fat_resistance,
        confidence_grade = excluded.confidence_grade,
        source_citation = excluded.source_citation
    """
    values = [[row[c] for c in cols] for row in MATERIALS_DATA]
    conn.executemany(sql, values)
    conn.commit()
    return len(MATERIALS_DATA)


def run():
    conn = init_db(DB_PATH)
    count = seed_materials(conn)
    print(f"Seeded {count} packaging materials into `materials` table at {DB_PATH}.")

    cursor = conn.cursor()
    cursor.execute("SELECT id, name, otr_min, otr_max, otr_unit, wvtr_min, wvtr_max, wvtr_unit, thickness_min_microns, thickness_max_microns, cost_per_sqm_inr_approx, sustainability_tag, fat_resistance, confidence_grade, source_citation FROM materials ORDER BY id")
    rows = cursor.fetchall()
    print("\n--- Populated materials table ---")
    for r in rows:
        print(f"[{r[0]}] {r[1]}: OTR={r[2]}-{r[3]} {r[4]} | WVTR={r[5]}-{r[6]} {r[7]} | Thick={r[8]}-{r[9]} µm | INR/m²={r[10]} | Tag={r[11]} | Fat={r[12]} | Conf={r[13]}")
    conn.close()


if __name__ == "__main__":
    run()
