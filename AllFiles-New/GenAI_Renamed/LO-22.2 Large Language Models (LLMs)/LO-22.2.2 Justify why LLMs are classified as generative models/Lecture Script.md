# Lecture Script: 49.48.2 — Justify why LLMs are classified as generative models

## Why

When someone asks "Is ChatGPT a generative AI?", most people answer yes intuitively — it generates text, so it must be generative. But in machine learning, "generative" has a precise technical meaning that goes beyond the everyday sense of the word. Understanding this distinction is not academic pedantry — it determines what these models can and cannot do, how they should be evaluated, and why they sometimes produce convincing but fabricated outputs.

If students confuse generative and discriminative models, they will make fundamental errors in system design. They might try to use a discriminative model (like BERT) for content generation and wonder why it fails. Or they might deploy a generative model for classification without understanding that its open-ended output space creates risks that a bounded classifier does not have. The generative/discriminative distinction is one of the most consequential taxonomic boundaries in machine learning, and LLMs sit squarely on the generative side.

## What

### The Formal Distinction

In probabilistic terms, the difference between generative and discriminative models comes down to what probability they model:

- **Discriminative models** learn $P(y \mid x)$ — the probability of a label $y$ given input $x$. Examples: logistic regression, SVMs, BERT fine-tuned for classification.
- **Generative models** learn $P(x)$ or $P(x \mid \text{context})$ — the probability distribution over the data itself. Examples: GANs, VAEs, diffusion models, and LLMs.

An LLM learns the distribution of text via the autoregressive factorization:

$$P(x_1, x_2, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \ldots, x_{t-1})$$

This is a **joint distribution** over token sequences, decomposed into a chain of conditional distributions. Because the model knows $P(x)$, it can generate new samples $x$ by iteratively sampling $x_t \sim P(x_t \mid x_1, \ldots, x_{t-1})$.

### Three Proofs That LLMs Are Generative

**Proof 1: They model a data distribution.** The pretraining objective — minimizing the cross-entropy loss between predicted and actual next tokens — is equivalent to maximizing the log-likelihood of the training data under the model's distribution. The model is explicitly trained to approximate the true distribution of text.

**Proof 2: They produce novel outputs.** Given any prompt, an LLM can generate continuations that never appeared in the training data. This is not retrieval — the model combines learned statistical patterns in new ways. A generative model that memorized its training data without generalization would be a lookup table, not a model of the distribution.

**Proof 3: Their outputs are stochastic.** Run the same prompt through an LLM twice with temperature > 0, and you get different outputs each time. This is because generation involves sampling from a probability distribution. The distribution itself is deterministic (given the model weights), but the sampling process introduces controlled randomness — exactly as you would expect when drawing samples from a generative model.

### Generative vs. Discriminative in Practice

| Property | Discriminative (e.g., BERT classifier) | Generative (e.g., GPT-4) |
|----------|---------------------------------------|--------------------------|
| Learns | $P(\text{label} \mid \text{input})$ | $P(\text{token}_t \mid \text{token}_{1:t-1})$ |
| Output space | Fixed set of labels | Open-ended text |
| Can create new content | No | Yes |
| Sampling involved | No (argmax over labels) | Yes (sample from distribution) |
| Typical use | Classification, extraction | Generation, conversation, reasoning |

### Why the Training Objective Matters

Not all Transformer models are generative. BERT uses **masked language modeling** (MLM): it masks 15% of tokens and predicts them from bidirectional context. This makes BERT excellent at understanding text but poor at generating it, because it was not trained to produce sequential output.

GPT-style LLMs use **causal language modeling** (CLM): they predict the next token from left-to-right context only. This is inherently a generative objective because the model is trained to produce the next piece of a sequence — exactly what generation requires.

The architecture (Transformer) is the same. The training objective determines whether the model is generative.

## How

### Demonstration: Visualizing Generation as Sampling

The following code demonstrates that LLM generation is genuinely a sampling process from a learned distribution:

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "gpt2"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

prompt = "The meaning of life is"
inputs = tokenizer(prompt, return_tensors="pt")

# Get probability distribution over next token
with torch.no_grad():
    outputs = model(**inputs)
    logits = outputs.logits[0, -1, :]  # Last position
    probs = torch.softmax(logits, dim=-1)

# Show top 10 most probable next tokens
top_probs, top_indices = torch.topk(probs, 10)
print("Top 10 next-token probabilities:")
for prob, idx in zip(top_probs, top_indices):
    token = tokenizer.decode(idx)
    print(f"  '{token}': {prob:.4f}")
```

This shows that the model assigns a probability to every possible next token — it has learned a distribution over vocabulary items. Generation means sampling from this distribution.

### Demonstration: Stochastic Sampling Produces Diverse Outputs

```python
# Generate 5 different completions of the same prompt
prompt = "Artificial intelligence will"
inputs = tokenizer(prompt, return_tensors="pt")

print("Five stochastic generations from the same prompt:\n")
for i in range(5):
    outputs = model.generate(
        **inputs,
        max_new_tokens=30,
        do_sample=True,
        temperature=0.8,
        top_p=0.95
    )
    text = tokenizer.decode(outputs[0], skip_special_tokens=True)
    print(f"  [{i+1}] {text}\n")
```

Each run produces different text because `do_sample=True` enables probabilistic sampling. This is the defining behavior of a generative model: it produces varied, novel outputs by sampling from a learned distribution.

### Classroom Exercise

Ask students to classify each of the following as generative or discriminative, and explain their reasoning:

1. A spam filter that labels emails as "spam" or "not spam" — **Discriminative** ($P(y \mid x)$)
2. An LLM that writes marketing emails from bullet points — **Generative** ($P(x_t \mid x_{1:t-1})$)
3. A BERT model fine-tuned for sentiment analysis — **Discriminative** ($P(\text{positive} \mid \text{review})$)
4. An image diffusion model that creates pictures from text — **Generative** ($P(x \mid \text{prompt})$)
5. GPT-4 used to classify customer complaints into categories — **Generative model used for a discriminative task** (the model itself is still generative; it generates the label as text)

Item 5 is the most instructive: even when an LLM is used for classification, it does so by *generating* the answer text. The underlying model remains generative regardless of the downstream task.
