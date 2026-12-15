"""Recommendation endpoints."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter, HTTPException, Request

from ...core.physics import CANONICAL_AREA_M2
from ...schemas.recommendation import RecommendResponse
from ...services.recommendation import evaluate_recommendation_logic

router = APIRouter()


def _scale_nested_value(val: Any, multiplier: float) -> Any:
    """Multiply a nested numeric input safely, preserving malformed values for R-08."""
    if val is None or isinstance(val, bool):
        return val
    try:
        return float(val) * multiplier
    except (TypeError, ValueError):
        return val


@router.post("/recommend", response_model=RecommendResponse, tags=["recommendation"])
@router.post("/api/v1/recommend", response_model=RecommendResponse, tags=["recommendation"])
async def recommend(request: Request):
    """
    Receives food properties (moisture%, fat/oil%, pH, respiration rate, shelf life,
    storage temp, RH, storage type, transport duration).
    
    Accepts both flat JSON payloads and nested API_CONTRACT.md format.
    Returns computed requirements, top recommendation + 2 alternatives,
    and detailed elimination rationale.
    """
    body: Dict[str, Any] = {}
    try:
        raw_body = await request.json()
        if isinstance(raw_body, dict):
            body = raw_body
        else:
            raise HTTPException(status_code=400, detail="Request JSON body must be an object.")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Request body must be valid JSON.")

    extracted: Dict[str, Any] = {}

    # Support nested API contract format if supplied
    if "commodity" in body and isinstance(body["commodity"], dict):
        com = body["commodity"]
        extracted["commodity_name"] = com.get("id") or com.get("name")
        overrides = com.get("or_overrides", {})
        if isinstance(overrides, dict):
            if "moisture_initial" in overrides and isinstance(overrides["moisture_initial"], dict):
                extracted["moisture_pct"] = overrides["moisture_initial"].get("value")
            if "moisture_critical" in overrides and isinstance(overrides["moisture_critical"], dict):
                extracted["critical_moisture_pct"] = overrides["moisture_critical"].get("value")
            if "fat_pct" in overrides and isinstance(overrides["fat_pct"], dict):
                extracted["fat_oil_pct"] = overrides["fat_pct"].get("value")
            if "ph" in overrides and isinstance(overrides["ph"], dict):
                extracted["ph"] = overrides["ph"].get("value")
            if "respiration_rate" in overrides and isinstance(overrides["respiration_rate"], dict):
                extracted["respiration_rate"] = overrides["respiration_rate"].get("value")

    if "requirement" in body and isinstance(body["requirement"], dict):
        req = body["requirement"]
        if "shelf_life" in req and isinstance(req["shelf_life"], dict):
            sl_val = req["shelf_life"].get("value")
            sl_unit = str(req["shelf_life"].get("unit") or "day").lower().strip()
            if sl_val is not None:
                if sl_unit in ("month", "months", "mo"):
                    sl_val = _scale_nested_value(sl_val, 30.0)
                elif sl_unit in ("week", "weeks", "wk"):
                    sl_val = _scale_nested_value(sl_val, 7.0)
                elif sl_unit in ("hour", "hours", "h", "hr", "hrs"):
                    sl_val = _scale_nested_value(sl_val, 1.0 / 24.0)
            extracted["desired_shelf_life_days"] = sl_val
        elif "shelf_life" in req:
            extracted["desired_shelf_life_days"] = req["shelf_life"]

        if "storage_temperature" in req and isinstance(req["storage_temperature"], dict):
            extracted["storage_temp_c"] = req["storage_temperature"].get("value")
        elif "storage_temperature" in req:
            extracted["storage_temp_c"] = req["storage_temperature"]

        if "relative_humidity" in req and isinstance(req["relative_humidity"], dict):
            extracted["relative_humidity_pct"] = req["relative_humidity"].get("value")
        elif "relative_humidity" in req:
            extracted["relative_humidity_pct"] = req["relative_humidity"]

        if "storage_type" in req:
            extracted["storage_type"] = req["storage_type"]
        if "transport_conditions" in req or "transport_duration_hrs" in req:
            extracted["transport_duration_hrs"] = (
                req["transport_duration_hrs"] if req.get("transport_duration_hrs") is not None else 24.0
            )

    if "package" in body and isinstance(body["package"], dict):
        pkg = body["package"]
        if "fill_weight" in pkg and isinstance(pkg["fill_weight"], dict):
            val = pkg["fill_weight"].get("value")
            unit = str(pkg["fill_weight"].get("unit") or "").lower().strip()
            if val is not None:
                if unit in ("kg", "kilogram", "kilograms"):
                    extracted["package_mass_g"] = _scale_nested_value(val, 1000.0)
                elif unit in ("g", "gram", "grams"):
                    extracted["package_mass_g"] = val
                else:
                    try:
                        num_val = float(val)
                        extracted["package_mass_g"] = num_val * 1000.0 if num_val <= 10.0 else num_val
                    except (TypeError, ValueError):
                        extracted["package_mass_g"] = val
        if "permeable_area" in pkg and isinstance(pkg["permeable_area"], dict):
            area_val = pkg["permeable_area"].get("value")
            area_unit = str(pkg["permeable_area"].get("unit") or "m2").lower().strip()
            if area_val is not None:
                if area_unit in ("cm2", "cm²"):
                    extracted["package_area_m2"] = _scale_nested_value(area_val, 1.0 / 10_000.0)
                else:
                    extracted["package_area_m2"] = area_val
        if "free_volume" in pkg and isinstance(pkg["free_volume"], dict):
            vol_val = pkg["free_volume"].get("value")
            vol_unit = str(pkg["free_volume"].get("unit") or "cm3").lower().strip()
            if vol_val is not None:
                if vol_unit in ("l", "liter", "liters", "litre", "litres"):
                    extracted["package_volume_cm3"] = _scale_nested_value(vol_val, 1000.0)
                else:
                    extracted["package_volume_cm3"] = vol_val

    if "preferences" in body and isinstance(body["preferences"], dict):
        prefs = body["preferences"]
        if "prioritise" in prefs and prefs["prioritise"] is not None:
            extracted["prioritise"] = prefs["prioritise"]
        if "allow_perforation" in prefs and prefs["allow_perforation"] is not None:
            extracted["allow_perforation"] = prefs["allow_perforation"]

    # Merge flat keys (only skip envelope keys when passed as nested objects)
    for k, v in body.items():
        if v is None:
            continue
        if k in ("commodity", "requirement", "package", "preferences", "options") and isinstance(v, dict):
            continue
        extracted[k] = v

    return evaluate_recommendation_logic(extracted)


@router.get("/recommend", response_model=RecommendResponse, tags=["recommendation"])
def recommend_get(
    commodity_name: Optional[str] = "Generic Food",
    moisture_pct: Optional[float] = 2.0,
    critical_moisture_pct: Optional[float] = 4.0,
    fat_oil_pct: Optional[float] = 5.0,
    ph: Optional[float] = 6.5,
    respiration_rate: Optional[float] = 0.0,
    desired_shelf_life_days: Optional[float] = 180.0,
    storage_temp_c: Optional[float] = 25.0,
    relative_humidity_pct: Optional[float] = 65.0,
    storage_type: Optional[str] = "ambient",
    transport_duration_hrs: Optional[float] = 24.0,
    package_mass_g: Optional[float] = 200.0,
    package_area_m2: Optional[float] = CANONICAL_AREA_M2,
    package_volume_cm3: Optional[float] = 618.0,
    prioritise: Optional[str] = "barrier",
    allow_perforation: Optional[bool] = True,
):
    """GET endpoint for easy query-parameter testing of recommendations."""
    return evaluate_recommendation_logic({
        "commodity_name": commodity_name,
        "moisture_pct": moisture_pct,
        "critical_moisture_pct": critical_moisture_pct,
        "fat_oil_pct": fat_oil_pct,
        "ph": ph,
        "respiration_rate": respiration_rate,
        "desired_shelf_life_days": desired_shelf_life_days,
        "storage_temp_c": storage_temp_c,
        "relative_humidity_pct": relative_humidity_pct,
        "storage_type": storage_type,
        "transport_duration_hrs": transport_duration_hrs,
        "package_mass_g": package_mass_g,
        "package_area_m2": package_area_m2,
        "package_volume_cm3": package_volume_cm3,
        "prioritise": prioritise,
        "allow_perforation": allow_perforation,
    })
