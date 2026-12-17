# Lecture Script: 49.49.7 — Analyze enterprise vs consumer GenAI applications

## Why

ChatGPT reached 100 million users in two months — the fastest adoption of any technology in history. But here is a less-quoted statistic: enterprise GenAI spending exceeded consumer spending by 3-to-1 within 18 months of ChatGPT's launch. The consumer applications are visible and exciting, but the enterprise applications are where the majority of revenue, complexity, and career opportunities exist.

Understanding the difference between enterprise and consumer GenAI is critical for three reasons. First, the engineering requirements are fundamentally different — a consumer chatbot that hallucinates occasionally is mildly annoying, but an enterprise financial analysis tool that hallucinates can trigger compliance violations worth millions. Second, the business models differ entirely — consumer apps monetize through subscriptions and advertising, while enterprise apps sell through contracts, SLAs, and integration with existing IT infrastructure. Third, most students will work on enterprise applications, where 80% of AI engineering jobs exist, yet most GenAI education focuses on consumer examples.

## What

### Consumer GenAI Applications

Consumer applications serve individual users directly. They optimize for engagement, ease of use, and broad appeal.

**Characteristics:**
- Single-user experience (no multi-tenant data isolation needed)
- High tolerance for imperfection (occasional hallucinations are acceptable)
- Monetized through subscriptions ($20/month typical) or freemium with ads
- Low integration complexity (standalone apps or browser extensions)
- Success metric: user engagement, retention, virality

**Major categories:**
1. **General-purpose assistants**: ChatGPT, Claude.ai, Gemini — open-ended conversation, writing, research
2. **Creative tools**: Midjourney, DALL-E, Stable Diffusion (images); Suno, Udio (music); Runway (video)
3. **Productivity copilots**: Grammarly, Notion AI, Otter.ai — augmenting personal workflows
4. **Education**: Khan Academy (Khanmigo), Duolingo Max — personalized tutoring
5. **Entertainment**: Character.AI, AI Dungeon — role-play and interactive fiction

### Enterprise GenAI Applications

Enterprise applications serve organizations. They optimize for accuracy, security, auditability, and integration with existing business systems.

**Characteristics:**
- Multi-tenant data isolation (each client's data must be strictly separated)
- Low tolerance for errors (hallucinations can cause regulatory, legal, or financial harm)
- Monetized through contracts ($50K-$1M+ annually), usage-based pricing, or seat licenses
- Deep integration with existing systems (ERP, CRM, HRIS, compliance platforms)
- Success metric: ROI, cost reduction, accuracy, compliance adherence

**Major categories:**
1. **Knowledge management**: Internal search, document Q&A, policy assistants (Glean, Guru)
2. **Customer service automation**: Intelligent ticket routing, draft responses, escalation (Intercom, Zendesk AI)
3. **Code development**: Enterprise Copilot deployments, code review, documentation generation (GitHub Copilot Enterprise)
4. **Legal and compliance**: Contract analysis, regulatory change monitoring, compliance reporting (Harvey, CoCounsel)
5. **Sales and marketing**: Lead scoring, personalized outreach, content generation (Jasper, Copy.ai for enterprise)
6. **Healthcare**: Clinical note summarization, diagnostic assistance, drug interaction checking (Nuance DAX, Epic AI)
7. **Financial services**: Risk analysis, fraud detection narrative generation, regulatory reporting

### Key Differences

| Dimension | Consumer | Enterprise |
|-----------|----------|------------|
| Data sensitivity | Low (personal preference data) | High (PII, financial, medical, legal) |
| Accuracy requirement | 80-90% acceptable | 95-99%+ required for many tasks |
| Deployment | Cloud SaaS | On-prem, private cloud, or hybrid |
| Customization | Minimal (prompt engineering) | Deep (fine-tuning, RAG, custom models) |
| Sales cycle | Self-serve (minutes) | Enterprise sales (3-12 months) |
| Compliance | Basic ToS | SOC 2, HIPAA, GDPR, industry-specific |
| User training | None (intuitive UX) | Extensive change management |
| Pricing | $0-20/month per user | $50K-1M+ per year per organization |

## How

Let us contrast building the same feature — a Q&A system over documents — for consumer vs. enterprise contexts.

**Consumer version (simple RAG chatbot):**

```python
from openai import OpenAI
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings

client = OpenAI()

# Simple: load docs, embed, search, answer
def consumer_qa(question: str, documents: list[str]) -> str:
    # Embed and index documents
    vectorstore = FAISS.from_texts(documents, OpenAIEmbeddings())
    relevant_docs = vectorstore.similarity_search(question, k=3)
    context = "\n".join([doc.page_content for doc in relevant_docs])

    # Generate answer
    response = client.chat.completions.create(
        model="gpt-4o-mini",  # Cheap model, good enough
        messages=[
            {"role": "system", "content": "Answer based on the context provided."},
            {"role": "user", "content": f"Context: {context}\n\nQuestion: {question}"}
        ]
    )
    return response.choices[0].message.content
```

**Enterprise version (adds security, auditability, accuracy controls):**

```python
def enterprise_qa(question: str, user_id: str, tenant_id: str) -> dict:
    # 1. Access control: user can only query their tenant's documents
    if not verify_access(user_id, tenant_id):
        raise PermissionError("Unauthorized access")

    # 2. Retrieve from tenant-isolated vector store
    vectorstore = get_tenant_vectorstore(tenant_id)  # Separate index per tenant
    relevant_docs = vectorstore.similarity_search(question, k=5)

    # 3. PII detection and redaction before sending to LLM
    context = redact_pii("\n".join([doc.page_content for doc in relevant_docs]))

    # 4. Generate with guardrails
    response = client.chat.completions.create(
        model="gpt-4o",  # Higher quality for enterprise accuracy
        messages=[
            {"role": "system", "content": ENTERPRISE_SYSTEM_PROMPT},
            {"role": "user", "content": f"Context: {context}\n\nQuestion: {question}"}
        ],
        temperature=0.1  # Low temperature for consistency
    )
    answer = response.choices[0].message.content

    # 5. Hallucination check: verify claims against source documents
    citations = verify_against_sources(answer, relevant_docs)

    # 6. Audit logging (required for compliance)
    log_query(user_id, tenant_id, question, answer, citations, relevant_docs)

    return {
        "answer": answer,
        "citations": citations,       # Source attribution
        "confidence": citations["score"],
        "sources": [doc.metadata for doc in relevant_docs]
    }
```

The consumer version is 15 lines. The enterprise version is conceptually similar but adds five critical layers: access control, tenant isolation, PII protection, hallucination verification, and audit logging. These layers typically represent 80% of the engineering effort in enterprise GenAI applications.

**Key takeaway:** Consumer and enterprise GenAI solve similar technical problems but differ in the non-functional requirements — security, accuracy, compliance, and auditability — that determine the engineering complexity and business value.
