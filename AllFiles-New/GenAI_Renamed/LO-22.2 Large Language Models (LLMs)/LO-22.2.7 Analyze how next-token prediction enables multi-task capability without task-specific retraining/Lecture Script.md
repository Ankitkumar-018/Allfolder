# Lecture Script: 49.48.7 — Analyze how next-token prediction enables multi-task capability without task-specific retraining

## Why

Here is a question that should surprise you: GPT-4 was never trained to translate. It was never trained to summarize. It was never trained to write code. It was trained to predict the next token. Yet it can do all of these things -- often at near-expert level. How is this possible?

This is not a rhetorical question. Understanding the mechanism is critical because it determines how you design prompts, when you choose to fine-tune versus prompt-engineer, and how you diagnose failures. If you think of the LLM as a collection of task-specific modules, you will make poor design decisions. If you understand it as a universal next-token predictor that can be *steered* into task-specific behavior through context, you will build much more effective systems.

## What

### The Core Insight: Tasks Are Text Patterns

The key realization from GPT-2 and GPT-3 is that virtually every NLP task can be expressed as a text continuation problem:

| Task | Prompt Format | Model Continues With |
|------|--------------|---------------------|
| Translation | "English: Hello. French:" | " Bonjour" |
| Sentiment | "Review: Great product! Sentiment:" | " Positive" |
| Summarization | "Article: [long text]. TL;DR:" | Summary text |
| Code generation | "# Function to sort a list\ndef sort_list(" | Function body |
| Question answering | "Q: What is the capital of France? A:" | " Paris" |
| Classification | "Text: [input]. Category:" | Category label |

The training data naturally contains all of these patterns. The internet includes translation examples (bilingual pages), sentiment-labeled reviews, article summaries, code with comments, Q&A forums, and categorized documents. By learning to predict the next token across this diverse corpus, the model implicitly learns the input-output mapping for every task that appears in the data.

### In-Context Learning

**In-context learning (ICL)** is the mechanism by which LLMs perform new tasks at inference time without any parameter updates. The task is specified through the prompt -- either by instruction (zero-shot) or by demonstration (few-shot).

**Zero-shot ICL:**
```
Classify the following movie review as positive or negative.
Review: "The cinematography was breathtaking but the plot was predictable."
Classification:
```

**Few-shot ICL:**
```
Review: "Loved every minute!" -> Positive
Review: "Complete waste of time." -> Negative
Review: "The cinematography was breathtaking but the plot was predictable." ->
```

The model identifies the pattern from the demonstrations and applies it to the new example. Crucially, no gradient updates occur -- the model's parameters are frozen. The "learning" happens entirely within the forward pass, through the self-attention mechanism that can dynamically weight different parts of the context.

### Why Scale Unlocks Multi-Task Behavior

Smaller language models (e.g., GPT-2 with 1.5B parameters) can perform some tasks through prompting but fail at many others. Larger models (GPT-3 175B, Llama 3 70B) succeed at a much wider range. Why?

1. **Capacity**: Larger models have more parameters to store the diverse patterns present in the training data.
2. **Emergent abilities**: Certain capabilities (multi-step reasoning, analogy-making, following complex instructions) appear only above certain model sizes. Below the threshold, performance is near-random; above it, performance jumps dramatically.
3. **Richer representations**: Larger models build more nuanced internal representations that capture task structure, not just surface patterns.

The scaling laws discussed in earlier lectures predict smooth improvement in perplexity, but multi-task capability often emerges in a more discontinuous fashion -- a phenomenon called **emergence** in the scaling literature.

### The Role of Instruction Tuning and RLHF

Base LLMs (trained only on next-token prediction) can perform tasks through prompting, but they often require carefully crafted prompts and produce inconsistent output formats. Two additional training phases dramatically improve multi-task usability:

1. **Instruction tuning (SFT)**: Fine-tune on a dataset of (instruction, response) pairs. This teaches the model to follow instructions rather than just continue text.
2. **RLHF / DPO**: Use human preference data to further align the model's outputs with user expectations.

These phases do not add new capabilities -- the base model already has them. They make existing capabilities more accessible and reliable. A base model might bury the answer to a question inside a long continuation; an instruction-tuned model produces a direct, well-formatted answer.

## How

### Hands-On: Multi-Task Prompting

```python
from transformers import pipeline

generator = pipeline("text-generation", model="meta-llama/Llama-3.2-1B")

# Same model, four different tasks via different prompts
tasks = {
    "translation": "Translate English to Spanish: 'The book is on the table.' ->",
    "sentiment": "Text: 'Absolutely terrible experience.' Sentiment:",
    "code": "# Python function to compute factorial\ndef factorial(n):\n",
    "math": "Question: What is 15% of 200? Answer:",
}

for task_name, prompt in tasks.items():
    result = generator(prompt, max_new_tokens=50, temperature=0.3)
    print(f"\n[{task_name}]")
    print(result[0]["generated_text"])
```

### Demonstrating Few-Shot Improvement

```python
# Zero-shot
zero_shot = "Classify: 'The battery life is excellent' -> "

# Few-shot (3 examples)
few_shot = """Classify: 'Amazing product!' -> Positive
Classify: 'Broke after one day' -> Negative
Classify: 'Works as expected' -> Neutral
Classify: 'The battery life is excellent' -> """

# Compare outputs -- few-shot should produce more consistent, correct labels
```

### Classroom Discussion

Ask students: "If the model was trained only to predict the next token, where does its 'knowledge' of how to translate come from?" Guide them to the answer: the training data contains translation examples (bilingual websites, language courses, translation textbook exercises). The model does not "know" it is translating -- it is completing a text pattern that looks like the translation examples in its training data. This reframing is essential for understanding both the power and the limitations of LLMs.
