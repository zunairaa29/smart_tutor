"""
api/index.py
-------------
Vercel serverless entry point. All /api/* requests are handled here.
We import and re-export the FastAPI app from app.py at the project root.
"""
import sys
import os

# Add project root to path so agents, courses, config, llm_client all resolve
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app  # noqa: F401 — Vercel Python runtime looks for `app`
