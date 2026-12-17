# AI / ML / GenAI Interview Prep (Technical Mentor Role)

> Written in simple language. Every topic follows the same pattern:
> **Definition → Simple example → Remember this → Say this in the interview.**

**Role:** AI, ML & Generative AI Technical Mentor (Intellipaat), 4–7 yrs, Hyderabad & Pune.
**Why this matters:** It is a *mentor* role. They test whether you can explain hard things in an easy way. Practice every topic out loud as if teaching a beginner.

---

## Table of Contents

0. [How to position yourself](#0-how-to-position-yourself)
1. [Phase 1: AI Fundamentals (Lessons 1–4)](#1-phase-1-ai-fundamentals)
2. [Phase 2: Machine Learning (Lessons 5–13)](#2-phase-2-machine-learning)
3. [Phase 3: Deep Learning (Lessons 14–22)](#3-phase-3-deep-learning)
4. [Phase 4: NLP and Transformers (Lessons 23–32)](#4-phase-4-nlp-and-transformers)
5. [Phase 5: Generative AI and Applications (Lessons 33–40)](#5-phase-5-generative-ai-and-applications)
6. [Python, Libraries, SQL, DSA, Git](#6-python-libraries-sql-dsa-git)
7. [Mentor-specific preparation](#7-mentor-specific-preparation)
8. [Rapid-fire Q&A](#8-rapid-fire-qa)
9. [Last-night checklist](#9-last-night-checklist)

**Priority if time is short:** Lessons 1–4, 5–8, 11–13, 24–26, 29–31, 33–34, 36–38. Skim the rest.

---

## 0. How to position yourself

You know MERN, Python, SQL. The role wants AI/ML depth. Be honest and confident:

> "I am a developer with X years in MERN, Python and SQL. I have built full-stack apps, and recently I focused on AI: ML basics, neural networks, Transformers, and building LLM apps with RAG. I enjoy explaining concepts with simple examples, and I want to mentor students through real projects."

**Your advantage:** LLM API integration, RAG apps and AI agents are mostly *backend + API + database work*. You already do that.

---

# 1. Phase 1: AI Fundamentals

## Lesson 1: What is Artificial Intelligence?

**Definition:** AI means making a computer do tasks that normally need human thinking.

**Simple example:** Understanding speech ("Hey Siri"), recognizing a face, recommending a movie, answering a question, driving a car.

**Old AI vs new AI:**

| | How it works | Example |
|---|---|---|
| Old AI | Humans write rules | `IF email has "win money" THEN spam` |
| New AI | Computer learns from examples | Show 1 million labeled emails; it finds the patterns |

The problem with rules is that spammers change their words, and you can never write enough rules. Learning from data solves this.

**Remember this:** AI is the *goal* ("make computers smart"). ML, DL and GenAI are *ways to reach* that goal.

**Say this in the interview:** "AI is the field of making machines perform tasks that need human intelligence, like understanding language, recognizing images or making decisions."

---

## Lesson 2: AI vs ML vs DL vs GenAI

Think of four circles, one inside another, like nesting dolls:

```
┌─────────────────────────────────────┐
│ AI  (the big goal)                  │
│  ┌───────────────────────────────┐  │
│  │ ML  (learn from data)         │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │ DL  (brain-like layers) │  │  │
│  │  │  ┌───────────────────┐  │  │  │
│  │  │  │ GenAI (creates    │  │  │  │
│  │  │  │ new content)      │  │  │  │
│  │  │  └───────────────────┘  │  │  │
│  │  └─────────────────────────┘  │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

| Term | Definition | Simple example |
|---|---|---|
| **AI** | Any machine that acts smart (even with plain rules) | Rule-based chess program |
| **ML** | AI that learns patterns from data instead of rules | Spam filter, house price prediction |
| **DL** | ML that uses neural networks (many layers) and finds features by itself | Face recognition, voice assistants |
| **GenAI** | DL that creates new content (text, images, code) | ChatGPT writing an email |

**Why DL is special:** In normal ML a human says "look at these features". In DL you give raw data (photos), and the network learns "edges → shapes → ears → this is a cat" by itself.

**Remember this:** ML and DL mostly *predict or classify* ("is this spam?"). GenAI *creates* ("write an email").

**Traditional programming vs ML:**
```
Traditional:  Rules + Data   → Answers
ML:           Data + Answers → Rules (the model)
```

**Say this in the interview:** "AI is the big goal. ML is part of AI where machines learn from data. Deep Learning is part of ML that uses multi-layer neural networks. Generative AI is part of deep learning that creates new content. So AI contains ML, ML contains DL, and DL contains GenAI."

---

## Lesson 3: Types of Machine Learning

### Supervised learning
**Definition:** Learn from data that has the correct answers (labels).
**Simple example:** A teacher shows 1000 photos labeled "cat" or "dog". Later you show a new photo and it says "dog".
Two kinds:
- **Regression:** predict a number (house price = ₹50 lakh).
- **Classification:** predict a category (spam / not spam).

### Unsupervised learning
**Definition:** Learn from data with no answers. The model finds hidden groups or patterns.
**Simple example:** A shop gives the model purchase history. It groups customers into "budget buyers", "luxury buyers", "weekend shoppers" without being told the groups exist.

### Reinforcement learning
**Definition:** An agent learns by trying actions and getting rewards or penalties.
**Simple example:** Training a dog. Good action gives a treat, bad action gives nothing. A game AI learns chess by playing millions of games and winning or losing.

| Type | Has labels? | Goal | Example |
|---|---|---|---|
| Supervised | Yes | Predict answer | Spam detection |
| Unsupervised | No | Find groups/patterns | Customer segments |
| Reinforcement | Reward signal | Maximize reward | Game-playing bot |

**Bonus:** LLMs are trained with *self-supervised* learning. The "label" is just the next word in the text itself. Later, RLHF (reinforcement learning from human feedback) makes them more helpful.

**Say this in the interview:** "Supervised uses labeled data, unsupervised finds patterns in unlabeled data, and reinforcement learning learns from rewards through trial and error."

---

## Lesson 4: Real-world AI and the AI workflow

**Real-world uses:** Netflix recommendations, Google Maps traffic, fraud detection, face unlock, medical scan analysis, chatbots, Gmail spam filter, self-driving cars.

**The AI project workflow (like cooking a meal):**

| Step | What happens | Cooking comparison |
|---|---|---|
| 1. Define problem | What do we want to predict? | Decide the dish |
| 2. Collect data | Gather data | Buy ingredients |
| 3. Clean data | Fix missing/wrong values | Wash and cut vegetables |
| 4. Feature engineering | Pick/create useful columns | Prepare spices |
| 5. Split data | Train / validation / test | Keep some for tasting |
| 6. Train model | Model learns | Cook |
| 7. Evaluate | Check accuracy on test data | Taste |
| 8. Tune | Improve settings | Adjust salt |
| 9. Deploy | Put it in an app/API | Serve |
| 10. Monitor | Watch for drops in quality | Check feedback |

**Remember this:** In real projects, about 70–80% of time goes to data cleaning, not model building.

---

# 2. Phase 2: Machine Learning

## Lesson 5: What is ML? Data, features and labels

**Definition:** ML is teaching computers to find patterns in data and use them to make predictions.

**Simple example (house prices):**

| Area (sqft) | Bedrooms | City | **Price (₹ lakh)** |
|---|---|---|---|
| 1000 | 2 | Pune | 50 |
| 1500 | 3 | Hyderabad | 80 |

- **Features (X)** = inputs: area, bedrooms, city.
- **Label / target (y)** = the answer we want: price.
- **Model** = the formula or pattern learned from the table.
- **Training** = showing the model many rows so it learns.
- **Prediction** = giving a new house and getting a price.

**Remember this:** Features are the *questions*, the label is the *answer*.

---

## Lesson 6: Training, validation and test data

**Definition:** We split data into three parts so we can check whether the model really learned, or only memorized.

**Simple example (a student):**

| Split | Role | Student analogy | Typical size |
|---|---|---|---|
| **Training** | Model learns from it | Practice questions | 60–80% |
| **Validation** | Tune settings, pick best model | Mock test | 10–20% |
| **Test** | Final score, used only once | Final exam | 10–20% |

**Why not test on training data?** A student who memorized the practice paper scores 100% on it, but that proves nothing about the real exam.

**Data leakage (common mistake):** Test information accidentally sneaks into training (e.g., scaling the whole dataset before splitting). Always fit the scaler on training data only.

```python
from sklearn.model_selection import train_test_split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
```

---

## Lesson 7: Linear Regression (predict a number)

**Definition:** Draw the best straight line through data to predict a number.

**Simple example:** Bigger house means higher price. The line is `price = w × area + b`.
- `w` (weight/slope): how much the price rises per extra sqft.
- `b` (bias/intercept): the starting price when area is 0.

**How it finds the best line:** It tries lines and picks the one with the smallest total error (usually **MSE**, mean squared error).

```python
from sklearn.linear_model import LinearRegression
model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
```

**Metrics:**
- **MAE** = average mistake size (easy to read).
- **MSE / RMSE** = punishes big mistakes more.
- **R²** = how much of the variation the model explains (1 is perfect, 0 is useless).

**Say this in the interview:** "Linear regression fits a straight line to predict a continuous value by minimizing squared error."

---

## Lesson 8: Classification (predict a category)

**Definition:** Predict which group something belongs to.

**Simple example:** Email → spam or not spam. Tumor → harmful or harmless.

**Common algorithms (one line each):**
- **Logistic Regression:** gives a probability between 0 and 1 using the sigmoid curve (despite the name, it classifies).
- **KNN:** look at the k nearest neighbors and take a vote.
- **Decision Tree:** a series of yes/no questions (like a flowchart).
- **Random Forest:** many trees voting together (more stable).
- **Gradient Boosting / XGBoost:** trees built one after another, each fixing the last one's mistakes.
- **SVM:** finds the best dividing boundary between classes.

**Confusion matrix:**
```
                Predicted YES   Predicted NO
Actual YES          TP              FN
Actual NO           FP              TN
```

**Metrics with a spam example:**

| Metric | Meaning | Spam example |
|---|---|---|
| Accuracy | % of all correct answers | Misleading if 99% of mail is not spam |
| **Precision** | Of mails I called spam, how many truly were? | Avoid sending good mail to spam |
| **Recall** | Of all real spam, how many did I catch? | Avoid missing spam |
| **F1** | Balance of precision and recall | Use for imbalanced data |

**Memory trick:** Precision = "when I say yes, am I right?" Recall = "did I find all the yeses?"

**Imbalanced data:** If 99% of data is "not fraud", a model that always says "not fraud" gets 99% accuracy but is useless. Use F1, class weights, or oversampling.

---

## Lesson 9: Unsupervised learning (clustering and patterns)

**Definition:** Find natural groups or structure in data that has no labels.

**K-Means clustering (simple example):** Customers by age and spending.
1. Pick k (say 3 groups).
2. Place 3 random centers.
3. Assign each customer to the nearest center.
4. Move each center to the middle of its group.
5. Repeat until stable.

**Choosing k:** the *elbow method* or *silhouette score*.

**Other tools:**
- **PCA:** reduces many columns to fewer important ones (compressing a 3D photo to 2D while keeping the main shape).
- **DBSCAN:** finds groups by density and detects outliers.

**Use cases:** customer segmentation, anomaly detection, recommendation systems.

---

## Lesson 10: Model training, predictions and parameters

**Definition:** Training means adjusting the model's internal numbers until its predictions are good.

| Term | Meaning | Example |
|---|---|---|
| **Parameters** | Numbers the model *learns* | `w` and `b` in the line |
| **Hyperparameters** | Settings *you* choose | learning rate, tree depth, k, epochs |
| **Training** | Adjusting parameters using data | Practice |
| **Inference / prediction** | Using the trained model on new data | Taking the exam |

**Remember this:** Parameters are learned by the model. Hyperparameters are set by you.

---

## Lesson 11: Loss functions and evaluation metrics

**Definition:** A **loss function** measures how wrong the model is. Training tries to make it small. A **metric** is the score humans use to judge the model.

**Simple example:** Real price = 50, predicted = 45. Error = 5. Loss turns that into one number to minimize.

| Task | Common loss |
|---|---|
| Regression | MSE, MAE |
| Classification | Cross-entropy |

- **MSE:** squares the error, so big mistakes hurt a lot.
- **MAE:** plain average error, less sensitive to outliers.

**Loss vs metric:** Loss is for the *computer* (needs math smoothness). Metric is for *humans* (accuracy, F1, R²).

---

## Lesson 12: Overfitting, underfitting and generalization

**Generalization** = performing well on *new*, unseen data. This is the real goal.

| Problem | Meaning | Student analogy | Train score | Test score |
|---|---|---|---|---|
| **Underfitting** | Model too simple | Studied too little, fails everything | Low | Low |
| **Overfitting** | Memorized the training data, including noise | Memorized answers, fails on new questions | High | Low |
| **Good fit** | Learned the real pattern | Understood the concepts | High | High |

**How to fix overfitting:** more data, simpler model, regularization (L1/L2), dropout (neural nets), early stopping, cross-validation.
**How to fix underfitting:** better features, more complex model, train longer.

**Bias vs variance:**
- High bias = too simple = underfit.
- High variance = too sensitive to training data = overfit.
- Goal: a balance.

**Regularization in one line:** a penalty that stops the model from using extreme weights. L1 can zero out features; L2 shrinks them.

---

## Lesson 13: Gradient Descent (how models improve)

**Definition:** An algorithm that repeatedly adjusts parameters in the direction that reduces the loss.

**Simple example:** You are on a foggy mountain and want the valley. You feel the slope under your feet and step downhill. Repeat until flat.

```
new_weight = old_weight − learning_rate × slope
```

- **Slope (gradient):** tells which direction increases the loss; we move the opposite way.
- **Learning rate:** the step size. Too big: you jump over the valley. Too small: very slow.

**Variants:** Batch (all data), Stochastic (one row), **Mini-batch** (small groups, the standard).

```python
import numpy as np
x = np.array([1,2,3,4]); y = np.array([2,4,6,8])   # true rule: y = 2x
w, lr = 0.0, 0.01
for _ in range(1000):
    pred = w * x
    grad = (2/len(x)) * np.sum((pred - y) * x)
    w -= lr * grad
print(w)   # about 2.0, the model discovered the rule
```

---

# 3. Phase 3: Deep Learning

## Lesson 14: What is Deep Learning, and how is it different from ML?

**Definition:** Deep Learning is ML using neural networks with many layers ("deep" = many layers).

| | Classic ML | Deep Learning |
|---|---|---|
| Features | Human creates them | Network learns them |
| Data needed | Small to medium | Large |
| Hardware | CPU is fine | Usually GPU |
| Best for | Tables, small data | Images, audio, text |

**Simple example:** Classic ML on a cat photo needs a human to measure ear shape, whisker count, etc. Deep learning just receives pixels.

---

## Lesson 15: Biological vs artificial neurons

| Biological neuron | Artificial neuron |
|---|---|
| Dendrites receive signals | Inputs (x) |
| Strength of connection | Weights (w) |
| Cell body adds up and decides | Sum + activation function |
| Axon sends signal out | Output |

**Remember this:** An artificial neuron is just a small math function: *multiply inputs by weights, add them, apply a rule*.

---

## Lesson 16: Perceptrons, weights, biases and activation functions

**Definition:** A perceptron is the simplest neuron: `output = activation(w1·x1 + w2·x2 + ... + b)`.

**Simple example: "Should I go out?"**
- Inputs: weather (x1), free time (x2).
- Weights: how much each matters to you. Weather = 0.7, free time = 0.3.
- Bias: your general mood to go out, regardless of inputs.
- Activation: final yes/no decision.

**Activation functions (why needed?)** Without them, stacking layers is still just one straight line. Activation adds **non-linearity** so the network can learn curves and complex patterns.

| Function | Output | Used for |
|---|---|---|
| **ReLU** | max(0, x) | Hidden layers (default, fast) |
| **Sigmoid** | 0 to 1 | Binary output (probability) |
| **Tanh** | −1 to 1 | Older hidden layers |
| **Softmax** | probabilities summing to 1 | Multi-class output |

---

## Lesson 17: Neural network architecture

```
Input layer  →  Hidden layer(s)  →  Output layer
 (data in)      (learning happens)    (answer out)
```

- **Input layer:** one neuron per feature (a 28×28 image gives 784 inputs).
- **Hidden layers:** find patterns. Early layers see simple things (edges), later layers see complex things (faces).
- **Output layer:**
  - Regression: 1 neuron, no activation.
  - Binary classification: 1 neuron, sigmoid.
  - Multi-class: N neurons, softmax.

**Remember this:** More layers and neurons means more power, but also more risk of overfitting.

---

## Lesson 18: Forward propagation

**Definition:** Passing input through the network layer by layer to get a prediction.

**Simple example:** A factory line. Raw material (input) goes through stations (layers); each station transforms it; the final product (prediction) comes out.

At each layer: `output = activation(weights × input + bias)`.

```python
import numpy as np
x = np.array([0.5, 0.8])
W1 = np.array([[0.2, 0.4], [0.6, 0.1]]); b1 = np.array([0.1, 0.1])
h = np.maximum(0, W1 @ x + b1)      # hidden layer with ReLU
W2 = np.array([0.5, 0.7]); b2 = 0.2
y = W2 @ h + b2                      # output
print(y)
```

---

## Lesson 19: Loss functions in neural networks (MAE, MSE, cross-entropy)

| Loss | Use | Idea |
|---|---|---|
| **MAE** | Regression | Average absolute error |
| **MSE** | Regression | Average squared error |
| **Binary cross-entropy** | Yes/no classification | Punishes confident wrong answers heavily |
| **Categorical cross-entropy** | Multi-class | Same, for many classes |

**Cross-entropy simple example:** The true answer is "cat". If the model says 90% cat, loss is small. If it says 1% cat, loss is huge. It strongly punishes being confidently wrong.

---

## Lesson 20: Backpropagation

**Definition:** The method that works out how much each weight contributed to the error, so we know how to fix it.

**Simple example:** A group project got a bad grade. Backprop works backwards through the team to find who contributed how much to the mistake, so each person can improve by the right amount.

**The training loop (memorize this):**
```
1. Forward pass  → make a prediction
2. Compute loss  → how wrong?
3. Backward pass → find each weight's share of blame (using the chain rule)
4. Update        → optimizer adjusts the weights
5. Repeat for many batches/epochs
```

**Remember this:** Backpropagation computes the gradients. The optimizer uses them to update the weights.

---

## Lesson 21: Optimizers and gradient descent in neural networks

**Definition:** An optimizer is the rule for how weights are updated using the gradients.

| Optimizer | Simple idea |
|---|---|
| **SGD** | Plain step downhill |
| **SGD + Momentum** | Rolling ball: keeps speed in a direction |
| **RMSprop** | Adjusts the step size per weight |
| **Adam** | Momentum + adaptive steps. The default choice |

**Key terms:**
- **Epoch:** one full pass through the training data.
- **Batch size:** how many samples per update.
- **Learning rate:** step size (the most important hyperparameter).

**Common problems:** vanishing gradients (signals shrink in deep nets, fixed by ReLU and batch norm) and exploding gradients (fixed by clipping).

**Regularization tools:** Dropout (randomly turn off neurons), early stopping, L2, data augmentation.

---

## Lesson 22: CNNs, RNNs and sequence models

| Model | Best for | Simple idea |
|---|---|---|
| **CNN** | Images | Small filters slide over the image to detect edges, then shapes, then objects. Like a magnifying glass scanning a photo |
| **RNN** | Sequences (text, time series) | Remembers previous steps through a hidden state, like reading a sentence word by word |
| **LSTM / GRU** | Longer sequences | RNN with gates to decide what to remember or forget |
| **Transformer** | Text (modern standard) | Looks at all words at once using attention |

**Why RNNs fell out of favor:** slow (one step at a time) and they forget long-range context. Transformers fixed both.

**Minimal PyTorch example (the full training loop):**
```python
import torch, torch.nn as nn
model = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 1))
loss_fn = nn.MSELoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(100):
    pred = model(X)            # forward
    loss = loss_fn(pred, y)    # loss
    opt.zero_grad()
    loss.backward()            # backprop
    opt.step()                 # update
```

---

# 4. Phase 4: NLP and Transformers

## Lesson 23: NLP basics

**Definition:** Natural Language Processing is teaching computers to understand human language.

**Old steps:** tokenization (split text into words), remove stop words ("the", "is"), stemming/lemmatization (running → run), Bag-of-Words/TF-IDF (count words).
**Problem with old methods:** "good" and "great" look unrelated to the computer. Embeddings and Transformers fixed this.

**Uses:** chatbots, translation, sentiment analysis, summarization, search.

---

## Lesson 24: What are LLMs and how do they generate text?

**Definition:** A Large Language Model is a huge neural network trained on a massive amount of text to predict the next word (token).

**Simple example:** Your phone keyboard suggests the next word. An LLM is the same idea at a gigantic scale.

```
Input:  "The capital of India is"
Model:  "New" (highest probability) → add it
Input:  "The capital of India is New"
Model:  "Delhi" → add it. Repeat.
```

This is called **autoregressive generation**: one token at a time, each new token is fed back in.

**Remember this:** An LLM does not "look up" facts like a database. It predicts likely text. That is why it can sound confident and still be wrong (hallucination).

---

## Lesson 25: Tokenization and token IDs

**Definition:** Tokenization splits text into small pieces (tokens) and converts each to a number (token ID), because models only understand numbers.

**Simple example:**
```
Text:       "Unbelievable story"
Tokens:     ["Un", "believ", "able", " story"]
Token IDs:  [3118, 45872, 540, 2878]
```

- Tokens are usually **subwords**, not full words or single letters. This handles rare and new words without a huge vocabulary.
- Common methods: BPE, WordPiece.
- About 1 token ≈ 4 characters ≈ 0.75 words (English).
- **Why it matters:** cost, speed and the context limit are all counted in tokens.

---

## Lesson 26: Embeddings and vector representations

**Definition:** An embedding turns a token or sentence into a list of numbers (a vector) that captures its *meaning*.

**Simple example:** Think of a map. Cities that are similar sit close together. In an embedding space, "king" is close to "queen" and far from "banana".

```
"dog"  → [0.21, -0.54, 0.88, ...]   (hundreds of numbers)
"puppy"→ [0.19, -0.50, 0.85, ...]   (very close to dog)
"car"  → [-0.70, 0.33, 0.02, ...]   (far away)
```

**Measuring closeness:** **cosine similarity** (1 means same direction/meaning, 0 means unrelated).

```python
import numpy as np
def cosine(a, b): return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
```

**Use cases:** semantic search, recommendations, RAG.

---

## Lesson 27: Why Transformers were introduced

**The problem with RNNs:**
1. Read word by word, so they are slow and can't be parallelized.
2. Forget the start of long sentences.

**The fix (2017, paper "Attention Is All You Need"):** Let every word look at every other word at the same time and decide which ones matter. This is **attention**.

**Result:** faster training on GPUs, better understanding of long text, and the base of GPT, BERT, Claude, Llama and others.

---

## Lesson 28: Positional encoding

**Problem:** Attention reads all words at once, so it does not know the order. "Dog bites man" and "Man bites dog" would look the same.

**Fix:** Add a **position signal** to each word's embedding, like numbering the seats in a row.

**Methods:** sinusoidal, learned, and RoPE (used in many modern LLMs).

---

## Lesson 29: Self-attention and Query, Key, Value

**Definition:** Self-attention lets each word look at all other words in the sentence and decide how much to focus on each.

**Simple example:** "The animal didn't cross the street because **it** was tired."
What does "it" mean? Attention lets "it" focus strongly on "animal", not "street".

**Query, Key, Value (library analogy):**
- **Query (Q):** the question you are asking: "I'm looking for books about cooking."
- **Key (K):** the label on each book: "cooking", "history", "physics".
- **Value (V):** the actual content inside each book.

You compare your Query with every Key to see which match best. Then you read mostly from the best-matching Values.

Each word creates its own Q, K and V by multiplying its embedding with three learned weight matrices.

---

## Lesson 30: Attention scores, softmax and scaled dot-product attention

**The formula:**
```
Attention(Q, K, V) = softmax( Q · Kᵀ / √d_k ) · V
```

**Step by step in plain words:**
1. `Q · Kᵀ`: compare each word's Query with every Key. Result: a score per pair (higher means more related).
2. `÷ √d_k`: shrink the scores so they don't get too large. (Large scores make softmax extreme and learning unstable.)
3. `softmax`: turn scores into percentages that add up to 100%. Example: [it→animal 70%, it→street 20%, it→tired 10%].
4. `× V`: take that percentage-weighted mix of the Values. This is the new, context-aware representation of the word.

```python
import numpy as np
def attention(Q, K, V):
    d_k = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d_k)
    w = np.exp(scores - scores.max(-1, keepdims=True))
    w /= w.sum(-1, keepdims=True)         # softmax
    return w @ V
```

**Softmax simple example:** scores [2, 1, 0.1] become about [66%, 24%, 10%].

---

## Lesson 31: Multi-head attention and Transformer blocks

**Multi-head attention:** Run several attention "heads" in parallel. Each head can focus on a different relationship (grammar, meaning, who-did-what). Then combine the results.
*Analogy:* Several students read the same sentence, each looking for something different, then share notes.

**One Transformer block:**
```
Input
  → Multi-head self-attention
  → Add (residual) + LayerNorm
  → Feed-forward network
  → Add (residual) + LayerNorm
Output
```
- **Residual connection:** a shortcut that adds the input back, making deep networks easier to train.
- **LayerNorm:** keeps numbers in a stable range.
- **Feed-forward network:** extra processing per token.

A full model stacks many blocks (dozens in big LLMs).

---

## Lesson 32: Encoder vs decoder, training and text generation

| Type | Sees | Examples | Best for |
|---|---|---|---|
| **Encoder-only** | Whole sentence both ways | BERT | Understanding: classification, search, embeddings |
| **Decoder-only** | Only words before the current one (causal mask) | GPT, Claude, Llama | Generating text |
| **Encoder-decoder** | Both | T5, original Transformer | Translation, summarization |

**Causal mask:** while generating, the model must not peek at future words. Like writing an answer without seeing the next line.

**How an LLM is trained:**
1. **Pretraining:** read huge amounts of text, predict the next token. Learns language and general knowledge.
2. **Instruction tuning (SFT):** train on (question, good answer) pairs to follow instructions.
3. **Preference tuning (RLHF):** humans rank answers, and the model learns to be helpful and safe.

**Generation loop:** predict probabilities for the next token, pick one (using temperature/top-p), append it, repeat until done.

---

# 5. Phase 5: Generative AI and Applications

## Lesson 33: Prompt engineering

**Definition:** Writing clear instructions so the LLM gives the output you want.

**A good prompt has:** Role + Task + Context + Format + Constraints (+ Examples).

**Bad vs good:**
- Bad: `Explain overfitting.`
- Good: `You are a friendly teacher. Explain overfitting to a beginner using a student-and-exam analogy. Use 3 short bullet points and end with one question to check understanding.`

**Techniques:**
| Technique | What it is |
|---|---|
| **Zero-shot** | Just ask, no examples |
| **Few-shot** | Give 2–3 examples first |
| **Chain-of-thought** | "Think step by step" for reasoning tasks |
| **Role prompting** | "You are a senior SQL expert" |
| **Structured output** | "Reply only in JSON with keys..." |

---

## Lesson 34: Temperature, context windows and hallucinations

**Temperature:** controls randomness.
- Low (0 to 0.3): safe and consistent. Use for facts, code, data extraction.
- High (0.8+): creative and varied. Use for stories and brainstorming.

**Top-p / top-k:** limit the choice to the most likely words.

**Context window:** the maximum number of tokens (your prompt + its answer) the model can handle at once. Think of it as the model's working desk. If a document doesn't fit, the model can't see it.

**Hallucination:** the model produces confident but false information.
*Why:* it predicts likely text, not verified truth.
*Reduce it by:* using RAG (give real documents), lower temperature, telling it "answer only from the context; say 'I don't know' otherwise", asking for citations, and validating outputs.

---

## Lesson 35: Pretraining, fine-tuning and instruction tuning

| Stage | What | Analogy |
|---|---|---|
| **Pretraining** | Learn language from huge text | School education |
| **Fine-tuning** | Further train on specific data | Specialist course (medicine) |
| **Instruction tuning** | Train to follow instructions | Learning to answer exam questions properly |

**LoRA / QLoRA:** cheap fine-tuning where only a small set of extra parameters is trained instead of the whole model.

**Prompting vs RAG vs fine-tuning:**

| Need | Use |
|---|---|
| Quick try, general task | Prompting |
| Up-to-date or private knowledge | **RAG** |
| Specific style, format or behavior | **Fine-tuning** |

**Rule of thumb:** RAG adds *knowledge*. Fine-tuning changes *behavior*.

---

## Lesson 36: Embeddings, vector databases and semantic search

**Semantic search:** search by *meaning*, not exact words.
*Example:* Searching "how to fix a flat tire" can find a document titled "repairing a punctured wheel", because their embeddings are close.

**Vector database:** a database built to store embeddings and quickly find the nearest ones.
Examples: Chroma, FAISS, Pinecone, Weaviate, Milvus, pgvector (Postgres).

**How it works:**
1. Convert all documents to vectors and store them.
2. Convert the user's query to a vector.
3. Find the closest document vectors (cosine similarity).
4. Return the top matches.

**Speed:** exact search over millions of vectors is slow, so databases use approximate nearest neighbor indexes (HNSW, IVF).

**Link to your SQL knowledge:** SQL finds exact matches (`WHERE name = 'x'`). A vector DB finds the *most similar* ones.

---

## Lesson 37: Retrieval-Augmented Generation (RAG)

**Definition:** Before the LLM answers, we search a knowledge source, find relevant text, and give it to the LLM along with the question.

**Simple example (open-book exam):** Instead of answering from memory (and maybe guessing), the model gets to open the company handbook, find the page, and then write the answer.

**Pipeline:**
```
SETUP (once):
  Documents → split into chunks → embed → store in vector DB

EVERY QUESTION:
  Question → embed → find top-k similar chunks
           → prompt = question + chunks
           → LLM → grounded answer
```

**Why RAG:** reduces hallucination, uses private/fresh data without retraining, can cite sources.

**Important choices:**
- **Chunk size:** about 300–1000 tokens, with a small overlap.
- **Top-k:** how many chunks to retrieve (3–5 is typical).
- **Hybrid search + re-ranking:** combine keyword and vector search, then re-order results.
- **Common failures:** bad chunking, wrong chunks retrieved, too much context, no "answer only from context" instruction.

```python
# Conceptual RAG skeleton
chunks = splitter.split_documents(load_docs("handbook.pdf"))
vectordb = Chroma.from_documents(chunks, embedding_model)
retriever = vectordb.as_retriever(search_kwargs={"k": 4})

def answer(q):
    ctx = "\n\n".join(d.page_content for d in retriever.invoke(q))
    prompt = f"Answer only from the context. If unknown, say so.\n\nContext:\n{ctx}\n\nQuestion: {q}"
    return llm.invoke(prompt)
```

**Evaluating RAG:** check retrieval (did we fetch the right chunks?) and generation (is the answer faithful to the chunks and relevant?). RAGAS is a popular tool.

---

## Lesson 38: AI agents and tool calling

**Definition:** An AI agent is an LLM that can *decide what to do next and use tools* (search, calculator, database, APIs) to finish a task.

**Simple example:** You ask "What's the weather in Pune and should I carry an umbrella?" A plain LLM can't know today's weather. An agent calls a weather tool, reads the result, then answers.

**Tool calling (function calling):**
1. You describe available tools to the LLM.
2. The LLM replies with a *structured request*: `{"tool": "get_weather", "args": {"city": "Pune"}}`.
3. **Your code** runs the function (the LLM does not run it).
4. You send the result back, and the LLM writes the final answer.

**Agent loop:** Think → Act (call tool) → Observe result → Repeat until done. This pattern is called **ReAct**.

```python
messages = [{"role": "user", "content": "Weather in Pune?"}]
while True:
    resp = llm(messages, tools=tools)
    if resp.tool_call:
        result = run_tool(resp.tool_call)                       # your backend
        messages += [resp.message, {"role": "tool", "content": result}]
    else:
        print(resp.text); break
```

**Frameworks:**
- **LangChain:** building blocks for chains, tools, RAG.
- **LangGraph:** builds agents as a graph of steps (nodes and edges) with state, loops and branching. Good for complex, reliable workflows.
- Others: LlamaIndex, CrewAI. **MCP** is a standard way to connect LLMs to tools and data.

**Agent parts:** LLM (brain) + tools (hands) + memory (notebook) + loop (the process).

---

## Lesson 39: LLM evaluation, safety and guardrails

**Evaluation:** Test with a fixed set of questions and expected answers; use human review or "LLM-as-judge"; track faithfulness, relevance and correctness; re-test whenever you change a prompt or model.

**Risks and fixes:**

| Risk | Meaning | Mitigation |
|---|---|---|
| Hallucination | Confident wrong answers | RAG, citations, validation |
| Prompt injection | Malicious text tries to override instructions (e.g., hidden in a document) | Treat user/document text as untrusted data; limit tool permissions |
| Data leakage / PII | Sensitive data exposed | Mask PII, access controls |
| Bias / toxicity | Unfair or harmful output | Filters, moderation, testing |
| Harmful actions by agents | Agent deletes or sends something wrong | Human approval for risky actions, least privilege |

**Guardrails:** input and output filters, JSON schema validation, content moderation, rate limits, logging.

---

## Lesson 40: Capstone project and mock interview

**Capstone idea: "Chat with your documents" RAG app**
- Frontend: React.
- Backend: Node/Express or FastAPI.
- Embeddings + vector DB: Chroma / FAISS / pgvector.
- LLM: via API.
- SQL or MongoDB: users and chat history.

**Story structure (Problem → Approach → Tech → Challenge → Result → Improvement):**
> "Employees couldn't find answers in long HR PDFs. I built a RAG chatbot: PDFs are chunked and embedded into a vector DB; a question retrieves the top 4 chunks; the LLM answers only from them with sources. Challenge: wrong answers from bad chunking, so I tuned chunk size and added overlap. Next step: re-ranking and an evaluation set."

**Mini-project 2 (classic ML):** House price or customer churn prediction: Pandas cleaning → feature engineering → compare models with cross-validation → pick metric → deploy with FastAPI.

---

# 6. Python, Libraries, SQL, DSA, Git

## Python (core + OOP)

**Likely topics with one-line answers:**
- **List vs tuple vs set vs dict:** list = ordered, changeable; tuple = ordered, fixed; set = unique items, fast lookup; dict = key-value, fast lookup.
- **Mutable default argument trap:** `def f(x=[])` shares one list across calls. Use `None` and create inside.
- **`*args` / `**kwargs`:** accept any number of positional / keyword arguments.
- **Decorator:** a function that wraps another function to add behavior (logging, timing).
- **Generator (`yield`):** produces values one at a time, saving memory.
- **GIL:** only one thread runs Python bytecode at a time. Use multiprocessing for CPU work, threads/asyncio for I/O work.
- **Shallow vs deep copy:** shallow copies the outer object only; deep copies everything inside too.
- **`is` vs `==`:** `is` checks same object; `==` checks same value.

**OOP four pillars (with one example each):**
- **Encapsulation:** bundle data and methods; hide internals (`_balance`).
- **Abstraction:** show only what's needed (you use `car.drive()` without knowing the engine).
- **Inheritance:** child class reuses parent (`Dog(Animal)`).
- **Polymorphism:** same method name, different behavior.

```python
class Animal:
    def __init__(self, name): self.name = name
    def speak(self): raise NotImplementedError

class Dog(Animal):
    def speak(self): return f"{self.name} says Woof"
class Cat(Animal):
    def speak(self): return f"{self.name} says Meow"

for a in [Dog("Rex"), Cat("Tom")]:
    print(a.speak())     # polymorphism
```

## NumPy, Pandas, Matplotlib, Scikit-learn

**NumPy** (fast number arrays):
```python
import numpy as np
a = np.array([[1,2],[3,4]])
a.shape; a.T; a @ a; a.mean(axis=0); np.where(a > 2, 1, 0)
```
Vectorization: operations on whole arrays with no Python loops, so it is much faster.

**Pandas** (tables):
```python
import pandas as pd
df = pd.read_csv("data.csv")
df.head(); df.info(); df.describe(); df.isna().sum()
df.dropna(); df.fillna(df.mean(numeric_only=True))
df[df["age"] > 30]
df.groupby("city")["sales"].sum()
df.merge(other, on="id", how="left")
df.sort_values("age", ascending=False)
```
`loc` selects by label; `iloc` selects by position.

**Matplotlib** (charts): `plt.plot()`, `plt.scatter()`, `plt.hist()`, `plt.show()`.

**Scikit-learn pattern:** `fit()` → `predict()` → `score()`. Also `train_test_split`, `Pipeline`, `GridSearchCV`.

```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

pipe = Pipeline([("scale", StandardScaler()),
                 ("clf", RandomForestClassifier(n_estimators=200, random_state=42))])
print(cross_val_score(pipe, X, y, cv=5, scoring="f1").mean())
```

**Data preparation basics:**
- Missing values: fill with mean/median/mode, or drop.
- Encoding: one-hot for categories without order; ordinal for ordered ones.
- Scaling: StandardScaler / MinMaxScaler (needed for KNN, SVM, neural nets; not for trees).
- Outliers: IQR or z-score.

## SQL

**Must know:** `SELECT, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT`, JOINs (INNER, LEFT, RIGHT, FULL, SELF), subqueries, CTEs, window functions, keys, indexes, normalization, ACID.

**WHERE vs HAVING:** WHERE filters rows *before* grouping. HAVING filters groups *after*.
**DELETE vs TRUNCATE vs DROP:** remove some rows / remove all rows / remove the whole table.
**UNION vs UNION ALL:** UNION removes duplicates; UNION ALL keeps them.

**Classic interview queries:**
```sql
-- 2nd highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Nth highest with a window function
SELECT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) rnk FROM employees
) t WHERE rnk = 2;

-- Find duplicates
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;

-- Top earner in each department
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) rn FROM employees
) t WHERE rn = 1;

-- Customers with no orders
SELECT c.* FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;
```

## DSA

**Know Big-O:** array access O(1), hash map lookup O(1) average, binary search O(log n), good sorts O(n log n), nested loops O(n²).

**Patterns to practice:** two pointers, sliding window, hash map, prefix sum, stack, BFS/DFS, binary search, recursion/backtracking, basic DP, heap (top-k), linked list, trees.

```python
# Two Sum (hash map)
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen: return [seen[target - n], i]
        seen[n] = i

# Valid Parentheses (stack)
def valid(s):
    pairs, st = {")":"(", "]":"[", "}":"{"}, []
    for ch in s:
        if ch in pairs:
            if not st or st.pop() != pairs[ch]: return False
        else: st.append(ch)
    return not st

# Binary search
def bs(a, t):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t: return mid
        if a[mid] < t: lo = mid + 1
        else: hi = mid - 1
    return -1

# Reverse a linked list
def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev

# Longest substring without repeating characters (sliding window)
def longest(s):
    seen, left, best = {}, 0, 0
    for right, c in enumerate(s):
        if c in seen and seen[c] >= left: left = seen[c] + 1
        seen[c] = right
        best = max(best, right - left + 1)
    return best
```

## Git and GitHub

Core commands: `init, clone, add, commit, push, pull, fetch, branch, switch, merge, rebase, stash, reset, revert, log, diff, cherry-pick`.
- **merge vs rebase:** merge keeps history and adds a merge commit; rebase rewrites it as a straight line (don't rebase shared branches).
- **reset vs revert:** reset moves history back (rewrites); revert adds a new commit that undoes a change (safe for shared branches).
- Know the pull request flow, code review, and how to resolve merge conflicts.

---

# 7. Mentor-specific preparation

## Teaching framework (use for any concept)
1. **One-line definition** in plain English.
2. **Real-life analogy.**
3. **Tiny example or code.**
4. **Common mistake.**
5. **Ask a question back** to check understanding.

## Analogy cheat sheet

| Concept | Analogy |
|---|---|
| Machine learning | Teaching a child to spot dogs by showing many pictures |
| Overfitting | Memorizing past exam answers, then failing new questions |
| Train / validation / test | Practice / mock test / final exam |
| Gradient descent | Walking downhill in fog, feeling the slope |
| Learning rate | Step size while walking downhill |
| Backpropagation | Finding who caused the mistake in a group project |
| Embeddings | GPS coordinates for the meaning of words |
| Attention | Highlighting the important words while reading |
| Q, K, V | Library: question, book label, book content |
| RAG | Open-book exam |
| Fine-tuning | Specialist course after general school |
| Agent | An assistant who can use tools |
| Temperature | Dial between "play safe" and "be creative" |
| Hallucination | A confident student guessing an answer |

## Likely mentoring questions
- **A student can't understand backpropagation. What do you do?** Go back to the chain rule with a tiny 2-neuron example, compute by hand on paper, then code it, then ask them to explain it back.
- **Mixed-ability class?** Core task for everyone plus stretch goals; pair strong and weak students; use quick diagnostic questions.
- **How do you review code?** Run it first; check correctness, readability, edge cases; give specific, kind feedback; focus on one or two improvements at a time.
- **Keeping online students engaged?** Short segments, live coding, polls, small tasks, fast feedback.
- **Making students industry-ready?** Real projects, Git workflow, code reviews, deployment, mock interviews.
- **A student's model has 99% accuracy. Suspicious?** Check for data leakage, class imbalance and train/test contamination.

## Be ready to draw
Neural network with weights, RAG pipeline, Transformer block, confusion matrix, the AI ⊃ ML ⊃ DL ⊃ GenAI circles.

---

# 8. Rapid-fire Q&A

**Fundamentals / ML**
1. *AI vs ML vs DL vs GenAI?* Nested: AI ⊃ ML ⊃ DL ⊃ GenAI. ML learns from data, DL uses neural networks, GenAI creates content.
2. *Supervised vs unsupervised?* Supervised has labels and predicts them; unsupervised finds patterns without labels.
3. *Bias vs variance?* Bias is error from being too simple (underfit); variance is too much sensitivity to training data (overfit).
4. *How do you prevent overfitting?* More data, simpler model, regularization, dropout, early stopping, cross-validation.
5. *Precision vs recall?* Precision: of predicted positives, how many are right. Recall: of real positives, how many were found.
6. *Why not use accuracy for imbalanced data?* A model that always predicts the majority class still scores high but is useless.
7. *Why scale features?* Models using distances or gradients get distorted by large-range features.
8. *Bagging vs boosting?* Bagging trains models in parallel to reduce variance; boosting trains them in sequence to reduce bias.
9. *Missing data?* Impute (mean/median/mode/model) or drop, depending on how much and why.
10. *What is regularization?* A penalty on complexity that reduces overfitting.

**Deep learning**
11. *Why ReLU over sigmoid?* Cheaper and avoids vanishing gradients for positive values.
12. *What is dropout?* Randomly switching off neurons in training so the network doesn't depend on any single one.
13. *What does backprop do?* Computes each weight's gradient using the chain rule so the optimizer can update it.
14. *Why Adam?* It combines momentum with adaptive learning rates, so it works well by default.
15. *Why CNN for images?* Small shared filters detect local patterns with far fewer parameters.

**NLP / LLM / GenAI**
16. *What is a token?* A small piece of text (often a subword) mapped to an integer ID.
17. *What is an embedding?* A vector of numbers capturing meaning; similar meanings are close together.
18. *Why did Transformers replace RNNs?* They process words in parallel and connect distant words directly through attention.
19. *Explain self-attention.* Each word scores every other word for relevance and builds a weighted mix of their information.
20. *Why divide by √d_k?* To keep scores small so softmax doesn't saturate and gradients stay healthy.
21. *Encoder vs decoder?* Encoder reads the whole input (understanding); decoder generates left to right (generation).
22. *RAG vs fine-tuning?* RAG injects knowledge at query time; fine-tuning changes the model's behavior.
23. *Reduce hallucinations?* Ground with RAG, instruct "only use context", lower temperature, cite and validate.
24. *What is temperature?* A randomness control: low is focused, high is creative.
25. *What is a context window?* The maximum tokens the model can consider at once.
26. *What is LoRA?* Fine-tuning by training small adapter weights instead of the whole model.
27. *What is prompt injection?* Untrusted text that tries to override your instructions; mitigate by treating it as data and limiting tool permissions.
28. *LangChain vs LangGraph?* LangChain composes chains, tools and RAG; LangGraph builds stateful, branching agent workflows as graphs.
29. *How do you evaluate RAG?* Measure retrieval quality (recall@k) and answer quality (faithfulness, relevance) on a test set.
30. *What is an AI agent?* An LLM that plans, calls tools, observes results and repeats until the task is done.

---

# 9. Last-night checklist

- [ ] Explain AI ⊃ ML ⊃ DL ⊃ GenAI in 30 seconds.
- [ ] Explain supervised, unsupervised and reinforcement learning with examples.
- [ ] Explain overfitting and bias–variance with the student analogy.
- [ ] Explain gradient descent and backprop without jargon.
- [ ] Draw a neural network and say what forward and backward passes do.
- [ ] Explain Q/K/V and the attention formula step by step.
- [ ] Draw and explain the RAG pipeline.
- [ ] Explain how an agent uses tool calling.
- [ ] Write 3 SQL queries (2nd highest, duplicates, window function).
- [ ] Solve Two Sum, Valid Parentheses and Binary Search.
- [ ] Have a self-intro, a project story and a 2-minute teaching demo ready.
- [ ] Sleep at least 6 hours.

**Interview-day tips**
- If you don't know something, say: "I haven't used that in depth, but here is how I would approach it." Never bluff.
- Think aloud when solving problems.
- Use simple words and examples. They are judging your teaching ability.
- Ask at the end: "What does a mentor's first 90 days look like?"

Good luck. 🚀
