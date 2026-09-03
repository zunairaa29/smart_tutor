"""
main.py
--------
Command-line front end for the Smart Tutor agentic system.

Run:  python main.py

The Orchestrator does all the real decision-making; this file only wires
its callbacks to input()/print() so the orchestrator stays UI-agnostic
(you could swap this for a web UI later without touching any agent code).
"""

from agents.orchestrator_agent import OrchestratorAgent
from courses import content as courses
import config


def show(text: str):
    print(text, "\n")


def ask_followup() -> str:
    q = input("Ask the tutor a question (or press Enter to take the quiz): ").strip()
    return q


def get_quiz_answer(question: str) -> str:
    print(f"\nQ: {question}")
    return input("Your answer: ").strip()


def choose_course(orchestrator: OrchestratorAgent) -> str:
    print("Which course would you like to study?")
    options = orchestrator.available_courses()
    for i, (cid, name) in enumerate(options, 1):
        status = orchestrator.course_status(cid)
        print(f"  {i}. {name}  [{status}]")
    while True:
        choice = input("> ").strip()
        if choice.isdigit() and 1 <= int(choice) <= len(options):
            return options[int(choice) - 1][0]
        print("Please enter a valid number.")


def main():
    print("=" * 60)
    print(" SMART TUTOR — Agentic AI Tutoring System")
    print(f" LLM provider: {config.LLM_PROVIDER}")
    print("=" * 60, "\n")

    orchestrator = OrchestratorAgent()

    while True:
        course_id = choose_course(orchestrator)
        course = courses.get_course(course_id)

        module = orchestrator.next_incomplete_module(course_id)
        if module is None:
            print(f"\nYou've already completed every module in {course['name']}! 🎉\n")
        else:
            outcome = orchestrator.run_module(
                course_id,
                module["id"],
                ask_followup_fn=ask_followup,
                get_quiz_answer_fn=get_quiz_answer,
                show_fn=show,
            )
            if not outcome["passed"]:
                print("Not quite at the pass threshold yet — you can retry "
                      "this module next time you pick this course.\n")

        again = input("\nStudy another module? (y/n): ").strip().lower()
        if again != "y":
            print("\nHappy coding! Progress has been saved to "
                  f"'{config.PROGRESS_FILE}'.")
            break


if __name__ == "__main__":
    main()
