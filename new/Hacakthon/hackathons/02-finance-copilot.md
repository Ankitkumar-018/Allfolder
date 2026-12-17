# Track 2 — Autonomous Personal Finance Copilot

## Why this problem is real

Fintech "financial wellness" copilots (budgeting apps, robo-advisors, spend-tracking assistants) are one of the largest consumer AI product categories. The hard part isn't categorizing a transaction — it's building something that remembers a person's goals and risk tolerance over time, notices when spending drifts from those goals, gives grounded (not hallucinated) advice, and never *moves money* without explicit approval. That last constraint is the whole point of this track: financial agents are a canonical example of "autonomous within safe bounds, human-gated for irreversible actions."

## Objective

- Ingest a user's transaction history and categorize spending.
- Track the user's stated financial goals (e.g., "save ₹50,000 by December", "reduce dining spend by 20%") and risk tolerance across sessions.
- Detect anomalies: overspending against a category budget, an unusually large transaction, or a pattern that threatens a stated goal.
- Give advice that is grounded in the user's actual data and, where relevant, in retrieved general financial guidance — not generic LLM platitudes.
- Simulate account actions (e.g., "move ₹X to savings", "set up an auto-transfer") only after explicit human approval.
- Produce a periodic (e.g., weekly) summary report.

## Suggested agent split

- **Spend Analyst Agent** — ingests and categorizes transactions, computes budget-vs-actual per category.
- **Goal/Memory Agent** — owns the user's persisted goals, risk tolerance, and history across sessions.
- **Advisory Agent** — synthesizes spend data + goals + retrieved financial guidance into recommendations, using RAG over a small curated knowledge base (budgeting principles, general guidance docs — not personalized regulated investment advice, and the system should say so).
- **Risk/Guardrail Agent** — flags anomalies (possible fraud, goal-threatening spend spikes) and enforces that any simulated money-movement action requires human approval.

## Data you need to source

1. **Transaction data** — use a public synthetic personal-finance/transactions dataset (several exist on Kaggle), or generate your own realistic CSV of 200+ transactions across 3+ months with categories, merchants, and amounts. If you use or adapt a public dataset, cite it and confirm it contains no real PII.
2. **A small financial-guidance knowledge base** — 5–10 short documents with general budgeting/savings principles (e.g., 50/30/20 rule, emergency fund guidance) for your advisory agent to retrieve from and cite.
3. **User goal/profile data** — author 2–3 example user personas with different goals and risk tolerances to demonstrate the system handles more than one user distinctly.

## Functional requirements

- Categorize transactions and compute per-category budget adherence.
- Persist goals and risk tolerance across sessions (a second run of the tool should "remember" the user without re-entering everything).
- Detect at least two classes of anomaly: an overspend against a category budget, and an unusual/outlier transaction.
- Ground advice in retrieved guidance documents with citation, and explicitly disclose when advice is general guidance vs. specific to the user's numbers.
- Require explicit human approval before finalizing any simulated money-moving action (transfer, auto-save rule, budget reallocation) — the action must not be marked "executed" without it.
- Produce a structured periodic report (spend summary, goal progress, flags, recommendations).

## Required failure scenario

Demonstrate a case where the agent either: encounters conflicting signals (e.g., a goal that's mathematically impossible given current spend), or flags a transaction that looks anomalous/fraudulent — and instead of silently acting or silently ignoring it, it surfaces the conflict/flag to the user and pauses for a decision. Save the transcript in `/examples/failure_case.md`.

## Deliverables (in the repo)

- Working code implementing the pipeline above.
- Transaction dataset, guidance knowledge base, and example user personas (or generation scripts).
- `/examples/` folder with ≥3 saved sessions across ≥2 different user personas, including the required failure scenario.
- README with setup/run instructions, architecture explanation, and a clear statement of what counts as a "high-impact action" requiring approval in your system.

## Rubric — 100 points

### 1. Agentic Architecture & Orchestration — 25 pts
- (10) Clear separation of responsibilities across ≥2 agents; orchestration is stateful and coherent across a session and across sessions (not reset every run).
- (8) Anomaly detection and advisory generation are genuinely separate reasoning steps, not one prompt doing everything.
- (7) Evidence of a reasoning pattern beyond single-shot prompting (e.g., the advisory agent reflects on/checks its own recommendation against the user's goal before presenting it).

### 2. Memory & Retrieval (RAG) — 20 pts
- (8) Goals and risk tolerance genuinely persist across separate runs/sessions and are used to shape recommendations.
- (7) RAG retrieval of guidance documents is relevant and correctly cited; the system distinguishes "general guidance" from "your specific numbers."
- (5) At least two distinct user personas produce visibly different advice given the same underlying guidance base.

### 3. Guardrails, Tool Use & Human-in-the-Loop — 20 pts
- (8) No simulated money-moving action is ever marked complete without an explicit approval step in the flow — verified in code, not just claimed in README.
- (6) Anomaly/fraud-flagging logic is real (uses actual thresholds/statistics/patterns on the data) and demonstrably triggers on the provided dataset.
- (6) Required failure scenario is present and shows the system surfacing a conflict rather than resolving it silently.

### 4. Real-World Problem Fit & Data Handling — 15 pts
- (6) Transaction dataset is realistic in volume and variety (categories, merchants, time span) and, if sourced externally, properly cited with no PII concerns.
- (5) Goals are specific and quantifiable enough that "progress" and "impossibility" can actually be computed, not just narrated.
- (4) Data provenance and any synthetic-generation method are documented.

### 5. Code Quality, Reproducibility & Engineering — 10 pts
- (5) Repo runs end-to-end from a clean environment using only README instructions.
- (5) Code is organized and readable; persisted state (goals, history) is stored in an inspectable format (file/DB), not just in-memory per run.

### 6. Documentation & Explainability — 10 pts
- (5) README clearly explains architecture, the high-impact-action definition, and design tradeoffs.
- (5) Recommendations are explainable — the report shows the numbers/evidence behind each recommendation, not just a conclusion.

## AI Grader Instructions

Read the README first for architecture and the definition of "high-impact action." Verify baseline gate items from the top-level `README.md`. Run or read through two separate persona sessions and confirm the advice genuinely differs and is grounded in each persona's own goals/data. Check `/examples/failure_case.md` against §3. Confirm in the code (not just the README prose) that a money-moving action cannot reach a "completed" state without a logged approval step. Score each category, sum to 100, and note the strongest and weakest category.
