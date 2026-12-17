# Lecture Script: Why Generative AI Produces Non-Deterministic Outputs

## Why

Every student in this room has experienced non-determinism in GenAI. You ask ChatGPT a question, regenerate the response, and get something different. This is confusing if you come from a traditional programming background where f(x) always returns the same value. Understanding WHY generative AI is non-deterministic is essential for three practical reasons:

First, it explains **how generation works mechanically** -- the sampling step is where creativity enters.

Second, it explains **how to control output quality** -- temperature, top-k, and top-p are the knobs that tune the randomness, and misusing them leads to either boring or chaotic output.

Third, it explains **why reliability is hard** -- you cannot guarantee the output of a GenAI system the way you can guarantee the output of a sorting algorithm, which has implications for testing, safety, and deployment.

## What

### The Three Sources of Non-Determinism

#### Source 1: Sampling from Learned Distributions

Every generative model, at its core, computes a probability distribution and then **samples** from it.

For an LLM, at each step, the model outputs a probability distribution over the entire vocabulary (e.g., 50,000+ tokens). The sentence "The cat sat on the" might produce:

| Token | Probability |
|-------|------------|
| mat | 18% |
| floor | 14% |
| roof | 8% |
| chair | 7% |
| ... | ... |

All of these are valid continuations. **Sampling** means randomly choosing one token according to these probabilities. One run might pick "mat," another might pick "floor." This single choice cascades: "The cat sat on the mat" leads to very different subsequent text than "The cat sat on the roof."

For diffusion models, the denoising process includes a stochastic term at each step. The model predicts the expected denoised image, but adds a small amount of random noise before the next step. Different random noise leads to different refinement paths.

#### Source 2: Random Initialization

- **Diffusion models**: Generation starts from x_T ~ N(0, I) -- a completely random noise image. Every different random sample leads to a different generation trajectory.
- **GANs/VAEs**: Generation starts from z ~ N(0, I) -- a random latent vector. Different z values map to different outputs through the generator/decoder.
- **LLMs**: The prompt is fixed, but the first sampled token is random, and everything follows from there.

#### Source 3: Controllable Randomness (Temperature and Sampling)

**Temperature** is the primary randomness control. It scales the logits before applying softmax:

P(token_i) = exp(logit_i / T) / SUM_j exp(logit_j / T)

- T = 1.0: Standard probabilities (as learned)
- T < 1.0: Sharper distribution -- high-probability tokens dominate. At T -> 0, the model always picks the most probable token (greedy decoding, deterministic)
- T > 1.0: Flatter distribution -- low-probability tokens get more chance. More creative but riskier

**Top-k sampling**: Only consider the k most probable tokens, redistribute probability among them. Prevents very unlikely tokens from being selected.

**Top-p (nucleus) sampling**: Only consider tokens whose cumulative probability reaches p (e.g., 0.9). Dynamically adjusts the number of candidates based on the distribution shape.

### Deterministic Mode: When You Want Reproducibility

You CAN make generative AI deterministic:
1. Set temperature = 0 (greedy decoding)
2. Set a fixed random seed
3. Disable all sampling randomness

But the output quality suffers. Greedy decoding in LLMs produces repetitive, generic text because the model always takes the "safe" choice. The most probable next word is often the most boring one. Diversity and creativity require randomness.

### Why Non-Determinism Is a Feature, Not a Bug

Consider why we use generative AI: to produce novel, creative content. If the model could only produce one fixed output per input, it would just be a lookup table. The power of these models is that they have learned a **distribution** over valid outputs, and different samples from that distribution give different valid results.

This is analogous to human creativity. Ask ten writers to describe a sunset and you get ten different descriptions. None is "wrong" -- they are all valid samples from the human distribution of sunset descriptions. Generative AI does the same thing, except the distribution is learned from data rather than from lived experience.

## How

### Demonstrating Non-Determinism in Code

```python
import torch
import torch.nn.functional as F

def generate_with_temperature(model, input_ids, temperature, num_samples=3):
    """Show how the same input produces different outputs."""
    results = []
    for i in range(num_samples):
        tokens = input_ids.clone()
        for _ in range(20):
            logits = model(tokens)[:, -1, :]
            # Temperature scaling: this is where non-determinism enters
            scaled_logits = logits / temperature
            probs = F.softmax(scaled_logits, dim=-1)
            # Sampling: different random draw each time
            next_token = torch.multinomial(probs, 1)
            tokens = torch.cat([tokens, next_token], dim=-1)
        results.append(tokens)
    return results  # 3 different outputs from the same input!

# Temperature comparison
for temp in [0.1, 0.7, 1.0, 1.5]:
    outputs = generate_with_temperature(model, prompt_ids, temperature=temp, num_samples=3)
    print(f"\nTemperature = {temp}:")
    for i, out in enumerate(outputs):
        print(f"  Sample {i+1}: {decode(out)}")
```

Expected behavior:
- **T=0.1**: All 3 samples are nearly identical (almost deterministic)
- **T=0.7**: Samples share similar structure but differ in word choice
- **T=1.0**: Samples vary significantly while remaining coherent
- **T=1.5**: Samples are highly diverse but may contain errors or nonsensical passages

### Making It Reproducible with Seeds

```python
# Reproducible generation using random seeds
torch.manual_seed(42)
output_a = generate(model, prompt)

torch.manual_seed(42)
output_b = generate(model, prompt)

assert output_a == output_b  # Same seed -> same output

torch.manual_seed(123)
output_c = generate(model, prompt)

assert output_a != output_c  # Different seed -> different output
```

### For Diffusion Models: Different Noise, Different Image

```python
# Same prompt, different random noise = different images
prompt = "A mountain landscape at sunset"
for seed in [42, 123, 456]:
    generator = torch.Generator().manual_seed(seed)
    noise = torch.randn(1, 4, 64, 64, generator=generator)  # Different starting noise
    image = diffusion_pipeline(prompt, latents=noise).images[0]
    image.save(f"landscape_seed_{seed}.png")  # 3 different landscapes
```

The seed controls the initial noise, which determines the entire generation trajectory. Same seed = same image. Different seed = different image. This is how tools like Midjourney allow users to "lock" a generation and make variations.
