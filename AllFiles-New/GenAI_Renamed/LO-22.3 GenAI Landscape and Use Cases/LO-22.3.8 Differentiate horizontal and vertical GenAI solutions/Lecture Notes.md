# Lecture Notes: 49.49.8 — Differentiate horizontal and vertical GenAI solutions

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772461089001-72a7524ef803.png" alt="LO-22.3.8.png" />

## Core Definitions

- **Horizontal GenAI**: Industry-agnostic solutions that solve general problems across many sectors (writing, coding, search, analysis)
- **Vertical GenAI**: Industry-specific solutions that solve specialized problems within a single domain (legal, healthcare, finance)

## Comparison Table

| Dimension | Horizontal | Vertical |
|-----------|------------|----------|
| **Scope** | Any industry | One industry |
| **Examples** | ChatGPT, Copilot, Grammarly | Harvey (legal), Abridge (healthcare) |
| **Data** | General web/text data | Domain-specific (legal precedents, medical literature) |
| **Pricing** | $10-50/user/month | $200-5,000/user/month |
| **TAM** | Massive (all knowledge workers) | Smaller (one industry) |
| **Competition** | Intense (10+ competitors per category) | Limited (1-3 competitors per niche) |
| **Moat** | Brand, platform, network effects | Domain data, regulation, workflow integration |
| **Sales** | Self-serve, bottom-up | Enterprise sales, 6-12 month cycles |
| **Accuracy needs** | Moderate (80-90%) | Critical (95-99%+) |
| **Regulation** | Minimal | Heavy (HIPAA, bar associations, financial regulators) |

## Horizontal Solutions: Categories and Examples

### General-Purpose Assistants
- ChatGPT (OpenAI), Claude (Anthropic), Gemini (Google)
- Broadest functionality; compete on model quality and UX
- Risk: Low moat as models become commoditized

### Productivity Copilots
- GitHub Copilot (code), Notion AI (docs), Otter.ai (meetings)
- Integrate into existing horizontal tools
- Moat: Platform integration (hard to switch once embedded in workflow)

### Creative Tools
- Midjourney, DALL-E (images), Runway (video), Suno (music)
- Serve creative professionals across industries
- Risk: Foundation model providers adding native creative features

### Content Generation
- Jasper, Copy.ai, Writer (marketing content)
- Serve marketing teams across industries
- Risk: Commoditization — every LLM can generate marketing copy

## Vertical Solutions: Categories and Examples

### Legal AI
- **Harvey**: Contract analysis, legal research, brief drafting
- **CoCounsel (Casetext)**: Legal research assistant (acquired by Thomson Reuters)
- Moat: Trained on legal precedents, court filings, bar exam performance, integration with Westlaw/LexisNexis
- Pricing: $500-2,000/user/month

### Healthcare AI
- **Abridge**: Records clinical conversations, generates structured notes for EHR
- **Nuance DAX**: Clinical documentation assistant (owned by Microsoft)
- **Viz.ai**: Medical image analysis for stroke detection
- Moat: HIPAA compliance, FDA clearance, EHR integration, clinical validation studies
- Pricing: Per-clinician or per-encounter

### Financial Services AI
- **Rogo**: Investment research and financial analysis
- **Hebbia**: Document analysis for M&A due diligence
- **Bloomberg GPT**: Financial data analysis (internal use)
- Moat: Financial data feeds, SEC compliance, integration with Bloomberg/Reuters terminals
- Pricing: $1,000-5,000/user/month

### Education AI
- **Khan Academy (Khanmigo)**: Personalized AI tutoring
- Moat: Pedagogical expertise, curriculum alignment, FERPA compliance, student safety guardrails

## Competitive Moat Analysis

### Horizontal moats (weaker, but scalable):
```
Brand recognition
  → Users default to "ChatGPT" for general tasks
Platform network effects
  → More users → more data → better model → more users
Distribution partnerships
  → Microsoft/Google bundle AI into existing products
Switching costs
  → Users invested in prompt libraries, custom GPTs
```

### Vertical moats (stronger, but narrower):
```
Proprietary training data
  → Legal corpus, medical records, financial filings
Regulatory compliance
  → FDA clearance, HIPAA BAA, SOC 2 — takes 6-18 months
Domain expert team
  → Lawyers, doctors, analysts building the product
Workflow integration
  → Connected to EHR, legal research platforms, trading systems
Industry-specific fine-tuning
  → Model trained on domain terminology and reasoning patterns
```

## The "Vertical Inside Horizontal" Pattern

Modern horizontal platforms enable vertical customization:

| Horizontal Platform | Vertical Customization Layer |
|---|---|
| OpenAI GPTs | Custom instructions + uploaded knowledge files |
| Microsoft Copilot Studio | Custom copilots with enterprise connectors |
| LangChain / LlamaIndex | RAG pipelines with domain-specific retrieval |
| Hugging Face | Fine-tuned domain models on open-source base |

This pattern asks: can a horizontal platform + customization replicate a purpose-built vertical solution? Generally:
- **Yes** for simple domain tasks (legal Q&A, medical FAQ)
- **No** for deep domain tasks (contract risk scoring, clinical decision support)

## Decision Framework

```
Should I build/buy horizontal or vertical?

Is the task generic across industries?
  YES → Horizontal (cheaper, faster to deploy)
  NO  → Continue...

Does quality require specialized training data?
  YES → Vertical (generic models underperform)
  NO  → Horizontal likely sufficient

Are there strict regulatory requirements?
  YES → Vertical (must be built for compliance from day 1)
  NO  → Horizontal likely sufficient

What is the cost of errors?
  HIGH (legal, medical, financial) → Vertical
  LOW (marketing, writing, search) → Horizontal
```

## Key Takeaways

- Horizontal solutions win on breadth, cost, and speed-to-market
- Vertical solutions win on depth, accuracy, compliance, and pricing power
- The strongest vertical moats combine proprietary data + regulatory compliance + workflow integration
- Horizontal platforms are adding vertical customization capabilities, pressuring simple vertical plays
- The most defensible vertical companies go deep on all three moat layers, not just one
