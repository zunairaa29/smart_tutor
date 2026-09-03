"""
agents/orchestrator_agent.py
------------------------------
The brain of the system. It:
  1. Greets the learner and lets them pick a course.
  2. Walks module-by-module: spins up a TutorAgent to teach, then a
     QuizAgent to test, then hands results to the ProgressAgent.
  3. Decides (using ProgressAgent's verdict) whether to advance to the
     next module or offer a retry.
  4. Tracks/persists overall course progress across runs.

It does NOT teach or grade anything itself — it only routes and decides,
which keeps each specialist agent focused and swappable.
"""

from llm_client import LLMClient
from agents.tutor_agent import TutorAgent
from agents.quiz_agent import QuizAgent
from agents.progress_agent import ProgressAgent
from courses import content as courses


class OrchestratorAgent:
    name = "OrchestratorAgent"

    def __init__(self, llm: LLMClient | None = None):
        # One shared LLM client/config, but each specialist agent still
        # gets its own conversation history + persona.
        self.llm = llm or LLMClient()
        self.progress_agent = ProgressAgent(llm=self.llm)

    # ------------------------------------------------------------------ #
    # Course/module selection
    # ------------------------------------------------------------------ #
    def available_courses(self):
        return [
            (cid, courses.get_course(cid)["name"]) for cid in courses.list_courses()
        ]

    def next_incomplete_module(self, course_id: str):
        course = courses.get_course(course_id)
        for module in course["modules"]:
            if not self.progress_agent.is_module_complete(course_id, module["id"]):
                return module
        return None  # all modules complete

    # ------------------------------------------------------------------ #
    # Main flow for one module: teach -> quiz -> grade -> advance/retry
    # ------------------------------------------------------------------ #
    def run_module(
        self,
        course_id: str,
        module_id: int,
        ask_followup_fn,
        get_quiz_answer_fn,
        show_fn,
    ):
        """
        Runs a full module cycle.

        ask_followup_fn() -> str | None
            Called after the intro lecture; return a learner question to ask
            the tutor, or None/"" to move straight to the quiz.
        get_quiz_answer_fn(question_text) -> str
            Collects the learner's answer to one quiz question.
        show_fn(text)
            However the caller wants to display agent output (print, UI, etc).

        Returns the ProgressAgent's result dict: {score, passed, summary}
        """
        course = courses.get_course(course_id)
        module = courses.get_module(course_id, module_id)

        show_fn(f"\n=== {course['name']} — Module {module_id}: {module['title']} ===")

        # 1) Teach
        tutor = TutorAgent(course["name"], module, llm=self.llm)
        show_fn(tutor.teach_module())

        # Optional follow-up loop, driven by caller
        while True:
            question = ask_followup_fn()
            if not question:
                break
            show_fn(tutor.answer_question(question))

        # 2) Quiz
        show_fn("\n-- Quick check --")
        quiz_agent = QuizAgent(course["name"], module, llm=self.llm)
        results = quiz_agent.run_quiz(get_quiz_answer_fn)
        for r in results:
            show_fn(f"  [{r['verdict'].upper()}] {r['q']}\n    -> {r['feedback']}")

        # 3) Progress decision
        outcome = self.progress_agent.record_attempt(course_id, module_id, results)
        show_fn(f"\nScore: {outcome['score']:.0%}  |  Passed: {outcome['passed']}")
        show_fn(outcome["summary"])

        return outcome

    def course_status(self, course_id: str) -> str:
        total = len(courses.get_course(course_id)["modules"])
        return self.progress_agent.course_progress(course_id, total)
