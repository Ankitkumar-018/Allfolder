# In-class Quiz: 49.49.1 — Trace the evolution of Generative AI from rule-based systems to foundation models

### Question 1

Which architectural innovation most directly enabled the transition from deep learning era (RNNs/LSTMs) to the foundation model era?

A) Generative Adversarial Networks (GANs)
B) Convolutional Neural Networks (CNNs)
C) The Transformer and its self-attention mechanism
D) Variational Autoencoders (VAEs)

**Answer:** C

**Explanation:** The Transformer architecture (Vaswani et al., 2017) replaced sequential processing with self-attention, enabling parallel computation and effective modeling of long-range dependencies. This allowed models to scale to billions of parameters and train on massive datasets, which is the defining characteristic of foundation models. GANs and VAEs are generative architectures from the deep learning era but did not enable the scale-up to foundation models. CNNs are primarily used for spatial data like images.

---

### Question 2

A system generates weather reports by filling in templates like "Tomorrow's high will be {temperature} degrees with {condition}." Which era of generative AI does this system best represent?

A) Statistical models era
B) Deep learning era
C) Rule-based systems era
D) Foundation model era

**Answer:** C

**Explanation:** Template-filling systems where the output structure is entirely pre-defined by human programmers are characteristic of rule-based approaches. The system does not learn patterns from data or use neural networks. It relies on explicit rules that map variables to slots in a fixed template. Even though the specific values may come from a data source, the generation mechanism is deterministic template application, which is the hallmark of rule-based generation.

---

### Question 3

What is the consistent evolutionary pattern across all five eras of generative AI?

A) Each era produces increasingly smaller and more efficient models
B) Each era reduces the amount of human-specified structure and increases the amount of structure learned from data
C) Each era shifts from generative to discriminative approaches
D) Each era makes previous approaches completely obsolete

**Answer:** B

**Explanation:** The overarching trend is the progressive transfer of responsibility from human engineers to learned computation. Rule-based systems require 100% human specification. Statistical models learn weights but require human-designed features. Deep learning learns features and weights but requires human-designed architectures. Foundation models learn nearly everything from data given only a training objective. Notably, earlier approaches are not obsolete: rule-based guardrails still wrap modern LLMs, and statistical techniques still inform tokenization.
