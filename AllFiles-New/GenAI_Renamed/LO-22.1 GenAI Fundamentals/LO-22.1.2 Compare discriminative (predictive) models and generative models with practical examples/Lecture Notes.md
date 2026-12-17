# Lecture Notes: Discriminative vs. Generative Models

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772469183619-07158943a224.png" alt="ChatGPT Image Mar 2, 2026, 10_02_43 PM.png" />


## Core Definitions

- **Discriminative model**: Learns the conditional probability P(Y | X). Maps inputs to labels/outputs. Draws decision boundaries.
- **Generative model**: Learns the joint distribution P(X, Y) or data distribution P(X). Can produce new data samples and can also classify.

## Mathematical Relationship

- Bayes' Rule connects them: P(Y|X) = P(X|Y) P(Y) / P(X)
- A generative model that knows P(X, Y) can derive P(Y|X) -- so it can do everything a discriminative model does, plus generate
- A discriminative model that only knows P(Y|X) **cannot** recover P(X) -- it cannot generate

## Side-by-Side Comparison

| Aspect | Discriminative | Generative |
|--------|---------------|------------|
| **Learns** | P(Y\|X) -- boundary between classes | P(X) or P(X,Y) -- full data distribution |
| **Primary use** | Classification, regression | Generation, sampling, density estimation |
| **Can generate new data?** | No | Yes |
| **Can classify?** | Yes (directly) | Yes (via Bayes' rule) |
| **Data requirement** | Labeled data required | Can use unlabeled data |
| **Model size** | Typically smaller | Typically larger |
| **Classification accuracy** | Often higher for same data size | Slightly lower (models more than needed) |
| **Training cost** | Lower | Higher |

## Classic Examples

### Discriminative Models
- **Logistic Regression**: Linear decision boundary, outputs P(Y|X)
- **Support Vector Machine (SVM)**: Finds maximum-margin hyperplane
- **Random Forest**: Ensemble of decision trees for classification
- **Neural network classifier (ResNet, BERT-classifier)**: Deep learning for prediction
- **Conditional Random Fields (CRFs)**: Structured prediction for sequences

### Generative Models
- **Naive Bayes**: Models P(X|Y) for each class, uses Bayes' rule
- **Gaussian Mixture Models (GMMs)**: Models data as mixture of Gaussians
- **Hidden Markov Models (HMMs)**: Generative sequence models
- **Variational Autoencoders (VAEs)**: Learn latent space + decoder for generation
- **GANs**: Generator vs. discriminator adversarial training
- **Large Language Models (GPT, LLaMA)**: Autoregressive P(x_t | x_{<t})
- **Diffusion Models (Stable Diffusion)**: Iterative denoising to generate images

## Code Examples

### Discriminative -- Logistic Regression

```python
from sklearn.linear_model import LogisticRegression

model = LogisticRegression()
model.fit(X_train, y_train)
predictions = model.predict(X_test)          # Classification only
probabilities = model.predict_proba(X_test)  # P(Y|X)
# Cannot call model.sample() -- no generation capability
```

### Generative -- Gaussian Mixture Model

```python
from sklearn.mixture import GaussianMixture

gmm = GaussianMixture(n_components=3)
gmm.fit(X_train)                            # Learns P(X)
new_data, _ = gmm.sample(100)               # Generate 100 new points
cluster_labels = gmm.predict(X_test)         # Can also classify
log_likelihood = gmm.score_samples(X_test)   # Density estimation
```

### Generative -- LLM Token Sampling

```python
import torch.nn.functional as F

logits = language_model(input_ids)             # Raw output scores
probs = F.softmax(logits[:, -1, :], dim=-1)    # P(next_token | context)
next_token = torch.multinomial(probs, 1)       # Sample from distribution
```

## Step-by-Step: How Each Family Processes an Email

### Discriminative (Spam Classifier)
1. Receive email text as input X
2. Extract features (word frequencies, sender info, link count)
3. Compute P(spam | X) using learned weights
4. If P(spam | X) > 0.5, label as spam
5. **Output**: A single label -- spam or not spam

### Generative (Email Generator)
1. Learn from corpus of all emails (spam + legitimate)
2. Build internal model of P(email text) -- vocabulary, structure, patterns
3. To generate: sample word by word from P(next_word | previous_words)
4. **Output**: A complete new email that resembles training data
5. **Bonus**: Can also classify by computing P(spam | email) via Bayes' rule

## Key Insights

- **Architecture does not determine family**: The same Transformer architecture powers BERT (discriminative classifier) and GPT (generative model). The **training objective** determines the family.
- **Generative models are more general**: They can do everything discriminative models do, plus generate. But they pay a cost in model size and training compute.
- **Discriminative models are more efficient classifiers**: If classification is the only goal, discriminative models often achieve higher accuracy with less data because they focus only on the decision boundary.
- **Modern trend**: The most capable AI systems (GPT-4, Claude, Gemini) are generative, because learning the full data distribution creates richer internal representations.

## Common Misconceptions

1. "Generative models cannot classify" -- False. They classify via Bayes' rule or by prompting.
2. "Discriminative is always better for classification" -- Not always. With enough data, generative pre-training + fine-tuning often beats pure discriminative training.
3. "GANs are discriminative because they have a discriminator" -- The overall GAN system is generative. The discriminator is a training tool, not the final model.
