"""FastAPI application factory for the SIH26236 packaging recommendation engine."""

from __future__ import annotations

import logging

from fastapi import FastAPI

from .api.routes.infra import router as infra_router
from .api.routes.materials import router as materials_router
from .api.routes.recommend import router as recommend_router
from .core.physics import CANONICAL_AREA_M2
from .middleware.cors import add_cors_middleware
from .schemas.recommendation import RecommendRequest, RecommendResponse
from .services.database import get_db_connection, get_effective_db_path, lifespan
from .services.recommendation import evaluate_recommendation_logic

logger = logging.getLogger(__name__)

app = FastAPI(
    title="SIH26236 Food Packaging Material Recommendation System",
    version="0.3.0",
    description="Physics-based food-packaging material recommendation engine and materials database.",
    lifespan=lifespan,
)

add_cors_middleware(app)
app.include_router(infra_router)
app.include_router(materials_router)
app.include_router(recommend_router)

__all__ = [
    "app",
    "CANONICAL_AREA_M2",
    "RecommendRequest",
    "RecommendResponse",
    "evaluate_recommendation_logic",
    "get_db_connection",
    "get_effective_db_path",
]
