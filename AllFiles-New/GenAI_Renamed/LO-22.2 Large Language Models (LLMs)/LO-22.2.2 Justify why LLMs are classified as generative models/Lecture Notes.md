# Lecture Notes: 49.48.2 — Justify why LLMs are classified as generative models

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893790-c57edfe19855.png" alt="LO-22.2.2.png" />

## The Generative vs. Discriminative Distinction

| Aspect | Discriminative Model | Generative Model |
|--------|---------------------|-----------------|
| **Learns** | $P(y \mid x)$ — label given input | $P(x)$ or $P(x \mid \text{context})$ — data distribution |
| **Output** | Fixed set of labels/categories | New data samples (text, images, audio) |
| **Can create new content?** | No | Yes |
| **Examples** | Logistic regression, SVM, BERT classifier | GPT-4, Stable Diffusion, GANs, VAEs |

## Why LLMs Are Generative: Three Arguments

### Argument 1: LLMs Model a Data Distribution

- LLMs learn the joint probability of text sequences via autoregressive factorization:
  $$P(x_1, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \ldots, x_{t-1})$$
- The training objective (minimize cross-entropy) is equivalent to **maximizing log-likelihood** of training data
- This means the model is explicitly trained to approximate the true distribution of text

### Argument 2: LLMs Produce Novel Outputs

- Given any prompt, an LLM generates continuations that **never appeared in training data**
- The model combines learned patterns in novel ways — this is generalization, not memorization
- Example: Asking an LLM to "write a haiku about database normalization" produces original text combining two domains that were likely never combined in training

### Argument 3: LLM Outputs Are Stochastic

- Running the same prompt twice (with temperature > 0) yields **different outputs**
- Generation involves **sampling** from the learned probability distribution
- This stochasticity is the signature of a generative model — it draws samples from $P(x)$

## The Role of Training Objective

Not all Transformers are generative. The training objective determines the model type:

| Training Objective | Model Type | Example | Generative? |
|-------------------|------------|---------|-------------|
| **Causal LM** (predict next token, left-to-right) | Autoregressive | GPT-4, Llama, Claude | Yes |
| **Masked LM** (fill in blanked tokens from bidirectional context) | Encoder | BERT, RoBERTa | No (primarily discriminative) |
| **Seq2Seq** (encode input, decode output) | Encoder-Decoder | T5, BART | Yes (decoder is generative) |

**Key insight**: The Transformer architecture is shared, but **causal language modeling** is the objective that makes LLMs generative. It trains the model to produce sequential output one token at a time — exactly what generation requires.

## Sampling from the Learned Distribution

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "gpt2"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

prompt = "The meaning of life is"
inputs = tokenizer(prompt, return_tensors="pt")

# View the probability distribution over next tokens
with torch.no_grad():
    logits = model(**inputs).logits[0, -1, :]
    probs = torch.softmax(logits, dim=-1)

top_probs, top_indices = torch.topk(probs, 5)
for prob, idx in zip(top_probs, top_indices):
    print(f"  '{tokenizer.decode(idx)}': {prob:.4f}")
```

- The model assigns a probability to **every token in the vocabulary**
- Generation = iteratively sampling from this distribution
- Temperature controls the sharpness of the distribution (low = peaked, high = flat)

## Sampling Parameters and Their Effect

| Parameter | Effect on Generation |
|-----------|---------------------|
| **Temperature** | Controls randomness. T=0: deterministic (argmax). T=1: sample from raw distribution. T>1: more random. |
| **Top-k** | Only sample from the k most probable tokens |
| **Top-p (nucleus)** | Only sample from the smallest set of tokens whose cumulative probability exceeds p |
| **do_sample=False** | Greedy decoding — always pick the highest-probability token (no stochasticity) |

## Subtle Case: Using LLMs for Classification

- When GPT-4 classifies a movie review as "positive," it is **generating the word "positive"** as text
- The underlying process is still generative: the model produces tokens from its distribution
- A discriminative classifier outputs a probability over a fixed label set; an LLM generates the label as free-form text
- This means LLMs can perform discriminative tasks, but they remain generative models doing so

## Key Takeaways

- **LLMs are generative** because they learn a probability distribution over text and sample from it to produce new content
- The mathematical foundation is autoregressive factorization: $P(x_1, \ldots, x_T) = \prod P(x_t \mid x_{1:t-1})$
- Three proofs: (1) they model a data distribution, (2) they produce novel outputs, (3) their outputs are stochastic
- The **training objective** (causal LM vs. masked LM) determines whether a Transformer is generative — not the architecture alone
- Even when used for classification, LLMs remain generative — they generate the answer rather than selecting from a fixed label set
