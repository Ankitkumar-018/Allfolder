# In-class Quiz: 49.47.5 — Differentiate major generative architectures: LLMs, Diffusion Models, VAEs, GANs

### Question 1
Which of the following correctly describes the core generation mechanism of each architecture?

A) LLMs generate all tokens simultaneously; Diffusion models use adversarial training; VAEs use iterative denoising; GANs use latent variable inference
B) LLMs generate tokens autoregressively by predicting the next token; Diffusion models iteratively denoise from random noise; VAEs encode inputs to a latent distribution and decode samples; GANs train a generator against a discriminator in an adversarial game
C) LLMs use a discriminator network; Diffusion models encode to a fixed latent space; VAEs generate tokens left-to-right; GANs iteratively remove noise from data
D) All four architectures use the same underlying mechanism but differ only in their training data

**Answer:** B
**Explanation:** Each architecture uses a fundamentally different generation mechanism. LLMs (like GPT) generate sequences autoregressively, predicting one token at a time conditioned on all previous tokens using P(x_t | x_1, ..., x_{t-1}). Diffusion models (like Stable Diffusion) start from pure Gaussian noise and iteratively denoise over many steps to produce a clean sample. VAEs use an encoder to map data to a regularized latent distribution and a decoder to reconstruct/generate from latent samples, trained via the ELBO objective. GANs pit a generator against a discriminator in a minimax game -- the generator learns to produce samples that fool the discriminator into classifying them as real.

### Question 2
A researcher observes that their generative model sometimes produces sharp, high-quality images but other times generates complete visual artifacts, and training is unstable with loss oscillations. Which architecture is most likely being used?

A) A Variational Autoencoder, which typically produces blurry but stable outputs
B) A Diffusion Model, which produces consistent quality due to its iterative refinement process
C) A Generative Adversarial Network, which is known for training instability due to the adversarial minimax objective and mode collapse
D) A Large Language Model, which cannot generate images

**Answer:** C
**Explanation:** The described behavior -- oscillating between high-quality and artifact-ridden outputs with unstable training -- is characteristic of GANs. The adversarial training dynamic between generator and discriminator creates a minimax optimization that is notoriously difficult to stabilize. When the discriminator becomes too strong, the generator's gradients vanish; when the generator finds exploits, it may collapse to a few modes (mode collapse). In contrast, VAEs tend to produce consistently blurry but stable outputs due to the KL regularization, and diffusion models have stable training because they optimize a simple denoising objective at each noise level without adversarial dynamics.

### Question 3
A team must choose an architecture for generating diverse, high-fidelity images with precise text-based control (e.g., "a red bicycle leaning against a brick wall at sunset"). Which architecture is best suited and why?

A) A GAN, because adversarial training always produces the highest-fidelity images regardless of conditioning requirements
B) A VAE, because its continuous latent space naturally supports text conditioning with the highest output quality
C) A Diffusion Model, because its iterative denoising process supports flexible conditioning via cross-attention with text embeddings, produces high-fidelity diverse outputs, and has stable training
D) An LLM, because autoregressive generation can produce images by predicting pixel values one at a time faster than any other approach

**Answer:** C
**Explanation:** Diffusion models (e.g., Stable Diffusion, DALL-E 3, Imagen) have become the dominant architecture for text-conditioned image generation because they combine several advantages: (1) stable training via a simple denoising loss, (2) high-fidelity outputs that rival or exceed GANs, (3) strong mode coverage (diversity) without mode collapse, and (4) natural support for conditioning through cross-attention mechanisms that inject text embeddings from models like CLIP or T5 at each denoising step. GANs can produce sharp images but struggle with training stability and text conditioning at scale. VAEs produce lower-fidelity outputs due to the reconstruction loss encouraging blurriness. While autoregressive vision models exist, they are generally slower and less dominant for this task.
