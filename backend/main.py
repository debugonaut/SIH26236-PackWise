"""Backend entrypoint.

Run from backend/:  uvicorn main:app --host 127.0.0.1 --port 8000
Or as module:       uvicorn app.main:app
"""

import sys
from pathlib import Path

_BACKEND_DIR = str(Path(__file__).resolve().parent)
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from app.main import app as _app

app = _app

__all__ = ["app"]
