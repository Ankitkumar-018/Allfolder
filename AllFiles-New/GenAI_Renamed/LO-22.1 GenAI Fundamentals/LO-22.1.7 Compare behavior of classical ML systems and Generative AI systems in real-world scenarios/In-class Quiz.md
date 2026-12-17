# In-class Quiz: 49.47.7 — Compare behavior of classical ML systems and Generative AI systems in real-world scenarios

### Question 1
A company currently uses a classical ML model (XGBoost) to predict customer churn (yes/no) and is considering adding a generative AI system. Which statement best describes the behavioral difference between these two approaches?

A) Both systems produce identical types of outputs, but the generative model is simply more accurate at predicting churn
B) The classical ML model produces a fixed, structured prediction (churn probability) for each customer, while a generative AI system could produce open-ended outputs such as personalized retention emails, natural language explanations of churn risk factors, or synthetic customer profiles for scenario analysis
C) Classical ML models cannot handle tabular data, so the company must switch entirely to generative AI
D) Generative AI systems always replace classical ML systems because they are strictly superior for all tasks

**Answer:** B
**Explanation:** Classical ML systems are task-specific: they are trained to map a fixed set of input features to a predefined output format (e.g., a churn probability score). Their behavior is constrained and predictable -- same input always yields the same output. Generative AI systems, by contrast, can produce open-ended, variable-length outputs in natural language or other modalities. In this scenario, the generative system adds capabilities the classical system cannot provide (explanations, content generation, scenario simulation) rather than simply replacing it. In practice, the best approach often combines both: the classical model for reliable, auditable predictions and the generative model for flexible, human-facing content.

### Question 2
An engineer notices that a classical random forest model always returns the same prediction for the same input, while a generative language model gives slightly different answers each time the same question is asked. What is the fundamental reason for this behavioral difference?

A) The random forest has a software bug that prevents variation, while the language model has a bug that introduces unwanted randomness
B) Classical ML models use deterministic inference over learned decision rules, while generative AI models sample from learned probability distributions, introducing intentional stochasticity into the output
C) The random forest model is better trained, while the language model is undertrained and uncertain about its answers
D) Classical ML models run on CPUs which are deterministic, while generative models run on GPUs which introduce hardware-level randomness

**Answer:** B
**Explanation:** This behavioral difference reflects a fundamental design distinction. Classical ML models like random forests, SVMs, and logistic regression perform deterministic inference: given a trained model and an input, the output is computed via fixed mathematical operations (e.g., traversing decision trees and averaging) with no randomness. Generative AI models, however, are designed to sample from probability distributions during inference. At each generation step, the model computes a distribution over possible next tokens and randomly samples from it (controlled by temperature, top-k, top-p). This stochasticity is intentional -- it enables the diversity and creativity that makes generative models useful for open-ended tasks.

### Question 3
A financial regulator requires that any AI system used for loan approval decisions must provide consistent, reproducible outputs and a clear audit trail explaining each decision. Which system is more appropriate, and why does this highlight a key limitation of generative AI in certain real-world scenarios?

A) A generative AI system, because it can produce natural language explanations that are easier for regulators to understand
B) Either system works equally well since both provide the same level of reproducibility and auditability
C) A classical ML system (e.g., logistic regression or gradient-boosted trees) is more appropriate because it produces deterministic, reproducible predictions with quantifiable feature importances, whereas generative AI systems produce variable outputs and can hallucinate explanations that sound plausible but are not grounded in the actual decision logic
D) A generative AI system is more appropriate because classical ML models cannot produce any form of explanations

**Answer:** C
**Explanation:** This scenario highlights a critical real-world limitation of generative AI: in domains requiring reproducibility, auditability, and regulatory compliance, classical ML systems are often superior. A logistic regression model produces the same output for the same input every time and provides exact coefficient weights showing each feature's contribution to the decision. Generative AI systems produce variable outputs across runs (non-deterministic) and can generate plausible-sounding but factually incorrect explanations (hallucinations), making them unsuitable as the primary decision-maker in high-stakes regulated environments. This illustrates that "more advanced" does not mean "better for every task" -- the choice between classical ML and generative AI depends on the specific requirements of the application.
