# Lecture Script: Differentiating Major Generative Architectures

## Why

If someone asks you to build a generative AI system, the first technical decision is: which architecture? LLMs, diffusion models, VAEs, and GANs are not interchangeable -- each has fundamentally different generation mechanisms, training procedures, strengths, and failure modes. Choosing the wrong one means wasting months of development on an approach that cannot meet your requirements.

This lecture gives you a decision framework. By the end, given any generation task, you should be able to identify which architecture (or combination) is most appropriate, and explain why in terms of the data representation, training objective, and generation mechanism.

Think of this as learning the "periodic table" of generative AI -- once you know the four families and their properties, you can reason about any system you encounter.

## What

### Architecture 1: Large Language Models (Autoregressive Transformers)

**Generation mechanism**: Sequential, left-to-right token prediction. At each timestep t, the model computes P(x_t | x_1, ..., x_{t-1}) and samples one token.

**Training objective**: Maximum likelihood / cross-entropy. Minimize -log P(x_t | x_{<t}) summed over all tokens in the corpus.

**Core innovation**: Self-attention allows each token to attend to all previous tokens with O(n^2) complexity, capturing long-range dependencies.

**Strengths**: Handles variable-length sequences naturally. Scales extremely well (emergent capabilities at scale). Versatile (text, code, reasoning, tool use).

**Weaknesses**: Sequential generation is slow (cannot parallelize output). Prone to hallucination. Autoregressive error accumulation (mistakes compound).

**Key examples**: GPT-4, Claude, LLaMA 3, Gemini, Mistral

### Architecture 2: Diffusion Models

**Generation mechanism**: Iterative denoising. Start from Gaussian noise x_T ~ N(0,I), apply learned denoising for T steps: x_{t-1} = denoise(x_t, t). After T steps, x_0 is a clean sample.

**Training objective**: Predict the noise epsilon added at each timestep. Loss = ||epsilon - epsilon_theta(x_t, t)||^2. Equivalent to learning the score function (gradient of log-probability).

**Core innovation**: Decomposes the hard problem of generating complex data into T easy denoising steps. Each step only needs to make a small refinement.

**Strengths**: Produces highest-quality images. Stable training (no adversarial dynamics). Excellent diversity (no mode collapse). Naturally supports conditioning (text-to-image via cross-attention).

**Weaknesses**: Slow generation (20-50 forward passes per sample). High compute cost. Less natural for sequential/discrete data.

**Key examples**: Stable Diffusion, DALL-E 3, Imagen, Sora, Midjourney

### Architecture 3: Variational Autoencoders (VAEs)

**Generation mechanism**: Sample z ~ N(0,I) from the latent space prior, pass through decoder to produce x = decoder(z).

**Training objective**: Maximize ELBO = E[log p(x|z)] - KL(q(z|x) || p(z)). Balances reconstruction accuracy with latent space regularity.

**Core innovation**: Learns a smooth, continuous latent space where interpolation produces meaningful outputs. Each point in latent space maps to a plausible data point.

**Strengths**: Smooth latent space enables interpolation and manipulation. Stable training. Can compute (a bound on) log-likelihood. Fast single-pass generation.

**Weaknesses**: Outputs tend to be blurry (the reconstruction term averages over possible outputs). Lower sample quality than GANs or diffusion models. KL term can cause posterior collapse.

**Key examples**: VQ-VAE, VQ-VAE-2 (discrete latent space), the VAE component of Stable Diffusion, beta-VAE

### Architecture 4: Generative Adversarial Networks (GANs)

**Generation mechanism**: Single forward pass through the generator: x = G(z) where z ~ N(0,I).

**Training objective**: Minimax game. Generator minimizes, discriminator maximizes: V(D,G) = E[log D(x)] + E[log(1-D(G(z)))].

**Core innovation**: Implicit density estimation through adversarial competition. The discriminator provides a learned loss function that adapts as the generator improves.

**Strengths**: Very fast generation (single forward pass). Can produce sharp, high-resolution images. No need to define an explicit likelihood.

**Weaknesses**: Training instability (requires careful hyperparameter tuning). Mode collapse (generator learns to produce only a few types of output). Cannot compute likelihoods. Difficult to scale to diverse, complex data.

**Key examples**: StyleGAN2/3, DCGAN, CycleGAN, Pix2Pix, BigGAN

### Master Comparison Table

| Property | LLMs | Diffusion | VAEs | GANs |
|----------|------|-----------|------|------|
| Generation mechanism | Autoregressive | Iterative denoising | Latent sampling | Single forward pass |
| Training objective | MLE (cross-entropy) | Noise prediction | ELBO (recon + KL) | Adversarial minimax |
| Output quality | Excellent (text) | Excellent (images) | Good (blurry) | Excellent (sharp) |
| Training stability | Stable | Stable | Stable | Unstable |
| Mode coverage | Excellent | Excellent | Good | Poor (mode collapse) |
| Generation speed | Slow (sequential) | Slow (iterative) | Fast (single pass) | Fast (single pass) |
| Likelihood computation | Yes | Approximate | Lower bound (ELBO) | No |
| Best modality | Text, code | Images, video | Latent representations | Images (legacy) |

## How

### Conceptual Code for Each Architecture

**LLM -- Autoregressive Generation**

```python
def generate_llm(model, prompt_tokens, max_len=100):
    tokens = list(prompt_tokens)
    for _ in range(max_len):
        logits = model(torch.tensor([tokens]))        # Forward pass
        probs = F.softmax(logits[0, -1, :], dim=-1)   # P(x_t | x_{<t})
        next_tok = torch.multinomial(probs, 1).item()  # Sample
        tokens.append(next_tok)
        if next_tok == EOS_TOKEN:
            break
    return tokens
```

**Diffusion -- Iterative Denoising**

```python
def generate_diffusion(model, shape, num_steps=50):
    x = torch.randn(shape)  # Start from pure noise
    for t in reversed(range(num_steps)):
        predicted_noise = model(x, t)             # Predict noise
        x = remove_noise(x, predicted_noise, t)   # Denoise one step
    return x  # Clean image after T steps
```

**VAE -- Latent Space Sampling**

```python
def generate_vae(decoder, latent_dim=128):
    z = torch.randn(1, latent_dim)    # Sample from N(0,I)
    x = decoder(z)                     # Decode to data space
    return x  # Single forward pass, fast but may be blurry
```

**GAN -- Generator Forward Pass**

```python
def generate_gan(generator, noise_dim=100):
    z = torch.randn(1, noise_dim)     # Sample noise vector
    x = generator(z)                   # Single forward pass
    return x  # Fast, sharp output
```

### When to Use What -- Decision Flowchart

1. **Is the data sequential text or code?** --> LLM
2. **Is the data images and quality matters most?** --> Diffusion Model
3. **Need real-time generation of images?** --> GAN (or distilled diffusion)
4. **Need a smooth latent space for interpolation/editing?** --> VAE
5. **Is the data video?** --> Diffusion Model (with temporal extension)
6. **Need both generation and density estimation?** --> VAE or LLM
7. **Working with limited data?** --> VAE (most data-efficient) or fine-tuned LLM

In practice, modern systems often **combine** architectures. Stable Diffusion uses a VAE for compression + a diffusion model for generation. LLMs can be combined with diffusion models for text-to-image pipelines. The boundaries between families are blurring, but understanding each family's core mechanism remains essential.
