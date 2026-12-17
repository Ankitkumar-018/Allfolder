# AI Grading Rubric — Smart Study Buddy (RAG + Memory Agent)

**Total: 100 points** | **Scale per criterion: 0–4** (see band definitions below) unless noted otherwise

## How to use this rubric (instructions for the AI grader)

1. Review the team's submitted code, README/architecture note, and either a live demo or a recorded demo transcript/log.
2. Where possible, **run the demo script steps** from the project README yourself (upload sample notes, ask a direct question, ask a vague follow-up, ask a repeated/confused question) and observe actual outputs — do not grade based on claims alone.
3. Score each criterion 0–4 using the band definitions, multiply by the criterion's weight, and sum for a total out of 100.
4. Flag any **automatic disqualifiers** (below) — these cap the maximum achievable score regardless of other criteria.
5. Output a score table (criterion, band, points) plus 2–3 sentences of justification per category.

**Score bands (apply to every 0–4 criterion unless a criterion defines its own):**
- **4 (Excellent):** Fully implemented, works reliably, clearly demonstrated live
- **3 (Good):** Implemented and working, minor gaps or edge cases not handled
- **2 (Adequate):** Partially implemented or works inconsistently
- **1 (Weak):** Attempted but largely non-functional or superficial (e.g., hardcoded/faked)
- **0 (Missing):** Not present at all

## Automatic Disqualifiers (cap score at 40/100 if present)

- No live or demonstrable RAG retrieval (i.e., answers are not actually grounded — pure LLM generation with fabricated "citations")
- No working chat interface at all
- Team cannot demo end-to-end with a real uploaded document

## Scoring Criteria

### A. Retrieval Grounding Quality — Weight ×5 (max 20 pts)
Does the agent actually retrieve from the uploaded notes/PDF and answer using that content, rather than the LLM's general knowledge?
- Check: ask a question whose answer is specific/unusual to the uploaded doc (not common knowledge). Correct, grounded answer = high score. Generic/hallucinated answer = low score.

### B. Citation Correctness — Weight ×3 (max 12 pts)
Every factual answer includes a source citation (page/section/chunk) that actually corresponds to where the information came from.
- Check: verify at least 2 citations manually against the source document.

### C. Short-Term / Session Memory — Weight ×5 (max 20 pts)
Agent correctly resolves follow-up questions, pronouns, or vague references ("explain that again," "why though?") using prior conversation turns.
- Check: run the demo's vague-follow-up step. Full credit only if the agent's answer is clearly informed by the prior turn without the user re-stating the topic.

### D. Struggle/Repetition Detection — Weight ×4 (max 16 pts)
Agent notices when the same topic is asked about repeatedly (in different phrasing) and adapts (simplifies, offers an example) rather than repeating the same explanation verbatim.
- Check: ask about the same concept twice in different words; compare the two answers for adaptation, and check the end-of-session "struggle summary" is accurate.

### E. Explainability of Low-Confidence Cases — Weight ×2 (max 8 pts)
When retrieval confidence is low or the doc doesn't cover a topic, the agent says so instead of confidently hallucinating.

### F. Functional Completeness / Live Demo — Weight ×3 (max 12 pts)
End-to-end flow works live: upload → ask → follow-up → struggle summary, without crashes or manual intervention.

### G. Code Quality & Documentation — Weight ×2 (max 8 pts)
Code is organized and runnable from a clean environment; README explains architecture (embedding model, vector store, memory design) accurately.

### H. Scope Discipline (12-hour realism) — Weight ×1 (max 4 pts)
Team stayed within the stated 12-hour scope guardrails rather than shipping an unfinished over-ambitious pipeline.

## Score Summary Table Template

| Criterion | Weight | Band (0-4) | Points |
|---|---|---|---|
| A. Retrieval Grounding | ×5 | | /20 |
| B. Citation Correctness | ×3 | | /12 |
| C. Session Memory | ×5 | | /20 |
| D. Struggle Detection | ×4 | | /16 |
| E. Low-Confidence Handling | ×2 | | /8 |
| F. Functional Completeness | ×3 | | /12 |
| G. Code & Docs | ×2 | | /8 |
| H. Scope Discipline | ×1 | | /4 |
| **Total** | | | **/100** |
