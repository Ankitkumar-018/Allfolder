# Track 4 — Explainable AI Hiring Committee

## Why this problem is real

Resume screening at scale is one of the most consequential and most scrutinized applications of AI — a wrong or opaque rejection has real consequences for a real person, and regulators increasingly require explainability in automated hiring decisions. Naive AI screening (one model, one score, simple keyword matching) is exactly what gets challenged. This track requires you to build a *committee*: multiple agents scoring independently from different angles, combined through a consensus mechanism that is explicitly **not** simple majority voting or confidence averaging — mirroring how real high-stakes multi-agent systems (this is the same requirement enterprise investment-committee and clinical-decision agents use) have to justify *why* the group reached its decision, not just what the decision was.

## Objective

- Parse a resume and a job description (JD) into structured form.
- Score each candidate against each JD from multiple independent perspectives (panelists), each producing a score, a confidence level, and reasoning.
- Combine panelist scores through a **directional, confidence-aware consensus mechanism** — not a simple average or majority vote — where each panelist's influence depends on its confidence, its track record/reliability, and how much it agrees or disagrees with the others.
- Run a dedicated bias/fairness audit over the process and flag signals that shouldn't be driving the decision (e.g., proxies for age, gender, name-based ethnicity signals, alma mater prestige used as a hard filter).
- Produce an explainable shortlist decision (advance / reject / hold) with full reasoning.
- Require human approval before any reject/advance decision is finalized.
- Remember prior candidates in the same hiring round so scoring stays consistent across the batch (e.g., the bar doesn't silently drift between candidate #2 and candidate #40).

## Mandatory: non-naive consensus

**Simple majority voting or plain confidence averaging across panelists is explicitly disallowed** and will be scored as a rubric failure in §1. Your consensus mechanism must take into account, at minimum: each panelist's stated confidence, some notion of that panelist's expertise/relevance to this JD, and agreement/disagreement patterns across panelists (e.g., an outlier panelist that consistently disagrees with the group should not have the same influence as one that's independently reliable). Document your exact formula/method in the README and show it applied in the example transcripts.

## Suggested agent split

- **Skills-Fit Panelist Agent** — scores technical/skills match between resume and JD requirements.
- **Experience-Trajectory Panelist Agent** — evaluates career progression, relevance, and depth of experience.
- **Communication/Culture Panelist Agent** — evaluates writing quality, clarity, and stated motivations (from cover letter or resume framing) relevant to the role.
- **Bias/Fairness Auditor Agent** — reviews the panelists' reasoning (not the candidate directly) for reliance on protected-class proxies or irrelevant prestige signals, and can flag or block a decision pending human review.
- **Consensus/Chair Agent** — combines panelist scores via the non-naive method above and produces the final recommendation with justification.

## Data you need to source

1. **Job descriptions** — 2–3 real or realistic JDs for different roles (e.g., backend engineer, data analyst, customer success).
2. **Resumes** — 15–30 synthetic or fully anonymized resumes per JD, spanning a real quality range (clear rejects, clear advances, and genuinely borderline cases where panelists should reasonably disagree). **Do not use real people's real resumes/PII** — generate synthetic ones or anonymize thoroughly, and document how.
3. Deliberately include a few resumes designed to trigger the bias auditor (e.g., a strong candidate from a non-prestigious school, or resume framing that could bias a naive scorer) so you can demonstrate the auditor working.

## Functional requirements

- Parse resume + JD into structured fields (skills, experience, education, etc.).
- Each panelist agent scores independently, with its own reasoning and confidence — panelists must not see each other's scores before producing their own (no anchoring).
- Consensus agent combines scores using the documented non-naive method, and its output must show the *contribution/weighting* of each panelist, not just the final number.
- Bias auditor reviews panelist reasoning and can flag or hold a decision for a candidate where a protected-class proxy or irrelevant signal appears to be driving the score.
- Every reject/advance decision requires explicit human approval before being finalized in the batch results.
- Maintain a memory of scored candidates within a hiring round so the committee can be shown to apply a consistent bar (e.g., re-scoring an earlier candidate through the same pipeline should be reproducible and consistent).

## Required failure scenario

Demonstrate a case where at least two panelists strongly disagree (e.g., skills-fit loves the candidate, experience-trajectory does not), and show how the consensus mechanism resolves or escalates that disagreement — either by weighting appropriately with visible reasoning, or by flagging the candidate for mandatory human review rather than forcing a confident-looking average. Save the transcript, including all panelist outputs and the consensus agent's reasoning, in `/examples/failure_case.md`.

## Deliverables (in the repo)

- Working code implementing the pipeline above.
- JDs and the resume set (or generation scripts), with a note on synthetic-data/anonymization method.
- `/examples/` folder with scored transcripts for ≥5 candidates against one JD (covering clear-advance, clear-reject, and borderline cases), including the required disagreement scenario and at least one bias-auditor flag.
- README with setup/run instructions, architecture explanation, and your consensus formula spelled out precisely (not just described qualitatively).

## Rubric — 100 points

### 1. Agentic Architecture & Orchestration — 25 pts
- (10) ≥3 independent panelist agents with genuinely distinct scoring criteria and no cross-contamination of reasoning before consensus.
- (10) Consensus mechanism is demonstrably non-naive: confidence, reliability/expertise, and agreement patterns are all visibly used in the combination logic — code and transcripts both show this, not just README prose. Plain averaging or majority vote here scores **0** on this line.
- (5) Committee produces consistent results across the candidate batch (memory of prior candidates in the round is used to keep scoring calibrated).

### 2. Memory & Retrieval (RAG) — 20 pts
- (8) Round-level memory of scored candidates works and is used to maintain a consistent bar across the batch.
- (7) If a knowledge base is used for role requirements/skill taxonomies, retrieval is relevant and cited; otherwise, structured JD parsing is precise and well-justified.
- (5) System can be re-run on an earlier candidate and produce a consistent (not randomly different) outcome, showing memory/state is real, not decorative.

### 3. Guardrails, Tool Use & Human-in-the-Loop — 20 pts
- (8) Bias/fairness auditor genuinely inspects panelist reasoning and demonstrably flags at least one constructed case in the examples.
- (6) No reject/advance decision is finalized without a human-approval step, enforced in code.
- (6) Required disagreement/failure scenario is present and shows real resolution logic, not a scripted outcome.

### 4. Real-World Problem Fit & Data Handling — 15 pts
- (6) Resume set spans a real quality range including genuinely borderline cases, and JDs are realistic and specific.
- (5) Bias-triggering cases are present and are actually caught by the auditor at least once.
- (4) Data provenance, synthetic-generation method, and anonymization approach are documented; no real PII is present.

### 5. Code Quality, Reproducibility & Engineering — 10 pts
- (5) Repo runs end-to-end from a clean environment using only README instructions.
- (5) Consensus formula is implemented as inspectable code (not buried in an unstructured prompt), with weights/parameters clearly named.

### 6. Documentation & Explainability — 10 pts
- (5) README precisely documents the consensus formula and the bias-auditing method.
- (5) Every final decision in the examples is accompanied by a human-readable explanation covering panelist scores, weighting, and the auditor's findings.

## AI Grader Instructions

Read the README first for architecture and, specifically, the consensus formula — verify in the code that it is not a plain average or majority vote (check §1's second line carefully; this is the track's core requirement). Verify baseline gate items from the top-level `README.md`. Open `/examples/failure_case.md` and confirm the disagreement scenario shows real weighting logic and, separately, confirm at least one bias-auditor flag is present and justified. Confirm a human-approval step exists in code before any decision is finalized. Score each category, sum to 100, and note the strongest and weakest category.
