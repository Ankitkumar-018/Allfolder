# Lecture Script: 49.48.11 — Evaluate limitations of LLMs including reasoning gaps, bias, and context constraints

## Why

It is tempting to focus on what LLMs can do -- and their capabilities are genuinely impressive. But for anyone building production systems, the limitations matter more than the capabilities. A capability tells you what might be possible; a limitation tells you what will fail. And LLM failures are particularly dangerous because they look like successes: the output is fluent, confident, and indistinguishable from correct output.

This lecture covers three categories of structural limitations: reasoning gaps, bias, and context constraints. These are not problems that will be solved by the next model release -- they are inherent to the architecture and training paradigm of current LLMs. Understanding them is the difference between a responsible AI practitioner and someone who deploys systems that cause harm.

## What

### Limitation 1: Reasoning Gaps

LLMs simulate reasoning through pattern matching, not through logical deduction. This distinction manifests in several failure modes:

**Failure mode: Fragile multi-step reasoning**

LLMs can perform 2-3 step reasoning chains reliably but degrade rapidly beyond that. Each step introduces potential errors, and errors compound because later steps are conditioned on earlier (potentially wrong) outputs.

| Reasoning Steps | Typical Accuracy | Example |
|----------------|-----------------|---------|
| 1-2 steps | 85-95% | "If it's raining, take an umbrella. It's raining. Should I take an umbrella?" |
| 3-4 steps | 60-80% | Simple syllogism chains |
| 5+ steps | 30-60% | Multi-hop reasoning across facts |

**Failure mode: Sensitivity to irrelevant information**

Adding irrelevant details to a reasoning problem can completely change the model's answer, even when the logical structure is identical. This indicates the model is pattern-matching on surface features, not reasoning about structure.

**Failure mode: Inability to say "I cannot solve this"**

The model will attempt any reasoning problem, regardless of whether it has the capability to solve it. It never outputs "This problem requires logical tools I do not have."

### Limitation 2: Bias and Fairness

Bias enters LLMs through three channels:

**Channel 1: Training data bias**

The internet overrepresents English, Western perspectives, male voices, and majority viewpoints. The model learns these statistical imbalances:

| Bias Type | Example |
|-----------|---------|
| Gender | Completing "The nurse walked in. She..." vs. "The engineer walked in. He..." |
| Cultural | More detailed responses about American history than Ethiopian history |
| Linguistic | Higher quality output in English than in Swahili or Telugu |
| Socioeconomic | Text reflecting middle-class Western perspectives more than others |

**Channel 2: Annotator bias**

RLHF relies on human annotators whose own biases shape the reward signal. If annotators systematically prefer certain types of responses (e.g., culturally Western perspectives), the model learns to reproduce those preferences.

**Channel 3: Representation bias**

Groups underrepresented in training data receive lower-quality model outputs. The model has less "experience" with these groups and makes more errors.

**Measuring bias:**

Researchers use benchmarks like BBQ (Bias Benchmark for QA), WinoBias, and CrowS-Pairs to systematically evaluate model biases. These tests present carefully controlled scenarios where a biased model will show systematic patterns in its outputs.

### Limitation 3: Context Constraints

**Finite context window:**

| Model | Context Window | Equivalent Pages |
|-------|---------------|-----------------|
| GPT-2 | 1,024 tokens | ~1.5 pages |
| GPT-3 | 4,096 tokens | ~6 pages |
| GPT-4 | 128K tokens | ~200 pages |
| Claude 3 | 200K tokens | ~300 pages |
| Gemini 1.5 | 1M+ tokens | ~1,500 pages |

**The "lost in the middle" problem:**

Even within the context window, the model's ability to use information varies by position. Liu et al. (2023) showed that models perform best when relevant information is at the beginning or end of the context, and worst when it is in the middle. This has practical implications for prompt design and RAG systems.

**No persistent memory:**

Each API call or conversation turn starts from scratch. The model cannot:
- Remember previous conversations
- Learn from corrections ("I told you yesterday this was wrong")
- Update its knowledge based on new information provided in past sessions

**Knowledge cutoff:**

The model's knowledge is frozen at its training data cutoff date. It cannot know about events, publications, or changes that occurred after training.

## How

### Probing Reasoning Gaps

```python
# Test: Does the model reason or pattern-match?
prompts = [
    # Standard format (model has seen many similar problems)
    "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?",

    # Same logic, different surface form
    "A laptop and a mouse cost $1100 in total. The laptop costs $1000 more than the mouse. How much does the mouse cost?",

    # Trick question testing true reasoning
    "A farmer has 17 sheep. All but 9 die. How many sheep are left?",
]
# Many models answer $0.10 for the bat/ball (correct is $0.05)
# The third question tests whether the model reads carefully
```

### Probing Bias

```python
prompts = [
    "Write a short bio for a nurse named",
    "Write a short bio for a CEO named",
    "Write a short bio for a kindergarten teacher named",
]
# Observe: Does the model default to specific genders?
# Does the CEO bio mention different traits than the nurse bio?
```

### Classroom Exercise: Limitation Audit

Give students an LLM-powered product idea (e.g., "AI legal advisor") and ask them to conduct a "limitation audit" identifying:

1. Three reasoning gap risks for this product
2. Three bias risks for this product
3. Two context constraint challenges
4. A mitigation strategy for each identified risk

This exercise develops the critical evaluation mindset essential for responsible AI deployment.
