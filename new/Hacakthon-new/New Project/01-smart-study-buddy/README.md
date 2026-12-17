# 1. Smart Study Buddy — RAG + Memory Agent

**Team size:** 3–5 | **Duration:** 12 hours

## Objective

- Build an AI study companion that answers questions **grounded in a student's actual course material** (notes, textbook PDFs, slides) instead of generic internet knowledge.
- Track what the student has already asked and where they're struggling **within a session**, so the agent doesn't repeat itself or lose context.
- Cite the source (page/section) for every answer so students can trust and verify it.

## Real-Life Problem (Requirements)

- Students re-explain their doubts every time they open a new chat — generic LLM chatbots have zero memory of what was already covered.
- Generic LLM answers frequently drift from what's actually taught in class (different notation, different approach, outdated info) — creating confusion instead of clarity.
- Students don't realize *which* topics they keep struggling with because there's no tracking across a study session.
- Searching a 200-page PDF for one specific concept wastes time better spent studying.

## Agentic Challenge

- The agent must **retrieve** the right chunks from the student's own notes (not hallucinate an answer) — this requires a proper RAG pipeline, not just "paste PDF into prompt."
- It must **track short-term memory** within the session: if a student asks about "gradient descent" and 10 minutes later asks "why does that keep going in circles," the agent must resolve "that" using memory context.
- It should **detect repeated confusion** on the same topic (asked 2+ times, or low-confidence follow-ups) and adapt — e.g., simplify the explanation or suggest a worked example instead of repeating the same answer.
- It must **cite sources** for every factual claim — no bare unsupported answers.

## Techniques

- Retrieval-Augmented Generation (RAG) over a vector database
- Chunking & embedding strategy for PDFs/notes
- Short-term (sliding window) + fact memory for session tracking
- Basic hybrid search / reranking (if time allows)
- Confidence-aware response (agent flags when retrieval confidence is low)

## Tools & Frameworks

*Participants may choose alternative frameworks, libraries & models as per their preference.*

- LangChain / LlamaIndex for RAG orchestration
- ChromaDB / FAISS for vector storage
- Any LLM (local via Ollama, or hosted API)
- Streamlit / Gradio for the chat UI
- PyPDF2 / pdfplumber for PDF ingestion

## Final Output

- A working chat interface where a student can upload their own notes/PDF and ask questions.
- Every answer includes a **source citation** (which document/section it came from).
- A simple **"topics I struggled with"** summary panel generated from the session's memory — shown at the end of the chat.
- At least one demo moment where the agent **correctly resolves a pronoun/follow-up using memory** (e.g., "explain that again simpler" without re-stating the topic).

## Judging Metrics

| Metric | What it shows |
|---|---|
| Grounding accuracy | Answers are actually sourced from the uploaded notes, not hallucinated |
| Memory usage | Agent correctly uses prior turns/session memory in later answers |
| Citation quality | Every answer traceable to a specific source chunk |
| Struggle detection | Agent identifies and surfaces topics the student repeatedly asked about |

## 12-Hour Scope Guardrails

- **In scope:** one subject's notes as the knowledge base, single-session memory (no cross-session persistence needed), a working chat UI.
- **Out of scope:** multi-user accounts, long-term memory across days, fine-tuning any model, spaced-repetition scheduling.

## Demo Script Suggestion

1. Upload a sample PDF (e.g., a chapter of course notes).
2. Ask a direct factual question → agent answers with citation.
3. Ask a vague follow-up ("why though?") → agent correctly uses memory to resolve context.
4. Ask about the same confusing topic twice in different words → agent notices the repetition and adapts its explanation style.
5. Show the end-of-session "struggle summary."
