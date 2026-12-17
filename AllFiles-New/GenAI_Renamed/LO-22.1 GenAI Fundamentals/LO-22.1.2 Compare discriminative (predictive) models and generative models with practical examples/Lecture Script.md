# Lecture Script: Discriminative vs. Generative Models

## Why

Every student in this room has already used both discriminative and generative models, even if they did not know the terminology. When Gmail moves a suspicious message to your spam folder, that is a discriminative model. When ChatGPT writes a paragraph for you, that is a generative model. These two families represent the deepest split in all of machine learning, and understanding it is essential before we can study any GenAI architecture.

The reason this matters beyond taxonomy is **capability**. Discriminative models are powerful classifiers, but they cannot create. Generative models can both understand and create, which is why they are the engine behind the current AI revolution. If you only know discriminative ML, you will be limited to building systems that sort and label. If you understand generative modeling, you can build systems that design, compose, code, and invent.

Let us make this distinction precise.

## What

### The Mathematical Core

A discriminative model learns the **conditional distribution** P(Y | X) -- the probability of a label Y given an input X. It asks: "Given this data point, what class does it belong to?"

A generative model learns either the **joint distribution** P(X, Y) or the **marginal distribution** P(X). It asks: "What does this data look like overall?" Once it knows P(X), it can generate new samples from that distribution.

By Bayes' rule, P(Y | X) = P(X | Y) P(Y) / P(X). A generative model that knows P(X, Y) can always compute P(Y | X), so it can do classification *in addition to* generation. The reverse is not true -- a discriminative model cannot generate data.

### Comparison Table

| Property | Discriminative | Generative |
|---|---|---|
| Learns | P(Y\|X) | P(X) or P(X,Y) |
| Primary task | Classification / Regression | Data generation / Sampling |
| Can classify? | Yes (directly) | Yes (via Bayes' rule) |
| Can generate? | No | Yes |
| Training data | Labeled examples | Labeled or unlabeled |
| Typical size | Smaller | Larger |
| Examples | Logistic regression, SVM, ResNet classifier | GPT, VAE, GAN, Diffusion models |

### Practical Examples

**Email Spam Detection (Discriminative)**
A logistic regression model trained on 50,000 labeled emails learns weights for features like "contains 'free money'" or "sender domain reputation." It outputs P(spam | email) and thresholds at 0.5. It never generates an email.

**Text Generation (Generative)**
GPT-4 is trained on trillions of tokens to learn P(next_token | previous_tokens). At inference, it samples token by token from this distribution, generating coherent paragraphs. It has learned the structure of language itself.

**Image Classification vs. Image Generation**
A ResNet classifier trained on ImageNet learns P(cat | image). It can tell you whether a photo contains a cat. Stable Diffusion learns P(image), the distribution over all natural images. It can produce a photorealistic cat image that never existed before.

## How

### Implementing Both in Python

Here is a minimal side-by-side comparison using scikit-learn (discriminative) and a simple generative approach.

**Discriminative: Logistic Regression Classifier**

```python
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

model = LogisticRegression(max_iter=200)
model.fit(X_train, y_train)

# Discriminative: predicts class label
print(model.predict(X_test[:5]))       # e.g., [0, 2, 1, 1, 0]
print(model.predict_proba(X_test[:1])) # P(Y|X) for each class
```

This model can classify but cannot generate new Iris flower measurements.

**Generative: Gaussian Mixture Model**

```python
from sklearn.mixture import GaussianMixture
import numpy as np

X, y = load_iris(return_X_y=True)

gmm = GaussianMixture(n_components=3, covariance_type='full')
gmm.fit(X)

# Generative: can create new synthetic data points
synthetic_samples, labels = gmm.sample(10)
print(synthetic_samples[:3])  # New flower measurements that look realistic

# Can ALSO classify (via Bayes' rule internally)
print(gmm.predict(X[:5]))    # Cluster assignments
```

The GMM learns the full distribution P(X) and can both generate new samples and perform classification.

**Generative: LLM-Style Next-Token Prediction**

```python
import torch
import torch.nn.functional as F

# Simplified autoregressive generation (conceptual)
logits = model(input_tokens)          # Model outputs raw scores
probs = F.softmax(logits, dim=-1)     # Convert to probability distribution
next_token = torch.multinomial(probs, num_samples=1)  # Sample from P(x_t | x_<t)
```

This three-line pattern -- compute logits, convert to probabilities, sample -- is the core of every LLM. The model has learned P(X) over sequences, and generation is just repeated sampling.

### Key Insight for Students

The fundamental difference is not about model architecture -- it is about **what the model is trained to learn**. The same neural network backbone (say, a Transformer) can be trained as a discriminative classifier (BERT for sentiment analysis) or as a generative model (GPT for text generation). The training objective determines the family.

### When to Use Which

- Use **discriminative** when you need accurate prediction on labeled tasks and do not need to generate new data.
- Use **generative** when you need to create new content, augment datasets, understand data distributions, or build systems that can both classify and create.

In modern AI, the most capable systems are generative because learning the full data distribution gives them a richer world model, which transfers to downstream tasks better than narrow discriminative training.
