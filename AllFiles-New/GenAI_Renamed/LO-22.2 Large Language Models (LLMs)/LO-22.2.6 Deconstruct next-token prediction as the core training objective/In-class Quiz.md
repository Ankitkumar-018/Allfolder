# In-class Quiz: 49.48.6 — Deconstruct next-token prediction as the core training objective

### Question 1

During training, an autoregressive LLM processes the sequence "The cat sat on the". What does the model's training objective require at each position?

A) Predict a vector embedding that is similar to the embedding of the next token using cosine similarity
B) At each position $t$, output a probability distribution over the entire vocabulary and minimize the cross-entropy loss between this distribution and the one-hot encoding of the actual next token $x_{t+1}$
C) Classify each token into its correct part-of-speech category (noun, verb, adjective, etc.)
D) Reconstruct randomly masked tokens using bidirectional context from both left and right

**Answer:** B

**Explanation:** The core training objective of autoregressive LLMs is next-token prediction via cross-entropy loss. At each position $t$, the model outputs logits over the vocabulary, applies softmax to produce a distribution $\hat{P}(x_{t+1} \mid x_{\leq t})$, and the loss is $-\log \hat{P}(x_{t+1}^* \mid x_{\leq t})$ where $x_{t+1}^*$ is the actual next token. This is equivalent to minimizing KL divergence from the one-hot target distribution. Option A describes a contrastive objective (used in CLIP, not LLMs). Option C describes POS tagging. Option D describes masked language modeling (BERT), not autoregressive modeling.

---

### Question 2

Teacher forcing is a training technique used in autoregressive language models. Which statement correctly describes teacher forcing?

A) The model generates tokens autoregressively during training, using its own previous predictions as input for the next step
B) During training, the model always receives the ground-truth previous tokens as input, regardless of what it would have predicted
C) A separate "teacher" model generates the training data, and the student model learns to imitate it
D) The model is trained only on examples where it initially makes the correct prediction, filtering out difficult examples

**Answer:** B

**Explanation:** Teacher forcing means that during training, the model receives the actual ground-truth sequence as input at every position, not its own predictions. This is computationally efficient because it allows parallelization — the model can process all positions simultaneously since the inputs are all known. Without teacher forcing (Option A), training would be sequential and errors would compound, leading to slower convergence and exposure bias. Teacher forcing is unrelated to knowledge distillation from a separate teacher model (C) or curriculum learning by filtering examples (D). Note that teacher forcing creates a train-test discrepancy: during inference, the model must use its own predictions, which it never experienced during training.

---

### Question 3

After training, an LLM generates text by repeatedly sampling from its predicted next-token distribution. What happens when the softmax temperature is set to 0 (or equivalently, argmax decoding is used)?

A) The model generates random tokens uniformly sampled from the vocabulary
B) The model always selects the single highest-probability token at each step, producing deterministic (greedy) output
C) The model refuses to generate any output because temperature 0 is undefined
D) The model generates the most creative and diverse text because it has full freedom to explore the distribution

**Answer:** B

**Explanation:** As temperature $\tau \to 0$, the softmax distribution $P(x_i) = \frac{\exp(z_i/\tau)}{\sum_j \exp(z_j/\tau)}$ concentrates all probability mass on the token with the highest logit. This is equivalent to argmax decoding (greedy decoding): the model deterministically selects the most probable token at each step. The output is entirely deterministic — the same prompt always produces the same completion. Option A describes temperature $\to \infty$ (uniform random). Option D is the opposite of what happens — low temperature reduces diversity. Greedy decoding often produces repetitive text because the model gets stuck in high-probability loops, which is why practical systems use temperatures between 0.3 and 1.0.
