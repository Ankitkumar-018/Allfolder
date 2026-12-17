# In-class Quiz: 49.47.6 — Analyze why Generative AI systems produce probabilistic and non-deterministic outputs

### Question 1
When a large language model generates text, it produces a probability distribution over the vocabulary at each step and then samples from it. What is the role of the "temperature" parameter in this process?

A) Temperature controls the size of the model's vocabulary -- higher temperature adds more words to consider
B) Temperature scales the logits before the softmax function: lower temperature sharpens the distribution toward the most likely token (more deterministic), while higher temperature flattens the distribution (more random and diverse)
C) Temperature determines the number of tokens the model generates in total
D) Temperature controls the learning rate during inference, causing the model to update its weights in real time

**Answer:** B
**Explanation:** Temperature (T) is applied by dividing the raw logits by T before computing the softmax: P(token_i) = exp(z_i / T) / sum(exp(z_j / T)). When T approaches 0, the distribution collapses to a point mass on the highest-logit token, making output nearly deterministic. When T = 1, the original learned distribution is preserved. When T > 1, the distribution flattens, giving lower-probability tokens a greater chance of being selected, producing more creative but potentially less coherent outputs. Temperature does not change the model's parameters or vocabulary -- it only reshapes the sampling distribution at each generation step.

### Question 2
A user prompts a generative image model with the exact same text prompt, random seed, and all identical parameters twice and gets the same image both times. A colleague claims this proves the model is deterministic. Why is this claim incorrect?

A) The model is indeed deterministic -- generative models always produce the same output for the same input
B) The identical output occurred because the random seed was fixed, which pins the stochastic sampling trajectory; the model is still inherently probabilistic because changing the seed would yield a different valid image from the same learned distribution
C) The model memorized that specific prompt from training data and always returns the same stored image
D) Image models cannot produce identical outputs under any circumstances, so the observation must be an error

**Answer:** B
**Explanation:** Generative models are fundamentally probabilistic -- they learn a distribution over possible outputs, not a single deterministic mapping. In diffusion models, generation begins from a random noise sample; in LLMs, each token is sampled from a probability distribution. Fixing the random seed makes the sequence of pseudo-random numbers identical across runs, which pins every stochastic choice to the same outcome, producing identical results. However, the model itself represents infinitely many valid outputs for the same prompt. Changing the seed samples a different trajectory through the same distribution, yielding a different but equally valid image. Determinism in computing (fixed seed = fixed output) does not imply determinism in the model's generative process.

### Question 3
Why is non-deterministic output generation a desirable property for generative AI systems rather than a limitation to be eliminated?

A) Non-determinism is always undesirable and researchers are actively trying to make all generative models fully deterministic
B) Non-determinism is a side effect of imprecise floating-point arithmetic and has no functional purpose
C) Non-determinism enables the model to produce diverse, creative outputs from the same prompt, which is essential for tasks like creative writing, art generation, and exploring multiple valid solutions to open-ended problems
D) Non-determinism is only useful for debugging purposes during model development

**Answer:** C
**Explanation:** Many real-world generative tasks are inherently one-to-many: a prompt like "write a poem about autumn" has countless valid responses, and a description like "a castle on a hill" can be realized as infinitely many valid images. Probabilistic sampling from the learned distribution allows the model to explore this space of valid outputs, providing diversity and creativity. This is fundamentally different from tasks like classification where a single correct answer exists. Users can control the degree of randomness via temperature and other sampling parameters (top-k, top-p/nucleus sampling) to balance between deterministic, high-confidence outputs and diverse, exploratory ones depending on the application requirements.
