# Pre Read: How Generative Models Learn Probability Distributions

## From Data to Distribution

Every dataset is a finite collection of samples drawn from some unknown, true probability distribution. When you collect 10,000 photos of human faces, those photos are samples from the vast, complex distribution of "all possible human face images." The distribution itself encodes everything: skin tones, face shapes, lighting conditions, expressions, hairstyles, and the subtle correlations between them (e.g., smiling faces tend to have raised cheeks and visible teeth).

A generative model's goal is to learn an approximation of this true distribution from the finite samples it sees during training. Once it has a good approximation, it can **sample** from it to produce new faces that look realistic but were never in the training set.

## The Probability Distribution Intuition

Think of a probability distribution as a landscape of hills and valleys over the space of all possible data points. High peaks represent data configurations that are common (a well-lit frontal face photo), while valleys represent configurations that are rare or impossible (random noise, an image that is half face and half car).

Training a generative model is like sculpting this landscape. The model starts with a flat or random landscape and gradually reshapes it so that the peaks align with the patterns in the training data. The better the model, the more closely its learned landscape matches the true distribution.

## Three Core Learning Strategies

Different generative architectures learn distributions in fundamentally different ways:

**Maximum Likelihood Estimation (MLE)**: The model has explicit parameters defining a probability distribution (e.g., means and variances of Gaussians). Training adjusts these parameters to maximize the probability the model assigns to the training data. If the model thinks the training data is "likely," its distribution is a good fit. This is how autoregressive models like GPT work -- they maximize P(next token | previous tokens) across the training corpus.

**Adversarial Training**: In GANs, a generator network tries to produce realistic samples while a discriminator network tries to distinguish real from generated samples. Through this competitive game, the generator's output distribution converges toward the real data distribution without ever explicitly computing probabilities.

**Variational Inference**: VAEs learn a compressed "latent space" representation of the data and a decoder that maps from latent space back to data space. Training balances reconstruction quality against the regularity of the latent space, resulting in a model that can generate new data by sampling from the latent space.

## Why This Matters

The quality of any generative AI system -- whether it generates text, images, music, or code -- depends entirely on how well it has captured the underlying probability distribution of its training data. A model that assigns high probability to nonsensical outputs will generate gibberish. A model that captures the distribution too narrowly will produce repetitive, unoriginal outputs. The art and science of generative AI is finding the right balance.

Understanding probability distributions is also essential for diagnosing problems. When a language model "hallucinates" (produces plausible-sounding but false statements), it is because its learned distribution assigns non-negligible probability to those false outputs. When an image generator produces distorted hands, it is because the distribution over hand configurations was not learned accurately. Every failure of a generative model can be traced back to a failure in distribution learning.

## Key Terms to Know

- **Probability distribution**: A mathematical function that assigns probabilities to all possible outcomes
- **Maximum Likelihood Estimation (MLE)**: Adjusting model parameters to maximize the probability of observed data
- **Latent space**: A compressed, lower-dimensional representation learned by models like VAEs
- **Sampling**: Drawing new data points from the learned distribution
- **Mode collapse**: When a generative model learns only a subset of the true distribution (common in GANs)
