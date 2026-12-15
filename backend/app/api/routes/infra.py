"""Infrastructure endpoints: root, health and diagnostics."""

from __future__ import annotations

from fastapi import APIRouter

from ...services.database import get_db_connection, get_effective_db_path

router = APIRouter()

@router.get("/", tags=["infra"])
def root():
    """Root endpoint for status and documentation links."""
    return {
        "status": "online",
        "service": "SIH26236 Food Packaging Recommendation Engine",
        "version": "0.3.0",
        "docs": "/docs",
        "health": "/health",
    }


@router.get("/health", tags=["infra"])
def health():
    """Liveness check and materials database verification."""
    try:
        conn = get_db_connection()
        count = conn.execute("SELECT COUNT(*) FROM materials").fetchone()[0]
        conn.close()
        return {"status": "ok", "materials_count": count}
    except Exception as e:
        return {"status": "error", "detail": str(e)}


@router.get("/debug", tags=["infra"])
def debug():
    """Diagnostic check for serverless environments."""
    try:
        target = get_effective_db_path()
        conn = get_db_connection()
        tables = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
        count = conn.execute("SELECT COUNT(*) FROM materials").fetchone()[0] if "materials" in tables else 0
        conn.close()
        return {
            "status": "ok",
            "effective_db_path": str(target),
            "db_exists": target.exists(),
            "tables": tables,
            "materials_count": count,
        }
    except Exception as e:
        return {"status": "error", "detail": str(e)}
