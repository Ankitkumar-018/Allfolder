# Lecture Notes: Major Generative Architectures


<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772469864427-e438b38c2d7f.png" alt="ChatGPT Image Mar 2, 2026, 10_14_09 PM.png" />

## 1. Large Language Models (LLMs)

- **Architecture**: Decoder-only Transformer with causal (masked) self-attention
- **Generation**: Autoregressive -- one token at a time, left to right
- **Training**: Next-token prediction (cross-entropy loss = MLE)
- **Formula**: P(sequence) = PRODUCT P(x_t | x_{<t})

```python
# Core generation loop
logits = model(input_ids)
probs = softmax(logits[:, -1, :] / temperature)
next_token = multinomial(probs, 1)
```

- **Strengths**: Best for text/code, scales well, versatile
- **Weaknesses**: Slow sequential generation, hallucination, error accumulation
- **Examples**: GPT-4, Claude, LLaMA 3, Gemini, Mistral

## 2. Diffusion Models

- **Architecture**: U-Net or Transformer denoiser + noise schedule
- **Generation**: Iterative denoising (T steps from noise to data)
- **Training**: Predict noise added to data at random timestep
- **Formula**: Loss = ||epsilon - epsilon_theta(x_t, t)||^2

```python
# Forward (training): add noise
x_t = sqrt(alpha_t) * x_0 + sqrt(1-alpha_t) * epsilon

# Reverse (generation): remove noise
for t in reversed(range(T)):
    predicted_noise = model(x_t, t)
    x_{t-1} = denoise(x_t, predicted_noise, t)
```

- **Strengths**: Highest image quality, stable training, excellent diversity
- **Weaknesses**: Slow (20-50 steps), high compute
- **Examples**: Stable Diffusion, DALL-E 3, Imagen, Sora

## 3. Variational Autoencoders (VAEs)

- **Architecture**: Encoder (data to latent) + Decoder (latent to data)
- **Generation**: Sample z ~ N(0,I), pass through decoder
- **Training**: Maximize ELBO = reconstruction + regularization
- **Formula**: ELBO = E[log p(x|z)] - KL(q(z|x) || p(z))

```python
# Encode
mu, log_var = encoder(x)
z = mu + exp(0.5 * log_var) * epsilon  # Reparameterization trick

# Decode
x_reconstructed = decoder(z)

# Loss
recon_loss = BCE(x_reconstructed, x)
kl_loss = -0.5 * sum(1 + log_var - mu^2 - exp(log_var))
loss = recon_loss + kl_loss
```

- **Strengths**: Smooth latent space, stable training, fast generation, computes likelihood bound
- **Weaknesses**: Blurry outputs, posterior collapse risk
- **Examples**: VQ-VAE, VQ-VAE-2, Stable Diffusion's autoencoder

## 4. Generative Adversarial Networks (GANs)

- **Architecture**: Generator G + Discriminator D (two networks)
- **Generation**: Single forward pass through G: x = G(z)
- **Training**: Adversarial minimax game
- **Formula**: min_G max_D [E[log D(x)] + E[log(1-D(G(z)))]]

```python
# Train Discriminator
real_loss = BCE(D(real_images), ones)
fake_loss = BCE(D(G(z)), zeros)
d_loss = real_loss + fake_loss

# Train Generator
g_loss = BCE(D(G(z)), ones)  # Fool discriminator
```

- **Strengths**: Fast generation (single pass), sharp outputs
- **Weaknesses**: Training instability, mode collapse, no likelihood
- **Examples**: StyleGAN2/3, CycleGAN, Pix2Pix, BigGAN

## Master Comparison Table

| | LLMs | Diffusion | VAEs | GANs |
|--|------|-----------|------|------|
| **Mechanism** | Autoregressive | Iterative denoise | Latent sample+decode | Single forward pass |
| **Training** | Cross-entropy (MLE) | Noise prediction | ELBO | Adversarial |
| **Quality** | Excellent (text) | Excellent (images) | Moderate (blurry) | Sharp (images) |
| **Speed** | Slow (sequential) | Slow (multi-step) | Fast | Fast |
| **Stability** | Stable | Stable | Stable | Unstable |
| **Mode coverage** | Full | Full | Full | Partial (collapse) |
| **Compute P(x)?** | Yes | Approximate | Lower bound | No |
| **Best for** | Text, code | Images, video | Compression, latent ops | Real-time images |

## Hybrid Architectures

Modern systems combine families:
- **Stable Diffusion** = VAE (compression) + Diffusion (generation) + CLIP (text conditioning)
- **VQ-VAE + Transformer** = VAE (discrete latent) + autoregressive model (generate latent codes)
- **Consistency Models** = Distilled diffusion models that generate in 1-2 steps (approaching GAN speed)

## Decision Guide

| Requirement | Best Architecture |
|-------------|------------------|
| Generate text or code | LLM |
| High-quality images from text | Diffusion Model |
| Real-time image generation | GAN or Consistency Model |
| Smooth interpolation between data points | VAE |
| Need to evaluate log-likelihood | LLM or VAE |
| Video generation | Diffusion (with temporal extension) |
| Limited training data | VAE or fine-tuned LLM |
