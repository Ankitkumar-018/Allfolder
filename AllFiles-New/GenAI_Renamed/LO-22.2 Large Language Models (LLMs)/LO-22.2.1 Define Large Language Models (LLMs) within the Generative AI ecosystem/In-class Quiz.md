# In-class Quiz: 49.48.1 — Define Large Language Models (LLMs) within the Generative AI ecosystem

### Question 1

Which of the following best describes why LLMs are classified as "generative" models?

A) They can classify text into predefined categories with high accuracy
B) They learn a probability distribution over token sequences and sample from it to produce new text
C) They use convolutional neural networks to process image data
D) They require task-specific training data for every application they support

**Answer:** B

**Explanation:** The defining characteristic of a generative model is that it learns the underlying data distribution and can produce (generate) new samples from it. LLMs learn $P(x_t \mid x_1, \ldots, x_{t-1})$ and generate new text by sampling from this distribution. Option A describes discriminative classification, not generation. Option C conflates image processing architectures with language models. Option D is incorrect because LLMs are notable precisely for their ability to handle many tasks without task-specific retraining.

---

### Question 2

A company wants to build separate AI systems for customer email summarization, FAQ generation, and sentiment analysis. A colleague suggests using a single LLM for all three tasks instead. What property of LLMs makes this feasible?

A) LLMs have small parameter counts that make them efficient for single-task deployment
B) LLMs are trained on narrow domain-specific corpora that match these exact tasks
C) LLMs are general-purpose models trained on broad text distributions, enabling them to handle diverse tasks without retraining
D) LLMs use adversarial training that optimizes for multiple objectives simultaneously

**Answer:** C

**Explanation:** Generality is one of the three defining properties of LLMs. Because they are pretrained on broad text corpora encompassing many domains and tasks, a single LLM can summarize emails, generate FAQ content, and analyze sentiment — all through different prompts. This eliminates the need for three separate task-specific models, which was the standard approach in pre-LLM NLP.

---

### Question 3

How do LLMs differ from image diffusion models (like Stable Diffusion) in their generation mechanism?

A) LLMs generate all tokens simultaneously in a single forward pass, while diffusion models work iteratively
B) LLMs generate tokens one at a time in sequence (autoregressively), while diffusion models refine an entire output through iterative denoising
C) LLMs use adversarial training, while diffusion models use reinforcement learning
D) LLMs and diffusion models use identical generation mechanisms but differ only in their input modality

**Answer:** B

**Explanation:** LLMs use autoregressive generation: they produce one token at a time, where each token is conditioned on all previously generated tokens. Diffusion models operate differently — they start with random noise and iteratively denoise it over many steps to produce the final output (an image). Both are generative models (they create new data), but their generation mechanisms are fundamentally different. This is a key distinction in the generative AI taxonomy.
