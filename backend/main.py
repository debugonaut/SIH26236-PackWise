"""
main.py — FastAPI application for SIH26236 Food-Packaging Material Recommendation System.

Provides the /recommend API endpoint taking user-supplied food properties directly:
- moisture%, fat/oil%, pH, respiration rate, desired shelf life, storage temp, RH,
  storage type, transport duration.
Queries the SQLite `materials` database table and returns recommended packaging
materials containing both `common_name` and `example_products` alongside all
technical specs (OTR, WVTR, thickness, approx cost, fat resistance, sustainability,
confidence grade, and citation).
"""

from pathlib import Path
import sqlite3
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from db.schema import DB_PATH, init_db
from seed.seed_materials import seed_materials

app = FastAPI(
    title="SIH26236 Food Packaging Material Recommendation System",
    version="0.2.0",
    description="Food-packaging material recommendation engine and database (SIH26236).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    """Initialise SQLite database and ensure materials table exists and is seeded."""
    conn = init_db(DB_PATH)
    seed_materials(conn)
    conn.close()


def get_db_connection() -> sqlite3.Connection:
    """Helper to acquire a connection to the SQLite database."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# -----------------------------------------------------------------------------
# Pydantic Schemas
# -----------------------------------------------------------------------------
class MaterialItem(BaseModel):
    id: int
    name: str
    common_name: str
    example_products: str
    otr_min: float
    otr_max: float
    otr_unit: str
    wvtr_min: float
    wvtr_max: float
    wvtr_unit: str
    thickness_min_microns: float
    thickness_max_microns: float
    cost_per_sqm_inr_approx: float
    sustainability_tag: str
    fat_resistance: str
    confidence_grade: str
    source_citation: str
    rank: int
    suitability: str
    match_score: float
    suitability_reason: str


class RecommendResponse(BaseModel):
    status: str
    recommendations: List[MaterialItem]
    total_evaluated: int
    binding_constraints: List[str]
    inputs_received: Dict[str, Any]


# -----------------------------------------------------------------------------
# Recommendation Algorithm
# -----------------------------------------------------------------------------
def evaluate_materials(inputs: Dict[str, Any]) -> RecommendResponse:
    """
    Evaluates all packaging materials in the database against the user-supplied
    food properties and environmental conditions.
    """
    moisture = float(inputs.get("moisture_pct") or 10.0)
    fat = float(inputs.get("fat_pct") or 0.0)
    ph = float(inputs.get("ph") or 6.5)
    respiration = float(inputs.get("respiration_rate") or 0.0)
    shelf_life = float(inputs.get("desired_shelf_life_days") or inputs.get("shelf_life_days") or 90.0)
    temp_c = float(inputs.get("storage_temp_c") or inputs.get("storage_temp") or 25.0)
    rh_pct = float(inputs.get("relative_humidity_pct") or inputs.get("rh_pct") or 65.0)
    storage_type = str(inputs.get("storage_type") or "ambient").lower().strip()

    binding_constraints = []
    if fat >= 10.0:
        binding_constraints.append(f"High lipid content ({fat}% fat/oil): requires 'good' fat & grease barrier to prevent oxidation and oil migration.")
    if storage_type == "frozen" or temp_c < 0:
        binding_constraints.append("Sub-zero cold chain: materials must avoid sub-zero glass-transition embrittlement (BOPP Tg ≈ 0°C).")
    if respiration > 5.0:
        binding_constraints.append(f"Respiring produce ({respiration} mL/kg·h): requires adequate OTR to prevent anaerobic ethanol fermentation.")
    if shelf_life >= 120 or moisture <= 5.0:
        binding_constraints.append(f"Extended shelf life ({shelf_life} days): strict WVTR ceiling to prevent staling / moisture ingress.")

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, name, common_name, example_products,
               otr_min, otr_max, otr_unit,
               wvtr_min, wvtr_max, wvtr_unit,
               thickness_min_microns, thickness_max_microns,
               cost_per_sqm_inr_approx, sustainability_tag,
               fat_resistance, confidence_grade, source_citation
        FROM materials
        ORDER BY id
    """)
    rows = cursor.fetchall()
    conn.close()

    scored = []
    for r in rows:
        row = dict(r)
        score = 80.0
        reasons = []

        # 1. Fat resistance check
        if fat >= 10.0:
            if row["fat_resistance"] == "good":
                score += 15.0
                reasons.append("High grease & aroma barrier prevents lipid oxidation.")
            else:
                score -= 40.0
                reasons.append("Vulnerable to oil swell and grease permeation.")
        else:
            if row["fat_resistance"] == "good":
                score += 5.0

        # 2. Frozen check
        if storage_type == "frozen" or temp_c < 0:
            if "BOPP" in row["name"]:
                score -= 45.0
                reasons.append("Subject to sub-zero embrittlement under freezing temperatures.")
            elif row["name"] in ("LDPE", "HDPE", "PET", "PVC/Aluminum Foil Laminate"):
                score += 10.0
                reasons.append("Retains flexible ductile impact strength down to −40°C.")

        # 3. Respiration check
        if respiration > 5.0:
            if row["otr_max"] >= 1000.0:
                score += 20.0
                reasons.append("High gas transmission accommodates active product respiration.")
            elif row["otr_max"] <= 5.0:
                score -= 50.0
                reasons.append("Extremely high gas barrier will cause internal oxygen depletion and rot without perforations.")
        else:
            # Low respiration / non-respiring food benefits from high barrier
            if row["otr_max"] <= 100.0:
                score += 10.0
            if row["wvtr_max"] <= 5.0:
                score += 15.0
                reasons.append("Superior moisture barrier maintains crispness over extended shelf-life.")

        # 4. Thermal deformation check
        if temp_c > 50.0 and "PLA" in row["name"]:
            score -= 30.0
            reasons.append("Thermal deflection warning: PLA softens above 55°C.")

        # 5. Cost consideration
        if row["cost_per_sqm_inr_approx"] <= 8.0:
            score += 5.0
            reasons.append("Cost-effective high-volume packaging format.")
        elif row["cost_per_sqm_inr_approx"] >= 25.0:
            reasons.append("Premium high-specification barrier structure.")

        # Suitability categorization
        if score >= 85.0:
            suitability = "Top Recommended"
        elif score >= 65.0:
            suitability = "Suitable Alternative"
        else:
            suitability = "Not Recommended"

        reason_str = " ".join(reasons) if reasons else "Compatible with specified baseline requirements."

        item = MaterialItem(
            id=row["id"],
            name=row["name"],
            common_name=row["common_name"],
            example_products=row["example_products"],
            otr_min=row["otr_min"],
            otr_max=row["otr_max"],
            otr_unit=row["otr_unit"],
            wvtr_min=row["wvtr_min"],
            wvtr_max=row["wvtr_max"],
            wvtr_unit=row["wvtr_unit"],
            thickness_min_microns=row["thickness_min_microns"],
            thickness_max_microns=row["thickness_max_microns"],
            cost_per_sqm_inr_approx=row["cost_per_sqm_inr_approx"],
            sustainability_tag=row["sustainability_tag"],
            fat_resistance=row["fat_resistance"],
            confidence_grade=row["confidence_grade"],
            source_citation=row["source_citation"],
            rank=0,
            suitability=suitability,
            match_score=round(max(5.0, min(99.0, score)), 1),
            suitability_reason=reason_str,
        )
        scored.append(item)

    scored.sort(key=lambda x: x.match_score, reverse=True)
    for idx, item in enumerate(scored, start=1):
        item.rank = idx

    return RecommendResponse(
        status="success",
        recommendations=scored,
        total_evaluated=len(scored),
        binding_constraints=binding_constraints,
        inputs_received={
            "moisture_pct": moisture,
            "fat_pct": fat,
            "ph": ph,
            "respiration_rate": respiration,
            "desired_shelf_life_days": shelf_life,
            "storage_temp_c": temp_c,
            "relative_humidity_pct": rh_pct,
            "storage_type": storage_type,
        },
    )


# -----------------------------------------------------------------------------
# Endpoints
# -----------------------------------------------------------------------------
@app.get("/health", tags=["infra"])
def health():
    conn = get_db_connection()
    count = conn.execute("SELECT COUNT(*) FROM materials").fetchone()[0]
    conn.close()
    return {"status": "ok", "materials_count": count}


@app.get("/api/v1/materials", tags=["materials"])
@app.get("/materials", tags=["materials"])
def get_materials():
    """Returns all 10 materials with common_name, example_products, and technical specs."""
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


@app.post("/recommend", response_model=RecommendResponse, tags=["recommendation"])
@app.post("/api/v1/recommend", response_model=RecommendResponse, tags=["recommendation"])
async def recommend(request: Request):
    """
    Receives food properties (moisture%, fat/oil%, pH, respiration rate, shelf life,
    storage temp, RH, storage type, transport duration) and returns ranked
    material recommendations containing common_name and example_products alongside
    technical specs.
    """
    body = {}
    try:
        raw_body = await request.json()
        if isinstance(raw_body, dict):
            body = raw_body
    except Exception:
        body = {}

    # Support nested API contract format if supplied
    extracted = {}
    if "requirement" in body and isinstance(body["requirement"], dict):
        req = body["requirement"]
        extracted["storage_temp_c"] = req.get("storage_temperature", {}).get("value")
        extracted["relative_humidity_pct"] = req.get("relative_humidity", {}).get("value")
        extracted["storage_type"] = req.get("storage_type")
        extracted["desired_shelf_life_days"] = req.get("shelf_life", {}).get("value")

    if "commodity" in body and isinstance(body["commodity"], dict):
        com = body["commodity"].get("or_overrides", {})
        extracted["moisture_pct"] = com.get("moisture_initial", {}).get("value")
        extracted["fat_pct"] = com.get("fat_pct", {}).get("value")
        extracted["ph"] = com.get("ph", {}).get("value")

    for k, v in body.items():
        if k not in ("commodity", "requirement", "package", "preferences", "options") and v is not None:
            extracted[k] = v

    return evaluate_materials(extracted)


@app.get("/recommend", response_model=RecommendResponse, tags=["recommendation"])
def recommend_get(
    moisture_pct: Optional[float] = 10.0,
    fat_pct: Optional[float] = 0.0,
    ph: Optional[float] = 6.5,
    respiration_rate: Optional[float] = 0.0,
    desired_shelf_life_days: Optional[float] = 90.0,
    storage_temp_c: Optional[float] = 25.0,
    relative_humidity_pct: Optional[float] = 65.0,
    storage_type: Optional[str] = "ambient",
):
    """GET endpoint for easy query-parameter testing of recommendations."""
    return evaluate_materials({
        "moisture_pct": moisture_pct,
        "fat_pct": fat_pct,
        "ph": ph,
        "respiration_rate": respiration_rate,
        "desired_shelf_life_days": desired_shelf_life_days,
        "storage_temp_c": storage_temp_c,
        "relative_humidity_pct": relative_humidity_pct,
        "storage_type": storage_type,
    })
