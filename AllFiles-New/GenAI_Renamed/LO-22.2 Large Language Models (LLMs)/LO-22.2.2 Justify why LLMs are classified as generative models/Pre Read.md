# Pre Read: 49.48.2 — Justify why LLMs are classified as generative models

Machine learning models fall into two broad families: **discriminative** models and **generative** models. A discriminative model learns the boundary between categories — given an email, it outputs "spam" or "not spam." A generative model learns the underlying distribution of the data itself — given a prompt, it can produce an entirely new email that looks like it was written by a human. Large Language Models belong firmly in the generative camp, and understanding why requires examining what happens inside them at both a mathematical and practical level.

## The Generative vs. Discriminative Divide

Consider two different approaches to the task of classifying movie reviews as positive or negative:

- **Discriminative approach**: Train a logistic regression or BERT classifier that learns $P(\text{positive} \mid \text{review})$. It maps input text to a label. It cannot produce new reviews — it can only categorize existing ones.

- **Generative approach**: Train a model that learns $P(\text{next word} \mid \text{previous words})$ across millions of reviews. This model can continue a partial review ("This movie was absolutely...") and generate entirely new reviews from scratch. Given enough data, it implicitly captures the distribution of positive and negative reviews.

LLMs take the generative approach. They learn the joint probability distribution of text by factoring it as a product of conditional probabilities:

$$P(x_1, x_2, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \ldots, x_{t-1})$$

This factorization is the mathematical reason LLMs are generative: they model how text is produced, token by token, which allows them to produce new text by sampling from that same distribution.

## Why This Classification Matters

The generative nature of LLMs has direct practical consequences:

1. **Novel content creation.** When ChatGPT writes a poem about quantum physics, it is not retrieving a stored poem. It is generating a new sequence of tokens by sampling from its learned distribution. Each token is chosen based on the probability the model assigns to it, conditioned on everything that came before. The result is original text that never existed in the training data.

2. **Open-ended outputs.** Unlike a classifier that picks from a fixed set of labels, an LLM can produce outputs of arbitrary length and content. Ask it to explain relativity in the style of a pirate, and it will — because its learned distribution covers the space of all plausible text continuations, including unusual stylistic combinations.

3. **Controllable generation.** Because LLMs model a probability distribution, their outputs can be controlled by adjusting sampling parameters. Lowering the temperature concentrates probability mass on the most likely tokens (producing more predictable text); raising it spreads the mass more evenly (producing more creative, diverse text). This controllability is a hallmark of generative models.

## A Concrete Contrast: BERT vs. GPT

Consider Google's BERT (2018) and OpenAI's GPT-2 (2019). Both are Transformer-based and trained on large text corpora, but they differ fundamentally:

- **BERT** uses masked language modeling: it fills in blanked-out words in a sentence. It excels at understanding text but cannot naturally generate long sequences. It is primarily used for discriminative tasks (classification, NER, extractive QA).

- **GPT-2** uses causal language modeling: it predicts the next token given all previous tokens. It naturally generates long, coherent text. It is fundamentally generative.

This contrast illustrates that being "Transformer-based" or "trained on large data" is not sufficient to be generative. The training objective matters. LLMs use autoregressive next-token prediction — a training objective that directly optimizes the model to generate new sequences — and this is the core reason they are classified as generative models.
