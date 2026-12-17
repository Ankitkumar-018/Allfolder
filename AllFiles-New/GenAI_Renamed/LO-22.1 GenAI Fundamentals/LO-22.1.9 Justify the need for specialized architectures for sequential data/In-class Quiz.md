# In-class Quiz: 49.47.9 — Justify the need for specialized architectures for sequential data

### Question 1

Consider the sentence: "The students who passed the difficult exam **were** celebrating." A standard feedforward neural network processes all input tokens simultaneously without any notion of order. Why does this create a fundamental problem for language modeling?

A) Feedforward networks cannot handle inputs with more than 100 dimensions
B) Feedforward networks treat the input as an unordered set, so they cannot distinguish "dog bites man" from "man bites dog" — word order, which determines meaning, is lost
C) Feedforward networks are too slow to process text data
D) Feedforward networks can only process numerical data, not text tokens

**Answer:** B

**Explanation:** In sequential data such as natural language, the order of elements carries critical information. "Dog bites man" and "man bites dog" contain identical words but have opposite meanings. A standard feedforward network with a fixed-size input vector treats all positions identically (or requires a separate weight for every possible position), fundamentally failing to model the sequential dependencies that determine meaning. This is why specialized architectures — RNNs, LSTMs, and Transformers — were developed: they explicitly encode positional and temporal relationships between elements.

---

### Question 2

A data scientist attempts to predict tomorrow's stock price using a feedforward neural network. The input is a fixed window of the last 30 days of closing prices, represented as a 30-dimensional vector. What is the PRIMARY limitation of this approach compared to using a recurrent neural network (RNN)?

A) The feedforward network cannot accept 30-dimensional input vectors
B) The feedforward network requires more training data than an RNN
C) The feedforward network treats each of the 30 time steps as an independent feature and cannot naturally model how patterns evolve across time steps or generalize to sequences of different lengths
D) The feedforward network will always overfit to the training data while RNNs never overfit

**Answer:** C

**Explanation:** When a feedforward network receives a 30-dimensional vector of past prices, it treats position 1 and position 30 as separate, independent input features. It learns separate weights for each position and cannot share temporal patterns across time steps (e.g., "a sharp drop followed by gradual recovery" at any point in the window). An RNN processes the sequence step-by-step with shared weights, learning temporal patterns that are position-invariant. Additionally, the feedforward approach is locked to exactly 30 time steps, while RNNs naturally handle variable-length sequences.

---

### Question 3

Which of the following is the BEST justification for why recurrent neural networks (RNNs) were specifically designed for sequential data, rather than simply using larger feedforward networks?

A) RNNs use fewer parameters than feedforward networks for any given task
B) RNNs introduce a hidden state that acts as a memory, carrying information from earlier time steps to later ones through shared recurrent weights, enabling them to model temporal dependencies that feedforward networks cannot represent
C) RNNs are faster to train than feedforward networks because they process one token at a time
D) RNNs do not require backpropagation, making them simpler to optimize

**Answer:** B

**Explanation:** The defining innovation of RNNs is the hidden state vector h_t, which is updated at each time step as a function of both the current input x_t and the previous hidden state h_{t-1}: h_t = f(W_h * h_{t-1} + W_x * x_t + b). This recurrence creates a mechanism for information to flow across time steps, enabling the network to maintain a form of memory. The shared weights (W_h, W_x) mean the same temporal pattern-detection logic is applied at every position, providing parameter efficiency and the ability to generalize across sequence positions. Option A is not always true. Option C is incorrect — sequential processing is actually slower than parallel feedforward computation. Option D is wrong — RNNs use backpropagation through time (BPTT).
