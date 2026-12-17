# In-class Quiz: 49.48.2 — Justify why LLMs are classified as generative models

### Question 1

What is the fundamental mathematical reason LLMs are classified as generative models?

A) They use the Transformer architecture, which was originally designed for generative tasks
B) They learn the conditional probability $P(x_t \mid x_1, \ldots, x_{t-1})$, enabling them to model the joint distribution of text and sample new sequences from it
C) They are trained on more data than discriminative models, which automatically makes them generative
D) They use backpropagation during training, which is a generative optimization technique

**Answer:** B

**Explanation:** A generative model is one that learns the data distribution $P(x)$. LLMs decompose this into a product of conditional probabilities (autoregressive factorization) and learn each $P(x_t \mid x_1, \ldots, x_{t-1})$. This allows them to sample new text sequences from the learned distribution. The Transformer architecture (A) is used by non-generative models like BERT. Data scale (C) does not determine generative vs. discriminative. Backpropagation (D) is used by both types.

---

### Question 2

BERT and GPT-2 are both Transformer-based models trained on large text corpora. BERT is primarily discriminative, while GPT-2 is generative. What is the key difference that determines this classification?

A) BERT has fewer parameters than GPT-2
B) BERT is trained with masked language modeling (bidirectional), while GPT-2 is trained with causal language modeling (left-to-right next-token prediction)
C) BERT was released by Google while GPT-2 was released by OpenAI, reflecting different design philosophies
D) GPT-2 uses attention mechanisms while BERT does not

**Answer:** B

**Explanation:** The training objective is what determines whether a Transformer model is generative. BERT uses masked language modeling — it fills in blanked tokens using bidirectional context, making it strong for understanding but not for sequential generation. GPT-2 uses causal (autoregressive) language modeling — it predicts the next token from left-to-right context, directly training the model to generate text sequentially. Both use attention mechanisms (D is false), and the releasing organization (C) is irrelevant to the technical classification.

---

### Question 3

A team uses GPT-4 to classify customer complaints into five categories (billing, shipping, product quality, returns, other). A colleague argues: "Since we are using it for classification, GPT-4 is acting as a discriminative model here." Is this argument correct?

A) Yes — any model used for classification is discriminative by definition
B) No — GPT-4 is still a generative model; it generates the category label as text rather than selecting from a fixed probability distribution over labels
C) Yes — GPT-4 switches between generative and discriminative modes depending on the prompt
D) No — GPT-4 is neither generative nor discriminative; it is a foundation model, which is a separate category

**Answer:** B

**Explanation:** A model's classification as generative or discriminative is determined by its internal mechanism, not by the task it is applied to. When GPT-4 classifies a complaint, it generates the answer word (e.g., "billing") as a token from its probability distribution over the entire vocabulary — it does not select from a fixed five-option probability vector the way a discriminative classifier would. The model remains generative; it is simply being used for a classification-like task. There is no "mode switching" (C is false), and "foundation model" describes scale/generality, not the generative/discriminative axis (D is false).
