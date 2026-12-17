
# Lecture Notes: Why Sequential Data Needs Specialized Architectures

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893693-8b154478768c.png" alt="Why Sequential Data Needs Specialized Architectures" />

## What Makes Data "Sequential"?

Sequential data has **ordered elements where position matters**. Changing the order changes the meaning.

**Examples of sequential data**:

* Natural language: "dog bites man" differs from "man bites dog"
* Time series: stock prices [100, 95, 90] (falling) vs. [90, 95, 100] (rising)
* Music: notes in a melody must be in order
* DNA: gene sequences where position determines protein coding
* Code: statements must follow syntactic and logical order
* User behavior: clickstream [search, product, cart, purchase] has temporal meaning

## Three Properties That Break Standard Architectures

### 1. Variable Length

* Sentences range from 1 word to thousands of words
* Time series can be any length
* MLPs require **fixed-size input** -- cannot handle variable length without padding/truncation

### 2. Positional Dependence

* Element position carries information
* "The cat sat on the mat" != "mat the on sat cat the"
* MLPs with bag-of-words representation **destroy order**

### 3. Long-Range Dependencies

* "The **keys** on the table, which my grandmother bought in Paris last summer during her vacation, **were** rusty"
* "keys" and "were" must agree (plural), but are 15 words apart
* Standard networks struggle to connect distant elements

## Why Standard Architectures Fail

| Approach           | Handles Variable Length? | Preserves Order?         | Long-Range Dependencies?        |
| ------------------ | ------------------------ | ------------------------ | ------------------------------- |
| MLP (bag of words) | No (fixed input)         | No (order destroyed)     | No                              |
| MLP (concatenated) | No (fixed max length)    | Partial (implicit)       | No (must learn from scratch)    |
| 1D CNN             | Yes                      | Partial (local)          | Limited (small receptive field) |
| **RNN**            | **Yes**                  | **Yes**                  | Limited (vanishing gradient)    |
| **LSTM/GRU**       | **Yes**                  | **Yes**                  | **Better** (gating)             |
| **Transformer**    | **Yes**                  | **Yes** (positional enc) | **Excellent** (attention)       |

## The Bag-of-Words Problem

```python
# Bag of words DESTROYS order
from collections import Counter

sent_1 = "dog bites man"
sent_2 = "man bites dog"

bow_1 = Counter(sent_1.split())  # {'dog': 1, 'bites': 1, 'man': 1}
bow_2 = Counter(sent_2.split())  # {'man': 1, 'bites': 1, 'dog': 1}

# bow_1 == bow_2 --> MLP sees IDENTICAL inputs for different sentences!
```

## How Sequential Architectures Solve These Problems

### RNN: Process One Element at a Time

```python
# RNN maintains a hidden state that accumulates context
h_0 = zeros(hidden_dim)                    # Initial hidden state
h_1 = tanh(W_h @ h_0 + W_x @ embed("dog"))   # After "dog"
h_2 = tanh(W_h @ h_1 + W_x @ embed("bites")) # After "dog bites"
h_3 = tanh(W_h @ h_2 + W_x @ embed("man"))    # After "dog bites man"
# h_3 encodes the ENTIRE sequence in order
```

* Processes elements left-to-right, one at a time
* Hidden state h_t carries information from all previous elements
* Variable length: just run more steps
* Order preserved: different processing order = different hidden states

### LSTM: Gated Memory for Long-Range Dependencies

```python
# LSTM adds a cell state with forget/input/output gates
f_t = sigmoid(W_f @ [h_{t-1}, x_t])  # Forget gate: what to remove
i_t = sigmoid(W_i @ [h_{t-1}, x_t])  # Input gate: what to add
o_t = sigmoid(W_o @ [h_{t-1}, x_t])  # Output gate: what to expose

c_t = f_t * c_{t-1} + i_t * tanh(W_c @ [h_{t-1}, x_t])  # Update cell
h_t = o_t * tanh(c_t)                                      # Update hidden
```

* Cell state c_t provides a "highway" for information to flow across many timesteps
* Gates learn what to remember and what to forget
* Solves the vanishing gradient problem that limits standard RNNs

### Transformer: Parallel Attention Over All Positions

```python
# Self-attention: every position attends to every other position
# Q, K, V = query, key, value (all derived from input)
attention_scores = Q @ K.T / sqrt(d_k)     # How relevant is each position?
attention_weights = softmax(attention_scores)  # Normalize
output = attention_weights @ V               # Weighted combination

# Positional encoding: adds position information
# PE(pos, 2i) = sin(pos / 10000^(2i/d_model))
# PE(pos, 2i+1) = cos(pos / 10000^(2i/d_model))
```

* Processes all positions in parallel (faster than RNN)
* Self-attention directly connects any two positions (no distance limitation)
* Positional encoding provides order information without sequential processing

## The Evolutionary Path to Modern GenAI

```
RNN (1986) --> Struggled with long sequences (vanishing gradients)
    |
LSTM (1997) --> Solved vanishing gradients with gating
    |
Attention (2014) --> Let model focus on relevant parts of input
    |
Transformer (2017) --> Replaced recurrence with pure attention
    |
GPT/BERT (2018) --> Scaled Transformers to billions of parameters
    |
GPT-4/Claude (2023+) --> Trillion-parameter generative models
```

Each step addressed a specific limitation of its predecessor for handling sequential data. The Transformer's key innovation was replacing sequential processing with parallel attention, enabling massive scaling that made modern LLMs possible.

## Key Takeaway

Sequential data requires architectures that can: (1) handle variable-length inputs, (2) respect element ordering, and (3) capture dependencies across long distances. Standard MLPs and CNNs fail at one or more of these requirements. RNNs, LSTMs, and Transformers were purpose-built to address these challenges, and the Transformer's superior scalability made it the foundation for all modern Generative AI.

