"""Database connection and lifecycle helpers."""

from __future__ import annotations

import logging
import shutil
import sqlite3
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI

from ..data.schema import DB_PATH, init_db
from ..data.seed.seed_materials import seed_materials

logger = logging.getLogger(__name__)


def get_effective_db_path() -> Path:
    """Finds or creates a writable SQLite DB in the system temp directory."""
    tmp_db = Path(tempfile.gettempdir()) / "sih26236.db"
    if tmp_db.exists() and tmp_db.stat().st_size > 0:
        return tmp_db

    candidates = [
        DB_PATH,
        Path(__file__).resolve().parents[1] / "data" / "sih26236.db",
        Path.cwd() / "sih26236.db",
        Path.cwd() / "backend" / "sih26236.db",
    ]
    for c in candidates:
        try:
            if c.exists() and c.is_file() and c.stat().st_size > 0:
                shutil.copy2(c, tmp_db)
                return tmp_db
        except Exception:
            pass

    try:
        conn = init_db(tmp_db)
        seed_materials(conn)
        conn.close()
    except Exception as e:
        logger.error("Failed to self-seed database: %s", e)

    return tmp_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialise SQLite database and ensure materials table exists and is seeded."""
    try:
        target_path = get_effective_db_path()
        conn = init_db(target_path)
        seed_materials(conn)
        conn.close()
    except Exception as e:
        logger.warning("DB init/seed skipped or read-only: %s", e)
    yield


def get_db_connection() -> sqlite3.Connection:
    """Acquire a connection to the SQLite database, self-healing if needed."""
    target_path = get_effective_db_path()
    conn = sqlite3.connect(str(target_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")

    try:
        table_exists = conn.execute(
            "SELECT 1 FROM sqlite_master WHERE type='table' AND name='materials'"
        ).fetchone()
        if not table_exists:
            init_db(target_path)
            seed_materials(conn)
    except Exception as e:
        logger.error("Auto-recovery seed failed: %s", e)

    return conn
