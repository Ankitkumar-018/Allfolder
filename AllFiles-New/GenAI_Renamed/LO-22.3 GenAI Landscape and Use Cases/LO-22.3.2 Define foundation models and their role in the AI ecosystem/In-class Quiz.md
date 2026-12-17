# In-class Quiz: 49.49.2 — Define foundation models and their role in the AI ecosystem

### Question 1

A company fine-tunes Llama 3 on 500 labeled customer support tickets to build a ticket classification system. Which layer of the foundation model ecosystem stack is this company primarily operating at?

A) Data layer
B) Compute layer
C) Model layer
D) Application layer

**Answer:** D

**Explanation:** The company is building an end-user application (ticket classification) by adapting an existing foundation model. They are not creating training data at scale (data layer), training a foundation model from scratch (compute/model layer), or building the model itself. They are operating at the application layer, using fine-tuning as the adaptation mechanism to specialize a pre-existing foundation model for their specific use case.

---

### Question 2

What distinguishes retrieval-augmented generation (RAG) from fine-tuning as a foundation model adaptation mechanism?

A) RAG modifies the model's weights, while fine-tuning only modifies the input
B) RAG adds external knowledge at inference time without changing model weights, while fine-tuning updates the model's parameters
C) RAG is more expensive than fine-tuning because it requires GPU training
D) RAG can only work with proprietary models, while fine-tuning works with any model

**Answer:** B

**Explanation:** RAG operates at inference time by retrieving relevant documents from an external knowledge base and including them in the model's context window. The model's weights remain unchanged. Fine-tuning, by contrast, performs additional training that updates the model's parameters. This is the fundamental distinction: RAG modifies what the model sees (the input), while fine-tuning modifies what the model knows (the weights). RAG is typically cheaper and faster to implement, requires no GPU training, and can work with both proprietary and open-source models.

---

### Question 3

Which of the following best describes why foundation models create systemic risk in the AI ecosystem?

A) Foundation models are too expensive for small companies to use
B) Foundation models can only be accessed through APIs, creating a single point of failure
C) When many applications depend on the same few models, biases, errors, and outages propagate across all downstream applications simultaneously
D) Foundation models consume too much electricity, creating environmental risk

**Answer:** C

**Explanation:** Systemic risk arises from homogenization. When thousands of applications are built on the same three or four foundation models, any bias in the foundation propagates to all downstream applications. A pricing change affects the entire ecosystem. A security vulnerability exposes all dependent applications. This is analogous to systemic risk in finance, where many institutions depending on the same assets creates correlated failure modes. Options A and D describe real concerns but not systemic risk specifically. Option B is factually incomplete, as open-weight models can be self-hosted.
