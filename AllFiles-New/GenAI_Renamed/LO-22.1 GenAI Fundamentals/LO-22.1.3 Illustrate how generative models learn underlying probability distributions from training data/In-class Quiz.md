# In-class Quiz: 49.47.3 — Illustrate how generative models learn underlying probability distributions from training data

### Question 1
In a Variational Autoencoder (VAE), what role does the latent space play in learning the underlying data distribution?

A) The latent space stores exact copies of training examples for retrieval during generation
B) The latent space provides a compressed, continuous representation where nearby points decode to semantically similar outputs, enabling the model to learn and sample from the data distribution
C) The latent space is a lookup table that maps each class label to a fixed output template
D) The latent space is only used during training and is discarded at inference time since the decoder memorizes all outputs

**Answer:** B
**Explanation:** The latent space in a VAE is a lower-dimensional, continuous representation that captures the essential structure of the data distribution. The encoder maps inputs to distributions in this space (typically Gaussians parameterized by a mean and variance), while the decoder maps latent points back to data space. Because the latent space is continuous and regularized (via the KL divergence term), nearby points produce semantically similar outputs, and interpolation between points yields smooth transitions. This enables generation of novel samples by sampling from the learned latent distribution -- the model has learned a compressed approximation of the true data distribution, not memorized individual examples.

### Question 2
During training, a generative model is shown 100,000 images of human faces. After training, it generates a face that does not match any training example but looks photorealistic. What does this demonstrate about how the model learned from the data?

A) The model memorized and is retrieving the closest training example with minor pixel-level perturbations
B) The model learned the underlying probability distribution of facial features (geometry, texture, proportions) and can sample novel points from that distribution
C) The model randomly combines pixels until an image passes a quality threshold
D) The model copies features from exactly two training images and blends them together

**Answer:** B
**Explanation:** When a generative model produces a novel, realistic face that does not exist in the training set, it demonstrates that the model has learned the statistical regularities of the training distribution -- the correlations between facial features, typical proportions, lighting patterns, and textures. Rather than memorizing specific examples, it has approximated the high-dimensional probability distribution P(X) over face images. Generating a new face corresponds to sampling a new point from this learned distribution. This is the core capability of generative modeling: capturing the structure of the data well enough to produce new, plausible instances.

### Question 3
A generative language model trained on English text assigns high probability to the sentence "The cat sat on the mat" and very low probability to "Mat the on sat cat the." What does this reveal about the probability distribution the model has learned?

A) The model has memorized the first sentence from its training data and rejects any sentence not in its memory
B) The model has learned the syntactic and semantic structure of English, encoding which word sequences have high probability density under the language distribution
C) The model only learned word frequencies and assigns probability based on how common individual words are
D) The model uses a fixed grammar rulebook that was programmed before training

**Answer:** B
**Explanation:** The model has learned a probability distribution over sequences of tokens that reflects the statistical structure of natural English. This includes word order (syntax), co-occurrence patterns (semantics), and contextual dependencies. "The cat sat on the mat" has high probability because it follows learned patterns of English grammar and meaning, while the scrambled version violates these patterns. Critically, the model did not memorize specific sentences nor rely on hard-coded rules -- it learned conditional probabilities P(next word | preceding words) from millions of examples, effectively approximating the distribution of well-formed English text. This is how autoregressive models like GPT represent language.
