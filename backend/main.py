"""
main.py — FastAPI application for SIH26236 Food-Packaging Material Recommendation System.

Phase 1: Project setup with SQLite database and `materials` table.
Per Phase 1 requirements: No endpoints, physics formulas, or ranking logic are implemented yet.
"""

from pathlib import Path
import sqlite3
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.schema import DB_PATH, init_db
from seed.seed_materials import seed_materials

app = FastAPI(
    title="SIH26236 Packaging Material System",
    version="0.1.0",
    description="Food-packaging material recommendation system (SIH26236) — Phase 1 Material Database.",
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
