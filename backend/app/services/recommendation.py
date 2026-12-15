"""Recommendation engine: validation, physics requirement, filtering and ranking."""

from __future__ import annotations

import logging
import math
import warnings
from typing import Any, Dict, List, Optional, Tuple

from ..core.physics import (
    CANONICAL_AREA_M2,
    DEFAULT_CRITICAL_MOISTURE_AW_0_6,
    SAFE_STORAGE_AW,
    CriticalMoistureDefaultWarning,
    map_gas_composition,
    moisture_limited_wvtr_requirement,
    oxygen_limited_film_otr,
    oxygen_limited_otr_requirement,
    round_half_up,
    to_significant_figures,
)
from ..schemas.recommendation import (
    EliminatedItem,
    MaterialItem,
    RecommendResponse,
    RefusalMissingItem,
    RefusalPayload,
    RequirementSummary,
)
from .database import get_db_connection

logger = logging.getLogger(__name__)


def _first_present(mapping: Dict[str, Any], *keys: str, default: Any = None) -> Any:
    """Return the first key present with a non-None value (preserving 0 and 0.0)."""
    for key in keys:
        if key in mapping and mapping[key] is not None:
            return mapping[key]
    return default


def _parse_optional_float(value: Any, field: str, errors: List[RefusalMissingItem]) -> Optional[float]:
    """Parse an optional numeric value, recording an R-08 defect if malformed or non-finite."""
    if value is None or (isinstance(value, str) and value.strip() == ""):
        return None
    try:
        parsed = float(value)
    except (TypeError, ValueError):
        errors.append(
            RefusalMissingItem(
                parameter=field,
                why_needed=f"'{field}' must be a valid finite number.",
                how_to_supply=f"Supply a numeric value for {field} (got {value!r}).",
                would_unblock=["input_validation"],
            )
        )
        return None
    if not math.isfinite(parsed):
        errors.append(
            RefusalMissingItem(
                parameter=field,
                why_needed=f"'{field}' must be a finite number.",
                how_to_supply=f"Replace non-finite value for {field} with a finite number.",
                would_unblock=["input_validation"],
            )
        )
        return None
    return parsed


def _format_requirement_value(value: float) -> float:
    """Round half-up to 2 decimal places, preserving 2 significant figures for values < 0.05."""
    rounded = round_half_up(value, 2)
    if value > 0 and rounded == 0.0:
        return to_significant_figures(value, 2)
    return rounded


