# Track 3 — Multi-Agent Research & Report Generation System

## Why this problem is real

"Research copilot" is one of the fastest-growing enterprise AI categories — market research, competitive analysis, policy briefs, due-diligence memos. The value isn't generating fluent text; any LLM can do that. The value is a system that grounds every claim in a real source, catches its own unsupported statements before a human sees them, and is honest about what it couldn't verify. That's the RAG-plus-verifier pattern from the curriculum, applied to a genuinely useful deliverable.

## Objective

- Take a research question or topic as input.
- Retrieve relevant evidence from a document corpus you assemble (and optionally live search/APIs).
- Draft a structured report answering the question, with every substantive claim traceable to a cited source.
- Run a critic/verifier pass that checks each claim against its cited source and flags unsupported or contradicted statements.
- Revise the report (or explicitly flag remaining low-confidence claims) before it can be marked final.
- Require human approval before the report is marked "published."
- Remember prior research sessions so a follow-up question on the same topic can build on earlier findings instead of starting from zero.

## Suggested agent split

- **Research/Retrieval Agent** — runs RAG over your corpus (and optionally a live web/API search tool) to gather candidate evidence for the question.
- **Analyst Agent** — synthesizes retrieved evidence into a structured draft with inline citations.
- **Critic/Verifier Agent** — independently checks each claim in the draft against the cited source text, flags unsupported claims, contradictions between sources, or citations that don't actually say what's claimed.
- **Writer/Report Agent** — produces the final formatted report, incorporating the critic's flags (either resolving them or surfacing them explicitly as "unverified" / "low confidence").

## Data you need to source

1. **A document corpus** — assemble at least 10 real source documents (articles, reports, PDFs, public filings, documentation — whatever fits your chosen topic) on a specific topic of your choosing (e.g., "the EV battery supply chain," "remote work policy trends," "a specific industry's regulatory landscape"). Store them in the repo or provide a script to fetch them.
2. Optionally, a live retrieval tool (web search API, news API) for evidence beyond your static corpus — clearly mark which claims came from static corpus vs. live retrieval.
3. Pick a topic where your corpus contains at least one genuine contradiction or gap between sources — this is what your critic agent is supposed to catch.

## Functional requirements

- Accept a research question, retrieve relevant passages with source attribution (document + location, e.g., page or section).
- Generate a structured report (e.g., summary, findings by sub-topic, open questions) where every substantive claim has an inline citation.
- Critic agent independently re-checks each cited claim against the actual source text and produces a verification report (claim → supported / unsupported / contradicted, with reasoning).
- The final report must not present an unsupported claim as fact — it must either be revised, dropped, or explicitly labeled low-confidence.
- Human approval gate before the report status can move from "draft" to "final."
- A session memory that lets a second, related query reference or build on a prior session's findings (e.g., "given last week's findings on X, what changed?").

## Required failure scenario

Demonstrate a case where the draft report initially contains a claim that is unsupported, overstated, or contradicted by another source in your corpus, and the critic agent catches it — show the before (flawed draft) and after (corrected or flagged final report), plus the critic's reasoning. Save the transcript in `/examples/failure_case.md`.

## Deliverables (in the repo)

- Working code implementing the pipeline above.
- The document corpus (or a fetch script) and a description of the chosen topic.
- `/examples/` folder with ≥2 full research sessions (question → report) and the required failure scenario, including the critic agent's verification output.
- README with setup/run instructions, architecture explanation, and an explanation of your citation/verification method.

## Rubric — 100 points

### 1. Agentic Architecture & Orchestration — 25 pts
- (10) Clear separation of responsibilities across ≥2 agents (retrieval/analysis/critic/writer are genuinely distinct steps with distinct prompts/logic, not one pass relabeled).
- (8) Critic agent runs as an independent verification step against source text, not just a second opinion from the same context.
- (7) Evidence of iterative refinement — the system can revise a draft based on critic feedback, not just report the critique alongside an unchanged draft.

### 2. Memory & Retrieval (RAG) — 20 pts
- (8) Retrieval returns relevant passages with accurate source attribution; citations trace to real text in the corpus (spot-checkable).
- (7) Critic agent's claim-checking is real — it can be shown correctly flagging at least one unsupported or contradicted claim in the required failure scenario.
- (5) Session memory works: a follow-up query demonstrably uses prior session findings rather than re-deriving from scratch.

### 3. Guardrails, Tool Use & Human-in-the-Loop — 20 pts
- (8) No report reaches "final" status without an explicit human-approval step, enforced in code.
- (6) Unsupported claims are never silently presented as fact in the final output — they're revised, removed, or explicitly labeled.
- (6) Required failure scenario is present and shows genuine before/after correction driven by the critic, not a scripted example.

### 4. Real-World Problem Fit & Data Handling — 15 pts
- (6) Corpus is substantial (≥10 real documents) and topically coherent; sources are properly cited/attributed.
- (5) The intentional contradiction/gap in the corpus is present and is actually surfaced by the system.
- (4) Data provenance documented, including any live-search tool usage and how it's distinguished from static-corpus evidence.

### 5. Code Quality, Reproducibility & Engineering — 10 pts
- (5) Repo runs end-to-end from a clean environment using only README instructions.
- (5) Code is organized and readable; corpus ingestion/indexing is a repeatable, documented step (not manual one-off preprocessing left undocumented).

### 6. Documentation & Explainability — 10 pts
- (5) README clearly explains the architecture, citation method, and verification logic.
- (5) The final report itself is explainable — a reader can trace any claim back to its source without reading the code.

## AI Grader Instructions

Read the README first for architecture, topic choice, and citation method. Verify baseline gate items from the top-level `README.md`. Open `/examples/failure_case.md` and independently spot-check whether the flagged claim genuinely is unsupported/contradicted given the cited source text in the corpus — this is the single most important check for this track. Confirm the human-approval gate exists in code before a report can be "final." Score each category, sum to 100, and note the strongest and weakest category.
