# In-class Quiz: 49.48.5 — Compare LLMs with traditional NLP pipelines and task-specific ML systems

### Question 1

A traditional NLP pipeline for sentiment analysis typically includes tokenization, stopword removal, feature extraction (e.g., TF-IDF), and a classifier (e.g., logistic regression). Which of the following best describes how an LLM-based approach differs from this pipeline?

A) The LLM requires the same preprocessing pipeline but replaces the logistic regression classifier with a neural network
B) The LLM eliminates most of the pipeline — it takes raw text as input and produces the output directly, learning its own internal representations end-to-end
C) The LLM performs stopword removal and TF-IDF internally, so the pipeline is identical but hidden inside the model
D) The LLM cannot perform sentiment analysis because it is designed only for text generation

**Answer:** B

**Explanation:** One of the defining advantages of LLMs over traditional NLP is that they replace multi-stage, hand-engineered pipelines with a single end-to-end model. A traditional pipeline requires explicit decisions at each stage (which tokenizer? which features? which classifier?), and errors cascade between stages. An LLM takes raw text and learns internal representations (via its Transformer layers) that capture tokenization, syntax, semantics, and task-relevant features simultaneously. It does not internally replicate TF-IDF (C is false) — it learns entirely different, contextual representations. And LLMs can absolutely perform sentiment analysis via prompting or fine-tuning (D is false).

---

### Question 2

A company has deployed three systems: (1) a named entity recognition (NER) model trained on biomedical texts, (2) a machine translation model trained on English-French parallel corpora, and (3) a spam classifier trained on email data. They are considering replacing all three with a single LLM. What is the primary trade-off?

A) LLMs are always better at all three tasks, so there is no trade-off
B) The LLM provides versatility (one model for many tasks) but may underperform specialized models on each individual task, especially in domains with limited representation in the LLM's training data
C) LLMs cannot perform NER or translation, so the company must keep separate models for those tasks
D) The LLM would be cheaper to run because it is a single model instead of three

**Answer:** B

**Explanation:** The core trade-off between LLMs and task-specific models is generality versus specialization. An LLM offers remarkable versatility — one model can handle NER, translation, classification, and many other tasks through different prompts. However, a model fine-tuned specifically for biomedical NER on domain-specific data may outperform a general LLM on that narrow task. LLMs can perform NER and translation (C is false). LLMs are not always superior (A is false). And a large LLM is typically more expensive to run than three small specialized models (D is false) — the savings come from reduced engineering and maintenance, not from reduced compute costs.

---

### Question 3

Which of the following capabilities represents the most significant advantage of LLMs over traditional NLP systems?

A) Higher accuracy on well-defined benchmarks with abundant labeled training data
B) Zero-shot and few-shot generalization — the ability to perform new tasks described only via natural language instructions, without any task-specific training data
C) Faster inference speed due to the efficiency of the Transformer architecture
D) Smaller model size, which makes deployment on edge devices straightforward

**Answer:** B

**Explanation:** The transformative capability of LLMs is zero-shot and few-shot learning. Traditional NLP systems require labeled datasets and retraining for each new task. An LLM can perform a new task (e.g., "Classify this text as formal or informal") simply by receiving a natural language instruction in the prompt — no fine-tuning, no labeled data, no pipeline changes. On well-established benchmarks with ample labeled data, task-specific models can match or exceed LLMs (A is incorrect as a distinguishing advantage). LLMs are typically slower (C) and much larger (D) than task-specific models, making inference speed and model size disadvantages, not advantages.
