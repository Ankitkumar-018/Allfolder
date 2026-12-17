# Lecture Script: 49.48.4 — Evaluate what makes an LLM large in terms of parameter count, training data scale, and computational infrastructure

## Why

The word "large" in Large Language Model is doing a tremendous amount of work. Students often assume it simply means "lots of parameters," but that is only one-third of the story. The research community has discovered that model performance depends on three quantities scaling together: parameters, training data, and compute. Understanding this triad is essential because it explains why only a handful of organizations can build frontier LLMs, why open-source models at 7B-70B parameters can still be highly capable, and why the economics of AI are shaped by GPU availability.

More practically, when you choose between deploying a 7B model, a 70B model, or calling an API for a 400B+ model, you are making a decision that directly depends on understanding what "large" means along each of these three axes. This lecture equips you to make that decision intelligently.

## What

### Axis 1: Parameter Count

A **parameter** is a single trainable floating-point number in the neural network. In a Transformer LLM, parameters are distributed across:

| Component | Parameters per Layer (for hidden dim $d$, FFN dim $d_{ff}$) |
|-----------|--------------------------------------------------------------|
| Q, K, V, O projections | $4 \times d^2$ |
| Feed-forward network | $2 \times d \times d_{ff}$ (typically $d_{ff} = 4d$, so $8d^2$) |
| Layer normalization | $4d$ (negligible) |
| **Total per layer** | $\approx 12d^2$ |

For a model with $L$ layers and vocabulary size $|V|$:

$$\text{Total params} \approx 12 \times L \times d^2 + |V| \times d$$

**Concrete examples:**

| Model | Parameters | Layers | Hidden Dim | Memory (FP16) |
|-------|-----------|--------|------------|---------------|
| GPT-2 | 1.5B | 48 | 1600 | ~3 GB |
| Llama 3 8B | 8B | 32 | 4096 | ~16 GB |
| Llama 3 70B | 70B | 80 | 8192 | ~140 GB |
| Llama 3 405B | 405B | 126 | 16384 | ~810 GB |

At FP16 precision, each parameter occupies 2 bytes. A 70B model requires 140 GB just for weights -- more than a single A100 80GB GPU can hold. This is why large models require **model parallelism**: splitting the network across multiple GPUs.

### Axis 2: Training Data Scale

| Model | Training Tokens | Key Data Sources |
|-------|----------------|------------------|
| GPT-3 (2020) | 300B | Common Crawl, books, Wikipedia |
| Chinchilla (2022) | 1.4T | MassiveText (web, books, code) |
| Llama 2 (2023) | 2T | Public web data, curated sources |
| Llama 3 (2024) | 15T+ | Web, code, multilingual, synthetic |

The **Chinchilla scaling law** (Hoffmann et al., 2022) established that the compute-optimal number of training tokens scales linearly with parameter count. The rule of thumb: **train on approximately 20 tokens per parameter**. This means a 70B model should see at least 1.4T tokens.

Training on too few tokens relative to model size leads to **underfitting** -- the model has capacity it cannot utilize. Training on too many tokens relative to model size leads to **diminishing returns** -- the model has learned everything its capacity allows.

### Axis 3: Computational Infrastructure

The compute required to train a model is measured in **FLOPs** (floating-point operations):

$$C \approx 6 \times N \times D$$

where $N$ = parameter count and $D$ = training tokens. The factor of 6 accounts for multiply-accumulate operations in both the forward pass (2 FLOPs per parameter per token) and backward pass (4 FLOPs).

**Training infrastructure for frontier models:**

| Model | GPUs Used | GPU Type | Training Time | Estimated Cost |
|-------|----------|----------|---------------|----------------|
| GPT-3 | ~1,000 | V100 | ~1 month | ~$5M |
| Llama 3 405B | 16,384 | H100 | ~54 days | ~$60-100M |

Parallelism strategies used at scale:
- **Data parallelism**: Each GPU processes different data batches; gradients are averaged.
- **Tensor parallelism**: Individual matrix multiplications are split across GPUs.
- **Pipeline parallelism**: Different layers run on different GPUs in a pipeline.
- **Expert parallelism** (for MoE models): Different experts reside on different GPUs.

### Scaling Laws: Tying the Three Axes Together

Kaplan et al. (2020) and Hoffmann et al. (2022) showed that test loss follows a power-law relationship:

$$L(N, D) \approx \left(\frac{N_c}{N}\right)^{\alpha_N} + \left(\frac{D_c}{D}\right)^{\alpha_D} + L_\infty$$

where $\alpha_N \approx 0.076$ and $\alpha_D \approx 0.095$. This means increasing data is slightly more efficient than increasing parameters for reducing loss, which is exactly why Llama 3 trains a 405B model on 15T+ tokens rather than building a 1T+ parameter model on less data.

## How

### Hands-On: Counting Parameters

```python
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-1B", torch_dtype="auto"
)

# Total parameter count
total_params = sum(p.numel() for p in model.parameters())
print(f"Total parameters: {total_params:,}")  # ~1.24B

# Memory footprint in GB (FP16)
memory_gb = total_params * 2 / (1024**3)
print(f"Memory (FP16): {memory_gb:.2f} GB")

# Breakdown by component
for name, param in model.named_parameters():
    if "layers.0." in name:  # First layer only
        print(f"  {name}: {param.shape} ({param.numel():,} params)")
```

### Classroom Exercise: Compute Budget Estimation

Have students calculate: "If you have a budget of $10,000 on cloud GPUs (H100 at $3/GPU-hour), what is the largest model you can train, and on how many tokens?"

- Budget = 3,333 GPU-hours = ~$3.3 \times 10^3$ hours
- H100 throughput: ~$10^{15}$ FLOPs/sec (FP16 with sparsity)
- Total compute: $3.3 \times 10^3 \times 3600 \times 10^{15} \approx 1.2 \times 10^{22}$ FLOPs
- Using $C = 6ND$ and Chinchilla-optimal $D = 20N$: $C = 120N^2$, so $N = \sqrt{C/120} \approx 10^{10}$ = **10B parameters** on **200B tokens**

This exercise makes the economics of scale concrete: frontier models require budgets 1,000-10,000 times larger.