def evaluate_recommendation_logic(inputs: Dict[str, Any]) -> RecommendResponse:
    """
    Core algorithm:
    1. Validates inputs (R-08 malformed, R-07 range, R-02 missing, R-06 contradictory).
    2. Calls physics.py for WVTR, OTR, and MAP gas composition.
    3. Evaluates DB materials against WVTR ceiling, OTR ceiling/band, fat resistance, and storage regime.
    4. Explains each eliminated material with failure mode and margin.
    5. Ranks survivors according to priority ('barrier', 'cost', or 'sustainability').
    6. Assembles response with top pick + 2 alternatives.
    """
    commodity_name = str(_first_present(inputs, "commodity_name", "commodity", default="Food Product"))
    emitted_warnings: List[str] = []
    malformed_items: List[RefusalMissingItem] = []
    range_items: List[RefusalMissingItem] = []

    moisture = _parse_optional_float(
        _first_present(inputs, "moisture_pct", "initial_moisture_pct"),
        "moisture_pct",
        malformed_items,
    )
    critical_moisture = _parse_optional_float(
        _first_present(inputs, "critical_moisture_pct", "moisture_critical"),
        "critical_moisture_pct",
        malformed_items,
    )
    fat_oil_opt = _parse_optional_float(
        _first_present(inputs, "fat_oil_pct", "fat_pct", "fat_oil_content_pct", default=0.0),
        "fat_oil_pct",
        malformed_items,
    )
    ph_opt = _parse_optional_float(_first_present(inputs, "ph", default=6.5), "ph", malformed_items)
    respiration_opt = _parse_optional_float(
        _first_present(inputs, "respiration_rate", default=0.0),
        "respiration_rate",
        malformed_items,
    )
    shelf_life = _parse_optional_float(
        _first_present(inputs, "desired_shelf_life_days", "shelf_life_days", "shelf_life"),
        "desired_shelf_life_days",
        malformed_items,
    )
    temp_c_opt = _parse_optional_float(
        _first_present(inputs, "storage_temp_c", "storage_temp", "temp_c", default=25.0),
        "storage_temp_c",
        malformed_items,
    )
    rh_pct_opt = _parse_optional_float(
        _first_present(inputs, "relative_humidity_pct", "rh_pct", default=65.0),
        "relative_humidity_pct",
        malformed_items,
    )
    transport_hrs_opt = _parse_optional_float(
        _first_present(inputs, "transport_duration_hrs", "transport_duration", default=24.0),
        "transport_duration_hrs",
        malformed_items,
    )
    mass_g_opt = _parse_optional_float(
        _first_present(inputs, "package_mass_g", "mass", default=200.0),
        "package_mass_g",
        malformed_items,
    )
    area_m2_opt = _parse_optional_float(
        _first_present(inputs, "package_area_m2", "area", default=CANONICAL_AREA_M2),
        "package_area_m2",
        malformed_items,
    )
    vol_cm3_opt = _parse_optional_float(
        _first_present(inputs, "package_volume_cm3", "package_volume", default=618.0),
        "package_volume_cm3",
        malformed_items,
    )

    storage_type = str(_first_present(inputs, "storage_type", default="ambient")).lower().strip()
    if storage_type not in ("ambient", "chilled", "frozen"):
        malformed_items.append(
            RefusalMissingItem(
                parameter="storage_type",
                why_needed="Storage regime determines thermal compatibility checks.",
                how_to_supply="Use one of 'ambient', 'chilled', or 'frozen'.",
                would_unblock=["HC-09_STORAGE_BAND_COMPATIBILITY"],
            )
        )

    prioritise_raw = str(_first_present(inputs, "prioritise", default="barrier")).lower().strip()
    prioritise = prioritise_raw if prioritise_raw in ("barrier", "cost", "sustainability") else "barrier"
    allow_perf_raw = _first_present(inputs, "allow_perforation", default=True)
    allow_perforation = bool(allow_perf_raw) if isinstance(allow_perf_raw, bool) else str(allow_perf_raw).lower() != "false"

    # Non-positive geometry or shelf-life is R-08_INPUT_MALFORMED
    if mass_g_opt is not None and mass_g_opt <= 0:
        malformed_items.append(
            RefusalMissingItem(
                parameter="package_mass_g",
                why_needed="Product fill mass must be strictly positive for mass-balance computation.",
                how_to_supply="Supply a positive mass in grams (e.g. 200).",
                would_unblock=["HC-01_WVTR_CEILING", "HC-03_OTR_CEILING"],
            )
        )
    if area_m2_opt is not None and area_m2_opt <= 0:
        malformed_items.append(
            RefusalMissingItem(
                parameter="package_area_m2",
                why_needed="Permeable film surface area must be strictly positive.",
                how_to_supply="Supply a positive area in m² (e.g. 0.0437 for a 15×15 cm pouch).",
                would_unblock=["HC-01_WVTR_CEILING", "HC-03_OTR_CEILING"],
            )
        )
    if vol_cm3_opt is not None and vol_cm3_opt <= 0:
        malformed_items.append(
            RefusalMissingItem(
                parameter="package_volume_cm3",
                why_needed="Package headspace/volume must be strictly positive.",
                how_to_supply="Supply a positive package volume in cm³ (e.g. 618).",
                would_unblock=["MAP_SOLVER"],
            )
        )
    if shelf_life is not None and shelf_life <= 0:
        malformed_items.append(
            RefusalMissingItem(
                parameter="desired_shelf_life_days",
                why_needed="Shelf life target must be a positive number of days.",
                how_to_supply="Provide a shelf life > 0 days (e.g. 21, 90, 180).",
                would_unblock=["HC-01_WVTR_CEILING", "HC-03_OTR_CEILING"],
            )
        )

    if malformed_items:
        return RecommendResponse(
            status="R-08_INPUT_MALFORMED",
            commodity=commodity_name,
            total_evaluated=0,
            total_survived=0,
            summary_reasoning=(
                f"Request rejected for '{commodity_name}' due to malformed or non-positive input(s): "
                f"{', '.join(m.parameter for m in malformed_items)}."
            ),
            refusal=RefusalPayload(
                missing=malformed_items,
                reason="One or more supplied inputs are malformed or physically impossible (<= 0 mass/area/volume/days).",
                next_best_action=malformed_items[0].how_to_supply,
                partial_results={"computable": False},
            ),
            warnings=emitted_warnings,
        )

    fat_oil = fat_oil_opt if fat_oil_opt is not None else 0.0
    ph = ph_opt if ph_opt is not None else 6.5
    respiration = respiration_opt if respiration_opt is not None else 0.0
    temp_c = temp_c_opt if temp_c_opt is not None else 25.0
    rh_pct = rh_pct_opt if rh_pct_opt is not None else 65.0
    transport_hrs = transport_hrs_opt if transport_hrs_opt is not None else 24.0
    mass_g = mass_g_opt if mass_g_opt is not None else 200.0
    area_m2 = area_m2_opt if area_m2_opt is not None else CANONICAL_AREA_M2
    vol_cm3 = vol_cm3_opt if vol_cm3_opt is not None else 618.0

    # Physical range checks -> R-07_INPUT_OUT_OF_RANGE
    if moisture is not None and not (0.0 <= moisture <= 100.0):
        range_items.append(
            RefusalMissingItem(
                parameter="moisture_pct",
                why_needed="Moisture percentage on wet basis must lie in [0, 100]%.",
                how_to_supply=f"Supply moisture_pct between 0 and 100 (received {moisture}%).",
                would_unblock=["HC-01_WVTR_CEILING"],
            )
        )
    if critical_moisture is not None and not (0.0 <= critical_moisture <= 100.0):
        range_items.append(
            RefusalMissingItem(
                parameter="critical_moisture_pct",
                why_needed="Critical moisture percentage must lie in [0, 100]%.",
                how_to_supply=f"Supply critical_moisture_pct between 0 and 100 (received {critical_moisture}%).",
                would_unblock=["HC-01_WVTR_CEILING"],
            )
        )
    if not (0.0 <= fat_oil <= 100.0):
        range_items.append(
            RefusalMissingItem(
                parameter="fat_oil_pct",
                why_needed="Fat/oil percentage must lie in [0, 100]%.",
                how_to_supply=f"Supply fat_oil_pct between 0 and 100 (received {fat_oil}%).",
                would_unblock=["HC-11_FAT_RESISTANCE"],
            )
        )
    if not (0.0 <= ph <= 14.0):
        range_items.append(
            RefusalMissingItem(
                parameter="ph",
                why_needed="Aqueous food pH must lie on the standard 0–14 scale.",
                how_to_supply=f"Supply a valid pH between 0.0 and 14.0 (received {ph}).",
                would_unblock=["input_validation"],
            )
        )
    if not (0.0 <= rh_pct <= 100.0):
        range_items.append(
            RefusalMissingItem(
                parameter="relative_humidity_pct",
                why_needed="Relative humidity percentage must lie in [0, 100]%.",
                how_to_supply=f"Supply relative_humidity_pct between 0 and 100 (received {rh_pct}%).",
                would_unblock=["storage_environment"],
            )
        )
    if not (-80.0 <= temp_c <= 80.0):
        range_items.append(
            RefusalMissingItem(
                parameter="storage_temp_c",
                why_needed="Food storage temperature must fall within plausible cold-chain/ambient bounds (−80 to +80 °C).",
                how_to_supply=f"Supply storage_temp_c between -80 and 80 °C (received {temp_c} °C).",
                would_unblock=["HC-09_STORAGE_BAND_COMPATIBILITY"],
            )
        )
    if not (0.0 <= respiration <= 1000.0):
        range_items.append(
            RefusalMissingItem(
                parameter="respiration_rate",
                why_needed="Produce O2 respiration rate must lie in [0, 1000] cm³/(kg·h).",
                how_to_supply=f"Supply respiration_rate between 0 and 1000 cm³/(kg·h) (received {respiration}).",
                would_unblock=["HC-04_OTR_RESPIRATION_BAND"],
            )
        )
    if not (0.0 <= transport_hrs <= 8760.0):
        range_items.append(
            RefusalMissingItem(
                parameter="transport_duration_hrs",
                why_needed="Transport duration must lie in [0, 8760] hours.",
                how_to_supply=f"Supply transport_duration_hrs between 0 and 8760 hours (received {transport_hrs}).",
                would_unblock=["storage_environment"],
            )
        )

    if range_items:
        return RecommendResponse(
            status="R-07_INPUT_OUT_OF_RANGE",
            commodity=commodity_name,
            total_evaluated=0,
            total_survived=0,
            summary_reasoning=(
                f"Request rejected for '{commodity_name}' because supplied value(s) fall outside plausible physical bounds: "
                f"{', '.join(m.parameter for m in range_items)}."
            ),
            refusal=RefusalPayload(
                missing=range_items,
                reason="One or more input values lie outside accepted physical range.",
                next_best_action=range_items[0].how_to_supply,
                partial_results={"computable": False},
            ),
            warnings=emitted_warnings,
        )

    # -------------------------------------------------------------------------
    # 1. Refusal Check: Missing inputs without safe default (R-02)
    # -------------------------------------------------------------------------
    missing_items: List[RefusalMissingItem] = []

    if moisture is None:
        missing_items.append(
            RefusalMissingItem(
                parameter="moisture_pct",
                why_needed="Initial food moisture content is essential to determine moisture ingress/loss driving force and compute required WVTR.",
                how_to_supply="Specify initial moisture percentage (e.g., 2.0% for biscuits, 12% for flour, 85% for fresh produce).",
                would_unblock=["HC-01_WVTR_CEILING", "moisture_limited_wvtr_requirement"],
            )
        )

    if shelf_life is None:
        missing_items.append(
            RefusalMissingItem(
                parameter="desired_shelf_life_days",
                why_needed="Shelf life target defines the permissible transmission flux over time.",
                how_to_supply="Provide desired storage duration in days (e.g. 90, 180, 365).",
                would_unblock=["HC-01_WVTR_CEILING", "HC-03_OTR_CEILING"],
            )
        )

    # For high-moisture commodities (> 20% moisture, e.g. fresh produce, dairy, bakery):
    # A dry-food aw=0.6 threshold cannot be safely defaulted because it represents 7% moisture,
    # which would imply catastrophic 70%+ dehydration before failure!
    if moisture is not None and float(moisture) > 20.0 and critical_moisture is None:
        missing_items.append(
            RefusalMissingItem(
                parameter="critical_moisture_pct",
                why_needed=(
                    f"For high-moisture commodity '{commodity_name}' ({float(moisture)}% moisture), "
                    f"safe dry-storage water activity aw=0.60 default cannot be safely substituted. "
                    f"Critical moisture limit is required to prevent desiccation/wilting without guessing."
                ),
                how_to_supply=(
                    "Provide critical_moisture_pct representing acceptable lower moisture limit "
                    "(e.g. 80.0% for an 85% moisture produce item, representing ~5% allowable weight loss)."
                ),
                would_unblock=["HC-02_WVTR_FLOOR", "accurate moisture-loss calculation"],
            )
        )

    if missing_items:
        return RecommendResponse(
            status="R-02_MISSING_PRODUCT_PARAMETER",
            commodity=commodity_name,
            total_evaluated=0,
            total_survived=0,
            summary_reasoning=(
                f"Recommendation refused for '{commodity_name}' because required product parameter(s) "
                f"are missing with no valid safe default: {', '.join([m.parameter for m in missing_items])}. "
                f"Per SIH26236 evidence policy, the system refuses to guess rather than inventing an ungrounded specification."
            ),
            refusal=RefusalPayload(
                missing=missing_items,
                reason="Required product parameter(s) absent with no scientifically valid default.",
                next_best_action=(
                    f"Supply {missing_items[0].parameter} to enable reliable physics calculation."
                ),
                partial_results={
                    "respiration_computable": respiration > 0,
                    "fat_filter_applicable": fat_oil > 15.0,
                },
            ),
            warnings=emitted_warnings,
        )

    moisture_val = float(moisture)
    shelf_life_val = float(shelf_life)
    critical_moisture_val = float(critical_moisture) if critical_moisture is not None else None

    # Contradictory constraint check: identical initial and critical moisture -> 0 g allowable change (R-06)
    if critical_moisture_val is not None and abs(critical_moisture_val - moisture_val) < 1e-9:
        return RecommendResponse(
            status="R-06_CONTRADICTORY_CONSTRAINTS",
            commodity=commodity_name,
            total_evaluated=0,
            total_survived=0,
            summary_reasoning=(
                f"Contradictory moisture bounds for '{commodity_name}': initial moisture ({moisture_val}%) "
                f"equals critical moisture ({critical_moisture_val}%), yielding 0 g allowable moisture change "
                f"and an impossible 0 g/(m²·day) WVTR requirement."
            ),
            refusal=RefusalPayload(
                missing=[
                    RefusalMissingItem(
                        parameter="critical_moisture_pct",
                        why_needed="Critical moisture must differ from initial moisture so a finite moisture tolerance exists.",
                        how_to_supply=(
                            f"Set critical_moisture_pct distinct from {moisture_val}% "
                            f"(e.g. higher for dry goods gaining moisture, lower for fresh produce losing moisture)."
                        ),
                        would_unblock=["HC-01_WVTR_CEILING"],
                    )
                ],
                reason=f"Initial moisture ({moisture_val}%) and critical moisture ({critical_moisture_val}%) are identical; zero moisture exchange cannot be met by any polymer.",
                next_best_action=f"Adjust critical_moisture_pct away from {moisture_val}%.",
                partial_results={"allowable_moisture_change_g": 0.0},
            ),
            warnings=emitted_warnings,
        )

    if storage_type == "frozen" and temp_c >= 0.0:
        emitted_warnings.append(
            f"Storage regime is 'frozen' while temperature is {temp_c}°C; frozen embrittlement checks still apply."
        )
    elif storage_type == "ambient" and temp_c < 0.0:
        emitted_warnings.append(
            f"Sub-zero storage temperature ({temp_c}°C) supplied under 'ambient' regime; frozen embrittlement checks applied."
        )

    # -------------------------------------------------------------------------
    # 2. Physics Computations
    # -------------------------------------------------------------------------
    # Moisture-limited WVTR requirement
    with warnings.catch_warnings(record=True) as captured:
        warnings.simplefilter("always")
        wvtr_req = moisture_limited_wvtr_requirement(
            mass=mass_g,
            initial_moisture_pct=moisture_val,
            critical_moisture_pct=critical_moisture_val,
            shelf_life_days=shelf_life_val,
            area=area_m2,
        )
        for w in captured:
            emitted_warnings.append(str(w.message))

    wvtr_rounded = _format_requirement_value(wvtr_req)

    # Oxygen / MAP Requirement
    map_gas = None
    derivation_notes = [
        f"WVTR ceiling computed via mass balance (PHYSICS_SPEC.md §2.2): mass={mass_g}g, "
        f"initial_moisture={moisture_val}%, shelf_life={shelf_life_val}d, area={area_m2}m² -> {wvtr_rounded} g/(m²·day)"
    ]

    if respiration > 0:
        binding_constraint = "RESPIRATION_EQUILIBRIUM"
        otr_direction = "target"
        otr_req = oxygen_limited_otr_requirement(
            respiration_rate=respiration,
            target_o2_pct=5.0,
            package_volume=vol_cm3,
            area=area_m2,
            mass_kg=mass_g / 1000.0,
        )
        map_gas = map_gas_composition(respiration_rate=respiration, storage_temp_c=temp_c)
        derivation_notes.append(
            f"OTR requirement derived from steady-state Michaelis-Menten respiration ({respiration} cm³/kg·h) "
            f"at target 5.0% O2 equilibrium (PHYSICS_SPEC.md §3.3 Eq. 10)."
        )
        derivation_notes.append(
            f"Equilibrium MAP gas composition calculated: O2={map_gas['o2_pct']}%, "
            f"CO2={map_gas['co2_pct']}%, N2={map_gas['n2_pct']}%."
        )
    else:
        otr_direction = "ceiling"
        if fat_oil >= 15.0:
            binding_constraint = "OXIDATION_AND_FAT_MIGRATION"
            derivation_notes.append(
                f"Elevated lipid content ({fat_oil}% fat/oil >= 15% threshold): "
                f"oxidative rancidity and grease permeation govern packaging failure mode."
            )
        else:
            binding_constraint = "MOISTURE_GAIN"
            derivation_notes.append(
                f"Dry/crisp product format: moisture gain and crispness loss govern packaging failure mode."
            )

        otr_req = oxygen_limited_film_otr(
            mass_kg=mass_g / 1000.0,
            c_o2_lim_mg_kg=75.0,
            target_shelf_life_days=shelf_life_val,
            area_m2=area_m2,
        )
        derivation_notes.append(
            f"OTR ceiling derived from oxygen uptake limit (75 mg/kg O2 tolerance over {shelf_life_val} days per PHYSICS_SPEC.md §2.1)."
        )

    otr_rounded = _format_requirement_value(otr_req)

    requirement_summary = RequirementSummary(
        binding_constraint=binding_constraint,
        wvtr_required={"value": wvtr_rounded, "unit": "g/(m2.day)", "direction": "ceiling"},
        otr_required={"value": otr_rounded, "unit": "cm3/(m2.day)", "direction": otr_direction},
        map_gas_composition=map_gas,
        conditions={
            "storage_temp_c": temp_c,
            "relative_humidity_pct": rh_pct,
            "storage_type": storage_type,
            "transport_duration_hrs": transport_hrs,
        },
        derivation_notes=derivation_notes,
    )

    # -------------------------------------------------------------------------
    # 3. Query Database & Constraint Filtering
    # -------------------------------------------------------------------------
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

    survivors: List[Dict[str, Any]] = []
    eliminations: List[Tuple[float, EliminatedItem]] = []

    for r in rows:
        row = dict(r)
        name = row["name"]
        common_name = row["common_name"]
        mat_id = row["id"]

        # Filter A: Fat/Oil Resistance Filter (User requirement: fat > 15% eliminates fat_resistance = 'poor')
        if fat_oil > 15.0 and row["fat_resistance"] == "poor":
            eliminations.append((
                1_000_000.0,
                EliminatedItem(
                    id=mat_id,
                    name=name,
                    common_name=common_name,
                    failed_constraint="HC-11_FAT_RESISTANCE",
                    required_value="fat_resistance = 'good'",
                    actual_value=f"fat_resistance = '{row['fat_resistance']}'",
                    margin="Non-resistant to lipids",
                    reason=(
                        f"Fat/grease resistance is poor for high-fat product ({fat_oil}% fat/oil > 15% threshold) — "
                        f"causes oil swelling, grease staining, and barrier delamination."
                    ),
                ),
            ))
            continue

        # Filter B: Frozen embrittlement check
        if (storage_type == "frozen" or temp_c < 0) and "BOPP" in name:
            eliminations.append((
                1_000_000.0,
                EliminatedItem(
                    id=mat_id,
                    name=name,
                    common_name=common_name,
                    failed_constraint="HC-09_STORAGE_BAND_COMPATIBILITY",
                    required_value="Ductile service range down to sub-zero temperatures",
                    actual_value="BOPP glass transition Tg ≈ 0°C",
                    margin="Cold embrittlement",
                    reason=(
                        f"BOPP film undergoes glass transition embrittlement below 0°C (Tg ≈ 0°C) — "
                        f"brittle failure and cracking risk under sub-zero storage ({temp_c}°C)."
                    ),
                ),
            ))
            continue

        # Filter C: Moisture barrier (WVTR ceiling)
        # If the film's best (lowest) WVTR is greater than required WVTR ceiling, it cannot protect the food
        if row["wvtr_min"] > wvtr_req:
            margin_ratio = row["wvtr_min"] / wvtr_req
            eliminations.append((
                margin_ratio,
                EliminatedItem(
                    id=mat_id,
                    name=name,
                    common_name=common_name,
                    failed_constraint="HC-01_WVTR_CEILING",
                    required_value=f"≤ {wvtr_rounded} g/(m2.day)",
                    actual_value=f"{row['wvtr_min']}–{row['wvtr_max']} {row['wvtr_unit']}",
                    margin=f"{margin_ratio:.1f}x too permeable",
                    reason=(
                        f"WVTR too high: film minimum transmission ({row['wvtr_min']} g/m²/day) exceeds "
                        f"required ceiling ({wvtr_rounded} g/m²/day) by {margin_ratio:.1f}x — cannot prevent "
                        f"moisture absorption and texture degradation."
                    ),
                ),
            ))
            continue

        # Filter D: Gas barrier for respiring produce (Suffocation / Anaerobic risk)
        if respiration > 0:
            if not allow_perforation and row["otr_max"] < otr_req:
                ratio = otr_req / max(1e-4, row["otr_max"])
                eliminations.append((
                    ratio,
                    EliminatedItem(
                        id=mat_id,
                        name=name,
                        common_name=common_name,
                        failed_constraint="HC-04_OTR_RESPIRATION_BAND",
                        required_value=f"≥ {otr_rounded} cm3/(m2.day) (micro-perforation disabled)",
                        actual_value=f"{row['otr_min']}–{row['otr_max']} {row['otr_unit']}",
                        margin=f"{ratio:.1f}x too hermetic",
                        reason=(
                            f"OTR too low without micro-perforation: intact film ({row['otr_max']} cm³/m²/day) "
                            f"cannot sustain produce respiration ({respiration} cm³/kg·h, needing {otr_rounded} cm³/m²/day) — "
                            f"risks anaerobic fermentation."
                        ),
                    ),
                ))
                continue
            if respiration > 5.0 and (row["otr_max"] < 10.0 or (otr_req > 500.0 and row["otr_max"] < 100.0)):
                eliminations.append((
                    50_000.0,
                    EliminatedItem(
                        id=mat_id,
                        name=name,
                        common_name=common_name,
                        failed_constraint="HC-04_OTR_RESPIRATION_BAND",
                        required_value="Sufficient OTR to avoid produce suffocation",
                        actual_value=f"{row['otr_min']}–{row['otr_max']} {row['otr_unit']}",
                        margin="Barrier too hermetic (suffocation risk)",
                        reason=(
                            f"OTR too low: hermetic barrier ({row['otr_max']} cm³/m²/day) starves active produce "
                            f"respiration ({respiration} cm³/kg·h) — causes anaerobic fermentation and ethanol spoilage unless micro-perforated."
                        ),
                    ),
                ))
                continue

        # Filter E: High Oxygen Sensitivity OTR ceiling (for non-respiring high lipid/long-life foods)
        if respiration == 0 and (fat_oil > 15.0 or shelf_life_val >= 180):
            # High-fat products (>15%) must meet the strict physical OTR ceiling without a 2x tolerance;
            # low-fat long-shelf-life goods retain a 100 cc/m2/day screening floor to eliminate coarse films.
            otr_limit = otr_req if fat_oil > 15.0 else max(100.0, otr_req * 2.0)
            if row["otr_min"] > otr_limit:
                margin_ratio = row["otr_min"] / otr_req
                eliminations.append((
                    margin_ratio,
                    EliminatedItem(
                        id=mat_id,
                        name=name,
                        common_name=common_name,
                        failed_constraint="HC-03_OTR_CEILING",
                        required_value=f"≤ {otr_rounded} cm3/(m2.day)",
                        actual_value=f"{row['otr_min']}–{row['otr_max']} {row['otr_unit']}",
                        margin=f"{margin_ratio:.1f}x too permeable to oxygen",
                        reason=(
                            f"OTR too high: film oxygen transmission ({row['otr_min']} cm³/m²/day) exceeds "
                            f"computed ceiling ({otr_rounded} cm³/m²/day) by {margin_ratio:.1f}x — "
                            f"cannot prevent oxidative rancidity over {shelf_life_val} days."
                        ),
                    ),
                ))
                continue

        # Candidate passed all hard constraints!
        survivors.append(row)

    elimination_items = [item for _, item in eliminations]

    # -------------------------------------------------------------------------
    # 4. Refusal Check: No Material Meets Requirements (R-04)
    # -------------------------------------------------------------------------
    if not survivors:
        nearest = None
        if eliminations:
            _, closest_item = min(eliminations, key=lambda pair: pair[0])
            nearest = {
                "name": closest_item.name,
                "common_name": closest_item.common_name,
                "failed_constraint": closest_item.failed_constraint,
                "margin": closest_item.margin,
                "reason": closest_item.reason,
            }

        next_action = (
            "Consider high-barrier vacuum pouches, multi-layer aluminum foil laminates with PVDC barrier coating, "
            "lowering storage temperature to decrease permeation driving force, or reducing shelf life target."
        )
        if respiration > 0 and not allow_perforation:
            next_action = (
                "Enable micro-perforation (allow_perforation = true) so breathable polyolefin films can meet the "
                f"required O2 flux ({otr_rounded} cm³/m²/day), or reduce pack fill weight / temperature."
            )

        return RecommendResponse(
            status="R-04_NO_CANDIDATE_MEETS_REQUIREMENT",
            commodity=commodity_name,
            requirement=requirement_summary,
            total_evaluated=len(rows),
            total_survived=0,
            eliminated_materials=elimination_items,
            summary_reasoning=(
                f"None of the {len(rows)} packaging materials in the database meet the strict barrier requirements "
                f"(WVTR ≤ {wvtr_rounded} g/m²/day, OTR {otr_direction} {otr_rounded} cm³/m²/day) for '{commodity_name}'. "
                f"All held candidate materials were eliminated by physical constraints."
            ),
            refusal=RefusalPayload(
                missing=[],
                reason=f"No held packaging material satisfies the computed requirement (WVTR ≤ {wvtr_rounded} g/(m²·day), OTR {otr_direction} {otr_rounded} cm³/(m²·day)).",
                nearest_candidate=nearest,
                next_best_action=next_action,
            ),
            warnings=emitted_warnings,
        )

    # -------------------------------------------------------------------------
    # 5. Ranking Surviving Materials
    # -------------------------------------------------------------------------
    weight_map = {
        "barrier": (0.40, 0.35, 0.25),
        "cost": (0.25, 0.60, 0.15),
        "sustainability": (0.25, 0.15, 0.60),
    }
    w_barrier, w_cost, w_sust = weight_map[prioritise]

    if respiration > 0 and any(cand["otr_max"] < otr_req for cand in survivors):
        emitted_warnings.append(
            f"Required O2 transmission ({otr_rounded} cm³/(m²·day)) exceeds intact film permeability; "
            f"micro-perforation is required to achieve target MAP equilibrium."
        )

    ranked_entries: List[Tuple[Tuple[float, float], MaterialItem]] = []

    for cand in survivors:
        # Barrier efficiency
        wvtr_min = cand["wvtr_min"]
        safety_margin = wvtr_req / max(1e-4, wvtr_min)
        if respiration > 0:
            # For respiring produce, reward films whose natural OTR is closest to required OTR (fewer perforations needed)
            otr_ratio = min(1.0, cand["otr_max"] / max(1.0, otr_req))
            wvtr_fit = 1.0 if safety_margin >= 1.5 else 0.7
            barrier_score = 0.6 * (0.4 + 0.6 * math.sqrt(otr_ratio)) + 0.4 * wvtr_fit
        elif 1.0 <= safety_margin <= 4.0:
            barrier_score = 1.0  # optimal fit
        elif safety_margin < 1.0:
            barrier_score = 0.5
        else:
            # Over-engineering penalty
            barrier_score = max(0.4, 1.0 - 0.08 * math.log(safety_margin))

        # Cost score (INR range 5.0 to 35.0)
        cost = cand["cost_per_sqm_inr_approx"]
        cost_score = max(0.1, min(1.0, (35.0 - cost) / 30.0))

        # Sustainability score
        tag = cand["sustainability_tag"]
        if "Biodegradable" in tag or "Compostable" in tag:
            sust_score = 1.0
        elif "mono-material" in tag or "Recyclable (Code" in tag:
            sust_score = 0.85
        elif "Recyclable with caveats" in tag:
            sust_score = 0.65
        else:
            sust_score = 0.30

        total_score = round(100.0 * (w_barrier * barrier_score + w_cost * cost_score + w_sust * sust_score), 1)

        if respiration > 0 and cand["otr_max"] < otr_req:
            cand_reasoning = (
                f"Holds moisture loss below {wvtr_rounded} g/(m²·day) ({safety_margin:.1f}x margin); requires micro-perforation "
                f"to raise OTR from {cand['otr_max']} to {otr_rounded} cm³/(m²·day). Cost ≈ ₹{cost:.1f}/m² ({tag})."
            )
        else:
            cand_reasoning = (
                f"Meets the required WVTR ceiling of {wvtr_rounded} g/(m²·day) with a {safety_margin:.1f}x safety factor. "
                f"Offers cost efficiency at ₹{cost:.1f}/m² and aligns with sustainability standards ({tag})."
            )

        item = MaterialItem(
            id=cand["id"],
            name=cand["name"],
            common_name=cand["common_name"],
            example_products=cand["example_products"],
            otr_range=f"{cand['otr_min']}–{cand['otr_max']} {cand['otr_unit']}",
            wvtr_range=f"{cand['wvtr_min']}–{cand['wvtr_max']} {cand['wvtr_unit']}",
            thickness_range_microns=f"{cand['thickness_min_microns']}–{cand['thickness_max_microns']} µm",
            cost_per_sqm_inr_approx=cost,
            sustainability_tag=tag,
            fat_resistance=cand["fat_resistance"],
            confidence_grade=cand["confidence_grade"],
            source_citation=cand["source_citation"],
            rank=0,
            match_score=total_score,
            estimated_shelf_life_days=shelf_life_val,
            reasoning=cand_reasoning,
        )
        tie_key = -cost if prioritise == "cost" else (sust_score if prioritise == "sustainability" else barrier_score)
        ranked_entries.append(((total_score, tie_key), item))

    # Sort descending by match score, then priority tie-breaker
    ranked_entries.sort(key=lambda pair: pair[0], reverse=True)
    ranked_candidates = [pair[1] for pair in ranked_entries]
    for idx, cand in enumerate(ranked_candidates, start=1):
        cand.rank = idx

    top_recommendation = ranked_candidates[0]
    alternatives = ranked_candidates[1:3]

    # Build accurate summary of why materials were eliminated
    constraint_labels = {
        "HC-01_WVTR_CEILING": "insufficient moisture barrier",
        "HC-03_OTR_CEILING": "excessive oxygen permeability",
        "HC-04_OTR_RESPIRATION_BAND": "insufficient oxygen transmission for respiration",
        "HC-09_STORAGE_BAND_COMPATIBILITY": "sub-zero cold embrittlement",
        "HC-11_FAT_RESISTANCE": "inadequate grease/fat resistance",
    }
    seen_causes: List[str] = []
    for elim in elimination_items:
        label = constraint_labels.get(elim.failed_constraint, elim.failed_constraint)
        if label not in seen_causes:
            seen_causes.append(label)
    elim_summary = (
        f"{len(elimination_items)} alternative candidate(s) were eliminated due to {', '.join(seen_causes)}."
        if elimination_items
        else "All evaluated materials passed hard physical constraints."
    )

    summary_reasoning = (
        f"For '{commodity_name}' with {moisture_val}% initial moisture and {shelf_life_val}-day shelf life, "
        f"physics mass-balance establishes a required WVTR ceiling of {wvtr_rounded} g/(m²·day) and OTR {otr_direction} of {otr_rounded} cm³/(m²·day). "
        f"Ranked by {prioritise} priority: {top_recommendation.name} ({top_recommendation.common_name}) leads "
        f"(Score: {top_recommendation.match_score}/100, ≈ ₹{top_recommendation.cost_per_sqm_inr_approx}/m², {top_recommendation.sustainability_tag}). "
        f"{elim_summary}"
    )

    return RecommendResponse(
        status="R-01_OK",
        commodity=commodity_name,
        requirement=requirement_summary,
        recommendation=top_recommendation,
        alternatives=alternatives,
        eliminated_materials=elimination_items,
        total_evaluated=len(rows),
        total_survived=len(survivors),
        summary_reasoning=summary_reasoning,
        refusal=None,
        warnings=emitted_warnings,
    )
