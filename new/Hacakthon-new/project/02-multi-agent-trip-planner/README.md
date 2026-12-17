# 2. Multi-Agent Trip / Event Planner

**Team size:** 3–5 | **Duration:** 12 hours

## Objective

- Automate the group-planning headache of a trip, outing, or event by splitting the work across **specialized cooperating agents** instead of one generic LLM call.
- Have agents **negotiate/debate** on conflicting priorities (budget vs. comfort vs. timing) instead of independently guessing.
- **Pause for human approval** before finalizing the plan — the agent proposes, the human decides.

## Real-Life Problem (Requirements)

- Planning a group trip or event means juggling budget, venue/stay, food preferences, and timing across scattered sources (spreadsheets, group chats, browser tabs) — one person always ends up doing all the research for everyone else.
- Individual preferences conflict (one person wants budget, another wants comfort) and reconciling them manually takes multiple rounds of group chat back-and-forth.
- A single LLM prompt ("plan my trip") tends to produce a generic, unverified plan with no visibility into *why* specific choices were made or what tradeoffs were rejected.

## Agentic Challenge

- The system must use **at least 2–3 distinct agents with different responsibilities** (e.g., Budget Agent, Research/Options Agent, Scheduler Agent) — not one agent wearing different prompts.
- Agents must **communicate and reconcile disagreement** — e.g., Budget Agent rejects an option the Research Agent proposed, and the system shows how that conflict was resolved.
- The system must **pause before finalizing** and present the plan to a human for approval/edits — mirroring real booking risk (irreversible spend, wrong dates, etc.).
- It should justify the final plan with reasoning, not just output a result.

## Techniques

- Multi-agent system design with task specialization
- Agent-to-agent communication / debate pattern
- Human-in-the-loop approval gate
- Basic guardrails (e.g., don't exceed stated budget without flagging it)
- Simple routing/reflection: if an option fails a constraint, replan rather than silently ignoring it

## Tools & Frameworks

*Participants may choose alternative frameworks, libraries & models as per their preference.*

- CrewAI or AutoGen for multi-agent orchestration (or LangGraph as a state machine)
- Any LLM (local via Ollama, or hosted API)
- Streamlit / Gradio / simple CLI for the approval interface
- Static/mock data for venues, prices, and options (CSV or JSON — no live booking APIs needed)

## Final Output

- A group plan (day-wise itinerary, or event run-of-show) built from **at least 3 agent perspectives**.
- A visible log of **agent disagreement and resolution** (e.g., "Budget Agent flagged Option B as over budget; Research Agent proposed Option C as a compromise").
- A **human approval screen** showing the final plan with the option to approve or request changes before it's marked "confirmed."
- A short reasoning summary explaining why the final choice was made over the alternatives.

## Judging Metrics

| Metric | What it shows |
|---|---|
| Agent specialization | Each agent has a genuinely distinct role and contributes non-redundant reasoning |
| Conflict resolution | System visibly reconciles disagreement rather than just averaging/guessing |
| Approval gate | Plan is not finalized without a human-in-the-loop step |
| Explainability | Final plan comes with a clear "why this and not that" justification |

## 12-Hour Scope Guardrails

- **In scope:** 2–3 agents max, static/mock data sources, one clear approval gate in the demo.
- **Out of scope:** real payment/booking integration, live flight/hotel APIs, more than 3–4 agents (diminishing returns for the time budget).

## Demo Script Suggestion

1. Input a group's constraints (budget, dates, preferences — can be typed or preset).
2. Show each agent's independent recommendation.
3. Trigger a deliberate conflict (e.g., set a very tight budget) and show the agents debating/resolving it live.
4. Present the final plan to a "human" for approval — reject it once and show the system replanning.
5. Approve the final version and show the justification summary.
