# In-class Quiz: 49.48.7 — Analyze how next-token prediction enables multi-task capability without task-specific retraining

### Question 1

A large language model trained solely on next-token prediction is able to perform translation, summarization, and question answering without any task-specific fine-tuning. Which of the following best explains why a single training objective produces multi-task capability?

A) The model memorizes all possible task outputs during pre-training and retrieves them verbatim at inference time.

B) Predicting the next token in diverse corpora requires the model to implicitly learn the conditional distributions underlying many tasks, since those tasks naturally appear as patterns in the training text.

C) The softmax output layer contains a separate set of weights for each downstream task, which are activated by keywords in the prompt.

D) Next-token prediction is mathematically equivalent to multi-task supervised learning with explicit task labels.

**Answer:** B

**Explanation:** Natural language corpora contain instances of translation, summarization, Q&A, and many other tasks embedded within ordinary text. To minimize next-token prediction loss across such diverse data, the model must learn the statistical regularities that underlie each of these tasks. This is why a single, task-agnostic objective gives rise to multi-task behavior: the tasks are already implicit in the data distribution. The model does not memorize outputs (A), does not have task-specific weight partitions (C), and the equivalence claimed in (D) does not hold because next-token prediction uses no explicit task labels.

---

### Question 2

GPT-3 demonstrated that providing a few input-output examples in the prompt (few-shot prompting) substantially improved performance on novel tasks compared to zero-shot prompting. What mechanism most directly enables this few-shot in-context learning?

A) The examples trigger gradient updates to the model's weights during inference, temporarily fine-tuning it for the demonstrated task.

B) The examples are cached in a separate episodic memory module that the transformer attends to during generation.

C) The examples establish a pattern in the input sequence that the autoregressive model continues by applying the same input-output mapping to the final query, using only forward-pass attention with no weight updates.

D) Few-shot prompting works because the specific examples were present in the training data, so the model is performing retrieval rather than generalization.

**Answer:** C

**Explanation:** In-context learning operates entirely within a single forward pass. The attention mechanism allows the model to identify the structural pattern demonstrated by the few-shot examples and apply that same mapping to the new query. No gradient updates occur at inference time (ruling out A), there is no separate episodic memory module (ruling out B), and the model generalizes the demonstrated pattern rather than retrieving memorized training examples (ruling out D). This is a striking emergent property: the model learned how to learn from examples in context as a byproduct of next-token prediction training.

---

### Question 3

A company wants to use a pre-trained LLM for three internal tasks: (1) classifying customer support tickets, (2) generating FAQ answers, and (3) extracting key entities from contracts. Under the task-agnostic paradigm enabled by next-token prediction, which deployment strategy best leverages the model's multi-task capability?

A) Train three separate models from scratch, one for each task, to ensure maximum specialization and avoid task interference.

B) Use a single pre-trained model with carefully designed prompts for each task, relying on in-context learning to steer the model's behavior without any retraining.

C) Use a single pre-trained model but remove its attention layers and replace them with task-specific classification heads for each of the three tasks.

D) Use a single pre-trained model but restrict its vocabulary to domain-specific tokens so it cannot generate irrelevant outputs.

**Answer:** B

**Explanation:** The central insight of the next-token prediction paradigm is that a single model can handle multiple tasks through prompt engineering and in-context learning, without retraining or architectural modification. Option A discards this advantage entirely by training separate models. Option C destroys the autoregressive generation capability that enables the model's flexibility. Option D would cripple the model's language understanding by removing tokens it needs for coherent reasoning. Option B correctly uses prompt design to activate the relevant capabilities already learned during pre-training, which is the practical realization of task-agnostic multi-task capability.
