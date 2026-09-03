"""
agents/base_agent.py
---------------------
Every agent = a persona (system prompt) + a shared LLM client + a name for
logging. Subclasses just implement whatever public methods make sense for
their job (teach(), quiz(), evaluate(), etc.) and call self._ask() to hit
the LLM.
"""

from __future__ import annotations
from typing import List, Dict

from llm_client import LLMClient


class BaseAgent:
    name: str = "BaseAgent"
    system_prompt: str = "You are a helpful assistant."

    def __init__(self, llm: LLMClient | None = None):
        self.llm = llm or LLMClient()
        self._history: List[Dict[str, str]] = []

    def _ask(self, user_message: str, remember: bool = True) -> str:
        """Send one user message (plus this agent's running history) to the LLM."""
        self._history.append({"role": "user", "content": user_message})
        reply = self.llm.chat(self.system_prompt, self._history)
        if remember:
            self._history.append({"role": "assistant", "content": reply})
        else:
            self._history.pop()  # don't keep one-off calls in history
        return reply

    def reset(self):
        self._history = []

    def log(self, msg: str):
        print(f"[{self.name}] {msg}")
