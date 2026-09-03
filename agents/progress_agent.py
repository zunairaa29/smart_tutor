"""
agents/progress_agent.py
--------------------------
Decides pass/retry based on quiz results, and persists learner progress to
disk (progress.json) so a session can be resumed later. This agent doesn't
need the LLM for the pass/fail math, but it DOES use the LLM to write a
short personalized summary/feedback message.
"""

import json
import os
from agents.base_agent import BaseAgent
import config


class ProgressAgent(BaseAgent):
    name = "ProgressAgent"
    system_prompt = (
        "You are a supportive learning coach. Given a module quiz score and "
        "per-question feedback, write a short (3-4 sentence) summary: "
        "celebrate what went well, name the one concept most worth "
        "revisiting if any, and give one concrete next step."
    )

    def __init__(self, progress_file: str = None, **kwargs):
        super().__init__(**kwargs)
        self.progress_file = progress_file or config.PROGRESS_FILE
        self.state = self._load()

    # ------------------------------------------------------------------ #
    # Persistence
    # ------------------------------------------------------------------ #
    def _load(self) -> dict:
        if os.path.exists(self.progress_file):
            with open(self.progress_file, "r") as f:
                return json.load(f)
        return {}

    def save(self):
        with open(self.progress_file, "w") as f:
            json.dump(self.state, f, indent=2)

    # ------------------------------------------------------------------ #
    # Progress logic
    # ------------------------------------------------------------------ #
    def score_quiz(self, quiz_results: list) -> float:
        if not quiz_results:
            return 0.0
        return sum(r["score"] for r in quiz_results) / len(quiz_results)

    def record_attempt(self, course_id: str, module_id: int, quiz_results: list):
        avg = self.score_quiz(quiz_results)
        passed = avg >= config.PASS_THRESHOLD

        course_state = self.state.setdefault(course_id, {})
        module_state = course_state.setdefault(str(module_id), {"attempts": 0})
        module_state["attempts"] += 1
        module_state["last_score"] = avg
        module_state["passed"] = module_state.get("passed", False) or passed
        self.save()

        summary = self.summarize(quiz_results, avg, passed)
        return {"score": avg, "passed": passed, "summary": summary}

    def summarize(self, quiz_results: list, avg: float, passed: bool) -> str:
        lines = [
            f"Q: {r['q']}\n  verdict={r['verdict']} feedback={r['feedback']}"
            for r in quiz_results
        ]
        prompt = (
            f"Quiz average score: {avg:.0%} (pass threshold "
            f"{config.PASS_THRESHOLD:.0%}, passed={passed}).\n"
            + "\n".join(lines)
        )
        return self._ask(prompt, remember=False)

    def is_module_complete(self, course_id: str, module_id: int) -> bool:
        return (
            self.state.get(course_id, {})
            .get(str(module_id), {})
            .get("passed", False)
        )

    def course_progress(self, course_id: str, total_modules: int) -> str:
        done = sum(
            1
            for m in range(1, total_modules + 1)
            if self.is_module_complete(course_id, m)
        )
        return f"{done}/{total_modules} modules passed"
