# Lecture Notes: 49.49.9 — Assess automation opportunities using Generative AI

## 1. The Automation Opportunity Framework

Assessing GenAI automation opportunities requires a structured framework rather than ad hoc evaluation. The following matrix helps organizations identify and prioritize automation candidates.

### Task Assessment Matrix

| Dimension | High Automation Fit | Low Automation Fit |
|-----------|-------------------|-------------------|
| Volume | >100 instances/day | <10 instances/week |
| Repetitiveness | Same task structure | Unique each time |
| Error consequence | Low to moderate | Life/safety/legal critical |
| Current cost | High (many labor hours) | Low (already efficient) |
| Data availability | Training/eval data exists | No historical examples |
| Output format | Structured/predictable | Free-form/creative |

Tasks scoring "high fit" on most dimensions are strong automation candidates. Tasks scoring "low fit" on multiple dimensions, especially error consequence, require additional guardrails or may not be suitable for full automation.

## 2. Categories of GenAI Automation

### 2.1 Content Generation Automation

**What it automates:** First-draft creation for marketing copy, blog posts, product descriptions, email campaigns, social media content, and technical documentation.

**Typical workflow:**
1. Human defines parameters (topic, tone, audience, length, key messages).
2. LLM generates first draft.
3. Human reviews, edits, and approves.
4. Published content goes through standard editorial workflow.

**Measured impact:**
- McKinsey (2023): Content creation tasks show 40-60% time savings.
- HubSpot (2024): Marketing teams using AI drafting tools produce 3x more content with the same headcount.

**Limitations:** Brand voice consistency requires fine-tuning or detailed prompting. Factual claims must be verified. Creative originality can be limited.

### 2.2 Document Processing Automation

**What it automates:** Information extraction from unstructured documents (contracts, invoices, medical records, legal filings, insurance claims).

**Typical pipeline:**
```
Document Input --> OCR (if scanned) --> LLM Extraction --> Structured Output
                                              |
                                    Confidence Score
                                              |
                              High: Auto-approve    Low: Human Review
```

**Measured impact:**
- JPMorgan's COiN system: Contract analysis that took 360,000 hours of lawyer time per year now completes in seconds.
- Healthcare: Clinical note processing reduced from 15 minutes to 2 minutes per encounter.

**Key technical decisions:**
- **Extraction prompting strategy:** Use structured output formats (JSON) with explicit field definitions.
- **Confidence calibration:** Run extraction multiple times and measure agreement across runs.
- **Fallback handling:** Define clear rules for when extraction fails (missing fields, inconsistent formats).

### 2.3 Code Generation Automation

**What it automates:** Code completion, test generation, code review, documentation, bug fixing, and code migration.

**Impact data:**
- GitHub (2024): Copilot users complete tasks 55% faster and accept 30% of suggestions.
- Google (2024): Internal AI code completion saves engineers an average of 6% of coding time (which at Google's scale is millions of engineering hours per year).

**Automation levels:**
- **Level 1 (Suggestion):** AI suggests completions; human accepts/rejects. Current mainstream.
- **Level 2 (Generation):** AI generates complete functions/files from natural language descriptions. Human reviews.
- **Level 3 (Autonomous):** AI plans and implements features end-to-end, running tests and iterating. Emerging (Devin, Claude Code, Cursor Agent).

### 2.4 Customer Interaction Automation

**What it automates:** Customer support ticket responses, FAQ answering, appointment scheduling, order tracking, and initial triage/routing.

**Architecture pattern:**
```
Customer Query --> Intent Classification --> Knowledge Base Retrieval
                                                    |
                                            LLM Response Generation
                                                    |
                                    Confidence Check --> High: Send to customer
                                                    --> Low: Route to human agent
```

**Measured impact:**
- Klarna (2024): AI assistant handles 2.3M conversations/month, equivalent to 700 FTEs.
- Intercom: AI resolution rate of 50-70% for tier-1 support tickets without human intervention.

### 2.5 Data Analysis and Insight Generation

**What it automates:** Summarizing data trends, generating narrative reports from dashboards, analyzing customer feedback at scale, and competitive intelligence synthesis.

**Example:** A retail company receives 50,000 customer reviews per month. An LLM automatically categorizes sentiment, extracts themes (pricing concerns, quality issues, delivery problems), quantifies each theme's prevalence, and generates a weekly executive summary with actionable insights.

## 3. ROI Calculation Framework

For each automation candidate, calculate:

**Annual automation value = (Hours saved per task) x (Tasks per year) x (Fully loaded hourly cost of human performing the task)**

**Annual automation cost = Software licensing + Infrastructure + Integration engineering + Ongoing maintenance + Human review overhead**

**Net annual value = Annual automation value - Annual automation cost**

**Example calculation:**
- Task: Invoice data extraction.
- Hours saved per task: 0.2 hours (from 15 minutes manual to 3 minutes review).
- Tasks per year: 200,000 invoices.
- Hourly cost of data entry staff: $35/hour.
- Annual automation value: 0.2 x 200,000 x $35 = $1,400,000.
- Annual automation cost: $250,000 (software + infrastructure + engineering).
- Net annual value: $1,150,000.
- ROI: 460%.

## 4. Agentic AI and Workflow Automation

Agentic AI represents the evolution from single-task automation to multi-step workflow automation. An agentic system:

1. **Receives a high-level goal** ("Research the competitive landscape for our new product and prepare a briefing document").
2. **Plans the steps** (identify competitors, gather data sources, analyze positioning, draft the document).
3. **Executes each step** using tools (web search, database queries, document generation).
4. **Evaluates its own output** and iterates if quality is insufficient.
5. **Delivers the final result** to the human for review.

**Current maturity:** Agentic systems are functional for well-defined workflows (research tasks, data pipelines, testing procedures) but not yet reliable for open-ended or high-stakes autonomous work. The failure mode is cascading errors: a mistake in step 2 propagates through all subsequent steps.

**Governance requirements:** Organizations deploying agentic AI need clear policies on what actions the agent can take autonomously versus what requires human approval, logging and audit trails for all agent actions, rollback capabilities when agent actions cause problems, and defined escalation paths when the agent encounters situations outside its competence.

## 5. Common Pitfalls in GenAI Automation

- **Automating the wrong tasks:** Starting with high-stakes, complex tasks instead of high-volume, low-risk tasks.
- **Ignoring the human-in-the-loop cost:** A task that saves 10 minutes of generation but requires 8 minutes of review saves only 2 minutes.
- **Overestimating accuracy:** LLMs are not 100% accurate. Automation design must account for error rates.
- **Neglecting change management:** Employees may resist automation if they perceive it as threatening their roles rather than augmenting their capabilities.
- **Single-task thinking:** The largest ROI often comes from automating an entire workflow, not just one step.
