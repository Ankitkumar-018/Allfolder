# In-class Quiz: 49.48.4 — Evaluate what makes an LLM large in terms of parameter count, training data scale, and computational infrastructure

### Question 1
GPT-3 has 175 billion parameters, while GPT-2 had 1.5 billion parameters. What do "parameters" refer to in this context, and why does increasing their count matter for model capability?

A) Parameters are the number of training examples the model has seen -- more parameters means more training data was used
B) Parameters are the learnable weights and biases in the neural network (primarily in attention and feed-forward layers) that store the model's learned knowledge; increasing parameter count expands the model's capacity to represent complex patterns, relationships, and knowledge from training data
C) Parameters are the number of distinct words in the model's vocabulary -- a larger vocabulary means the model can handle more languages
D) Parameters are hardware specifications (e.g., number of GPUs) used during training and have no relationship to the model itself

**Answer:** B
**Explanation:** Parameters in an LLM are the learnable numerical values -- weights in attention projection matrices (Q, K, V, O), feed-forward layer weights, embedding matrices, and layer normalization parameters -- that are optimized during training. In a Transformer, parameter count scales with the number of layers, hidden dimension, attention heads, and vocabulary size. More parameters give the model greater capacity to encode linguistic patterns, world knowledge, and reasoning abilities. The jump from GPT-2 (1.5B) to GPT-3 (175B) demonstrated that scaling parameters by ~100x led to qualitative leaps in capability, including emergent abilities like few-shot learning that were absent at smaller scales.

### Question 2
Training LLaMA 2 70B required approximately 1.7 million GPU-hours on NVIDIA A100 GPUs. What are the three primary computational resources that determine whether an organization can train a frontier LLM?

A) CPU clock speed, RAM capacity, and hard drive storage space
B) Number of GPUs/TPUs (parallel compute), high-bandwidth interconnects between accelerators, and the total energy/cost budget to sustain training for weeks to months
C) The programming language used, the operating system version, and the number of software engineers on the team
D) Internet bandwidth for downloading training data, monitor resolution for visualizing results, and the brand of the server manufacturer

**Answer:** B
**Explanation:** Training frontier LLMs requires three interconnected infrastructure pillars. First, massive parallel compute: thousands of GPUs (e.g., NVIDIA A100/H100) or TPUs, since a single accelerator would take decades. Second, high-bandwidth interconnects (NVLink, InfiniBand) to synchronize gradients across thousands of devices during distributed training -- communication overhead can bottleneck training if interconnects are slow. Third, the total cost and energy budget: training LLaMA 2 70B consumed ~1.7M GPU-hours, costing millions of dollars in compute and electricity. This is why only a handful of organizations (OpenAI, Google, Meta, Anthropic) can train frontier models, creating a significant barrier to entry in the field.

### Question 3
LLaMA was trained on approximately 1.4 trillion tokens sourced from CommonCrawl, Wikipedia, GitHub, ArXiv, and other corpora. If a team doubled the parameter count of their model but kept the training data at only 100 billion tokens, what would the likely outcome according to scaling laws research?

A) The model would perform proportionally better because more parameters always lead to better performance regardless of data
B) The model would likely be undertrained and underperform a smaller model trained on more data, because scaling laws (e.g., Chinchilla) show that parameter count and training data must scale together -- roughly 20 tokens per parameter is the compute-optimal ratio
C) The training data size has no impact on model quality as long as the parameter count is large enough
D) The model would perform identically to the smaller version because performance depends only on architecture design, not scale

**Answer:** B
**Explanation:** The Chinchilla scaling laws (Hoffmann et al., 2022) demonstrated that for a given compute budget, model parameters and training tokens should be scaled in roughly equal proportion. The compute-optimal ratio is approximately 20 tokens per parameter. A model with, say, 70 billion parameters trained on only 100 billion tokens (~1.4 tokens/parameter) would be severely data-starved: it has enormous capacity but insufficient training signal to fill that capacity, leading to underfitting. Chinchilla (70B parameters, 1.4T tokens) outperformed the much larger Gopher (280B parameters, 300B tokens) precisely because it was trained on proportionally more data. This insight shifted the field from "bigger model = better" toward balanced scaling of both parameters and data.
