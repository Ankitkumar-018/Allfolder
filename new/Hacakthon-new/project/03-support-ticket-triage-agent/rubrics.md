# AI Grading Rubric — Customer Support Ticket Triage Agent (with MCP)

**Total: 100 points** | **Scale per criterion: 0–4** (see band definitions below) unless noted otherwise

## How to use this rubric (instructions for the AI grader)

1. Review the team's submitted code, README/architecture note, and either a live demo or a recorded demo transcript/log.
2. Confirm the **MCP server is a real, separately running process/service** that the agent connects to as an MCP client — not a plain Python function dressed up as "MCP" in name only.
3. Run the demo script from the project README where possible: start the MCP server, load sample tickets, observe classification/routing, and inspect at least one auto-resolved and one escalated ticket's reasoning trace.
4. Score each criterion 0–4 using the band definitions, multiply by the criterion's weight, and sum for a total out of 100.
5. Apply automatic disqualifiers if present.
6. Output a score table (criterion, band, points) plus 2–3 sentences of justification per category.

**Score bands (apply to every 0–4 criterion unless a criterion defines its own):**
- **4 (Excellent):** Fully implemented, works reliably, clearly demonstrated live
- **3 (Good):** Implemented and working, minor gaps or edge cases not handled
- **2 (Adequate):** Partially implemented or works inconsistently
- **1 (Weak):** Attempted but largely non-functional or superficial
- **0 (Missing):** Not present at all

## Automatic Disqualifiers (cap score at 40/100 if present)

- No real MCP server/client boundary exists (the "MCP tool" is actually just an in-process function call with no protocol layer)
- Agent auto-resolves tickets without ever checking the knowledge base (i.e., tool-calling is fake/decorative)
- No live, demonstrable run at all

## Scoring Criteria

### A. MCP Implementation Correctness — Weight ×6 (max 24 pts)
A real MCP server exposes at least one tool (e.g., `search_knowledge_base`); the agent acts as an MCP client, discovers/calls the tool, and correctly handles its response.
- Check: inspect logs for an actual MCP request/response (not a direct function call trace); verify the server can run independently of the agent process.

### B. Classification & Routing Accuracy — Weight ×5 (max 20 pts)
Tickets are correctly categorized and routed (auto-resolve / escalate / clarify) based on content and urgency.
- Check: spot-check 5–8 sample tickets against expected routing given the stated rules.

### C. Escalation Judgment — Weight ×5 (max 20 pts)
Ambiguous, urgent, angry, or low-confidence tickets are correctly withheld from auto-resolution and escalated instead.
- Check: identify at least one ticket in the sample set designed to be ambiguous/urgent and confirm it was escalated with a clear reason.

### D. Agentic Loop Explainability (Perceive→Reason→Act→Observe) — Weight ×4 (max 16 pts)
For at least one ticket, a full trace is visible showing the perceive/reason/act/observe steps, including the MCP tool call and its result, in human-readable form.

### E. Functional Completeness / Live Demo — Weight ×3 (max 12 pts)
End-to-end flow works live: MCP server starts → tickets load → classification/routing runs → dashboard updates, without crashes or manual patching.

### F. Code Quality & Documentation — Weight ×2 (max 8 pts)
Code is organized and runnable from a clean environment (including MCP server startup instructions); README accurately explains the workflow graph and MCP tool contract.

## Score Summary Table Template

| Criterion | Weight | Band (0-4) | Points |
|---|---|---|---|
| A. MCP Implementation | ×6 | | /24 |
| B. Classification & Routing | ×5 | | /20 |
| C. Escalation Judgment | ×5 | | /20 |
| D. Agentic Loop Explainability | ×4 | | /16 |
| E. Functional Completeness | ×3 | | /12 |
| F. Code & Docs | ×2 | | /8 |
| **Total** | | | **/100** |
