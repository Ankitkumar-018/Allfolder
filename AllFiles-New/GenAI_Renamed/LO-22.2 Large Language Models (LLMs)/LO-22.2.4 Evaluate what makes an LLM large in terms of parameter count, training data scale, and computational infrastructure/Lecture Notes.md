# Lecture Notes: 49.48.4 — Evaluate what makes an LLM large in terms of parameter count, training data scale, and computational infrastructure


<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893790-6f2001e0aba8.png" alt="LO-22.2.4.png" />

## The Three Axes of "Large"

"Large" in LLM refers to the coordinated scaling of **three** dimensions:

1. **Parameter count** -- the number of trainable weights in the model
2. **Training data** -- the volume and diversity of text consumed during training
3. **Compute** -- the FLOPs and GPU infrastructure required to train

All three must scale together. A huge model on little data underfits. A small model on vast data plateaus. Insufficient compute means training never converges.

## Axis 1: Parameters

- A **parameter** = one trainable floating-point number (weight or bias)
- In a Transformer: parameters live in attention projections (Q, K, V, O), feed-forward layers, embeddings, and layer norms
- Approximate formula: $\text{Total} \approx 12Ld^2 + |V| \times d$ where $L$ = layers, $d$ = hidden dim, $|V|$ = vocab size

| Model | Params | Layers | Hidden Dim | Memory (FP16) |
|-------|--------|--------|------------|---------------|
| GPT-2 | 1.5B | 48 | 1600 | ~3 GB |
| Llama 3 8B | 8B | 32 | 4096 | ~16 GB |
| Llama 3 70B | 70B | 80 | 8192 | ~140 GB |
| Llama 3 405B | 405B | 126 | 16384 | ~810 GB |

- FP16: 2 bytes/param. FP32: 4 bytes/param. INT4 (quantized): 0.5 bytes/param.
- A 70B model in FP16 does not fit on a single 80 GB GPU -- requires **model parallelism**.

## Axis 2: Training Data

| Model | Year | Training Tokens |
|-------|------|----------------|
| GPT-3 | 2020 | 300B |
| Chinchilla | 2022 | 1.4T |
| Llama 2 | 2023 | 2T |
| Llama 3 | 2024 | 15T+ |

- **Chinchilla scaling law**: Optimal token count $\approx 20 \times$ parameter count
  - 7B model needs ~140B tokens
  - 70B model needs ~1.4T tokens
- Data sources: Common Crawl, Wikipedia, books, GitHub code, arXiv papers, multilingual web text
- **Data quality pipeline**: deduplication, language filtering, toxicity removal, domain balancing
- More data > more parameters for a fixed compute budget (Hoffmann et al., 2022)

## Axis 3: Compute

- **FLOPs formula**: $C \approx 6ND$ where $N$ = params, $D$ = training tokens
  - Factor of 6: forward pass (2 FLOPs/param/token) + backward pass (4 FLOPs/param/token)
- **Example**: Llama 3 405B on 15T tokens = $6 \times 4 \times 10^{11} \times 1.5 \times 10^{13} \approx 3.6 \times 10^{25}$ FLOPs

### Parallelism Strategies

| Strategy | What Is Split | When Used |
|----------|--------------|-----------|
| **Data parallelism** | Training data batches across GPUs | Always (baseline) |
| **Tensor parallelism** | Individual matrix multiplications | Within a node (fast interconnect needed) |
| **Pipeline parallelism** | Model layers across GPU groups | Across nodes |
| **Expert parallelism** | MoE experts across GPUs | Mixture-of-experts models |

### Training Costs

| Model | GPUs | GPU Type | Duration | Est. Cost |
|-------|------|----------|----------|-----------|
| GPT-3 | ~1,000 | V100 | ~1 month | ~$5M |
| Llama 3 405B | 16,384 | H100 | ~54 days | ~$60-100M |

## Scaling Laws

Kaplan et al. (2020) discovered that loss decreases as a **power law** in parameters, data, and compute:

$$L(N, D) \approx \left(\frac{N_c}{N}\right)^{\alpha_N} + \left(\frac{D_c}{D}\right)^{\alpha_D} + L_\infty$$

- Loss decreases smoothly and predictably with scale -- no sudden jumps
- Data scaling ($\alpha_D \approx 0.095$) is slightly more efficient than parameter scaling ($\alpha_N \approx 0.076$)
- This is why modern practice favors training smaller models on more data (Chinchilla strategy) over building the largest possible model

## Code: Counting Parameters

```python
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-1B")

total = sum(p.numel() for p in model.parameters())
print(f"Parameters: {total:,}")
print(f"Memory (FP16): {total * 2 / 1024**3:.2f} GB")

# Compute estimate for training on 20B tokens
D = 20e9
C = 6 * total * D
print(f"Training FLOPs: {C:.2e}")
```

## Key Takeaways

- "Large" means scaling **parameters + data + compute** together, not just one dimension
- The Chinchilla scaling law: train on ~20 tokens per parameter for compute-optimal training
- Frontier models require thousands of GPUs and tens of millions of dollars
- Scaling laws predict that performance improves smoothly as a power law -- enabling planning and budgeting before training begins
- Memory requirements at FP16: 2 bytes per parameter. A 70B model needs ~140 GB just for weights.
