"""
Central configuration for the Smart Tutor system.

Everything here can be overridden with environment variables so the same
code runs against Anthropic, OpenAI, or a free offline "mock" LLM (handy
for demos / testing without any API key).

Values are loaded from a .env file if present (via python-dotenv).
"""

import os
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env into os.environ

# "anthropic" | "openai" | "mock"
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "mock").lower()

# Models used per provider (override with env vars if you like)
ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-5")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

# Generation settings
MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "800"))
TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.4"))

# Where learner progress is persisted between runs
PROGRESS_FILE = os.getenv("PROGRESS_FILE", "progress.json")

# Quiz pass threshold (fraction correct needed to advance to next module)
PASS_THRESHOLD = float(os.getenv("PASS_THRESHOLD", "0.7"))
