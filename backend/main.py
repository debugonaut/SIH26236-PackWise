"""
main.py — FastAPI application stub for SIH26236.

Only the /health endpoint is active in this sprint.
All other endpoints from API_CONTRACT.md are declared but return 501.
No physics, no ranking logic yet.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import hashlib
from pathlib import Path
from db.schema import DB_PATH, init_db

app = FastAPI(
    title="SIH26236 Packaging Selection API",
    version="0.1.0",
    description="Barrier-requirement and material-ranking engine for food packaging (SIH 2026).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db(DB_PATH)


def _db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def _db_hash() -> str:
    """sha256 of the database file — used in the response envelope."""
    if not DB_PATH.exists():
        return "NOT_INITIALISED"
    h = hashlib.sha256(DB_PATH.read_bytes()).hexdigest()
    return f"sha256:{h[:16]}…"


# ------------------------------------------------------------------
# GET /health
# ------------------------------------------------------------------
@app.get("/health", tags=["infra"])
def health():
    conn = _db()
    tables = [r[0] for r in conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).fetchall()]
    conn.close()
    return {
        "status": "ok",
        "database_state": _db_hash(),
        "tables": tables,
    }


# ------------------------------------------------------------------
# GET /commodities
# ------------------------------------------------------------------
@app.get("/api/v1/commodities", tags=["commodities"])
def list_commodities():
    conn = _db()
    rows = conn.execute(
        "SELECT commodity_id, name, category, respires, is_fresh_produce, "
        "       completeness FROM commodity ORDER BY category, name"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ------------------------------------------------------------------
# GET /commodities/{id}
# ------------------------------------------------------------------
@app.get("/api/v1/commodities/{commodity_id}", tags=["commodities"])
def get_commodity(commodity_id: str):
    conn = _db()
    row = conn.execute(
        "SELECT * FROM commodity WHERE commodity_id = ?", (commodity_id,)
    ).fetchone()
    if row is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Commodity not found")
    props = conn.execute(
        "SELECT * FROM commodity_property WHERE commodity_id = ?", (commodity_id,)
    ).fetchall()
    conn.close()
    return {"commodity": dict(row), "properties": [dict(p) for p in props]}


# ------------------------------------------------------------------
# GET /materials
# ------------------------------------------------------------------
@app.get("/api/v1/materials", tags=["materials"])
def list_materials():
    conn = _db()
    rows = conn.execute(
        "SELECT material_id, family, display_name, contact_eligible "
        "FROM material ORDER BY material_id"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ------------------------------------------------------------------
# Stubs — not implemented in this sprint
# ------------------------------------------------------------------
from fastapi import Request
from fastapi.responses import JSONResponse

@app.post("/api/v1/requirement", tags=["computation"], include_in_schema=True)
async def compute_requirement(request: Request):
    return JSONResponse(status_code=501, content={"detail": "Not implemented in sprint 1"})

@app.post("/api/v1/recommend", tags=["computation"], include_in_schema=True)
async def recommend(request: Request):
    return JSONResponse(status_code=501, content={"detail": "Not implemented in sprint 1"})

@app.post("/api/v1/map/solve", tags=["computation"], include_in_schema=True)
async def map_solve(request: Request):
    return JSONResponse(status_code=501, content={"detail": "Not implemented in sprint 1"})

@app.get("/api/v1/provenance/{source_id}", tags=["provenance"])
def get_provenance(source_id: str):
    conn = _db()
    row = conn.execute("SELECT * FROM source WHERE source_id = ?", (source_id,)).fetchone()
    conn.close()
    if row is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Source not found")
    return dict(row)
