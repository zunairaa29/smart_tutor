# llm_client.py — model: gemini-3.6-flash
"""
llm_client.py
--------------
One tiny wrapper so every agent can call `llm.chat(system, messages)`
without caring whether the backend is Anthropic, OpenAI, or an offline mock.

Each agent gets its OWN LLMClient instance with its OWN system prompt
persona, but they all share this same call interface.
"""

from __future__ import annotations
import os
import random
from typing import List, Dict

import config


class LLMClient:
    def __init__(self, provider: str | None = None):
        self.provider = (provider or config.LLM_PROVIDER).lower()
        self._client = None

        if self.provider == "anthropic":
            self._init_anthropic()
        elif self.provider == "openai":
            self._init_openai()
        elif self.provider == "gemini":
            self._init_gemini()
        elif self.provider == "mock":
            pass
        else:
            raise ValueError(f"Unknown LLM_PROVIDER: {self.provider}")

    # ------------------------------------------------------------------ #
    # Provider init
    # ------------------------------------------------------------------ #
    def _init_anthropic(self):
        try:
            import anthropic
        except ImportError as e:
            raise RuntimeError(
                "anthropic package not installed. `pip install anthropic`"
            ) from e

        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise RuntimeError(
                "ANTHROPIC_API_KEY not set. Export it or switch LLM_PROVIDER=mock."
            )
        self._client = anthropic.Anthropic(api_key=api_key)

    def _init_gemini(self):
        try:
            from google import genai
        except ImportError as e:
            raise RuntimeError(
                "google-genai package not installed. `pip install google-genai`"
            ) from e
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY not set.")
        self._client = genai.Client(api_key=api_key)
        self._gemini_model = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

    def _init_openai(self):
        try:
            import openai
        except ImportError as e:
            raise RuntimeError(
                "openai package not installed. `pip install openai`"
            ) from e

        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise RuntimeError(
                "OPENAI_API_KEY not set. Export it or switch LLM_PROVIDER=mock."
            )
        self._client = openai.OpenAI(api_key=api_key)

    # ------------------------------------------------------------------ #
    # Unified call
    # ------------------------------------------------------------------ #
    def chat(self, system: str, messages: List[Dict[str, str]]) -> str:
        if self.provider == "anthropic":
            return self._chat_anthropic(system, messages)
        if self.provider == "openai":
            return self._chat_openai(system, messages)
        if self.provider == "gemini":
            return self._chat_gemini(system, messages)
        return self._chat_mock(system, messages)

    def _chat_anthropic(self, system: str, messages: List[Dict[str, str]]) -> str:
        resp = self._client.messages.create(
            model=config.ANTHROPIC_MODEL,
            max_tokens=config.MAX_TOKENS,
            system=system,
            messages=messages,
        )
        return "".join(block.text for block in resp.content if block.type == "text")

    def _chat_gemini(self, system: str, messages: List[Dict[str, str]]) -> str:
        from google.genai import types
        # Build contents list
        contents = []
        for m in messages:
            role = "user" if m["role"] == "user" else "model"
            contents.append(types.Content(role=role, parts=[types.Part(text=m["content"])]))
        config = types.GenerateContentConfig(system_instruction=system)
        resp = self._client.models.generate_content(
            model=self._gemini_model,
            contents=contents,
            config=config,
        )
        return resp.text

    def _chat_openai(self, system: str, messages: List[Dict[str, str]]) -> str:
        full_messages = [{"role": "system", "content": system}] + messages
        resp = self._client.chat.completions.create(
            model=config.OPENAI_MODEL,
            max_tokens=config.MAX_TOKENS,
            temperature=config.TEMPERATURE,
            messages=full_messages,
        )
        return resp.choices[0].message.content

    def _chat_mock(self, system: str, messages: List[Dict[str, str]]) -> str:
        """
        Offline fallback so the whole multi-agent flow can be demoed/tested
        with zero API keys. Produces a plausible, structured reply based on
        the last user message and the agent's system persona.
        """
        last_user = messages[-1]["content"] if messages else ""
        opener = random.choice(
            ["Great question!", "Let's break this down.", "Good — here's the idea:"]
        )
        return (
            f"[MOCK LLM — provider=mock, persona='{system[:40]}...']\n"
            f"{opener}\n\n"
            f"You asked / the task was:\n  \"{last_user[:200]}\"\n\n"
            f"(This is a simulated response. Set LLM_PROVIDER=anthropic or "
            f"openai with a valid API key to get real model output here.)"
        )
