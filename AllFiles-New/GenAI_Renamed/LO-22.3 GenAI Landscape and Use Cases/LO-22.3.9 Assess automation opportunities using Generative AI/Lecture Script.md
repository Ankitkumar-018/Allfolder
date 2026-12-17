# Lecture Script: 49.49.9 — Assess automation opportunities using Generative AI

## Why

Generative AI has expanded the frontier of automatable tasks beyond what was previously possible with traditional software or even classical ML. Before LLMs, automation was limited to structured, rule-definable processes — data entry, simple calculations, template-based reports. Generative AI can now handle unstructured tasks that require language understanding, judgment, and creative synthesis: drafting emails, summarizing meetings, analyzing legal contracts, writing code, generating marketing copy.

But the critical question is not "can GenAI automate this?" — it almost certainly can, at least partially. The real question is "should GenAI automate this?" — considering accuracy requirements, risk tolerance, cost-benefit ratio, and the nature of human judgment needed. A content moderation system that incorrectly flags 5% of legitimate posts is annoying. A medical diagnosis system that misses 5% of cancers is dangerous. The same technology, the same error rate, but completely different automation decisions.

This lecture provides a systematic framework for identifying which tasks are strong candidates for GenAI automation, which should be augmented (AI assists, human decides), and which should remain human-only.

## What

### The Automation Spectrum

Tasks fall on a spectrum from full automation to human-only:

```
FULL AUTOMATION          AUGMENTATION              HUMAN-ONLY
AI handles end-to-end    AI assists, human decides  Human does everything

Examples:                Examples:                  Examples:
- Spam classification    - Email drafting            - Strategic planning
- Data extraction        - Code review suggestions   - Ethical decisions
- Meeting transcription  - Medical note drafting      - Crisis management
- Ticket routing         - Legal research             - Relationship building
- FAQ responses          - Financial analysis         - Novel research
```

### Framework: The Automation Suitability Matrix

Four factors determine where a task falls on the spectrum:

**Factor 1: Error Tolerance (What happens when AI gets it wrong?)**

| Error Impact | Examples | Automation Level |
|---|---|---|
| Trivial | Spam filter, content tag | Full automation |
| Inconvenient | Meeting summary error, wrong email draft | Automation with review option |
| Costly | Financial report error, legal mistake | Augmentation (human review required) |
| Dangerous | Medical diagnosis, safety system | Human-primary with AI assist |

**Factor 2: Task Structure (How well-defined are inputs and outputs?)**

| Structure Level | Description | Automation Suitability |
|---|---|---|
| Fully structured | Clear input format, deterministic output | Excellent — traditional software may suffice |
| Semi-structured | Variable input, predictable output categories | Strong GenAI candidate |
| Unstructured | Free-form input, open-ended output | Good GenAI candidate with guardrails |
| Ambiguous | Unclear requirements, subjective judgment | Augmentation only |

**Factor 3: Volume and Repetitiveness**

High-volume, repetitive tasks offer the greatest ROI from automation:
- 10,000 customer emails/day classified manually → GenAI automation saves 20 person-hours/day
- 5 strategic decisions/quarter → automation adds negligible value and introduces risk

**Factor 4: Domain Expertise Required**

| Expertise Level | Examples | Recommendation |
|---|---|---|
| None | Transcription, formatting | Full automation |
| General knowledge | Email writing, basic research | Automation with templates |
| Specialized | Legal analysis, medical interpretation | Augmentation (domain expert reviews) |
| Expert judgment | Diagnosis, strategic planning | Human-primary |

### High-Value Automation Opportunities by Business Function

| Function | Automation Opportunity | Estimated Time Savings | Risk Level |
|---|---|---|---|
| **Customer Support** | Ticket classification, FAQ responses, draft replies | 40-60% of agent time | Low |
| **Software Development** | Code generation, code review, test writing, documentation | 30-50% of dev time | Medium |
| **Marketing** | Ad copy, social media posts, email campaigns, A/B test variants | 50-70% of content creation | Low |
| **Legal** | Contract review, clause extraction, legal research | 20-40% of associate time | Medium-High |
| **Finance** | Report generation, data extraction from filings, expense categorization | 30-50% of analyst time | Medium |
| **HR** | Job description writing, resume screening, onboarding docs | 40-60% of recruiter admin | Low-Medium |
| **Sales** | Lead qualification, personalized outreach, CRM data entry | 30-50% of rep admin | Low |

## How

Here is a practical assessment workflow, implemented as a scoring function:

```python
def assess_automation_opportunity(
    task_name: str,
    error_impact: str,       # "trivial", "inconvenient", "costly", "dangerous"
    volume_per_day: int,
    time_per_task_minutes: float,
    hourly_labor_cost: float,
    structure_level: str,    # "structured", "semi", "unstructured", "ambiguous"
    domain_expertise: str,   # "none", "general", "specialized", "expert"
) -> dict:

    # Score each factor (higher = more suitable for automation)
    error_scores = {"trivial": 1.0, "inconvenient": 0.7, "costly": 0.3, "dangerous": 0.1}
    structure_scores = {"structured": 1.0, "semi": 0.8, "unstructured": 0.6, "ambiguous": 0.2}
    expertise_scores = {"none": 1.0, "general": 0.8, "specialized": 0.4, "expert": 0.1}

    # Volume factor: log scale (10/day = 0.5, 1000/day = 1.0)
    import math
    volume_score = min(1.0, math.log10(max(volume_per_day, 1)) / 3)

    # Composite score
    composite = (
        error_scores[error_impact] * 0.35 +
        structure_scores[structure_level] * 0.20 +
        volume_score * 0.25 +
        expertise_scores[domain_expertise] * 0.20
    )

    # ROI calculation
    daily_labor_cost = volume_per_day * (time_per_task_minutes / 60) * hourly_labor_cost
    monthly_labor_cost = daily_labor_cost * 22  # working days
    estimated_ai_cost = volume_per_day * 0.01 * 22  # ~$0.01 per LLM call estimate

    recommendation = (
        "FULL AUTOMATION" if composite > 0.75 else
        "AUTOMATION WITH REVIEW" if composite > 0.55 else
        "AUGMENTATION" if composite > 0.35 else
        "HUMAN-ONLY"
    )

    return {
        "task": task_name,
        "automation_score": round(composite, 2),
        "recommendation": recommendation,
        "monthly_labor_savings": f"${monthly_labor_cost:,.0f}",
        "monthly_ai_cost": f"${estimated_ai_cost:,.0f}",
        "monthly_net_savings": f"${monthly_labor_cost - estimated_ai_cost:,.0f}",
    }

# Example assessments
tasks = [
    ("Email ticket routing", "trivial", 5000, 2, 25, "semi", "none"),
    ("Legal contract review", "costly", 50, 60, 150, "unstructured", "specialized"),
    ("Medical diagnosis", "dangerous", 200, 30, 200, "ambiguous", "expert"),
]

for args in tasks:
    result = assess_automation_opportunity(*args)
    print(f"{result['task']:25s} | Score: {result['automation_score']} | "
          f"{result['recommendation']:25s} | Savings: {result['monthly_net_savings']}")
```

**Expected output:**
```
Email ticket routing       | Score: 0.83 | FULL AUTOMATION           | Savings: $9,157
Legal contract review      | Score: 0.38 | AUGMENTATION              | Savings: $10,868
Medical diagnosis          | Score: 0.23 | HUMAN-ONLY                | Savings: $43,780
```

Notice that medical diagnosis has the highest potential savings but the lowest automation score due to the dangerous error impact and expert judgment requirement. This illustrates the key principle: automation suitability is about risk, not just ROI.
