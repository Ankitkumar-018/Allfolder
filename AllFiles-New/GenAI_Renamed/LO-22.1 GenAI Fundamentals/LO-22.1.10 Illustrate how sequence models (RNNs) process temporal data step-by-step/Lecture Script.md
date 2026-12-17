# Lecture Script: How RNNs Process Temporal Data Step by Step

## Why

In the previous lecture, we established that sequential data requires specialized architectures. Now we dive into the mechanics. Understanding how an RNN processes data step by step is essential for three reasons:

First, RNNs introduce the concept of a **hidden state** -- an internal memory that accumulates context over time. This concept reappears in every sequential architecture, including LSTMs, GRUs, and even Transformers (where the KV cache serves a similar role during generation).

Second, understanding the step-by-step mechanics reveals the **vanishing gradient problem** -- the fundamental limitation that drove the development of LSTMs (1997) and ultimately Transformers (2017). You cannot appreciate why Transformers were revolutionary without understanding what problem they solved.

Third, RNN-style sequential processing is exactly how autoregressive LLMs generate text. GPT-4 generates one token at a time, using the previously generated tokens as context -- conceptually identical to an RNN unrolling over a sequence. Understanding RNNs builds the mental model for understanding modern LLMs.

## What

### The RNN Architecture

An RNN has three components:
1. **Input-to-hidden weights** (W_x): Transform the current input into hidden space
2. **Hidden-to-hidden weights** (W_h): Transform the previous hidden state
3. **Hidden-to-output weights** (W_y): Transform the hidden state into output (optional, used when output is needed at each step)

### The Recurrence Equation

At each timestep t:

```
h_t = tanh(W_h @ h_{t-1} + W_x @ x_t + b_h)
y_t = W_y @ h_t + b_y  (optional output at each step)
```

Key insight: **The same weights are used at every timestep.** The RNN is a single set of weights applied repeatedly. This is fundamentally different from an MLP, where each layer has its own weights.

### Step-by-Step Walkthrough: Sentiment Analysis

Let us trace through the sentence "I love AI" being processed by an RNN for sentiment classification.

**Initialization**: h_0 = [0, 0, 0] (zero vector, no context yet)

**Step 1: Process "I"**
- x_1 = embedding("I") = [0.2, -0.1, 0.5]
- h_1 = tanh(W_h @ [0, 0, 0] + W_x @ [0.2, -0.1, 0.5] + b)
- h_1 = tanh([0.0, 0.0, 0.0] + [0.3, 0.1, -0.2] + [0.1, 0.0, 0.1])
- h_1 = tanh([0.4, 0.1, -0.1]) = [0.38, 0.10, -0.10]
- **Hidden state now encodes: "The subject is 'I'"**

**Step 2: Process "love"**
- x_2 = embedding("love") = [0.8, 0.6, 0.3]
- h_2 = tanh(W_h @ [0.38, 0.10, -0.10] + W_x @ [0.8, 0.6, 0.3] + b)
- h_2 = tanh([0.15, -0.05, 0.08] + [0.9, 0.7, 0.1] + [0.1, 0.0, 0.1])
- h_2 = tanh([1.15, 0.65, 0.28]) = [0.82, 0.57, 0.27]
- **Hidden state now encodes: "Someone loves something -- positive sentiment building"**

**Step 3: Process "AI"**
- x_3 = embedding("AI") = [0.1, 0.4, 0.9]
- h_3 = tanh(W_h @ [0.82, 0.57, 0.27] + W_x @ [0.1, 0.4, 0.9] + b)
- h_3 = tanh([0.35, 0.20, 0.10] + [0.2, 0.5, 0.8] + [0.1, 0.0, 0.1])
- h_3 = tanh([0.65, 0.70, 1.00]) = [0.57, 0.60, 0.76]
- **Hidden state now encodes: "Positive statement about AI"**

**Classification**: sentiment = W_y @ h_3 = positive (using the final hidden state)

### Weight Sharing

Notice that W_h and W_x are the same at every step. The RNN has learned **general rules** for processing sequential data, not position-specific rules. This is what allows it to handle sequences of any length -- the same weights can be applied for 3 steps or 300 steps.

