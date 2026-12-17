# Lecture Notes: How Generative Models Learn Probability Distributions

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772469597197-37873c50e733.png" alt="ChatGPT Image Mar 2, 2026, 10_09_43 PM.png" />

## The Core Idea

- Every dataset is a finite sample from an unknown true distribution p_data(x)
- A generative model learns a parameterized approximation p_theta(x)
- Training = adjusting theta so p_theta(x) matches p_data(x)
- Generation = sampling new data points from p_theta(x)

## Four Strategies for Learning Distributions

### 1. Maximum Likelihood Estimation (MLE)

- **Objective**: Find theta that maximizes the probability assigned to training data
- **Formula**: theta* = argmax SUM_i log p_theta(x_i)
- **Used by**: Autoregressive models (GPT, LLaMA), flow-based models
- **Intuition**: If the model thinks the training data is "highly probable," it has learned a good distribution

**Autoregressive decomposition** (chain rule):
```
P(x_1, x_2, ..., x_T) = P(x_1) * P(x_2|x_1) * P(x_3|x_1,x_2) * ...
```

Each factor P(x_t | x_{<t}) is a classification over the vocabulary, trained with cross-entropy loss.

```python
loss = nn.CrossEntropyLoss()(logits, targets)
# CrossEntropyLoss = negative log-likelihood
# Minimizing this = maximizing likelihood of training data
```

### 2. Adversarial Training (GANs)

- **Components**: Generator G (creates fakes) + Discriminator D (detects fakes)
- **Objective**: Minimax game -- G minimizes, D maximizes
- **Formula**: min_G max_D [E[log D(x)] + E[log(1 - D(G(z)))]]
- **Result**: At equilibrium, p_G = p_data (Goodfellow, 2014)
- **Key property**: Never computes explicit probabilities -- learns distribution implicitly

| Advantage | Disadvantage |
|-----------|-------------|
| Produces sharp, realistic samples | Training is unstable |
| No need for likelihood computation | Mode collapse risk |
| Works well for images | Cannot evaluate log-likelihood |

### 3. Variational Inference (VAEs)

- **Components**: Encoder q(z|x) + Decoder p(x|z)
- **Objective**: Maximize ELBO = E[log p(x|z)] - KL(q(z|x) || p(z))
- **First term**: Reconstruction quality (can we recover x from z?)
- **Second term**: Regularization (keep latent space close to Gaussian)
- **Generation**: Sample z ~ N(0,I), pass through decoder

```python
# VAE loss function
recon_loss = F.binary_cross_entropy(x_reconstructed, x_original, reduction='sum')
kl_loss = -0.5 * torch.sum(1 + log_var - mu.pow(2) - log_var.exp())
total_loss = recon_loss + kl_loss
```

### 4. Score Matching (Diffusion Models)

- **Learns**: The score function s(x) = gradient of log p_data(x)
- **Training**: Add noise to real data, train network to predict the noise
- **Generation**: Start from pure noise, iteratively denoise using learned score
- **Intuition**: The score function points "uphill" on the probability landscape

**Forward process** (add noise):
```
x_t = sqrt(alpha_t) * x_0 + sqrt(1 - alpha_t) * epsilon
```

**Reverse process** (remove noise):
```
x_{t-1} = denoise(x_t, predicted_noise, t)
```

## Comparison Table

| Strategy | Explicit P(x)? | Sample Quality | Training Stability | Example Models |
|----------|---------------|----------------|-------------------|----------------|
| MLE | Yes | Moderate | Stable | GPT, LLaMA |
| Adversarial | No | High (sharp) | Unstable | StyleGAN, DCGAN |
| Variational | Lower bound | Moderate (blurry) | Stable | VAE, VQ-VAE |
| Score Matching | No (has score) | Very High | Stable | DDPM, Stable Diffusion |

## Step-by-Step: How GPT Learns P(text)

1. **Tokenize**: Convert training text to token sequences
2. **Window**: Create (context, next_token) pairs from sequences
3. **Forward pass**: Model predicts probability distribution over vocabulary for next token
4. **Loss**: Compute cross-entropy between prediction and actual next token
5. **Backprop**: Update weights to increase probability of correct token
6. **Repeat**: Over billions of tokens, model learns P(token | context) for all contexts
7. **Result**: The model has implicitly learned P(text) through the chain rule decomposition

## Key Insights

- **MLE is the most widely used strategy** -- every autoregressive LLM uses it
- **GANs learn distributions implicitly** -- they cannot tell you P(x) for a given x, but they can sample from the distribution
- **VAEs trade sample quality for a smooth latent space** -- useful when you need interpolation between data points
- **Diffusion models achieve the best image quality** by learning the score function and using iterative refinement
- **All strategies solve the same fundamental problem**: make p_theta(x) match p_data(x)

## Common Failure Modes in Distribution Learning

- **Underfitting**: p_theta is too simple to capture p_data -- outputs look unrealistic
- **Overfitting/memorization**: p_theta places all probability mass on training examples -- outputs are copies, not novel
- **Mode collapse (GANs)**: p_theta captures only some modes of p_data -- outputs lack diversity
- **Posterior collapse (VAEs)**: Encoder ignores input, latent space becomes uninformative
- **Hallucination (LLMs)**: p_theta assigns nonzero probability to factually incorrect sequences
