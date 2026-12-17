# In-class Quiz: 49.47.10 — Illustrate how sequence models (RNNs) process temporal data step-by-step

### Question 1

In a vanilla RNN, the hidden state at time step t is computed as h_t = tanh(W_hh * h_{t-1} + W_xh * x_t + b). If the input sequence is ["I", "love", "AI"] and each word is represented by a 4-dimensional embedding, what does h_2 (the hidden state after processing "love") encode?

A) Only the embedding of the word "love" at position 2
B) A compressed representation that combines information from "I" (via h_1) and "love" (via x_2), effectively summarizing the sequence ["I", "love"] seen so far
C) The raw concatenation of the embeddings of "I" and "love"
D) The predicted next word "AI" based on the context "I love"

**Answer:** B

**Explanation:** The hidden state h_2 is computed by combining the previous hidden state h_1 (which already encodes information about "I") with the current input x_2 (the embedding of "love") through the recurrence equation. This means h_2 is a compressed, nonlinear summary of all inputs seen up to time step 2. It is not a raw concatenation (option C) because the tanh nonlinearity and weight matrices transform and compress the information. It is not just the current word (option A) because h_{t-1} carries forward information from earlier steps. It is not a prediction (option D) — that would require an additional output layer.

---

### Question 2

The vanishing gradient problem in RNNs means that during backpropagation through time (BPTT), gradients can become exponentially small. Which architectural innovation in LSTMs MOST directly addresses this issue?

A) Using a larger hidden state dimension to store more information
B) The cell state with additive updates, which creates a gradient highway that allows gradients to flow across many time steps without multiplicative decay
C) Using dropout regularization between recurrent layers
D) Processing the sequence in both forward and reverse directions simultaneously

**Answer:** B

**Explanation:** The LSTM cell state C_t is updated via addition: C_t = f_t * C_{t-1} + i_t * C_tilde. Because the cell state update is additive (not purely multiplicative like the hidden state in vanilla RNNs), gradients can flow backward through the cell state across many time steps with a multiplicative factor close to 1 (controlled by the forget gate f_t). This "gradient highway" is the primary mechanism that mitigates vanishing gradients. Option A (larger hidden size) does not address the gradient flow problem. Option C (dropout) is a regularization technique, not a gradient flow solution. Option D (bidirectional processing) addresses context access, not gradient stability.

---

### Question 3

Consider processing the sentence "The cat sat on the mat" through a vanilla RNN one word at a time. The hidden state is initialized as h_0 = [0, 0, 0] (a zero vector). After processing each word, the hidden state is updated. Which of the following BEST describes what happens when the RNN reaches the final word "mat"?

A) The RNN discards all previous hidden states and only uses the embedding of "mat" to produce its output
B) The final hidden state h_6 contains a fixed-dimensional summary of the entire sequence, but due to the vanishing gradient problem, it likely encodes "mat" and "the" (the most recent words) more strongly than "The" and "cat" (the earliest words)
C) The RNN stores all six hidden states [h_1, ..., h_6] in memory and uses all of them equally to produce the final output
D) The final hidden state h_6 perfectly preserves all information from every word in the sentence without any information loss

**Answer:** B

**Explanation:** At each step, the hidden state is overwritten with a new value that combines the previous state and current input. Only h_6 exists at the end — earlier states h_1 through h_5 are not retained unless explicitly saved (as in attention mechanisms). Due to the vanishing gradient problem, information from early time steps (like "The" and "cat") is repeatedly transformed and compressed through multiple nonlinear operations, causing it to decay. Recent inputs like "the" and "mat" have undergone fewer transformations and thus exert stronger influence on h_6. This practical limitation of vanilla RNNs is precisely why LSTMs, GRUs, and attention mechanisms were developed — to better preserve long-range information.
