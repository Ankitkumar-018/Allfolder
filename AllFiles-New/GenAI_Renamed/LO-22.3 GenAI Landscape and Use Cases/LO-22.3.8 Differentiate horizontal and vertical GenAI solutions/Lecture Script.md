# Lecture Script: 49.49.8 — Differentiate horizontal and vertical GenAI solutions

## Why

The GenAI startup landscape is crowded — over 5,000 AI startups launched between 2023 and 2025. Yet their business models cluster into two fundamentally different strategies: horizontal and vertical. Understanding this distinction is not academic taxonomy — it determines product strategy, competitive moat, pricing power, and long-term viability.

Consider two companies, both building AI writing tools. Company A builds a general-purpose writing assistant that works for any industry — marketing copy, legal memos, technical documentation, creative fiction. Company B builds a writing tool exclusively for radiologists, trained on millions of radiology reports, integrated with PACS imaging systems, and compliant with HIPAA. Company A (horizontal) will compete with ChatGPT, Claude, and every other general-purpose AI on price and features. Company B (vertical) has almost no direct competitors and can charge 50x more per user because it solves a specific, high-value problem with domain expertise that general tools cannot match.

This lecture equips students to analyze GenAI products through the horizontal/vertical lens — both for building companies and for making procurement decisions.

## What

### Horizontal GenAI Solutions

Horizontal solutions serve a broad function across many industries. They are industry-agnostic tools that solve general problems.

**Defining characteristics:**
- Applicable to any industry or domain
- General-purpose functionality (writing, coding, analysis, search)
- Compete on breadth, ease of use, and platform economics
- Typically lower price per user but massive addressable market
- Moat comes from data network effects, platform lock-in, and brand

**Examples:**

| Company | Function | Industries Served |
|---------|----------|-------------------|
| ChatGPT / Claude | General-purpose assistant | All |
| GitHub Copilot | Code generation | All software development |
| Jasper | Marketing content | All marketing teams |
| Notion AI | Knowledge management | All knowledge workers |
| Grammarly | Writing quality | All writers |
| Otter.ai | Meeting transcription | All teams |

**Strengths:** Massive total addressable market (TAM). Network effects from large user bases. Economies of scale in model training and serving.

**Weaknesses:** Intense competition (every horizontal category has 10+ competitors). Vulnerable to being commoditized by foundation model providers (OpenAI can launch a competing feature overnight). Limited pricing power — users compare against free alternatives.

### Vertical GenAI Solutions

Vertical solutions serve a specific industry with deep domain expertise. They solve industry-specific problems that horizontal tools cannot address.

**Defining characteristics:**
- Built for one industry or narrow domain
- Deep integration with industry-specific data sources, workflows, and regulations
- Fine-tuned on domain-specific data (legal precedents, medical literature, financial regulations)
- Higher price per user but smaller addressable market
- Moat comes from domain expertise, proprietary data, regulatory compliance, and workflow integration

**Examples:**

| Company | Industry | Specific Function |
|---------|----------|-------------------|
| Harvey | Legal | Contract analysis, legal research, brief drafting |
| Abridge | Healthcare | Clinical conversation summarization for EHR |
| Viz.ai | Radiology | Medical image analysis and stroke detection |
| Rogo | Finance | Investment research and analysis |
| Casetext (CoCounsel) | Legal | Legal research assistant |
| Paige.AI | Pathology | Cancer diagnosis from tissue slides |
| Hebbia | Finance | Document analysis for due diligence |

**Strengths:** Deep domain moat — a general-purpose LLM cannot replicate years of domain-specific fine-tuning, data partnerships, and workflow integration. Higher pricing power ($500-5,000/user/month vs. $20-50 for horizontal). Less competition. Stronger customer retention (switching costs are high when the tool is embedded in clinical or legal workflows).

**Weaknesses:** Smaller TAM (limited to one industry). Slower growth (enterprise sales cycles in regulated industries are 6-12 months). Expensive to build (requires domain experts, compliance certifications, proprietary datasets).

### The Competitive Dynamics

```
VERTICAL advantage increases when:
  ├── Industry has strict regulations (legal, healthcare, finance)
  ├── Domain-specific data is critical for quality
  ├── Workflow integration matters (EHR, legal research platforms)
  └── Errors have high consequences (medical, legal, financial)

HORIZONTAL advantage increases when:
  ├── Task is generic (writing, coding, search, summarization)
  ├── No domain-specific data needed
  ├── User base is diverse and cross-industry
  └── Speed-to-market matters more than depth
```

### The "Vertical Inside Horizontal" Pattern

A third pattern is emerging: horizontal platforms that enable vertical customization. Examples:
- **OpenAI GPTs**: Users create domain-specific assistants on the ChatGPT platform
- **Microsoft Copilot Studio**: Build industry-specific copilots on top of Azure AI
- **LangChain / LlamaIndex**: Frameworks for building domain-specific RAG applications

This pattern lets horizontal platforms capture vertical value without building vertical expertise themselves.

## How

To illustrate the difference concretely, consider building a legal document review system:

**Horizontal approach (generic RAG):**

```python
# Generic document Q&A — works for any domain
def horizontal_doc_qa(question, documents):
    context = retrieve_relevant_chunks(documents, question)
    return llm.generate(f"Answer based on context:\n{context}\n\nQ: {question}")
```

**Vertical approach (legal-specific):**

```python
# Legal-specific document review — built for one domain
def vertical_legal_review(clause, contract_type, jurisdiction):
    # 1. Legal-specific retrieval from curated precedent database
    precedents = legal_db.search(
        clause_type=clause.category,
        jurisdiction=jurisdiction,
        contract_type=contract_type
    )

    # 2. Fine-tuned legal model with domain vocabulary
    analysis = legal_llm.analyze(
        clause=clause.text,
        precedents=precedents,
        jurisdiction_rules=get_jurisdiction_rules(jurisdiction),
        risk_framework=LEGAL_RISK_TAXONOMY
    )

    # 3. Industry-specific output format
    return {
        "risk_level": analysis.risk_score,        # Legal risk taxonomy
        "standard_deviation": analysis.market_std, # vs. market-standard clauses
        "suggested_redline": analysis.revision,    # Specific language changes
        "precedent_citations": analysis.citations,  # Legal citation format
        "jurisdiction_flags": analysis.compliance   # Jurisdiction-specific issues
    }
```

The vertical version has three layers that a horizontal tool cannot replicate without years of domain investment: (1) curated legal precedent database, (2) fine-tuned model with legal reasoning patterns, and (3) industry-standard output formats. These layers constitute the competitive moat.

**Decision framework for students evaluating GenAI products:**
1. Is the problem generic or domain-specific?
2. Does quality depend on specialized data?
3. Are there regulatory requirements?
4. What is the consequence of errors?
5. How deeply must the tool integrate with domain workflows?

If answers lean toward specialized, regulated, high-stakes, and deeply integrated — the vertical approach wins. If answers lean toward generic, general data, low regulation, and standalone — the horizontal approach is more efficient.
