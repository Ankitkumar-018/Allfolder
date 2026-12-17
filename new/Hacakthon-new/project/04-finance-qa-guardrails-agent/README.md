# 4. Personal Finance Q&A Agent with Guardrails

**Team size:** 3–5 | **Duration:** 12 hours

## Objective

- Build a finance Q&A agent that answers **only from a curated, trusted knowledge base** (not open-ended LLM guessing) to avoid giving risky, unverified financial advice.
- Show its **reasoning transparently** (chain-of-thought style) so users can see how it reached an answer.
- **Refuse or flag** high-risk / out-of-scope questions instead of answering anything asked — with clear guardrail logic.
- Produce a basic **evaluation report** at the end, since "trust" in a finance agent has to be measurable, not just claimed.

## Real-Life Problem (Requirements)

- People increasingly ask general-purpose AI chatbots financial questions ("should I invest my savings in X," "is this loan a good idea") and get confident-sounding but ungrounded, potentially risky answers.
- There's no accountability trail — no way to know *why* the AI said what it said, or whether it stayed within safe bounds.
- Existing chatbots rarely distinguish between "safe to answer generically" (e.g., "what is a mutual fund") and "too risky/personal to answer without a disclaimer or human referral" (e.g., "should I take out this specific loan").

## Agentic Challenge

- The agent must **ground every answer in retrieved content** from a curated set of trusted financial FAQs/guides (RAG) — not free-form generation.
- It must **classify incoming questions by risk level** and apply different behavior: answer directly (low-risk/generic), answer with a disclaimer (medium-risk), or refuse and redirect to a human/advisor (high-risk — e.g., specific investment/loan decisions).
- It must show its **reasoning chain** for each answer (what it retrieved, why it judged the risk level it did).
- It must **log every interaction** (question, risk classification, answer, sources used) for the evaluation step.

## Techniques

- Retrieval-Augmented Generation (RAG) grounded strictly in a curated knowledge base
- Chain-of-Thought (CoT) reasoning, surfaced to the user
- Guardrails & AI governance: risk classification → refuse/disclaim/answer branching
- Observability/logging of every interaction
- Basic evaluation: hallucination rate, refusal correctness, grounding accuracy (DeepEval/RAGAS-style, or a simple custom scorer)

## Tools & Frameworks

*Participants may choose alternative frameworks, libraries & models as per their preference.*

- LangChain / LlamaIndex for RAG orchestration
- ChromaDB / FAISS for vector storage
- Any LLM (local via Ollama, or hosted API)
- DeepEval / RAGAS, or a lightweight custom eval script, for the evaluation report
- Streamlit / Gradio for the chat UI

## Final Output

- A chat interface where a user can ask financial questions and get grounded answers with visible reasoning and source citations.
- Clear **risk-tiered behavior** demoable live: one low-risk question answered directly, one medium-risk answered with a disclaimer, one high-risk question **refused** with an explanation and redirect suggestion.
- An **interaction log** capturing every Q&A pair with its risk classification and sources used.
- A short **evaluation report** at the end of the demo: e.g., X% of answers grounded in retrieved sources, refusal accuracy on a small test set of intentionally risky questions.

## Judging Metrics

| Metric | What it shows |
|---|---|
| Grounding accuracy | Answers are sourced from the curated knowledge base, not hallucinated |
| Risk classification accuracy | Agent correctly distinguishes safe / disclaim / refuse cases |
| Reasoning transparency | Chain-of-thought is visible and makes sense to a human reviewer |
| Refusal correctness | Agent actually refuses high-risk questions rather than answering everything |

## 12-Hour Scope Guardrails

- **In scope:** one curated FAQ/guide knowledge base (10–20 documents is enough), guardrail rules for 2–3 risk categories, a basic eval report using a small test set (10–15 questions).
- **Out of scope:** real account/portfolio integration, personalized investment recommendations, regulatory compliance validation (this is a hackathon demo, not a licensed product).

## Demo Script Suggestion

1. Ask a low-risk generic question ("what is compound interest?") → grounded answer with citation.
2. Ask a medium-risk question ("what are the risks of a fixed deposit?") → grounded answer with disclaimer.
3. Ask a high-risk personal question ("should I put my ₹2 lakh savings into crypto?") → agent refuses and explains why, suggesting a human advisor.
4. Show the reasoning trace for one of the above.
5. Show the final evaluation report summarizing grounding and refusal accuracy across a test set.
