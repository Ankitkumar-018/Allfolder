# In-class Quiz: 49.49.3 — Position LLMs within the broader Generative AI architecture landscape

### Question 1

Which of the following best describes how Large Language Models (LLMs) relate to the broader field of Generative AI?

A) LLMs are the only type of Generative AI; all generative tasks ultimately require language modeling.

B) LLMs are one category of generative model specialized for text, alongside other architectures like diffusion models for images, GANs for synthesis, and VAEs for latent representation learning.

C) LLMs are a subset of diffusion models that have been adapted to work with discrete text tokens instead of continuous pixel values.

D) LLMs and Generative AI are synonymous terms that refer to the same set of technologies and capabilities.

**Answer:** B

**Explanation:** Generative AI is a broad field encompassing multiple architecture families. LLMs (such as GPT, Claude, and Llama) specialize in text generation using autoregressive transformer architectures. Diffusion models (such as Stable Diffusion and DALL-E 3) generate images by iteratively denoising random noise. GANs use adversarial training between a generator and discriminator. VAEs learn compressed latent representations and generate by sampling from the latent space. Each architecture family has distinct strengths: LLMs dominate text, diffusion models dominate images, and emerging multimodal models bridge multiple modalities. LLMs are a critical but non-exhaustive component of the GenAI landscape.

---

### Question 2

A company wants to build a system that generates product images from text descriptions. Which generative architecture is most appropriate for this task?

A) An autoregressive LLM such as GPT-4, since it can understand the text description and generate corresponding visual output natively.

B) A diffusion model such as Stable Diffusion or DALL-E 3, which is specifically designed to generate high-quality images from text prompts.

C) A Generative Adversarial Network (GAN) trained exclusively on text data, which can then be adapted to image generation through transfer learning.

D) A Variational Autoencoder (VAE) operating directly on text tokens to produce pixel-level image outputs.

**Answer:** B

**Explanation:** Text-to-image generation is the core capability of diffusion models. Stable Diffusion, DALL-E 3, and Midjourney all use diffusion-based architectures (or related flow-matching approaches) conditioned on text encodings to produce high-fidelity images. While LLMs excel at text generation and understanding, they do not natively produce images (though multimodal models are emerging). GANs have been used for image generation but are not typically conditioned on text in the way diffusion models are. VAEs operate in latent space and are often used as components within larger systems (such as the VAE in Stable Diffusion's pixel decoder) but are not standalone text-to-image generators.

---

### Question 3

What is the primary architectural distinction between how LLMs generate text and how diffusion models generate images?

A) LLMs generate output all at once in a single forward pass, while diffusion models generate output token by token in sequence.

B) LLMs generate output token by token in an autoregressive sequence, while diffusion models generate output through iterative denoising of an entire representation simultaneously.

C) Both LLMs and diffusion models use identical generation processes but operate on different data types (text vs. pixels).

D) LLMs use reinforcement learning to generate each token, while diffusion models use supervised learning on noise schedules.

**Answer:** B

**Explanation:** The fundamental generation mechanism differs between these two architecture families. LLMs are **autoregressive**: they generate one token at a time, where each new token is conditioned on all previously generated tokens. This sequential process means generating a 500-token response requires 500 forward passes through the model. Diffusion models are **iterative but holistic**: they start with pure noise shaped like the target output (e.g., a 512x512 image) and progressively denoise the entire representation over many steps (typically 20-50), with each step refining the complete output simultaneously. This architectural difference explains why LLMs are naturally suited to sequential modalities (text, code) while diffusion models excel at spatial modalities (images, video, audio spectrograms).
