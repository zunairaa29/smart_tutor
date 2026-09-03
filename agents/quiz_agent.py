"""
agents/quiz_agent.py
----------------------
Turns a module's `quiz_seed` questions into a short quiz, collects the
learner's free-text answers, and uses the LLM to grade each one (since
answers won't match exactly word-for-word).
"""

import re
from agents.base_agent import BaseAgent


class QuizAgent(BaseAgent):
    name = "QuizAgent"

    def __init__(self, course_name: str, module: dict, **kwargs):
        self.course_name = course_name
        self.module = module
        super().__init__(**kwargs)
        self.system_prompt = (
            f"You are a fair, concise grader for a {course_name} course, "
            f"module '{module['title']}'. You will be given a question, the "
            "reference answer, and the learner's answer. Reply in EXACTLY "
            "this format:\n"
            "VERDICT: correct|partially_correct|incorrect\n"
            "FEEDBACK: <one short encouraging sentence, plus the correct "
            "idea if they got it wrong>"
        )

    def get_questions(self):
        """Return the raw seed questions for this module."""
        return self.module["quiz_seed"]

    def grade_answer(self, question: str, reference_answer: str, learner_answer: str):
        prompt = (
            f"Question: {question}\n"
            f"Reference answer: {reference_answer}\n"
            f"Learner's answer: {learner_answer}\n"
            "Grade it now."
        )
        reply = self._ask(prompt, remember=False)
        verdict_match = re.search(r"VERDICT:\s*(\w+)", reply, re.IGNORECASE)
        feedback_match = re.search(r"FEEDBACK:\s*(.+)", reply, re.DOTALL)

        verdict = verdict_match.group(1).lower() if verdict_match else "incorrect"
        feedback = (
            feedback_match.group(1).strip()
            if feedback_match
            else reply.strip()
        )
        score = {"correct": 1.0, "partially_correct": 0.5, "incorrect": 0.0}.get(
            verdict, 0.0
        )
        return {"verdict": verdict, "feedback": feedback, "score": score}

    def run_quiz(self, answer_fn):
        """
        Run the full quiz for this module.
        `answer_fn(question_text) -> str` is how the CLI/UI collects the
        learner's answer (kept decoupled from I/O so this agent is UI-agnostic).
        """
        results = []
        for item in self.get_questions():
            learner_answer = answer_fn(item["q"])
            graded = self.grade_answer(item["q"], item["answer"], learner_answer)
            results.append({**item, "learner_answer": learner_answer, **graded})
        return results
