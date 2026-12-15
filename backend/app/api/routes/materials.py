"""Materials catalogue endpoints."""

from __future__ import annotations

from fastapi import APIRouter

from ...services.database import get_db_connection

router = APIRouter()

@router.get("/api/v1/materials", tags=["materials"])
@router.get("/materials", tags=["materials"])
def get_materials():
    """Returns all 10 materials with common_name, example_products, and technical barrier specs."""
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT id, name, common_name, example_products,
               otr_min, otr_max, otr_unit,
               wvtr_min, wvtr_max, wvtr_unit,
               thickness_min_microns, thickness_max_microns,
               cost_per_sqm_inr_approx, sustainability_tag,
               fat_resistance, confidence_grade, source_citation
        FROM materials
        ORDER BY id
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]

