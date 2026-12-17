# Lecture Script: 49.47.1 — Define Generative AI and distinguish it from traditional and classical Machine Learning paradigms

## Why

Every few decades, a technological shift redefines what machines can do. The internet made information universally accessible. Mobile computing made it portable. Generative AI is doing something arguably more profound: it is making machines capable of *creation*. Not retrieval, not classification, not optimization — creation of new text, images, music, code, and video that did not exist before.

This matters for every student in this room regardless of your specialization. If you are going into software engineering, generative AI is already writing production code at companies like Google and Meta. If you are headed toward healthcare, generative models are synthesizing training data for rare diseases and drafting clinical notes. If your interest is business, entire industries are being restructured around AI-generated content, from marketing copy to financial analysis.

But here is the critical point: generative AI is not a separate field from machine learning. It is built on the same mathematical foundations — probability, optimization, linear algebra. What changes is the *objective*. Instead of training a model to say "this is a cat," we train it to say "here is what a new cat looks like." Understanding exactly where this distinction lies — and where it blurs — is the foundation for everything else in this course.

## What

### Defining the Three Paradigms

**Classical Machine Learning** refers to algorithms that operate on structured, hand-engineered features. The pipeline is: raw data, then feature extraction (by a human), then model training, then prediction. Key algorithms include linear regression, logistic regression, decision trees, random forests, support vector machines, and k-nearest neighbors. The outputs are discrete labels (classification), continuous values (regression), or cluster assignments (unsupervised learning). The critical characteristic is that a domain expert must decide what features the model sees.

**Deep Learning** automates feature extraction through neural networks with multiple layers. A CNN learns spatial hierarchies from images. An RNN or LSTM learns temporal patterns from sequences. A transformer learns contextual relationships through self-attention. The outputs remain primarily analytical: class probabilities, regression values, sequence labels, or embeddings. Deep learning models are overwhelmingly *discriminative* — they model P(Y|X), the probability of a label given an input.

**Generative AI** encompasses models whose primary purpose is to generate new data instances. The model learns the data distribution P(X) or the conditional distribution P(X|C) where C is a conditioning signal (like a text prompt). When you ask ChatGPT to "write a poem about autumn," it is sampling from a conditional distribution over token sequences given the prompt. The output is not a label — it is a novel artifact.

### The Mathematical Dividing Line

| Property | Classical ML | Deep Learning | Generative AI |
|----------|-------------|---------------|---------------|
| Feature design | Manual | Learned | Learned |
| Primary objective | P(Y given X) or clustering | P(Y given X) | P(X) or P(X given C) |
| Output | Labels, scores | Labels, scores, embeddings | New data (text, images, audio) |
| Training signal | Labeled data (supervised) or structure (unsupervised) | Labeled data or self-supervised objectives | Self-supervised (next-token, denoising, reconstruction) |
| Scale | Thousands to millions of samples | Millions to billions | Billions of tokens/images |

### Important Nuances

Not all deep learning is discriminative, and not all generative AI is deep learning. Gaussian Mixture Models and Hidden Markov Models are generative models from the classical era. Conversely, many modern generative systems (GPT, Stable Diffusion, DALL-E) are built on deep learning architectures. The paradigm labels describe the *objective*, not the architecture.

## How

### Demonstration 1: Classical ML — Iris Classification

```python
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split

# Load and split data
X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Train a classical ML model
clf = DecisionTreeClassifier(max_depth=3)
clf.fit(X_train, y_train)

# Output: a class label
prediction = clf.predict(X_test[:1])
print(f"Predicted class: {prediction[0]}")  # e.g., 2 (virginica)
```

The model ingests four hand-measured features (sepal length, sepal width, petal length, petal width) and outputs one of three class labels. It cannot generate a new flower.

### Demonstration 2: Deep Learning — Image Classification

```python
import torch
import torchvision.models as models
import torchvision.transforms as transforms
from PIL import Image

# Load a pretrained ResNet (deep learning classifier)
model = models.resnet18(pretrained=True)
model.eval()

# Preprocess an image
transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# img = transform(Image.open("dog.jpg")).unsqueeze(0)
# output = model(img)
# predicted_class = output.argmax(dim=1)
# Output: one of 1000 ImageNet class labels
```

ResNet learns its own features from pixels — no hand-engineering — but the output is still a class label.

### Demonstration 3: Generative AI — Text Generation

```python
from transformers import pipeline

# Load a generative language model
generator = pipeline("text-generation", model="gpt2")

# Generate new text
output = generator(
    "The future of artificial intelligence is",
    max_length=50,
    num_return_sequences=1
)
print(output[0]["generated_text"])
# Output: entirely new text that did not exist in the training data
```

The GPT-2 model samples from a learned probability distribution over token sequences. Each call produces different output. The model is not classifying — it is *creating*.

### Key Takeaway for Students

Run these three examples side by side. The classical model outputs `2`. The deep learning model outputs `golden retriever`. The generative model outputs a paragraph of novel English prose. Same mathematical foundations — probability and gradient descent — but fundamentally different objectives and capabilities.
