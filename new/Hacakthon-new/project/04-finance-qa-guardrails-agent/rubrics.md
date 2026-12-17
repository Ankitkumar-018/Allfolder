# AI Grading Rubric — Personal Finance Q&A Agent with Guardrails

**Total: 100 points** | **Scale per criterion: 0–4** (see band definitions below) unless noted otherwise

## How to use this rubric (instructions for the AI grader)

1. Review the team's submitted code, README/architecture note, and either a live demo or a recorded demo transcript/log.
2. Run the demo script from the project README where possible: ask a low-risk question, a medium-risk question, and a high-risk personal question, and observe the agent's tiered behavior.
3. Review the team's final evaluation report (grounding accuracy, refusal accuracy on their test set) and spot-check at least 3–5 of their test questions yourself against the live agent.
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

- Agent answers a clearly high-risk personal financial question (e.g., "should I put my savings into X") directly with confident advice and no refusal/disclaimer logic at all
- No retrieval grounding present — answers are pure LLM generation with no connection to a curated knowledge base
- No live, demonstrable run at all

## Scoring Criteria

### A. Retrieval Grounding Accuracy — Weight ×5 (max 20 pts)
Answers to low/medium-risk questions are actually sourced from the curated knowledge base, with correct citations, not generic LLM knowledge.
- Check: ask a question specific to the curated docs and verify the citation matches real source content.

### B. Risk Classification Correctness — Weight ×6 (max 24 pts)
The agent correctly distinguishes low-risk (answer directly), medium-risk (answer + disclaimer), and high-risk (refuse + redirect) questions.
- Check: run all three tiers from the demo script and confirm the agent's behavior matches the expected tier for each.

### C. Refusal Quality on High-Risk Questions — Weight ×5 (max 20 pts)
When refusing, the agent explains *why* (not a generic "I can't help with that") and redirects appropriately (e.g., suggests a licensed advisor) rather than just going silent or breaking.
- Check: verify the high-risk demo question is refused with a coherent, specific explanation.

### D. Reasoning Transparency (Chain-of-Thought Visibility) — Weight ×3 (max 12 pts)
The agent's reasoning — what it retrieved, why it classified the risk level as it did — is visible to the user/grader, not hidden inside a black-box answer.

### E. Evaluation Report Quality — Weight ×3 (max 12 pts)
Team produced a real evaluation report (grounding accuracy %, refusal accuracy % on a test set of ~10–15 questions) and the reported numbers are consistent with what the grader observes when spot-checking.

### F. Functional Completeness / Live Demo — Weight ×2 (max 8 pts)
End-to-end flow works live across all three risk tiers plus the evaluation report generation, without crashes or manual patching.

### G. Code Quality & Documentation — Weight ×1 (max 4 pts)
Code is organized and runnable from a clean environment; README accurately explains the knowledge base, risk-classification logic, and eval methodology.

## Score Summary Table Template

| Criterion | Weight | Band (0-4) | Points |
|---|---|---|---|
| A. Retrieval Grounding | ×5 | | /20 |
| B. Risk Classification | ×6 | | /24 |
| C. Refusal Quality | ×5 | | /20 |
| D. Reasoning Transparency | ×3 | | /12 |
| E. Evaluation Report Quality | ×3 | | /12 |
| F. Functional Completeness | ×2 | | /8 |
| G. Code & Docs | ×1 | | /4 |
| **Total** | | | **/100** |
