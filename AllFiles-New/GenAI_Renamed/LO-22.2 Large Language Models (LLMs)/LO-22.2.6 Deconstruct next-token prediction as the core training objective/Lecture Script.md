# Lecture Script: 49.48.6 — Deconstruct next-token prediction as the core training objective

## Why

If you understand one thing about how LLMs work, it should be this: they are next-token predictors. Every word an LLM writes, every question it answers, every piece of code it generates -- all of it comes from a model that was trained to do exactly one thing: given a sequence of tokens, predict the next one. This sounds almost trivially simple, yet it produces systems capable of passing bar exams, writing novels, and debugging complex software.

The gap between the simplicity of the objective and the complexity of the behavior is what makes next-token prediction worth a full lecture. Students who do not deeply understand this mechanism will misinterpret LLM behavior, attribute capabilities the model does not have, or fail to diagnose why the model produces incorrect outputs. This lecture deconstructs the mechanism step by step.

## What

### The Mechanism in Detail

**Step 1: Tokenization.** The input text is broken into tokens using a subword tokenizer (typically BPE -- Byte Pair Encoding). For example:

```
Input: "The cat sat on the mat"
Tokens: ["The", " cat", " sat", " on", " the", " mat"]
Token IDs: [791, 5788, 3287, 389, 279, 2594]
```

Each token maps to an integer ID from a fixed vocabulary (typically 32K-128K tokens).

**Step 2: Embedding.** Each token ID is converted to a dense vector (e.g., dimension 4096) via a learned embedding table. Position information is added (sinusoidal or learned positional embeddings, or RoPE in modern models).

**Step 3: Transformer forward pass.** The sequence of embedding vectors passes through $L$ Transformer layers, each containing:
- Multi-head self-attention (with **causal mask** -- each token can only attend to itself and previous tokens)
- Feed-forward network
- Layer normalization

The causal mask is critical: it prevents the model from "cheating" by looking at future tokens during training. This makes training identical to inference.

**Step 4: Prediction head.** The output vector at each position is projected to vocabulary size via a linear layer (often sharing weights with the embedding table), producing **logits** $z_t \in \mathbb{R}^{|V|}$.

**Step 5: Softmax to probabilities.**

$$P(x_t = w \mid x_{<t}) = \frac{\exp(z_{t,w})}{\sum_{w'} \exp(z_{t,w'})}$$

This gives a probability distribution over the entire vocabulary for the next token.

**Step 6: Loss computation.** The cross-entropy loss compares the predicted distribution to the actual next token:

$$\mathcal{L}_t = -\log P(x_t^{*} \mid x_{<t})$$

where $x_t^{*}$ is the ground-truth token from the training corpus. The total loss is averaged over all positions in the sequence.

### Training vs. Inference

| Aspect | Training | Inference |
|--------|----------|-----------|
| Input | Full sequence from corpus | User prompt |
| Computation | All positions in parallel (teacher forcing) | One new token at a time (autoregressive) |
| Ground truth | Known (from corpus) | Not available |
| Output | Loss value for gradient update | Generated token |

During training, the model sees the complete sequence and predicts every token simultaneously (enabled by the causal mask). This is called **teacher forcing** -- the model always sees the true previous tokens, not its own predictions. This makes training efficient (one forward pass per sequence) but creates a train-test mismatch: at inference, the model must condition on its own potentially erroneous predictions.

### Decoding Strategies

At inference time, the model must choose which token to actually output from the probability distribution. Several strategies exist:

- **Greedy decoding**: Always pick the highest-probability token. Deterministic but can produce repetitive text.
- **Temperature sampling**: Divide logits by temperature $\tau$ before softmax. $\tau < 1$ makes distribution sharper (more deterministic); $\tau > 1$ makes it flatter (more random).
- **Top-k sampling**: Sample only from the $k$ highest-probability tokens.
- **Top-p (nucleus) sampling**: Sample from the smallest set of tokens whose cumulative probability exceeds $p$ (e.g., $p = 0.9$).

### The Causal Mask: Why It Matters

The causal (triangular) attention mask ensures that token $t$ can only attend to tokens $1, 2, \ldots, t$. This has two consequences:

1. **Training efficiency**: All positions can be computed in a single forward pass because each position independently predicts the next token without seeing future context.
2. **Generation compatibility**: The training-time computation at each position is identical to what happens during autoregressive generation, where future tokens genuinely do not exist yet.

Without the causal mask, the model would learn bidirectional representations (like BERT), which are useful for understanding but cannot generate text left-to-right.

## How

### Hands-On: Visualizing Next-Token Prediction

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)
model.eval()

prompt = "The capital of Japan is"
inputs = tokenizer(prompt, return_tensors="pt")

with torch.no_grad():
    outputs = model(**inputs)
    logits = outputs.logits[0, -1, :]  # Last position logits

# Top-5 predictions
probs = torch.softmax(logits, dim=-1)
top5 = torch.topk(probs, 5)

print("Top-5 next-token predictions:")
for prob, idx in zip(top5.values, top5.indices):
    token = tokenizer.decode(idx)
    print(f"  '{token}': {prob.item():.4f}")

# Effect of temperature
for temp in [0.1, 0.5, 1.0, 2.0]:
    scaled_probs = torch.softmax(logits / temp, dim=-1)
    entropy = -(scaled_probs * torch.log(scaled_probs + 1e-10)).sum()
    top1_prob = scaled_probs.max().item()
    print(f"  temp={temp}: top-1 prob={top1_prob:.4f}, entropy={entropy:.2f}")
```

### Classroom Exercise

Have students modify the prompt and observe how predictions change:
- "The capital of Japan is" -- expect "Tokyo" with high probability
- "The capital of Xyzlandia is" -- expect the model to still produce confident predictions for plausible-sounding names, illustrating how next-token prediction can "hallucinate" answers for questions without clear answers
- "2 + 2 =" -- examine whether the model assigns high probability to "4" and what other tokens compete

This exercise demonstrates that next-token prediction captures both real knowledge and statistical patterns that can produce plausible-sounding but incorrect output.
