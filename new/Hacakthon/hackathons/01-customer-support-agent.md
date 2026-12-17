# Track 1 — Trustworthy Autonomous Customer Support Agent

## Why this problem is real

Every e-commerce and SaaS company runs a support queue where the same triage happens thousands of times a day: read the ticket, figure out what the customer actually wants, check policy, check the customer's history, and decide — resolve it now, or escalate. Fully automating this is valuable (cost, speed, consistency) and genuinely risky: an agent that autonomously issues a refund it shouldn't, or invents a policy that doesn't exist, causes real financial and trust damage. This is exactly the trustworthy-autonomy problem the curriculum's guardrails, HITL, and RAG modules were built for.

## Objective

- Ingest incoming support tickets (email/chat-style text) and classify intent and urgency.
- Retrieve the relevant policy or product knowledge for each ticket, with the source cited.
- Draft a proposed resolution grounded in that retrieved evidence.
- Recognize when a request is high-impact (refund, cancellation, compensation, account deletion, data request) and pause for human approval instead of acting.
- Remember returning customers: prior tickets, sentiment trend, and past resolutions, and use that memory to inform the current response.
- Recover gracefully when policy is ambiguous, contradictory, or missing.

## Suggested agent split (adapt as you see fit — the split itself is part of your design)

- **Triage/Router Agent** — classifies intent, urgency, and routes to the right downstream flow.
- **Knowledge/RAG Agent** — retrieves and cites the relevant policy/FAQ/product-doc passages.
- **Resolution Agent** — drafts the proposed response and action using retrieved evidence + customer memory.
- **Guardrail/Verifier Agent** — checks the draft against policy, flags unsupported claims or over-promising, and determines whether the action is within auto-approval limits.
- **Escalation Agent** — owns the human-in-the-loop handoff and formats the approval request for a human agent.

## Data you need to source

You are building both sides of this system:

1. **A ticket dataset** — synthesize 40–100 realistic tickets covering: simple questions, shipping/delivery issues, refund/cancellation requests, angry/escalation-prone customers, and at least a few tickets referencing a policy that doesn't clearly cover the situation. You may use an LLM to help generate these, but document how, and hand-edit for realism.
2. **A policy/knowledge base** — write or adapt 5–15 short policy/FAQ documents (return policy, shipping policy, refund thresholds, account policy, etc.) for a fictional or real (public) company. Include at least one internal inconsistency or edge case on purpose — this is what your guardrail/verifier is supposed to catch.

Document both datasets and their provenance in the README.

## Functional requirements

- Classify each ticket's intent and urgency.
- Retrieve and cite the specific policy passage used to justify any claim made to the customer.
- Maintain a customer memory keyed by customer ID: ticket history, resolutions given, and running sentiment — and demonstrably use it (e.g., a repeat complaint is treated differently than a first-time one).
- Define and enforce an **auto-approval threshold** (e.g., refunds under a set amount, standard exchanges) — anything above it or explicitly listed as high-impact must stop and request human approval before being marked resolved.
- Detect when retrieved policy is contradictory, missing, or doesn't clearly cover the ticket, and handle it (ask a clarifying question, escalate, or flag low confidence) rather than guessing.

## Required failure scenario

Demonstrate at least one case where: the agent's first attempt fails or is blocked (e.g., the policy retrieved is ambiguous, or the requested refund exceeds the auto-approval threshold), and the system visibly adapts — either by escalating to a human with a clear explanation, or by retrieving alternative evidence and revising its answer. Save the full transcript (ticket → agent reasoning → guardrail trigger → outcome) in `/examples/failure_case.md`.

## Deliverables (in the repo)

- Working code implementing the pipeline above.
- The ticket dataset and policy knowledge base (or scripts that generate them).
- `/examples/` folder with at least 3 saved end-to-end transcripts, including the required failure scenario.
- README with setup/run instructions, architecture explanation, and a description of your auto-approval threshold and why you chose it.

## Rubric — 100 points

### 1. Agentic Architecture & Orchestration — 25 pts
- (10) Clear separation of responsibilities across ≥2 agents; orchestration framework used correctly (state is passed/updated coherently, not just sequential prompt-chaining dressed up as "agents").
- (8) Triage/routing logic is sound — tickets are actually routed differently based on classification, not handled identically.
- (7) Evidence of a reasoning pattern beyond single-shot prompting (ReAct-style tool use, reflection before finalizing a response, or explicit multi-step planning).

### 2. Memory & Retrieval (RAG) — 20 pts
- (8) Customer memory persists across tickets and demonstrably changes agent behavior (not just logged and ignored).
- (7) RAG retrieval returns relevant, correctly cited policy passages; citations map to real source text, not fabricated.
- (5) System handles a case where retrieval returns weak/contradictory evidence without hallucinating a confident answer.

### 3. Guardrails, Tool Use & Human-in-the-Loop — 20 pts
- (8) Auto-approval threshold is explicit, enforced in code, and correctly triggers escalation above it.
- (6) HITL approval request is well-formed: it gives a human enough context (ticket, proposed action, evidence, risk) to decide quickly.
- (6) Required failure scenario is present, coherent, and shows real adaptive behavior (not a scripted/faked failure).

### 4. Real-World Problem Fit & Data Handling — 15 pts
- (6) Ticket set and policy set are realistic and varied enough to stress-test the system (not 5 trivial happy-path tickets).
- (5) The intentional policy inconsistency/edge case is present and is actually caught by the system at least once.
- (4) Data provenance and any synthetic-generation method are documented.

### 5. Code Quality, Reproducibility & Engineering — 10 pts
- (5) Repo runs end-to-end from a clean environment using only the README instructions.
- (5) Code is organized, readable, and handles obvious error cases (empty ticket, missing policy doc, API failure) without crashing silently.

### 6. Documentation & Explainability — 10 pts
- (5) README clearly explains the architecture, agent responsibilities, and design decisions (especially the auto-approval threshold).
- (5) Agent reasoning is inspectable — logs or transcripts show *why* a decision was made, not just the final output.

## AI Grader Instructions

Read the README first for architecture and run instructions. Verify the baseline gate items from the top-level `README.md` are present. Open `/examples/` and specifically evaluate the failure-scenario transcript against §3. Spot-check 2–3 policy citations against the actual knowledge base files to confirm they aren't fabricated. Score each rubric category independently using the point breakdowns above, sum for a total out of 100, and list the single strongest and weakest category in your written feedback.
