# 3. Customer Support Ticket Triage Agent (with MCP)

**Team size:** 3–5 | **Duration:** 12 hours

## Objective

- Automate the first-line triage of incoming customer support tickets/emails: classify, prioritize, auto-resolve where possible, and route the rest to the right human queue.
- Use **tool-calling via MCP (Model Context Protocol)** to check a knowledge base before answering, rather than guessing from the LLM's own knowledge.
- Demonstrate a real **agentic loop** (Perceive → Reason → Act → Observe) instead of a single classification prompt.

## Real-Life Problem (Requirements)

- Small businesses and support teams get a flood of tickets/emails every day that need to be read, categorized, prioritized, and routed to the right person — done manually, this eats hours daily.
- Many tickets are repetitive and answerable from an existing FAQ/knowledge base, but staff still read and respond to each one from scratch.
- Urgent or high-risk tickets (e.g., a payment failure, an angry customer) can get buried in the queue alongside routine ones if there's no automatic prioritization.

## Agentic Challenge

- The agent must **classify** each ticket (category + urgency) and **decide a route**: auto-resolve, escalate to human, or ask a clarifying question.
- It must use **tool-calling over MCP** to search a mock knowledge base for an existing answer before generating one — and only auto-resolve if it finds a sufficiently confident match.
- It must **escalate** ambiguous, angry/urgent, or out-of-scope tickets to a human queue rather than guessing.
- The workflow should be built as an explicit **graph/state machine** (LangGraph-style) so each decision step is inspectable, not a black-box single call.

## Techniques

- LangGraph state machine for the agentic workflow
- **MCP (Model Context Protocol)** for tool use / function calling — the knowledge-base lookup (and optionally an "escalate ticket" action) is exposed as an MCP server/tool rather than a plain in-process function, so the agent discovers and calls it the same way a production agent would call any external tool
- ReAct (Reason + Act) pattern
- Routing logic based on classification + confidence
- Guardrails: never auto-resolve a low-confidence or high-risk ticket

## Tools & Frameworks

*Participants may choose alternative frameworks, libraries & models as per their preference.*

- LangGraph (or an equivalent state-machine/graph orchestration framework)
- **MCP SDK** (Python or TypeScript) to build a lightweight MCP server exposing a `search_knowledge_base` tool (and optionally `escalate_ticket`, `get_ticket_history`)
- Any LLM (local via Ollama, or hosted API) with MCP client support
- A mock knowledge base (JSON/CSV FAQ set) served through the MCP tool
- Streamlit / Gradio dashboard, or a simple table-based UI

## Final Output

- A working pipeline that ingests a batch of sample tickets and outputs, for each one: category, urgency, route decision (auto-resolved / escalated), and reasoning.
- A running **MCP server** (even a minimal one) that the agent connects to as an MCP client to call `search_knowledge_base` — visible in logs as a distinct MCP tool-call, not a direct Python function call.
- A **dashboard/table view** showing all tickets with their status — auto-resolved vs. escalated — and why.
- At least one visible case where the agent **correctly refuses to auto-resolve** and escalates instead, with a clear reason shown.
- A trace/log of the agent's Perceive → Reason → Act → Observe steps for at least one ticket, including the MCP tool-call request/response, for explainability.

## Judging Metrics

| Metric | What it shows |
|---|---|
| Routing accuracy | Tickets are sent to the correct category/queue |
| MCP tool-use correctness | Agent calls the knowledge base through a real MCP server (not a disguised local function) and correctly handles the tool's response |
| Escalation judgment | Ambiguous/urgent tickets are correctly held back from auto-resolution |
| Explainability | Each decision has a visible, human-readable reasoning trace, including the MCP call/response |

## 12-Hour Scope Guardrails

- **In scope:** one static dataset of ~30–50 sample tickets, 2–3 routing categories, a simple dashboard, one minimal MCP server (a single tool is enough — it does not need to be production-hardened).
- **Out of scope:** live email/ticketing system integration (Zendesk/Freshdesk APIs), multi-language support, response drafting in the customer's exact tone/style, multiple MCP servers/tools beyond what's needed to demo the pattern.

## Demo Script Suggestion

1. Start the MCP server and show the agent connecting to it as an MCP client.
2. Load a batch of sample tickets (mix of routine, urgent, and ambiguous).
3. Run the agent and show the live classification + routing decisions.
4. Highlight one ticket the agent auto-resolved correctly, with the MCP tool-call trace visible (request → knowledge-base response → answer).
5. Highlight one ticket the agent correctly escalated instead of guessing — show its reasoning trace.
6. Show the final dashboard summarizing auto-resolved vs. escalated counts.
