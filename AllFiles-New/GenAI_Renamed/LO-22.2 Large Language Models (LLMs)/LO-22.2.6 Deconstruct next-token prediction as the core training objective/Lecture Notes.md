# Lecture Notes: 49.48.6 — Deconstruct next-token prediction as the core training objective

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893791-2dc31e06a737.png" alt="LO-22.2.6.png" />

## The Core Mechanism: Step by Step

### 1. Tokenization
- Input text is split into **subword tokens** using BPE (Byte Pair Encoding) or SentencePiece
- Example: `"unbelievable"` becomes `["un", "believ", "able"]`
- Vocabulary size: typically 32K-128K tokens
- Each token maps to an integer ID

### 2. Embedding + Position
- Each token ID is looked up in an embedding table: $\mathbf{e}_t \in \mathbb{R}^d$ (e.g., $d = 4096$)
- Positional information is added (RoPE in modern models, learned embeddings in older ones)

### 3. Transformer Layers (x L)
Each of $L$ layers applies:
- **Causal multi-head self-attention**: Token $t$ attends only to tokens $1, \ldots, t$
- **Feed-forward network**: Two linear layers with activation (SwiGLU in modern models)
- **Layer normalization**: Stabilizes training (RMSNorm in Llama-style models)

### 4. Prediction Head
- Final hidden state at position $t$ is projected to vocabulary size: $\mathbf{z}_t = W_{\text{head}} \cdot \mathbf{h}_t$
- Produces **logits** $z_t \in \mathbb{R}^{|V|}$ -- one score per vocabulary token

### 5. Softmax
$$P(x_t = w \mid x_{<t}) = \frac{\exp(z_{t,w})}{\sum_{w'} \exp(z_{t,w'})}$$

### 6. Cross-Entropy Loss
$$\mathcal{L} = -\frac{1}{T} \sum_{t=1}^{T} \log P_\theta(x_t^{*} \mid x_{<t})$$

The loss penalizes the model when it assigns low probability to the actual next token.

## The Causal Mask

```
Token positions:  1  2  3  4  5
Attention mask:
  Token 1 sees:  [1  0  0  0  0]
  Token 2 sees:  [1  1  0  0  0]
  Token 3 sees:  [1  1  1  0  0]
  Token 4 sees:  [1  1  1  1  0]
  Token 5 sees:  [1  1  1  1  1]
```

- Lower-triangular matrix: each position can only attend to itself and earlier positions
- **Why it matters**: Prevents "cheating" during training; matches inference-time generation where future tokens do not exist
- This is what makes the model **autoregressive** (causal)

## Training vs. Inference

| | Training | Inference (Generation) |
|---|---------|----------------------|
| **Input** | Full text sequence from corpus | User prompt |
| **Processing** | All positions computed in parallel | One new token at a time |
| **Ground truth** | Known (next token from corpus) | Not available |
| **Previous tokens** | Always ground truth (teacher forcing) | Model's own previous outputs |
| **Output** | Loss for gradient update | New generated token |

**Teacher forcing**: During training, the model always sees the real previous tokens, even if its prediction was wrong. At inference, it must use its own (potentially wrong) predictions. This mismatch can cause error accumulation during long generations.

## Decoding Strategies

| Strategy | Formula | Behavior |
|----------|---------|----------|
| **Greedy** | $\arg\max P(x_t)$ | Deterministic, may be repetitive |
| **Temperature** | $P'(x_t) \propto \exp(z_t / \tau)$ | $\tau < 1$: sharper; $\tau > 1$: flatter |
| **Top-k** | Sample from top $k$ tokens | Limits vocabulary to $k$ choices |
| **Top-p (nucleus)** | Sample from smallest set with $\sum P \geq p$ | Adaptive vocabulary size |

- **Low temperature** (0.1-0.3): Factual, deterministic responses
- **Medium temperature** (0.5-0.8): Balanced creativity and coherence
- **High temperature** (1.0-1.5): Creative, diverse but potentially incoherent

## Code Example: Inspecting Predictions

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)
model.eval()

prompt = "The Eiffel Tower is located in"
inputs = tokenizer(prompt, return_tensors="pt")

with torch.no_grad():
    logits = model(**inputs).logits[0, -1, :]

probs = torch.softmax(logits, dim=-1)
top5 = torch.topk(probs, 5)

for prob, idx in zip(top5.values, top5.indices):
    print(f"  '{tokenizer.decode(idx)}': {prob.item():.4f}")
# Expected: 'Paris' with very high probability
```

## Key Takeaways

- Next-token prediction is the **sole training objective**: predict $P(x_t \mid x_{<t})$ for every position
- The **causal mask** ensures left-to-right processing, matching training to inference
- **Teacher forcing** during training means all positions are computed in parallel -- much faster than sequential generation
- At inference, **decoding strategies** (temperature, top-k, top-p) control the randomness of token selection
- The simplicity of the objective belies the complexity of the emergent behavior: all LLM capabilities arise from optimizing this single prediction task
