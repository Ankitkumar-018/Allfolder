# Pre Read: How RNNs Process Temporal Data Step by Step

## Reading a Sentence One Word at a Time

Imagine reading the sentence "I love machine learning" with the constraint that you can only see one word at a time, and after each word, you must write down a summary of everything you have read so far on a small notepad. After reading "I," your notepad says "subject is 'I'." After "love," it says "someone loves something." After "machine," it says "topic seems to involve machines." After "learning," it says "someone loves machine learning -- a positive statement about AI."

This is exactly how a Recurrent Neural Network (RNN) processes sequential data. The notepad is the **hidden state** -- a vector of numbers that summarizes everything the network has seen so far. At each step, the RNN reads one new element (a word, a data point, a musical note) and updates its hidden state to incorporate the new information.

## The Core Mechanism

An RNN processes a sequence element by element, maintaining a hidden state that gets updated at each timestep. The mathematical formula at each step is:

**h_t = tanh(W_h * h_{t-1} + W_x * x_t + b)**

Where:
- **x_t** is the current input (e.g., the word embedding at timestep t)
- **h_{t-1}** is the previous hidden state (the "notepad" from the last step)
- **W_h** and **W_x** are learned weight matrices
- **b** is a bias term
- **tanh** squashes the result to the range [-1, 1]

The same weights (W_h, W_x, b) are used at every timestep -- this is called **weight sharing** and is what allows the RNN to handle sequences of any length with a fixed number of parameters.

## An Analogy: The Assembly Line

Think of an RNN as an assembly line with a single worker who:
1. Receives a partially assembled product from the previous step (h_{t-1})
2. Receives a new component (x_t)
3. Combines them according to a fixed procedure (the learned weights)
4. Passes the updated product to the next step (h_t)
5. Repeats until the sequence is complete

The worker uses the same skills (weights) at every step, but the product (hidden state) changes as more components are added. After the last step, the final product (h_T) contains information from the entire sequence.

## Why RNNs Were Revolutionary

Before RNNs, processing sequential data required fixed-size inputs (bag of words for text, fixed-length windows for time series). RNNs were the first architecture to naturally handle **variable-length sequences** while maintaining **order information**. They enabled breakthroughs in machine translation, speech recognition, and text generation in the 2010s.

## Limitations and Legacy

Standard RNNs struggle with long sequences because the hidden state must compress ALL previous information into a single fixed-size vector. Information from early timesteps gets "diluted" as more steps are processed -- a problem called the **vanishing gradient**. This led to the development of LSTMs and GRUs (which add gating mechanisms to control information flow) and eventually Transformers (which replace sequential processing with parallel attention).

Despite being superseded by Transformers for most tasks, understanding RNNs is essential because:
- They introduce the concept of hidden states and temporal processing
- LSTMs and GRUs are RNN variants still used in many production systems
- The sequential processing paradigm is the foundation for understanding autoregressive generation in LLMs
