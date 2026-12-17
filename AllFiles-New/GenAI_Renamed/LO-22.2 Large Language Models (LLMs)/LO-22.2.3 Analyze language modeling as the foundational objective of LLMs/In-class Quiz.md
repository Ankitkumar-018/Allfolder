# In-class Quiz: 49.48.3 — Analyze language modeling as the foundational objective of LLMs

### Question 1

What does a language model fundamentally learn to estimate?

A) The semantic meaning of individual words in isolation
B) A probability distribution over sequences of tokens, typically factored as a product of conditional probabilities $P(x_1)P(x_2|x_1)P(x_3|x_1,x_2)\cdots$
C) A one-to-one mapping from input sentences to output sentences, similar to a lookup table
D) The grammatical rules of a language as defined by formal grammars (e.g., context-free grammars)

**Answer:** B

**Explanation:** A language model estimates $P(x_1, x_2, \ldots, x_n)$ — the probability of a sequence of tokens. Using the chain rule of probability, this joint distribution is decomposed into a product of conditional probabilities: $P(x_1) \cdot P(x_2|x_1) \cdot P(x_3|x_1,x_2) \cdots P(x_n|x_1,\ldots,x_{n-1})$. This is the autoregressive factorization that all causal language models (GPT, Llama, etc.) use. Option A describes word embeddings, not language modeling. Option C describes a deterministic mapping, not a probabilistic model. Option D confuses statistical language modeling with rule-based parsing.

---

### Question 2

A language model assigns the following probabilities to two sentences:
- $P(\text{"The cat sat on the mat"}) = 3.2 \times 10^{-8}$
- $P(\text{"Mat the on sat cat the"}) = 1.1 \times 10^{-15}$

What does this difference in probabilities indicate about the language model?

A) The model has memorized the first sentence from its training data and has never seen the second
B) The model has learned statistical regularities of natural language, assigning higher probability to sequences that match observed patterns of word co-occurrence and ordering
C) The model understands the semantic meaning of both sentences and judges the first to be "true"
D) The model uses a grammar checker to filter out syntactically invalid sentences

**Answer:** B

**Explanation:** Language models learn statistical patterns from large corpora. "The cat sat on the mat" follows common English word orderings and co-occurrence patterns observed in training data, so the model assigns it relatively high probability. The scrambled version violates these statistical patterns and receives much lower probability. This does not require memorization (A) — the model generalizes from patterns. It does not require semantic understanding (C) — the model captures distributional statistics, not truth. And language models are not rule-based grammar checkers (D); they are probabilistic models learned from data.

---

### Question 3

Perplexity is a standard evaluation metric for language models. A model has perplexity 25 on a test corpus. Which interpretation is most accurate?

A) The model correctly predicts 25% of tokens in the test corpus
B) On average, the model is as uncertain as if it were choosing uniformly among 25 equally likely tokens at each step
C) The model makes 25 errors per 100 tokens
D) The model's vocabulary contains 25 tokens

**Answer:** B

**Explanation:** Perplexity is defined as $\text{PPL} = \exp\left(-\frac{1}{N}\sum_{i=1}^{N}\log P(x_i|x_{<i})\right)$, which is the exponentiated average negative log-likelihood. A perplexity of 25 means the model's average uncertainty is equivalent to uniformly choosing among 25 options at each token position. Lower perplexity indicates a better model — it is less "confused." Perplexity is not an accuracy percentage (A), not an error count (C), and has nothing to do with vocabulary size (D). A model with a 50,000-token vocabulary can still achieve perplexity 25 if it concentrates its probability mass effectively.
