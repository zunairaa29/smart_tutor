"""
agents/tutor_agent.py
-----------------------
Teaches ONE module at a time. Given the module's objectives, it explains
concepts in simple language with short code examples, then stays available
for follow-up questions until the learner says they're ready to move on.
"""

from agents.base_agent import BaseAgent


class TutorAgent(BaseAgent):
    name = "TutorAgent"

    def __init__(self, course_name: str, module: dict, **kwargs):
        self.course_name = course_name
        self.module = module
        super().__init__(**kwargs)
        self.system_prompt = (
            f"You are an expert, encouraging {course_name} tutor teaching a "
            f"module called '{module['title']}'. "
            f"Learning objectives for this module: "
            f"{'; '.join(module['objectives'])}. "
            "Explain concepts step by step in plain language, use short "
            "runnable code examples, keep each explanation focused (avoid "
            "walls of text), and check understanding by inviting questions. "
            "Never move to the next module yourself — the learner or the "
            "orchestrator decides that."
        )

    def teach_module(self) -> str:
        """Kick off the module: an intro + explanation of all objectives."""
        prompt = (
            f"Introduce module '{self.module['title']}' in 1-2 sentences, "
            f"then teach each of these objectives with a short example: "
            f"{', '.join(self.module['objectives'])}. "
            "End by asking if the learner has questions or is ready for the quiz."
        )
        return self._ask(prompt)

    def answer_question(self, question: str) -> str:
        """Handle a learner follow-up question about this module."""
        return self._ask(question)
