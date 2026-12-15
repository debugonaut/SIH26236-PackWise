"""Backend entrypoint.

Run from backend/:  uvicorn main:app --host 127.0.0.1 --port 8000
Or as module:       uvicorn app.main:app
"""

try:
    from app.main import app
except ImportError:  # imported as backend.main from the repo root
    from backend.app.main import app

__all__ = ["app"]
