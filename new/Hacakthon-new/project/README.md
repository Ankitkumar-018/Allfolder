# HIMSHIKHAR HACKATHON 2026 — 12-Hour Sprint

## Overview

This is the second hackathon for the Himshikhar AGAI cohort — a **12-hour build sprint**, following the earlier 60-hour hackathon. Team size: **3–5 members**. All four problem statements below are real-world, practical use cases scoped specifically to what can be realistically built, demoed, and evaluated within 12 hours — no fine-tuning, no GPU training pipelines, no live paid APIs required.

Each problem statement is designed to exercise a distinct cluster of skills from the course syllabus (RAG, memory, multi-agent orchestration, tool use/routing, guardrails & evaluation), so that across all four projects the cohort collectively demonstrates the full agentic AI stack covered in class.

## Team & Logistics

- **Team size:** 3–5 members (see main Hackathon Process document for dates, mentor slots, and submission timeline)
- **Duration:** 12 hours (single-day build + demo)
- **Deliverable:** working local/deployed demo + code + a short README per team explaining architecture and decisions

## Problem Statements

| # | Project | Core Agentic Pattern | README | AI Grading Rubric |
|---|---------|----------------------|--------|--------------------|
| 1 | Smart Study Buddy | RAG + Short/Long-Term Memory | [README.md](./01-smart-study-buddy/README.md) | [rubrics.md](./01-smart-study-buddy/rubrics.md) |
| 2 | Multi-Agent Trip/Event Planner | Multi-Agent Coordination + Human-in-the-Loop | [README.md](./02-multi-agent-trip-planner/README.md) | [rubrics.md](./02-multi-agent-trip-planner/rubrics.md) |
| 3 | Support Ticket Triage Agent (with MCP) | Tool Use via MCP, Routing, ReAct (LangGraph) | [README.md](./03-support-ticket-triage-agent/README.md) | [rubrics.md](./03-support-ticket-triage-agent/rubrics.md) |
| 4 | Finance Q&A Agent with Guardrails | RAG + Guardrails + Evaluation | [README.md](./04-finance-qa-guardrails-agent/README.md) | [rubrics.md](./04-finance-qa-guardrails-agent/rubrics.md) |

> **Note:** Project 3 (Support Ticket Triage Agent) now requires **MCP (Model Context Protocol)** — the knowledge-base lookup tool must be exposed via a real MCP server that the agent connects to as an MCP client, not a disguised local function call.

## AI Grading

Each project folder contains a `rubrics.md` with a 100-point, weighted, band-scored rubric designed for AI-assisted grading — including automatic disqualifiers, exact things to check/run during the demo, and a score summary table template. All four projects will be graded using their respective rubric.

## Common Ground Rules (applies to all 4 projects)

- **Participants may choose alternative frameworks, libraries, and models** as per their preference — LangChain/LangGraph, CrewAI, AutoGen, or any equivalent agentic framework is acceptable.
- Use any LLM available to your team (local via Ollama, or hosted API) — the agentic design matters more than model size.
- Every project must show **at least one moment of agentic reasoning that a plain single-shot LLM call could not do** — e.g., a routing decision, a memory recall, a multi-agent disagreement, or a guardrail refusal. This is the single most important thing judges will look for.
- Static/mock datasets are fine and encouraged — do not spend hackathon time building live scrapers or paid integrations.
- Each team must submit working code + a 5–10 minute live demo + a short explanation of their agent architecture.

## Judging Focus (applies across all 4)

1. **Does it actually work end-to-end**, live, without pre-recorded fakery?
2. **Is there a real "agentic" decision point** (not just a wrapped prompt)?
3. **Is reasoning explainable** — can the team show *why* the agent did what it did?
4. **Is scope realistic for 12 hours** — did the team ship something complete and demoable rather than an ambitious half-built pipeline?
