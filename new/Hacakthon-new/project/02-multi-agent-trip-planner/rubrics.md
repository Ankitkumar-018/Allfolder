# AI Grading Rubric — Multi-Agent Trip / Event Planner

**Total: 100 points** | **Scale per criterion: 0–4** (see band definitions below) unless noted otherwise

## How to use this rubric (instructions for the AI grader)

1. Review the team's submitted code, README/architecture note, and either a live demo or a recorded demo transcript/log.
2. Run the demo script from the project README where possible: input constraints, observe each agent's independent recommendation, trigger a deliberate conflict (e.g., unrealistic budget), and observe the human-approval step.
3. Score each criterion 0–4 using the band definitions, multiply by the criterion's weight, and sum for a total out of 100.
4. Apply automatic disqualifiers if present.
5. Output a score table (criterion, band, points) plus 2–3 sentences of justification per category.

**Score bands (apply to every 0–4 criterion unless a criterion defines its own):**
- **4 (Excellent):** Fully implemented, works reliably, clearly demonstrated live
- **3 (Good):** Implemented and working, minor gaps or edge cases not handled
- **2 (Adequate):** Partially implemented or works inconsistently
- **1 (Weak):** Attempted but largely non-functional or superficial (e.g., single agent role-playing as multiple "agents" via one prompt)
- **0 (Missing):** Not present at all

## Automatic Disqualifiers (cap score at 40/100 if present)

- Only one actual agent exists (multiple "agents" are just relabeled prompts with no distinct reasoning/state)
- No human-in-the-loop approval step at all — plan is finalized automatically
- No live, demonstrable run at all

## Scoring Criteria

### A. Genuine Agent Specialization — Weight ×6 (max 24 pts)
At least 2–3 agents exist with clearly distinct responsibilities (e.g., Budget, Research, Scheduler) and each contributes non-redundant reasoning to the final plan.
- Check: inspect logs/traces for each agent's distinct output; verify they aren't just re-running the same prompt with different labels.

### B. Conflict Detection & Resolution — Weight ×6 (max 24 pts)
When agents disagree (e.g., Budget Agent rejects an option Research Agent proposed), the system visibly surfaces and resolves the conflict rather than silently picking one or averaging.
- Check: run the demo's "deliberate conflict" step (tight budget) and verify a visible disagreement + resolution trace exists.

### C. Human-in-the-Loop Approval Gate — Weight ×5 (max 20 pts)
The system pauses before finalizing and requires explicit human approval; rejecting the plan triggers a real replan, not a cosmetic re-display.
- Check: reject the proposed plan once during the demo and confirm the system actually produces a revised plan.

### D. Explainability of Final Decision — Weight ×3 (max 12 pts)
The final plan comes with a clear "why this option and not the alternatives" justification, referencing the agents' reasoning.

### E. Functional Completeness / Live Demo — Weight ×3 (max 12 pts)
End-to-end flow works live: input constraints → agent recommendations → conflict → approval/rejection → final plan, without crashes or manual patching.

### F. Code Quality & Documentation — Weight ×2 (max 8 pts)
Code is organized and runnable from a clean environment; README accurately explains agent roles, orchestration framework, and communication pattern used.

## Score Summary Table Template

| Criterion | Weight | Band (0-4) | Points |
|---|---|---|---|
| A. Agent Specialization | ×6 | | /24 |
| B. Conflict Resolution | ×6 | | /24 |
| C. Human Approval Gate | ×5 | | /20 |
| D. Explainability | ×3 | | /12 |
| E. Functional Completeness | ×3 | | /12 |
| F. Code & Docs | ×2 | | /8 |
| **Total** | | | **/100** |
