# Smart Tutor — Agentic AI Tutoring System

A multi-agent AI tutor built in Python. One **Orchestrator Agent** manages the
whole learning session, and hands off work to specialist agents:

```
                        ┌───────────────────────┐
                        │   Orchestrator Agent   │
                        │ (routes, tracks state) │
                        └───────────┬────────────┘
                 ┌──────────────────┼──────────────────┐
                 ▼                  ▼                   ▼
         ┌───────────────┐  ┌──────────────┐   ┌──────────────────┐
         │  Tutor Agent   │  │  Quiz Agent  │   │ Progress Agent    │
         │ (teaches a     │  │ (tests a     │   │ (decides pass /   │
         │  module)       │  │  module)     │   │  repeat / advance)│
         └───────────────┘  └──────────────┘   └──────────────────┘
```

## Courses included (2 courses × 3 modules each)

- **Python**
  1. Python Basics (variables, types, control flow)
  2. Functions & Data Structures (functions, lists, dicts)
  3. OOP & File Handling (classes, exceptions, files)
- **C++**
  1. C++ Basics (syntax, variables, control flow)
  2. Functions, Arrays & Pointers
  3. OOP in C++ (classes, inheritance)

Course content (objectives, key concepts, quiz seeds) lives in
`courses/content.py` — add more courses/modules there, the agents are
generic and read from this data.

## Agents

| Agent | File | Job |
|---|---|---|
| `OrchestratorAgent` | `agents/orchestrator_agent.py` | Greets the learner, picks course/module, calls the right agent, persists progress |
| `TutorAgent` | `agents/tutor_agent.py` | Explains a module's concepts interactively, answers follow-up questions |
| `QuizAgent` | `agents/quiz_agent.py` | Generates & grades a short quiz for the module |
| `ProgressAgent` | `agents/progress_agent.py` | Scores quiz results, decides advance/retry, updates saved progress |

All agents talk to an LLM through one shared wrapper: `llm_client.py`.

## LLM backend

`llm_client.py` supports three modes (set in `config.py` or via env var
`LLM_PROVIDER`):

- `anthropic` — uses `ANTHROPIC_API_KEY`, model `claude-sonnet-4-5` (or any you set)
- `openai` — uses `OPENAI_API_KEY`, model `gpt-4o-mini` (or any you set)
- `mock` — no API key needed, returns canned/simulated responses so you can
  run and demo the whole agent flow offline

## Setup

```bash
pip install -r requirements.txt

# pick ONE of these
export LLM_PROVIDER=anthropic
export ANTHROPIC_API_KEY=sk-ant-...

# or
export LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-...

# or just skip both to auto-fall back to mock mode
```

## Run

```bash
python main.py
```

Progress is saved to `progress.json` in the project folder so you can close
and resume later.

## Extending

- Add a course: append to `COURSES` in `courses/content.py`.
- Add a new specialist agent (e.g. a `HintAgent` or `CodeReviewAgent`):
  subclass `BaseAgent` in `agents/base_agent.py` and register it in
  `OrchestratorAgent`.
