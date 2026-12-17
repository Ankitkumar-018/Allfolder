# Lecture Notes: 49.49.11 — Determine appropriate vs inappropriate use cases for Generative AI systems

## The Core Principle

GenAI is a probabilistic text generator, not an oracle. It produces plausible outputs, not guaranteed-correct outputs. Use case appropriateness depends on whether "plausible but potentially wrong" is acceptable for the given context.

## The Five-Dimension Evaluation Framework

### Dimension 1: Consequence of Error

| Level | Description | GenAI Appropriate? | Examples |
|---|---|---|---|
| Negligible | No meaningful impact | Yes, fully | Brainstorming ideas, generating draft slogans |
| Inconvenient | Fixable, minor friction | Yes, with optional review | Email drafts, meeting summaries |
| Costly | Financial or time loss | Only with human review | Financial reports, project estimates |
| Liable | Legal or regulatory exposure | Only as augmentation | Legal filings, regulatory submissions |
| Lethal | Risk to human life | No (AI assists, human decides) | Medical diagnosis, safety systems |

### Dimension 2: Output Verifiability

- **Easily verifiable**: Run the code, check the math, verify against source
  - GenAI appropriate with verification step
- **Difficult to verify**: Complex reasoning, subtle factual claims, nuanced analysis
  - GenAI appropriate only with expert review
- **Practically unverifiable**: Mass automated outputs, real-time autonomous decisions
  - Highest risk; avoid GenAI or implement statistical monitoring

### Dimension 3: Determinism Requirement

| Requirement | Best Tool | Example |
|---|---|---|
| Exact numerical result | Calculator / spreadsheet | Interest calculation, tax computation |
| Logical proof | Symbolic solver | Mathematical verification, formal logic |
| Pattern-based extraction | Regex / parser | Extracting dates, emails, phone numbers from structured text |
| Language understanding | GenAI (LLM) | Summarization, translation, creative writing |
| Tabular data classification | Traditional ML (XGBoost, etc.) | Fraud detection on transaction data |

**Rule: If deterministic correctness is required, use deterministic tools. Use GenAI for language-native tasks.**

### Dimension 4: Bias Sensitivity

- **Low impact**: Content generation, coding assistance
- **Medium impact**: Customer service routing, content recommendations
  - Monitor for disparate treatment; regular bias audits
- **High impact**: Hiring, lending, criminal justice, healthcare access
  - GenAI should not be sole decision-maker
  - Requires fairness audits, demographic parity testing, human override

### Dimension 5: Simpler Alternative

**Always prefer simpler tools when they work:**

| Task | GenAI? | Better Alternative | Why |
|---|---|---|---|
| "What is 15% of $3,450?" | No | Calculator: $517.50 | 100% accurate, instant, free |
| "Extract all emails from this page" | No | Regex: `\b[\w.]+@[\w.]+\.\w+\b` | Deterministic, no API cost |
| "Is this number prime?" | No | `sympy.isprime(n)` | Mathematically correct |
| "Summarize this 50-page report" | Yes | No simpler tool can do this | Requires language understanding |
| "Draft a response to this complaint" | Yes | Templates are too rigid | Requires contextual generation |

## Use Case Classification

### GREEN (Appropriate)

- **Content drafting** with human review
  - Marketing copy, blog posts, social media, emails
  - Low error consequence, easily reviewable
- **Code generation** with developer review
  - Boilerplate, test cases, documentation
  - Developer verifies by reading and testing
- **Summarization** with source available
  - Meeting notes, document summaries, research briefings
  - Reader can check against original
- **Brainstorming and ideation**
  - Generate product names, explore concepts, creative exploration
  - "Wrong" answers are valuable as creative stimuli
- **Translation** with bilingual review
  - First-pass translation, then human refinement
- **Data reformatting**
  - JSON to CSV, unstructured to structured
  - Output is verifiable against input

### YELLOW (Proceed with Caution)

- **Customer-facing chatbots**: Hallucination risk, brand damage
  - Mitigation: RAG + confidence thresholds + escalation paths
- **Research assistance**: Must verify all facts and citations
  - Mitigation: Citation verification against authoritative databases
- **Educational content**: Risk of teaching incorrect information
  - Mitigation: Expert review before student exposure
- **Resume screening**: Bias amplification risk
  - Mitigation: Fairness audits, human final decision, bias monitoring

### RED (Inappropriate)

- **Autonomous medical decisions** (without physician)
- **Legal judgment** (sentencing, custody, bail)
- **Safety-critical control** (aviation, nuclear, autonomous vehicles)
- **Autonomous financial trading** (without circuit breakers)
- **Deception** (deepfakes, impersonation, disinformation)
- **Sole decision-maker for protected class outcomes** (hiring, lending, housing)

## Real-World Failure Cases

| Case | What Went Wrong | Root Cause |
|---|---|---|
| Mata v. Avianca (2023) | Lawyer cited 6 nonexistent cases | Used ChatGPT for citations without verification |
| Air Canada chatbot (2024) | Chatbot promised refund policy that did not exist | Deployed customer-facing without hallucination guardrails |
| Amazon AI recruiting tool (2018) | Resume screener penalized women | Trained on historical hiring data reflecting bias |
| COMPAS recidivism (ongoing) | Higher false positive rate for Black defendants | Bias in training data and features |

## Decision Checklist

Before deploying GenAI for any use case, answer:

- [ ] What happens when the AI is wrong? (If answer is "something dangerous/illegal/irreversible" => add human review)
- [ ] Does a simpler, deterministic tool exist? (If yes => use it instead)
- [ ] Is there a human in the loop for consequential outputs? (If no and stakes are high => add one)
- [ ] Could outputs amplify bias against protected groups? (If yes => conduct fairness audit)
- [ ] Can the output be verified? (If no => limit deployment scope or add monitoring)
- [ ] Is the organization prepared for AI errors? (Error handling, fallback procedures, incident response)

## Key Takeaways

- GenAI is appropriate for language-native tasks with manageable error consequences and human review
- GenAI is inappropriate as a sole decision-maker for high-stakes outcomes without human oversight
- When a simpler tool can do the job, use the simpler tool
- The most common mistake is applying GenAI where it is impressive but unreliable, rather than where it is reliable and useful
- Adding a human in the loop transforms many "red" use cases into "yellow" ones
