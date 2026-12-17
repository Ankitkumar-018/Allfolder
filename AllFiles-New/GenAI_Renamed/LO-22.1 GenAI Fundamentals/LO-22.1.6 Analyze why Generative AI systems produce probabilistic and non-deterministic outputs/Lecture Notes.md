# Lecture Notes: Probabilistic and Non-Deterministic GenAI Outputs


<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772469925264-2452177083cd.png" alt="ChatGPT Image Mar 2, 2026, 10_15_08 PM.png" />

## Core Concept

Generative AI systems produce **different outputs for the same input** because generation involves **sampling from probability distributions**. This non-determinism is intentional -- it enables diversity and creativity.

## Three Sources of Non-Determinism

### 1. Sampling from Probability Distributions

At each generation step, the model outputs probabilities over possible choices and **randomly selects** one.

**LLM example**: For the prompt "The cat sat on the ___":

| Token | Probability |
|-------|------------|
| mat | 18% |
| floor | 14% |
| roof | 8% |
| chair | 7% |

Different random draws produce different tokens, which cascade into entirely different outputs.

```python
probs = F.softmax(logits / temperature, dim=-1)
next_token = torch.multinomial(probs, 1)  # Random sampling -- different each run
```

### 2. Random Initialization

| Architecture | Random Starting Point |
|-------------|----------------------|
| Diffusion | x_T ~ N(0,I) -- random noise image |
| GAN | z ~ N(0,I) -- random latent vector |
| VAE | z ~ N(0,I) -- random latent vector |
| LLM | First sampled token (given same prompt) |

Different starting points lead to completely different generation trajectories.

### 3. Temperature and Sampling Parameters

**Temperature** controls the sharpness of the probability distribution:

```
P(token_i) = exp(logit_i / T) / SUM exp(logit_j / T)
```

| Temperature | Behavior | Use Case |
|-------------|----------|----------|
| T -> 0 | Always picks most probable token (deterministic) | Factual Q&A |
| T = 0.3 | Very focused, minimal variation | Code generation |
| T = 0.7 | Balanced creativity and coherence | General writing |
| T = 1.0 | Standard learned distribution | Default |
| T = 1.5 | High randomness, may be incoherent | Brainstorming |

**Top-k sampling**: Only consider the k highest-probability tokens
```python
top_k_logits = logits.clone()
top_k_logits[logits < logits.topk(k).values[:, -1:]] = -float('inf')
```

**Top-p (nucleus) sampling**: Include tokens until cumulative probability reaches p
```python
sorted_probs, sorted_indices = torch.sort(probs, descending=True)
cumulative = torch.cumsum(sorted_probs, dim=-1)
mask = cumulative > p
# Zero out tokens beyond the nucleus
```

## Making Generation Reproducible

Set a **random seed** to fix all random number generation:

```python
torch.manual_seed(42)
output_1 = generate(model, prompt)

torch.manual_seed(42)
output_2 = generate(model, prompt)

# output_1 == output_2 (reproducible with same seed)
```

For diffusion models, the seed controls the starting noise:
```python
generator = torch.Generator().manual_seed(42)
noise = torch.randn(shape, generator=generator)
image = pipeline(prompt, latents=noise)
```

## Why Non-Determinism Is Essential

- **Creativity**: Multiple valid responses exist for most prompts. A deterministic model could only give one.
- **Diversity**: Image generators must produce unique images, not the same one every time.
- **Exploration**: Users can regenerate to explore different possibilities.

**Analogy**: Ask 10 artists to paint "a sunset." You get 10 different paintings. None is wrong -- they are all valid samples from the distribution of sunset paintings. GenAI does the same thing.

## Practical Implications

| Implication | Detail |
|-------------|--------|
| **Testing** | Cannot use simple equality assertions on outputs |
| **Debugging** | Bugs may not reproduce; use seeds for reproducibility |
| **Trust** | Users must understand outputs are suggestions, not facts |
| **Safety** | Harmful outputs may appear rarely but unpredictably |
| **Evaluation** | Must evaluate over many samples, not single outputs |

## Greedy vs. Sampling Decoding

| Method | How It Works | Deterministic? | Quality |
|--------|-------------|---------------|---------|
| Greedy | Always pick highest-probability token | Yes | Repetitive, boring |
| Top-k | Sample from top k tokens | No | Good with right k |
| Top-p | Sample from nucleus (cumulative prob p) | No | Adapts to distribution |
| Temperature | Scale logits before sampling | No (unless T=0) | Adjustable |
| Beam search | Track top b sequences in parallel | Yes (mostly) | Good but generic |

## Key Takeaway

Non-determinism is not a flaw in generative AI -- it is the mechanism that enables creative, diverse, useful outputs. The model's job is to learn the right distribution; the sampling process turns that distribution into concrete outputs. Controlling the sampling parameters (temperature, top-k, top-p, seed) is how practitioners balance between creativity and reliability.

