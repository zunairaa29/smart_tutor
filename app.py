"""
api.py
-------
FastAPI backend for Smart Tutor (no auth — open access).

Run with:  uvicorn api:app --reload --port 8000
"""

from __future__ import annotations

import json
import os
from typing import Any, Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import config
from agents.progress_agent import ProgressAgent
from agents.quiz_agent import QuizAgent
from agents.tutor_agent import TutorAgent
from courses import content as courses
from llm_client import LLMClient

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(title="Smart Tutor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Shared LLM client
# ---------------------------------------------------------------------------

_llm = LLMClient()

# ---------------------------------------------------------------------------
# Progress store (flat JSON, single shared user)
# ---------------------------------------------------------------------------

PROGRESS_FILE = os.getenv("PROGRESS_FILE", "progress.json")


def _load_progress() -> Dict:
    if os.path.exists(PROGRESS_FILE):
        with open(PROGRESS_FILE, "r") as f:
            return json.load(f)
    return {}


def _save_progress(data: Dict) -> None:
    with open(PROGRESS_FILE, "w") as f:
        json.dump(data, f, indent=2)


# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class AskRequest(BaseModel):
    question: str


class GradeRequest(BaseModel):
    question: str
    reference_answer: str
    learner_answer: str


class QuizResult(BaseModel):
    q: str
    answer: str
    learner_answer: str
    verdict: str
    feedback: str
    score: float


class CompleteModuleRequest(BaseModel):
    quiz_results: List[QuizResult]


# ---------------------------------------------------------------------------
# Course endpoints
# ---------------------------------------------------------------------------

@app.get("/api/courses")
def list_courses():
    progress = _load_progress()
    result = []
    for course_id in courses.list_courses():
        course = courses.get_course(course_id)
        total = len(course["modules"])
        passed = sum(
            1
            for m in range(1, total + 1)
            if progress.get(course_id, {}).get(str(m), {}).get("passed", False)
        )
        result.append({
            "id": course_id,
            "name": course["name"],
            "total_modules": total,
            "passed_modules": passed,
            "progress_pct": round((passed / total) * 100) if total else 0,
        })
    return result


@app.get("/api/courses/{course_id}/progress")
def course_progress(course_id: str):
    course = courses.get_course(course_id)
    if not course:
        raise HTTPException(404, "Course not found.")
    progress = _load_progress()
    modules_state = []
    for module in course["modules"]:
        mid = str(module["id"])
        state = progress.get(course_id, {}).get(mid, {})
        modules_state.append({
            "id": module["id"],
            "title": module["title"],
            "passed": state.get("passed", False),
            "last_score": state.get("last_score"),
            "attempts": state.get("attempts", 0),
        })
    return {"course_id": course_id, "modules": modules_state}


# ---------------------------------------------------------------------------
# Module endpoints
# ---------------------------------------------------------------------------

@app.post("/api/modules/{course_id}/{module_id}/teach")
def teach_module(course_id: str, module_id: int):
    course = courses.get_course(course_id)
    if not course:
        raise HTTPException(404, "Course not found.")
    module = courses.get_module(course_id, module_id)
    if not module:
        raise HTTPException(404, "Module not found.")
    tutor = TutorAgent(course["name"], module, llm=_llm)
    content = tutor.teach_module()
    return {
        "module_id": module_id,
        "title": module["title"],
        "content": content,
        "objectives": module["objectives"],
    }


@app.post("/api/modules/{course_id}/{module_id}/ask")
def ask_question(course_id: str, module_id: int, body: AskRequest):
    course = courses.get_course(course_id)
    module = courses.get_module(course_id, module_id)
    if not course or not module:
        raise HTTPException(404, "Course or module not found.")
    tutor = TutorAgent(course["name"], module, llm=_llm)
    answer = tutor.answer_question(body.question)
    return {"answer": answer}


@app.get("/api/modules/{course_id}/{module_id}/quiz")
def get_quiz(course_id: str, module_id: int):
    module = courses.get_module(course_id, module_id)
    if not module:
        raise HTTPException(404, "Module not found.")
    return {
        "module_id": module_id,
        "questions": [{"q": item["q"]} for item in module["quiz_seed"]],
        "reference_answers": [item["answer"] for item in module["quiz_seed"]],
    }


@app.post("/api/modules/{course_id}/{module_id}/grade")
def grade_answer(course_id: str, module_id: int, body: GradeRequest):
    course = courses.get_course(course_id)
    module = courses.get_module(course_id, module_id)
    if not course or not module:
        raise HTTPException(404, "Course or module not found.")
    quiz_agent = QuizAgent(course["name"], module, llm=_llm)
    result = quiz_agent.grade_answer(body.question, body.reference_answer, body.learner_answer)
    return result


@app.post("/api/modules/{course_id}/{module_id}/complete")
def complete_module(course_id: str, module_id: int, body: CompleteModuleRequest):
    course = courses.get_course(course_id)
    if not course:
        raise HTTPException(404, "Course not found.")

    results = [r.model_dump() for r in body.quiz_results]
    avg = sum(r["score"] for r in results) / len(results) if results else 0.0
    passed = avg >= config.PASS_THRESHOLD

    # Persist progress
    progress = _load_progress()
    course_state = progress.setdefault(course_id, {})
    module_state = course_state.setdefault(str(module_id), {"attempts": 0})
    module_state["attempts"] += 1
    module_state["last_score"] = avg
    module_state["passed"] = module_state.get("passed", False) or passed
    _save_progress(progress)

    pa = ProgressAgent(llm=_llm)
    summary = pa.summarize(results, avg, passed)

    return {
        "score": avg,
        "score_pct": round(avg * 100),
        "passed": passed,
        "summary": summary,
        "pass_threshold": config.PASS_THRESHOLD,
    }
