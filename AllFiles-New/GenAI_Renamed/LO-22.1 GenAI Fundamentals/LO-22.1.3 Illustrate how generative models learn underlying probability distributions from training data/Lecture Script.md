# Lecture Script: How Generative Models Learn Probability Distributions

## Why

Every generative AI system -- ChatGPT, Stable Diffusion, music generators, code assistants -- works by learning a probability distribution from training data and then sampling from it. If you do not understand what "learning a distribution" means mechanically, generative AI will seem like magic. This lecture removes the magic and replaces it with precise understanding.

This concept is the bridge between knowing *what* generative models do (create new content) and understanding *how* they do it. Without it, you cannot reason about why models fail, why they hallucinate, why increasing training data helps, or why some architectures work better than others for different data types.

The core insight is deceptively simple: **training is optimization, and the objective being optimized determines what distribution the model learns.**

## What

### The Setup: True Distribution vs. Learned Distribution

Every dataset D = {x_1, x_2, ..., x_N} consists of N samples drawn from an unknown true distribution p_data(x). We never have access to p_data directly -- we only see samples from it.

A generative model defines a parameterized distribution p_theta(x), where theta represents the model's learnable parameters (weights, biases). Training adjusts theta so that p_theta(x) approximates p_data(x) as closely as possible.

The quality of generation depends entirely on how well p_theta matches p_data:
- If p_theta is too narrow (concentrates probability on few examples), outputs will be repetitive
- If p_theta is too broad (spreads probability over unrealistic regions), outputs will be noisy or nonsensical
- If p_theta matches p_data well, outputs will be diverse AND realistic

### Strategy 1: Maximum Likelihood Estimation (MLE)

The most direct approach: find theta that maximizes the probability the model assigns to the training data.

**Objective**: maximize the product of probabilities across all training examples:

theta* = argmax_theta  PRODUCT_i  p_theta(x_i)

Taking the log (for numerical stability), this becomes:

theta* = argmax_theta  SUM_i  log p_theta(x_i)

**How autoregressive LLMs use MLE**: GPT models decompose the probability of a sequence into a product of conditional probabilities using the chain rule:

P(x_1, x_2, ..., x_T) = P(x_1) * P(x_2|x_1) * P(x_3|x_1,x_2) * ... * P(x_T|x_1,...,x_{T-1})

Training maximizes the sum of log P(x_t | x_{<t}) across all tokens in the training corpus. Each token prediction is a classification problem over the vocabulary, and the cross-entropy loss is exactly the negative log-likelihood.

### Strategy 2: Adversarial Training (GANs)

GANs avoid computing p_theta(x) explicitly. Instead, they use a two-player game:

- **Generator G**: Takes random noise z and produces a fake sample G(z)
- **Discriminator D**: Tries to distinguish real samples from G's fakes

Training alternates: D gets better at detecting fakes, then G gets better at fooling D. At equilibrium, G's output distribution matches p_data, and D cannot tell real from fake (50/50 accuracy).

The theoretical result (Goodfellow, 2014): at the Nash equilibrium of this game, p_G = p_data. The generator has implicitly learned the data distribution without ever computing likelihoods.

### Strategy 3: Variational Inference (VAEs)

VAEs introduce a latent variable z and learn two networks:
- **Encoder** q_phi(z|x): maps data to a distribution in latent space
- **Decoder** p_theta(x|z): maps latent codes back to data space

Training maximizes the Evidence Lower Bound (ELBO):

ELBO = E[log p_theta(x|z)] - KL(q_phi(z|x) || p(z))

The first term encourages accurate reconstruction. The second term keeps the latent space smooth and regular (close to a standard Gaussian). This balance means you can generate new data by sampling z from the Gaussian prior and passing it through the decoder.

### Strategy 4: Score Matching (Diffusion Models)

Diffusion models learn the **gradient of the log-probability** (called the "score") rather than the probability itself:

s_theta(x) ≈ nabla_x log p_data(x)

Training adds noise to real data at various levels and trains a neural network to predict the noise (equivalently, to predict the score). At generation time, the model starts from pure noise and iteratively follows the learned score function to reach a high-probability region -- like rolling a ball downhill on the probability landscape.

## How

### MLE in Practice: Training a Simple Autoregressive Model

```python
import torch
import torch.nn as nn

class SimpleLanguageModel(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim)
        self.rnn = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.output = nn.Linear(hidden_dim, vocab_size)

    def forward(self, x):
        emb = self.embedding(x)
        h, _ = self.rnn(emb)
        logits = self.output(h)
        return logits

model = SimpleLanguageModel(vocab_size=10000, embed_dim=128, hidden_dim=256)
criterion = nn.CrossEntropyLoss()  # This IS negative log-likelihood
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

for batch in dataloader:
    input_tokens = batch[:, :-1]   # All tokens except last
    target_tokens = batch[:, 1:]   # All tokens except first
    logits = model(input_tokens)
    loss = criterion(logits.reshape(-1, 10000), target_tokens.reshape(-1))
    loss.backward()
    optimizer.step()
    optimizer.zero_grad()
```

The key line is `CrossEntropyLoss` -- this is mathematically identical to minimizing the negative log-likelihood, which is identical to maximizing the likelihood of the training data under the model.

### Sampling from the Learned Distribution

```python
def generate(model, start_token, max_length=50, temperature=1.0):
    tokens = [start_token]
    for _ in range(max_length):
        x = torch.tensor([tokens])
        logits = model(x)[:, -1, :]         # Last position's logits
        probs = torch.softmax(logits / temperature, dim=-1)  # p_theta(x_t | x_{<t})
        next_token = torch.multinomial(probs, 1).item()       # Sample from distribution
        tokens.append(next_token)
    return tokens
```

The `temperature` parameter controls how "peaked" or "flat" the distribution is at sampling time. Low temperature (0.1) makes the model conservative, picking only high-probability tokens. High temperature (2.0) makes it more random and creative.

### Visualizing Distribution Learning

```python
import numpy as np
from sklearn.mixture import GaussianMixture
import matplotlib.pyplot as plt

# True distribution: mixture of 3 Gaussians in 2D
np.random.seed(42)
true_data = np.vstack([
    np.random.randn(300, 2) + [2, 2],
    np.random.randn(300, 2) + [-2, -2],
    np.random.randn(300, 2) + [2, -2]
])

# Learn the distribution with a GMM
gmm = GaussianMixture(n_components=3)
gmm.fit(true_data)

# Sample from learned distribution
generated_data, _ = gmm.sample(900)

# Compare: do real and generated data look similar?
fig, axes = plt.subplots(1, 2, figsize=(12, 5))
axes[0].scatter(true_data[:, 0], true_data[:, 1], alpha=0.3, s=5)
axes[0].set_title("Real Data (p_data)")
axes[1].scatter(generated_data[:, 0], generated_data[:, 1], alpha=0.3, s=5, color='orange')
axes[1].set_title("Generated Data (p_theta)")
plt.show()
```

If the GMM learned well, the two plots should show the same three-cluster structure. This is the essence of generative modeling at any scale -- learn the distribution, sample from it, and the samples should be indistinguishable from real data.
