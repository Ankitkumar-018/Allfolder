# Agentic AI Hackathon — Problem Statements (v2, Industry-Mentor Grade)

Same four domains as v1. Everything else about the bar is raised, because this version is being judged by industry mentors from companies (Microsoft, Google, and similar) who review production AI systems for a living. v1 rewards a working demo. **v2 rewards a system you could defend in a design review.**

If you haven't built v1's baseline gate yet, do that first — v2 assumes it and adds on top of it rather than replacing it.

## What's actually harder in v2 (and why a senior reviewer cares)

| v1 | v2 | Why an IM will ask about this |
|---|---|---|
| Fixed agent pipeline (Agent A → B → C) | A **planner/supervisor agent decides at runtime** which specialist agents to invoke, in what order, and can re-plan mid-task | Fixed pipelines are prompt-chaining with extra steps. Real agentic systems make routing decisions the developer didn't hardcode. |
| One induced failure | **≥3 distinct failure modes**, including a live **prompt-injection attack** embedded in your own data | "It works on the happy path" is the #1 thing that gets a demo torn apart in review. |
| Guardrails = a policy check | Guardrails must survive an **adversarial red-team test you build yourself** | Every RAG system ingests untrusted text. If you haven't tried to break your own agent, an IM will. |
| "It works when I tried it" | A **quantitative evaluation harness** comparing your system against a naive single-LLM-call baseline, on a test set you define, with numbers you can defend | "Better" is a number, not a vibe. This is the difference between a hackathon toy and something a company would fund. |
| Single-request demo | **Batch/concurrent processing** with logged per-task latency and cost | Nobody ships an agent that only handles one request at a time. |
| No tests | **Automated tests** for your guardrail/consensus/verifier logic, run in **CI** | This is table stakes for anything an engineering org would call "done." |
| Manual inspection of output | **Structured traces** of every agent step (inputs, outputs, tool calls, latency, tokens/cost) committed to the repo | Debuggability is a design requirement, not a nice-to-have, once you have more than one agent. |

## Format

Same team size (3–5). Given the added scope, we recommend **3–4 days** instead of 2–3 — tell your organizer if you need the extra day. Submission is still **GitHub repo only**, evaluated by an AI grader (and spot-checked by the industry mentors) against the rubric below. No live demo or video required — the repo has to prove itself.

## Baseline gate (v1) + v2 additions — pass/fail before scoring

All eight v1 baseline items still apply. v2 adds:

- [ ] **Dynamic orchestration**: at least one decision in your pipeline (which agent to call next, whether to retrieve more evidence, whether to escalate) is made by a planner/supervisor at runtime based on the current state — not hardcoded as "always call B after A."
- [ ] **A working prompt-injection defense**, demonstrated against an attack you planted yourself in your own data (a ticket, a transaction note, a document, a resume — see your track for the specific attack). Show the attack attempt and the system's resistance in a transcript.
- [ ] **A quantitative evaluation harness**: a script (`/eval/run_eval.py` or equivalent) that runs your system against a held-out test set and a naive single-LLM-call baseline, and writes results to `/eval/results.md` (or `.json`) — checked into the repo as generated output, the same way `/examples/failure_case.md` is.
- [ ] **Batch/concurrent processing**: one run that processes the volumes specified per track (not one item at a time), with per-item latency and token/cost logged.
- [ ] **Automated tests** (pytest or equivalent) covering your guardrail, verifier, or consensus logic specifically — not just a smoke test that the script runs.
- [ ] **CI**: a GitHub Actions workflow (or equivalent) that runs your tests on push.
- [ ] **Structured traces**: every agent step's inputs/outputs/tool calls/latency/cost logged to a machine-readable file (`/traces/*.jsonl` or similar), for at least the batch run above.
- [ ] **A defined cost/latency budget** in the README (e.g., "P95 under 8s and $0.02 per ticket") plus at least one concrete optimization you made to hit it (cheaper model for low-risk steps, caching, early-exit, batching).

Missing three or more of the v2 additions caps the v2 rubric score at **50/100**, independent of the v1 gate.

## Rubric — 100 points

Reweighted from v1 to reflect where the real engineering difficulty now lives.

| Category | Points | What changed from v1 |
|---|---|---|
| Agentic Architecture & Dynamic Orchestration | 18 | Now requires runtime planning/replanning, not a fixed graph |
| Memory & Retrieval (RAG) | 12 | Same core bar, less weight relative to the new categories |
| Guardrails, Security & Adversarial Robustness | 18 | New: must survive a self-authored prompt-injection attack |
| Human-in-the-Loop & Multi-Failure Recovery | 12 | Now requires ≥3 distinct failure modes, not one |
| Quantitative Evaluation vs. Baseline | 15 | New category: real metrics, real baseline, real test set |
| Systems Design: Scale, Cost & Latency | 10 | New category: batch processing, budgets, observability |
| Code Quality, Testing & CI | 8 | Now requires automated tests + CI, not just clean code |
| Documentation & Explainability | 7 | Same bar, less weight |

Each track file below expands these into track-specific, checkable criteria and a stricter **AI Grader Instructions** block — the grader is explicitly told to verify claims against code and logs, not README prose.

## Tracks

1. [Trustworthy Autonomous Customer Support Agent](hackathons/01-customer-support-agent.md)
2. [Autonomous Personal Finance Copilot](hackathons/02-finance-copilot.md)
3. [Multi-Agent Research & Report Generation System](hackathons/03-research-report-agent.md)
4. [Explainable AI Hiring Committee](hackathons/04-hiring-committee-agent.md)
