# Pre Read: 49.48.4 — Evaluate what makes an LLM large in terms of parameter count, training data scale, and computational infrastructure

When OpenAI released GPT-2 in 2019, its 1.5 billion parameters were considered enormous. Just one year later, GPT-3 arrived with 175 billion parameters -- over 100 times larger. By 2024, frontier models like Llama 3 405B and reportedly GPT-4 (estimated at over 1 trillion parameters in a mixture-of-experts configuration) had pushed the boundary further still. But "large" is not just about parameter count. The story of what makes an LLM large has three equally important chapters: parameters, data, and compute.

## Parameters: The Model's Capacity

A parameter is a single learnable number -- a weight or bias in the neural network. In a Transformer, parameters live in embedding matrices, attention projection matrices (Q, K, V, O), feed-forward network layers, and layer normalization vectors. A model with 70 billion parameters has 70 billion such numbers, each stored as a 16-bit or 32-bit floating-point value. At 16-bit precision, 70B parameters require approximately 140 GB of GPU memory just to load the weights, before any computation begins.

More parameters give the model more capacity to memorize patterns, represent nuance, and generalize across domains. Research on **scaling laws** (Kaplan et al., 2020; Hoffmann et al., 2022) demonstrated that model performance improves as a smooth power law of parameter count -- but only if data and compute scale proportionally.

## Training Data: The Model's Curriculum

GPT-3 was trained on roughly 300 billion tokens. Llama 3 was trained on over 15 trillion tokens. These tokens come from web crawls (Common Crawl), books, Wikipedia, code repositories (GitHub), scientific papers, and curated datasets. The volume of training data matters because an undertrained large model performs worse than a smaller model trained on proportionally more data. The **Chinchilla scaling law** (Hoffmann et al., 2022) established that the optimal training token count scales linearly with parameter count: a 70B parameter model should see approximately 1.4 trillion tokens to be compute-optimal.

Data quality matters as much as quantity. Modern training pipelines involve aggressive deduplication, toxicity filtering, language identification, and domain balancing. A model trained on 15 trillion tokens of filtered, diverse text will outperform one trained on 15 trillion tokens of repetitive, low-quality web scrapes.

## Compute: The Training Infrastructure

Training Llama 3 405B required approximately 30.8 million GPU-hours on NVIDIA H100 GPUs. At cloud rental rates, this represents tens of millions of dollars in compute cost alone. The standard unit of measurement is **FLOPs** (floating-point operations). Training a model with $N$ parameters on $D$ tokens requires approximately $6ND$ FLOPs (the factor of 6 accounts for both forward and backward passes). For Llama 3 405B trained on 15T tokens, this is roughly $6 \times 4 \times 10^{11} \times 1.5 \times 10^{13} \approx 3.6 \times 10^{25}$ FLOPs.

This compute is distributed across thousands of GPUs using parallelism strategies: data parallelism (different data on each GPU), tensor parallelism (splitting layers across GPUs), and pipeline parallelism (splitting the model into stages). No single GPU can hold a 405B parameter model; the infrastructure itself is a defining characteristic of what makes these models "large."

## The Three Pillars Together

The key insight from scaling research is that parameters, data, and compute are not independent knobs -- they must scale together. A 1-trillion-parameter model trained on only 1 billion tokens will memorize its training data and fail to generalize. A 1-billion-parameter model trained on 15 trillion tokens will plateau because the model lacks the capacity to absorb that much information. The "large" in LLM refers to the coordinated scaling of all three pillars.
