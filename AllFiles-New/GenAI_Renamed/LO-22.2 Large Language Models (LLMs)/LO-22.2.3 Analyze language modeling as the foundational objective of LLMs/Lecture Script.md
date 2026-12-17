# Lecture Script: 49.48.3 — Analyze language modeling as the foundational objective of LLMs

## Why

Before diving into architectures, training tricks, or alignment techniques, every student needs to understand the single objective that makes LLMs possible: **language modeling**. This is not just a technical detail — it is the entire reason these models can write, reason, translate, and code. Strip away the marketing terminology and you find one mathematical goal: predict the next token. Every capability an LLM exhibits — from summarizing research papers to generating SQL queries — emerges from optimizing this single objective over massive data.

Understanding language modeling also clarifies limitations. If you know the model is fundamentally a next-token predictor, you immediately understand why it can produce fluent nonsense, why it struggles with precise arithmetic, and why hallucinations are not bugs but statistical inevitabilities of the training objective. This lecture gives you the conceptual and mathematical foundation to reason about all of that.

## What

### The Language Modeling Objective

A **language model** assigns a probability to a sequence of tokens. Given a vocabulary $V$ and a sequence $x_1, x_2, \ldots, x_T$, the model estimates:

$$P(x_1, x_2, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \ldots, x_{t-1})$$

This factorization is exact — it follows directly from the chain rule of probability. The model's job is to learn each conditional distribution $P(x_t \mid x_{<t})$ as accurately as possible.

### From n-grams to Neural Language Models

The language modeling objective predates deep learning by decades:

| Era | Approach | How It Estimates P(next token) | Limitation |
|-----|----------|-------------------------------|------------|
| 1980s-2000s | **n-gram models** | Count frequencies of n-word sequences in a corpus | Cannot handle unseen n-grams; exponential memory |
| 2010-2017 | **RNN/LSTM LMs** | Compress variable-length history into a hidden state | Vanishing gradients; slow sequential training |
| 2017-present | **Transformer LMs** | Self-attention over the full context window | Quadratic memory in context length (being addressed) |

All three approaches optimize the same objective. The Transformer's advantage is not a different goal but a better architecture for capturing long-range dependencies in parallel.

### The Training Loss: Cross-Entropy

During training, the model sees a sequence from the corpus and tries to predict each token given its predecessors. The loss function is the average negative log-likelihood (cross-entropy):

$$\mathcal{L} = -\frac{1}{T} \sum_{t=1}^{T} \log P_\theta(x_t \mid x_1, \ldots, x_{t-1})$$

where $\theta$ represents the model's parameters. Minimizing this loss is equivalent to minimizing the KL divergence between the model's distribution and the true data distribution. The metric **perplexity** — $\text{PPL} = e^{\mathcal{L}}$ — gives an interpretable measure: a perplexity of 20 means the model is, on average, as uncertain as if it were choosing uniformly among 20 tokens at each step.

### Why This Single Objective Is Sufficient

A natural question: how does predicting the next word teach a model to summarize, translate, or reason? The answer lies in the diversity of the training data. When the training corpus contains:

- Encyclopedia articles, the model learns to predict factual continuations.
- Dialogue transcripts, the model learns conversational turn-taking.
- Code repositories, the model learns programming syntax and logic.
- Mathematical proofs, the model learns deductive reasoning patterns.

To predict the next token accurately in all these contexts, the model must implicitly build internal representations of grammar, facts, logic, and even aspects of common-sense reasoning. It does not explicitly learn "translation" or "summarization" — it learns whatever internal structure minimizes prediction error across the entire data distribution.

### Autoregressive vs. Masked Language Modeling

Two main flavors of language modeling exist:

- **Autoregressive (causal) LM**: Predict $x_t$ from $x_{<t}$ only (left-to-right). Used by GPT, Llama, Claude. Naturally suited for generation.
- **Masked LM**: Mask random tokens and predict them from surrounding context (bidirectional). Used by BERT, RoBERTa. Better for understanding tasks but not naturally generative.

Modern LLMs overwhelmingly use the autoregressive variant because generation is the primary use case. The causal mask ensures the model never sees future tokens during training, matching the left-to-right generation process at inference.

## How

### Hands-On: Computing Cross-Entropy Loss

The following code demonstrates the language modeling objective in action using PyTorch and a pretrained model:

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)
model.eval()

text = "Language modeling is the foundational objective of LLMs"
inputs = tokenizer(text, return_tensors="pt")

with torch.no_grad():
    outputs = model(**inputs, labels=inputs["input_ids"])

loss = outputs.loss  # Cross-entropy loss
perplexity = torch.exp(loss)
print(f"Cross-entropy loss: {loss.item():.4f}")
print(f"Perplexity: {perplexity.item():.2f}")

# Inspect per-token probabilities
logits = outputs.logits  # Shape: (1, seq_len, vocab_size)
probs = torch.softmax(logits, dim=-1)
tokens = tokenizer.convert_ids_to_tokens(inputs["input_ids"][0])

for i in range(1, len(tokens)):
    token_id = inputs["input_ids"][0][i]
    prob = probs[0, i-1, token_id].item()
    print(f"P('{tokens[i]}' | context) = {prob:.4f}")
```

### Classroom Exercise: Comparing Perplexity

Ask students to compute perplexity on three types of text:

1. A well-formed Wikipedia paragraph (expect low perplexity, around 5-15)
2. A shuffled version of the same paragraph (expect high perplexity, 100+)
3. A passage in a language the model was not trained on (expect very high perplexity)

This exercise demonstrates that perplexity measures how well the model has learned the statistical structure of the input — and by extension, how well the language modeling objective captures linguistic competence.

### Key Takeaway for Students

Language modeling is not one of many objectives — it is *the* objective. Every other capability (translation, reasoning, coding, conversation) is a downstream consequence of learning to predict the next token over sufficiently diverse data at sufficient scale. When you evaluate an LLM, debug its failures, or design prompts to steer its behavior, you are always working with a next-token predictor. Keep this mental model at the center of everything that follows.
