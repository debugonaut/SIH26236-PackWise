"""Request and response models for the recommendation API."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

from ..core.physics import CANONICAL_AREA_M2


class RecommendRequest(BaseModel):
    commodity_name: Optional[str] = Field("Generic Commodity", description="Name or category of the food product")
    moisture_pct: Optional[float] = Field(None, description="Initial food moisture content percentage")
    critical_moisture_pct: Optional[float] = Field(None, description="Critical moisture percentage where quality is lost")
    fat_oil_pct: Optional[float] = Field(0.0, description="Fat or oil content percentage")
    ph: Optional[float] = Field(6.5, description="Food pH")
    respiration_rate: Optional[float] = Field(0.0, description="Produce respiration rate in cm³·kg⁻¹·h⁻¹")
    desired_shelf_life_days: Optional[float] = Field(None, description="Target shelf life in days")
    storage_temp_c: Optional[float] = Field(25.0, description="Storage temperature in °C")
    relative_humidity_pct: Optional[float] = Field(65.0, description="Storage relative humidity %")
    storage_type: Optional[str] = Field("ambient", description="'ambient', 'chilled', or 'frozen'")
    transport_duration_hrs: Optional[float] = Field(24.0, description="Transport duration in hours")
    package_mass_g: Optional[float] = Field(200.0, description="Package product mass in grams")
    package_area_m2: Optional[float] = Field(CANONICAL_AREA_M2, description="Permeable film area in m²")
    package_volume_cm3: Optional[float] = Field(618.0, description="Package volume in cm³")
    prioritise: Optional[str] = Field("barrier", description="Ranking priority: 'barrier', 'cost', or 'sustainability'")
    allow_perforation: Optional[bool] = Field(True, description="Allow micro-perforation for respiring produce")


class MaterialItem(BaseModel):
    id: int
    name: str
    common_name: str
    example_products: str
    otr_range: str
    wvtr_range: str
    thickness_range_microns: str
    cost_per_sqm_inr_approx: float
    sustainability_tag: str
    fat_resistance: str
    confidence_grade: str
    source_citation: str
    rank: int
    match_score: float
    estimated_shelf_life_days: float
    reasoning: str


class EliminatedItem(BaseModel):
    id: int
    name: str
    common_name: str
    failed_constraint: str
    required_value: str
    actual_value: str
    margin: str
    reason: str


class RefusalMissingItem(BaseModel):
    parameter: str
    why_needed: str
    how_to_supply: str
    would_unblock: List[str]


class RefusalPayload(BaseModel):
    missing: List[RefusalMissingItem]
    reason: str
    next_best_action: str
    partial_results: Optional[Dict[str, Any]] = None
    nearest_candidate: Optional[Dict[str, Any]] = None


class RequirementSummary(BaseModel):
    binding_constraint: str
    wvtr_required: Dict[str, Any]
    otr_required: Dict[str, Any]
    map_gas_composition: Optional[Dict[str, float]] = None
    conditions: Dict[str, Any]
    derivation_notes: List[str]


class RecommendResponse(BaseModel):
    status: str
    commodity: str
    requirement: Optional[RequirementSummary] = None
    recommendation: Optional[MaterialItem] = None
    alternatives: List[MaterialItem] = Field(default_factory=list)
    eliminated_materials: List[EliminatedItem] = Field(default_factory=list)
    total_evaluated: int = 10
    total_survived: int = 0
    summary_reasoning: str
    refusal: Optional[RefusalPayload] = None
    warnings: List[str] = Field(default_factory=list)


# -----------------------------------------------------------------------------
# Recommendation Engine Core Logic
# -----------------------------------------------------------------------------
