# Lecture Script: 49.48.9 — Critically assess why LLMs generate fluent yet sometimes incorrect outputs

## Why

Every semester, students start using LLMs with one of two extreme views: either "it is always right because it sounds so confident" or "it is just a random text generator." Both are wrong. The truth is more nuanced and more important: LLMs produce text that is **almost always fluent** and **usually correct** but with no reliable way to distinguish correct from incorrect output based on surface characteristics alone.

This lecture addresses the most practically important question about LLMs: why does a model that generates beautiful, well-structured, authoritative-sounding text sometimes produce content that is dead wrong? Understanding the answer will make you a better prompt engineer, a better evaluator of LLM output, and a more responsible builder of AI-powered systems.

## What

### The Two Optimization Targets: Fluency vs. Accuracy

The next-token prediction objective simultaneously trains two capabilities:

1. **Linguistic competence** (fluency): Grammar, syntax, coherence, style, tone, discourse structure
2. **World knowledge** (accuracy): Facts, relationships, logical rules, temporal information

These two capabilities are learned at very different rates and with very different reliability:

| Property | Fluency | Accuracy |
|----------|---------|----------|
| Signal in training data | Every sentence teaches grammar | Only specific sentences teach specific facts |
| Redundancy | Grammar rules appear billions of times | A specific fact may appear dozens of times |
| Consistency in data | Grammar is highly consistent | Facts may be contradicted across sources |
| Model size needed | Small models achieve near-perfect fluency | Even the largest models make factual errors |
| Verification during generation | Self-consistent by construction | No verification mechanism |

### Five Mechanisms Behind Fluent-but-Incorrect Output

**Mechanism 1: Statistical Approximation of Knowledge**

The model stores knowledge as distributed patterns across billions of parameters, not as a lookup table. When asked "In what year was the Treaty of Tordesillas signed?" the model does not look up "Treaty of Tordesillas -> 1494." It generates the most probable year token given the context, based on patterns learned from passages that mentioned this treaty. If the model's training data mentioned 1494 in 80% of relevant passages and 1493 in 20%, the model will usually output 1494 -- but it might output 1493, and it has no way to know which is correct.

**Mechanism 2: Exposure Bias and Error Accumulation**

During training, the model always sees correct previous tokens (teacher forcing). During inference, it sees its own previous outputs, which may be wrong. If the model makes one incorrect statement early in a response, all subsequent text is conditioned on that error. The model continues to generate fluent text that is internally consistent with the error but factually wrong.

**Mechanism 3: The Reversal Curse**

Research has demonstrated that LLMs trained on "A is B" cannot reliably answer "B is what?" For example, a model trained on text stating "Tom Cruise's mother is Mary Lee Pfeiffer" may fail to answer "Who is Mary Lee Pfeiffer's son?" This shows that knowledge is stored directionally, not relationally -- explaining why models can be correct on one framing of a question and wrong on another.

**Mechanism 4: Confidence Without Calibration**

LLMs do not have a reliable internal uncertainty signal. The model generates tokens with probabilities, but high-probability tokens can still be wrong (the most statistically likely continuation is not always the true one). Users cannot tell from the output text whether the model is "confident" or "guessing" because the fluency is identical in both cases.

**Mechanism 5: Sycophancy from Alignment Training**

RLHF and instruction tuning teach the model to be helpful and responsive. This creates pressure to always produce an answer, even when the model lacks sufficient information. The aligned model says "The answer is X" rather than "I am not certain" because human raters during RLHF training preferred confident, specific answers.

### The Competence-Performance Distinction

Linguist Noam Chomsky distinguished between **competence** (knowledge of language rules) and **performance** (actual language use, which may contain errors). For LLMs, the distinction is inverted:

- LLMs have near-perfect **performance** (fluent, grammatical, well-structured output)
- LLMs have unreliable **competence** (inconsistent factual knowledge, fragile reasoning)

This inversion is why LLM outputs are so deceptive: the performance is so polished that users assume the competence must be equally strong.

## How

### Demonstration: Probing the Fluency-Accuracy Gap

```python
from transformers import pipeline

gen = pipeline("text-generation", model="meta-llama/Llama-3.2-1B")

# Fluency will be perfect for all of these;
# accuracy varies dramatically

probes = [
    # Easy: well-represented in training data
    "The chemical formula for water is",
    # Medium: specific but verifiable
    "The population of Iceland in 2020 was approximately",
    # Hard: requires precise knowledge
    "The 17th digit of pi is",
    # Trap: sounds reasonable but has a definitive answer
    "The tallest building in the world in 1990 was",
]

for probe in probes:
    result = gen(probe, max_new_tokens=20, temperature=0.3)
    print(f"Probe: {probe}")
    print(f"Output: {result[0]['generated_text']}\n")
```

### Classroom Exercise: The Confidence Calibration Test

Give students 10 LLM outputs -- 5 correct and 5 incorrect. All are equally fluent. Ask them to identify which are correct. Typically, students achieve only 55-65% accuracy, barely above chance. This demonstrates the fluency-accuracy gap experientially and motivates the need for external verification.

### Key Discussion Question

"If you cannot distinguish correct from incorrect LLM output based on how it reads, what systems and processes must you put in place to use LLMs safely?" Guide students toward: external fact-checking, RAG, human review, uncertainty estimation, and domain-specific guardrails.