### Unrolled View

When we draw the computation graph, an RNN "unrolled" over 3 timesteps looks like 3 copies of the same network connected through the hidden state:

```
x_1          x_2          x_3
 |            |            |
 v            v            v
[RNN] -h_1-> [RNN] -h_2-> [RNN] -h_3-> output
 ^
h_0 (zeros)
```

Each "RNN" box uses identical weights. The hidden state h flows left to right, carrying accumulated context.

## How

### PyTorch Implementation

```python
import torch
import torch.nn as nn

class SimpleRNN(nn.Module):
    def __init__(self, input_dim, hidden_dim, output_dim):
        super().__init__()
        self.hidden_dim = hidden_dim

        # The three weight matrices
        self.W_x = nn.Linear(input_dim, hidden_dim)    # Input to hidden
        self.W_h = nn.Linear(hidden_dim, hidden_dim)   # Hidden to hidden
        self.W_y = nn.Linear(hidden_dim, output_dim)   # Hidden to output

    def forward(self, sequence):
        """Process a sequence step by step."""
        batch_size = sequence.size(0)
        seq_len = sequence.size(1)

        # Initialize hidden state to zeros
        h = torch.zeros(batch_size, self.hidden_dim)

        # Process each timestep
        for t in range(seq_len):
            x_t = sequence[:, t, :]                     # Current input
            h = torch.tanh(self.W_h(h) + self.W_x(x_t))  # Update hidden state
            # Same W_h and W_x used at EVERY timestep (weight sharing)

        # Final hidden state -> output
        output = self.W_y(h)
        return output

# Create model and test
model = SimpleRNN(input_dim=3, hidden_dim=4, output_dim=2)

# Process a sequence of 5 timesteps, each with 3 features
sequence = torch.randn(1, 5, 3)  # batch=1, seq_len=5, features=3
output = model(sequence)
print(f"Output: {output}")
```

### Tracing Hidden State Evolution

```python
def trace_hidden_states(model, sequence):
    """Visualize how the hidden state evolves at each step."""
    h = torch.zeros(1, model.hidden_dim)
    hidden_states = [h.detach().numpy().flatten()]

    for t in range(sequence.size(1)):
        x_t = sequence[:, t, :]
        h = torch.tanh(model.W_h(h) + model.W_x(x_t))
        hidden_states.append(h.detach().numpy().flatten())
        print(f"Step {t+1}: h = {h.detach().numpy().flatten().round(3)}")

    return hidden_states

# Watch the hidden state change at each step
sequence = torch.randn(1, 4, 3)
trace_hidden_states(model, sequence)
```

### Using PyTorch's Built-in RNN

```python
# PyTorch provides optimized RNN implementation
rnn = nn.RNN(input_size=3, hidden_size=4, batch_first=True)

sequence = torch.randn(1, 5, 3)
output_all, h_final = rnn(sequence)

print(f"Output at all timesteps: {output_all.shape}")  # [1, 5, 4]
print(f"Final hidden state: {h_final.shape}")           # [1, 1, 4]
# output_all[:, -1, :] == h_final (last output = final hidden state)
```

### The Vanishing Gradient Problem

```python
# Why RNNs struggle with long sequences:
# During backpropagation, gradients flow through the chain:
# dL/dW_h = dL/dh_T * dh_T/dh_{T-1} * ... * dh_2/dh_1 * dh_1/dW_h

# Each dh_t/dh_{t-1} involves multiplying by W_h and tanh derivative
# tanh derivative is in (0, 1], and repeated multiplication makes gradients shrink

# For a 100-step sequence:
# gradient ~ (W_h * tanh_deriv)^100
# If |W_h * tanh_deriv| < 1: gradient vanishes (approaches 0)
# If |W_h * tanh_deriv| > 1: gradient explodes (approaches infinity)

# This is why LSTM and GRU were invented: gating mechanisms provide
# "shortcut" paths for gradients to flow through long sequences.
```

The vanishing gradient problem is not a theoretical curiosity -- it means standard RNNs effectively have a "memory" of about 10-50 timesteps. Information from earlier steps gets overwritten. This limitation directly motivated LSTMs, GRUs, and ultimately Transformers.
