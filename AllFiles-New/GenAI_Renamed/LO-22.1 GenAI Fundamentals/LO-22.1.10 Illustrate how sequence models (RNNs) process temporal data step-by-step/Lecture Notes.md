# Lecture Notes: How RNNs Process Temporal Data Step by Step

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893790-fcb1b8867dbb.png" alt="How RNNs Process Temporal Data Step by Step" />

## The RNN Core Equation

At each timestep t, the RNN updates its hidden state:

```
h_t = tanh(W_h @ h_{t-1} + W_x @ x_t + b)
```

* **x_t**: Input at timestep t (word embedding, sensor reading, etc.)
* **h_{t-1}**: Hidden state from previous timestep (accumulated context)
* **W_h**: Hidden-to-hidden weights (same at every step)
* **W_x**: Input-to-hidden weights (same at every step)
* **b**: Bias vector
* **tanh**: Activation function, squashes output to [-1, 1]

## Step-by-Step Walkthrough

### Processing "I love AI" for sentiment classification

**Setup**: hidden_dim = 3, vocabulary embeddings are 3D vectors

```
Step 0 (Init):  h_0 = [0.00, 0.00, 0.00]     -- No context yet

Step 1 ("I"):   x_1 = embed("I")   = [0.2, -0.1, 0.5]
                h_1 = tanh(W_h @ h_0 + W_x @ x_1 + b)
                h_1 = [0.38, 0.10, -0.10]     -- Encodes "subject is I"

Step 2 ("love"): x_2 = embed("love") = [0.8, 0.6, 0.3]
                h_2 = tanh(W_h @ h_1 + W_x @ x_2 + b)
                h_2 = [0.82, 0.57, 0.27]     -- Encodes "I love ..."

Step 3 ("AI"):  x_3 = embed("AI")  = [0.1, 0.4, 0.9]
                h_3 = tanh(W_h @ h_2 + W_x @ x_3 + b)
                h_3 = [0.57, 0.60, 0.76]     -- Encodes "I love AI"

Output: sentiment = W_y @ h_3 --> Positive
```

## Unrolled Architecture Diagram

```
       x_1          x_2          x_3
        |            |            |
        v            v            v
h_0 -> [RNN] -h_1-> [RNN] -h_2-> [RNN] -h_3-> [Linear] -> y
        |            |            |
      (y_1)        (y_2)        (y_3)       (optional per-step output)
```

* Each [RNN] box uses **identical weights** (weight sharing)
* h flows left to right, accumulating context
* Final h_3 summarizes the entire sequence

## Key Properties of RNNs

| Property                  | Detail                                                   |
| ------------------------- | -------------------------------------------------------- |
| **Weight sharing**        | Same W_h, W_x at every timestep                          |
| **Variable length**       | Works for any sequence length (just run more steps)      |
| **Order-preserving**      | Different word order produces different hidden states    |
| **Sequential processing** | Must process elements one at a time (not parallelizable) |
| **Hidden state**          | Fixed-size vector summarizing all previous inputs        |

## PyTorch Implementation

### Manual RNN (for understanding)

```python
import torch
import torch.nn as nn

class ManualRNN(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim):
        super().__init__()
        self.W_x = nn.Linear(input_dim, hidden_dim)
        self.W_h = nn.Linear(hidden_dim, hidden_dim, bias=False)
        self.W_y = nn.Linear(hidden_dim, output_dim)
        self.hidden_dim = hidden_dim

    def forward(self, sequence):
        h = torch.zeros(sequence.size(0), self.hidden_dim)
        for t in range(sequence.size(1)):
            x_t = sequence[:, t, :]
            h = torch.tanh(self.W_h(h) + self.W_x(x_t))  # Core equation
        return self.W_y(h)  # Classify using final hidden state
```

### Using PyTorch Built-in

```python
rnn = nn.RNN(input_size=10, hidden_size=32, batch_first=True)
sequence = torch.randn(8, 20, 10)  # batch=8, seq_len=20, features=10

all_hidden, final_hidden = rnn(sequence)
# all_hidden.shape = [8, 20, 32]  -- hidden state at EVERY timestep
# final_hidden.shape = [1, 8, 32] -- hidden state after LAST timestep
```

## The Vanishing Gradient Problem

### Why RNNs Struggle with Long Sequences

During backpropagation, gradients must flow backwards through all timesteps:

```
dL/dW_h involves: dh_T/dh_{T-1} * dh_{T-1}/dh_{T-2} * ... * dh_2/dh_1
```

Each factor dh_t/dh_{t-1} involves multiplying by W_h and the tanh derivative (which is in [0, 1]).

* If these factors are < 1: gradient **vanishes** (shrinks exponentially)
* If these factors are > 1: gradient **explodes** (grows exponentially)

### Practical Consequence

| Sequence Length | Gradient Behavior | Can Learn Dependencies?    |
| --------------- | ----------------- | -------------------------- |
| 1-10 steps      | Healthy           | Yes                        |
| 10-50 steps     | Weakening         | Partially                  |
| 50-100 steps    | Vanished          | No (early steps forgotten) |
| 100+ steps      | Near zero         | No                         |

Information from early timesteps effectively "disappears" in long sequences.

### Solutions

| Architecture          | How It Fixes the Problem                                                     |
| --------------------- | ---------------------------------------------------------------------------- |
| **LSTM**              | Cell state provides gradient highway; gates control information flow         |
| **GRU**               | Simplified gating (reset + update gates)                                     |
| **Gradient clipping** | Caps gradient magnitude to prevent explosion                                 |
| **Transformer**       | Replaces recurrence with attention; direct connections between all positions |

## RNN Variants at a Glance

### Many-to-One (Sequence Classification)

```
x_1 -> x_2 -> x_3 -> x_4 -> [h_4] -> y
```

Use case: Sentiment analysis, spam detection

### Many-to-Many (Sequence-to-Sequence)

```
x_1 -> x_2 -> x_3    [context]    y_1 -> y_2 -> y_3 -> y_4
```

Use case: Machine translation, summarization

### One-to-Many (Generation)

```
x_1 -> h_1 -> y_1 -> y_2 -> y_3 -> y_4
```

Use case: Text generation, music composition (feed output back as next input)

## Connection to Modern GenAI

The RNN's "process one element, update state, generate next element" pattern is the conceptual ancestor of autoregressive LLM generation:

```
# RNN generation (conceptual)
h = initial_state
for t in range(max_length):
    h = rnn_step(h, x_t)      # Update state
    x_{t+1} = sample(W_y @ h)  # Generate next token

# LLM generation (same pattern, different architecture)
kv_cache = {}
for t in range(max_length):
    logits = transformer(tokens, kv_cache)  # Update state (KV cache)
    next_token = sample(logits)             # Generate next token
```

Transformers replaced the RNN's hidden state with the KV cache and replaced sequential weight application with parallel attention, but the generation loop follows the same fundamental pattern.
