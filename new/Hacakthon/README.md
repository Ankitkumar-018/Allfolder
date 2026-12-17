# Agentic AI Hackathon — Problem Statements

Four independent hackathon tracks for students who have completed the agentic AI curriculum (LangChain, LangGraph, CrewAI/AutoGen, RAG, memory systems, tool use, guardrails, human-in-the-loop design). Each track is a standalone, industry-grade problem. Submission is **GitHub repo only** — no live demo or video is required, so the repo must be fully self-contained and runnable from the README alone. Grading is performed by an **AI grader** reading the repository against the rubric embedded in each track's problem statement.

## The four tracks

| # | Track | Core industry problem | Agentic techniques emphasized |
|---|-------|------------------------|-------------------------------|
| 1 | [Trustworthy Autonomous Customer Support Agent](hackathons/01-customer-support-agent.md) | E-commerce/SaaS support tickets are slow, inconsistent, and risky to automate | Routing, RAG over policy docs, escalation gating |
| 2 | [Autonomous Personal Finance Copilot](hackathons/02-finance-copilot.md) | People don't track spend or get personalized, ongoing financial guidance | Long-term memory, anomaly detection, action-gating |
| 3 | [Multi-Agent Research & Report Generation System](hackathons/03-research-report-agent.md) | Knowledge workers burn hours synthesizing scattered documents into trustworthy reports | RAG grounding, critic/verifier loop, citation integrity |
| 4 | [Explainable AI Hiring Committee](hackathons/04-hiring-committee-agent.md) | Resume screening at scale needs fairness, explainability, and no black-box rejections | Multi-agent consensus (non-naive), bias auditing |

## Format (applies to all four tracks)

| | |
|---|---|
| **Team size** | 3–5 students |
| **Duration** | 2–3 days |
| **Submission** | One public (or grader-accessible private) GitHub repository per team |
| **Compute** | Either a cloud LLM API (OpenAI, Anthropic, etc.) or a local model via Ollama — team's choice |
| **Data** | Teams source or construct their own dataset per track (guidance given in each problem statement) |
| **Grading** | 100-point rubric per track, applied by an AI grader reading the repo only |

## Baseline gate (pass/fail, before rubric scoring)

Every submission — regardless of track — must contain all of the following, or the rubric score is **capped at 40/100**:

- [ ] **≥2 distinct agents** with clearly separated responsibilities, orchestrated via LangGraph, CrewAI, AutoGen, LangChain, or an equivalent the team justifies in the README
- [ ] **A memory system**: at least session-level (short-term) memory, plus one persisted/long-term store (vector DB, SQL/NoSQL profile store, or file-based ledger)
- [ ] **A retrieval (RAG) component** that grounds at least one agent's output in real, cited evidence — not just parametric LLM knowledge
- [ ] **At least one Human-in-the-Loop approval gate** before an irreversible or high-impact action (defined per track)
- [ ] **At least one guardrail**: input validation, hallucination/consistency check, policy filter, or confidence threshold that can block or flag an action
- [ ] **One demonstrated failure-recovery scenario**: an induced failure (bad data, contradictory evidence, low confidence, tool error) that the system detects and recovers from or escalates — saved as a transcript in `/examples/failure_case.md` (or `.json`/`.log`)
- [ ] **Reproducible setup**: `requirements.txt` / `pyproject.toml` / `environment.yml`, a `.env.example` for any keys (no real keys committed), and step-by-step run instructions in the README
- [ ] **A written explanation of the architecture** in the README (diagram optional but encouraged — plain-text or ASCII is fine)

## Shared rubric skeleton (100 points)

Each track's problem statement expands these six categories into track-specific, checkable criteria. The weights are identical across all four tracks so an AI grader — or an instructor — can compare submissions fairly across tracks.

| Category | Points | What it checks |
|---|---|---|
| Agentic Architecture & Orchestration | 25 | Multi-agent design quality, state management, use of routing/reflection/ReAct patterns where appropriate |
| Memory & Retrieval (RAG) | 20 | Correctness and usefulness of short/long-term memory, grounding quality, citation/evidence handling |
| Guardrails, Tool Use & Human-in-the-Loop | 20 | Safety gating, tool/function-calling design, quality of the HITL pause, failure-recovery behavior |
| Real-World Problem Fit & Data Handling | 15 | Realism and coverage of the scenario, quality/documentation of sourced data, edge-case handling |
| Code Quality, Reproducibility & Engineering | 10 | Repo structure, readability, error handling, one-command reproducibility |
| Documentation & Explainability | 10 | README clarity, architecture explanation, reasoning traces / explainability of agent decisions |

See each track file for the full point-by-point breakdown and an **AI Grader Instructions** block that tells the grader exactly what to look for in the repo.
