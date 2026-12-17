# Pre Read: Discriminative vs. Generative Models

## The Two Fundamental Approaches to Learning from Data

Every machine learning model falls into one of two broad families based on **what it learns** from training data. Understanding this distinction is the single most important conceptual foundation for studying Generative AI.

### Discriminative Models: Learning Boundaries

Consider an email spam filter. It receives thousands of emails labeled "spam" or "not spam." The model's job is to find a **decision boundary** -- a rule that separates spam from legitimate mail. It learns features like the presence of certain keywords, sender reputation, or formatting patterns, and uses them to **classify** new emails into one category or the other.

This is a **discriminative model**. It learns the conditional probability P(label | input) -- "given this email, what is the probability it is spam?" It never needs to understand what a typical spam email *looks like* in full detail. It only needs enough information to draw the boundary between classes.

Common discriminative models include logistic regression, support vector machines, random forests, and standard neural network classifiers. These power the vast majority of production ML systems today: fraud detection, medical diagnosis, sentiment analysis, and image classification.

### Generative Models: Learning the Full Picture

Now consider a different task. Instead of classifying emails, imagine building a system that can **write** realistic-looking spam emails from scratch. To do this, the model must understand far more than just the boundary between spam and non-spam. It must learn the vocabulary, sentence structure, typical offers, formatting tricks, and stylistic patterns that make spam look like spam.

This is a **generative model**. It learns the joint probability P(input, label) or even the full data distribution P(input) itself -- "what does the data look like?" Once a model understands the underlying distribution of data, it can **sample** from that distribution to produce entirely new examples that resemble the training data but are not copies of it.

### A Concrete Analogy

Think of an art museum security guard versus an art forger. The security guard (discriminative model) needs to tell real paintings from fakes. She studies differences -- brushstroke irregularities, pigment analysis, canvas age -- and becomes expert at *classifying*. But she cannot paint. The art forger (generative model) must understand the artist's full creative process -- composition, color palette, technique, materials -- deeply enough to *produce* convincing new works.

The forger necessarily has a richer internal model of the data. This is why generative models are often larger and more computationally expensive, but also more versatile.

### Why This Matters for Generative AI

Modern Generative AI systems -- ChatGPT, DALL-E, Stable Diffusion, GitHub Copilot -- are all generative models at their core. They have learned rich internal representations of text, images, or code, and they produce new content by sampling from those learned distributions. The quality of their output depends directly on how well they have captured the true distribution of their training data.

### Real-World Pairing

In practice, discriminative and generative models often work together. A content moderation pipeline might use a generative model to produce synthetic training examples of harmful content (data augmentation), then feed those examples to a discriminative classifier that flags posts in real time. Neither approach is universally superior -- they solve fundamentally different problems.

### Key Takeaways Before Class

- **Discriminative models** answer "which category?" by learning P(Y|X). They draw boundaries.
- **Generative models** answer "what does this look like?" by learning P(X) or P(X,Y). They create new data.
- Generative models require a deeper understanding of data, which is why they are larger and more powerful.
- All modern GenAI systems (LLMs, diffusion models, GANs) are generative models.
- The two families are complementary, not competing.
