# Lecture Notes: 49.48.7 — Analyze how next-token prediction enables multi-task capability without task-specific retraining

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893791-bb63ce81267e.png" alt="LO-22.2.7.png" />

## Core Insight

Every NLP task can be framed as a **text continuation** problem. The training data contains examples of virtually every task (translation, Q&A, summarization, code, reasoning), so a model trained on next-token prediction implicitly learns to perform all of them.

## Tasks as Text Patterns

| Task | Prompt Pattern | What the Model Continues |
|------|---------------|-------------------------|
| Translation | "English: X. French:" | French translation |
| Sentiment analysis | "Review: X. Sentiment:" | "Positive" / "Negative" |
| Summarization | "Text: [long text]. Summary:" | Condensed version |
| Code generation | "# Function to do X\ndef func(" | Function implementation |
| Question answering | "Q: [question] A:" | Answer |
| Text classification | "Categorize: [text]. Category:" | Category label |

The model does not have separate modules for each task. It recognizes text patterns from its training data and generates the appropriate continuation.

## In-Context Learning (ICL)

**Definition**: Performing a task at inference time using only the information in the prompt -- no parameter updates, no retraining.

### Three Modes

**Zero-shot** (instruction only, no examples):
```
Translate the following to German: "Good morning"
```

**One-shot** (one demonstration):
```
English: Hello -> German: Hallo
English: Good morning -> German:
```

**Few-shot** (multiple demonstrations):
```
English: Hello -> German: Hallo
English: Thank you -> German: Danke
English: Good morning -> German:
```

### How ICL Works Mechanistically
- The self-attention mechanism identifies the pattern in the demonstrations
- The model matches the new input to the demonstrated input-output mapping
- No gradients are computed; all "learning" happens in the forward pass
- Performance generally **improves** with more demonstrations (up to context window limits)

## Why Scale Matters

| Model Size | Zero-Shot Performance | Few-Shot Performance |
|-----------|----------------------|---------------------|
| <1B params | Poor on most tasks | Moderate improvement |
| 1-10B params | Moderate on common tasks | Good improvement |
| 10-70B params | Good on most tasks | Strong improvement |
| 70B+ params | Strong, including complex reasoning | Near-expert on many tasks |

### Emergent Abilities
- Some capabilities appear suddenly above a threshold model size
- Examples: multi-step arithmetic, chain-of-thought reasoning, instruction following
- Below the threshold: near-random performance
- Above the threshold: rapid improvement
- This makes it hard to predict a model's capabilities from smaller-scale experiments

## Instruction Tuning and RLHF

Base models (next-token prediction only) can do multi-task, but:
- Require carefully crafted prompts
- May produce inconsistent formats
- Often continue text instead of answering directly

Two post-training phases improve usability:

| Phase | Training Data | Effect |
|-------|-------------|--------|
| **Instruction Tuning (SFT)** | (instruction, response) pairs | Model follows instructions directly |
| **RLHF / DPO** | Human preference rankings | Model produces preferred-style outputs |

These phases do not add new capabilities -- they make existing capabilities easier to access through natural prompts.

## Code Example: Same Model, Multiple Tasks

```python
from transformers import pipeline

gen = pipeline("text-generation", model="meta-llama/Llama-3.2-1B")

prompts = {
    "translate": "English: 'The cat is sleeping.' Spanish:",
    "sentiment": "Review: 'Best purchase ever!' Sentiment:",
    "summarize": "Article: [long text here...] TL;DR:",
    "code": "# Sort a list in Python\ndef sort_list(lst):\n",
}

for task, prompt in prompts.items():
    output = gen(prompt, max_new_tokens=40, temperature=0.3)
    print(f"[{task}] {output[0]['generated_text']}")
```

**Key observation**: One model, one set of weights, zero task-specific training -- yet it handles four fundamentally different tasks through different prompts.

## Where Multi-Task Via Prompting Falls Short

- **Complex structured output**: Generating valid JSON or XML reliably requires careful prompting or constrained decoding
- **Niche domains**: Tasks not well-represented in training data (rare languages, specialized jargon) perform poorly
- **Precision-critical tasks**: When 99.9% accuracy is required, task-specific fine-tuned models often outperform prompting
- **Latency**: Using a 70B model for simple classification is overkill vs. a fine-tuned BERT

## Key Takeaways

- Next-token prediction on diverse data implicitly trains the model for every task present in that data
- **In-context learning** allows task specification through prompts at inference time -- no retraining needed
- **Few-shot** prompting improves performance by providing pattern demonstrations in the context
- **Scale** is critical: multi-task capability improves dramatically with model size, with some abilities emerging suddenly
- **Instruction tuning** makes the model's existing multi-task abilities more accessible but does not create new ones
- The model is not "doing translation" -- it is completing a text pattern that looks like a translation example from its training data
