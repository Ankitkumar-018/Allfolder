# Lecture Notes: 49.48.3 — Analyze language modeling as the foundational objective of LLMs


<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893790-036e3e20d3a0.png" alt="LO-22.2.3.png" />
## Core Concept

**Language modeling** is the task of assigning a probability to a sequence of tokens. For LLMs, this means learning the conditional distribution:

$$P(x_t \mid x_1, x_2, \ldots, x_{t-1})$$

The full sequence probability is the product of all conditional probabilities (chain rule):

$$P(x_1, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_{<t})$$

This single objective is the **only** training signal for LLMs during pretraining. Every downstream capability — summarization, translation, code generation, reasoning — emerges from optimizing this one objective.

## Evolution of Language Models

| Generation | Approach | Key Idea | Weakness |
|-----------|----------|----------|----------|
| 1980s-2000s | **n-gram** | Count word sequence frequencies | Cannot generalize to unseen sequences |
| 2010-2017 | **RNN / LSTM** | Compress history into hidden state vector | Vanishing gradients, slow training |
| 2017+ | **Transformer** | Self-attention over full context in parallel | Quadratic cost in sequence length |

All three generations optimize the same language modeling objective. The Transformer won because it can process the full context in parallel and capture long-range dependencies effectively.

## Training Loss: Cross-Entropy

- The loss function is negative log-likelihood averaged over all tokens:

$$\mathcal{L} = -\frac{1}{T} \sum_{t=1}^{T} \log P_\theta(x_t \mid x_{<t})$$

- **Perplexity** = $e^{\mathcal{L}}$ — an interpretable metric:
  - PPL = 10 means the model is "choosing among 10 equally likely options" on average
  - Lower perplexity = better language model
  - Typical values: GPT-4 class models achieve PPL ~5-10 on standard benchmarks

- Minimizing cross-entropy is equivalent to minimizing the **KL divergence** between the model's distribution and the true data distribution.

## Two Flavors of Language Modeling

| Property | Autoregressive (Causal) LM | Masked LM |
|----------|---------------------------|-----------|
| **Direction** | Left-to-right only | Bidirectional |
| **Training** | Predict next token from all previous | Predict masked tokens from surrounding context |
| **Examples** | GPT, Llama, Claude | BERT, RoBERTa |
| **Best for** | Text generation | Text understanding / classification |
| **Causal mask?** | Yes — future tokens hidden | No — full context visible |

Modern LLMs use autoregressive modeling because the primary use case is generation. The causal mask during training exactly matches the left-to-right token generation at inference.

## Why One Objective Produces Many Capabilities

The training data contains enormous diversity:
- **Factual text** (Wikipedia, textbooks) forces the model to learn facts
- **Dialogue** teaches conversational patterns and turn-taking
- **Code** teaches programming syntax, logic, and debugging patterns
- **Math** teaches numerical reasoning and proof structure
- **Multilingual text** teaches cross-lingual patterns

To minimize prediction error across all these domains, the model must build **internal representations** of grammar, semantics, logic, and world knowledge. No explicit task labels are needed — the structure of language itself provides the supervision.

## Code Example: Inspecting Language Model Probabilities

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)
model.eval()

text = "The capital of France is Paris"
inputs = tokenizer(text, return_tensors="pt")

with torch.no_grad():
    outputs = model(**inputs, labels=inputs["input_ids"])

print(f"Loss (cross-entropy): {outputs.loss.item():.4f}")
print(f"Perplexity: {torch.exp(outputs.loss).item():.2f}")

# Per-token probabilities
logits = outputs.logits
probs = torch.softmax(logits, dim=-1)
tokens = tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])

for i in range(1, len(tokens)):
    tid = inputs["input_ids"][0][i]
    p = probs[0, i-1, tid].item()
    print(f"  P('{tokens[i]}' | previous) = {p:.4f}")
```

**What to observe**: The model assigns high probability to "Paris" after "The capital of France is" — demonstrating that factual knowledge is encoded through the language modeling objective.

## Key Takeaways

- Language modeling = predicting the next token. This is the **sole pretraining objective** for LLMs.
- The training loss is **cross-entropy** (negative log-likelihood); the interpretable metric is **perplexity**.
- Autoregressive (causal) LMs generate left-to-right; masked LMs like BERT are bidirectional but not naturally generative.
- A single objective produces diverse capabilities because the training data is diverse — the model must learn grammar, facts, reasoning, and code to minimize prediction error across all domains.
- Every LLM behavior — good or bad — traces back to this objective: the model produces whatever continuation has high probability under its learned distribution.
