# In-class Quiz: 49.48.9 — Critically assess why LLMs generate fluent yet sometimes incorrect outputs

### Question 1

An LLM generates the following response: "Albert Einstein won the Nobel Prize in Physics in 1921 for his discovery of the photoelectric effect. He later moved to Princeton, where he developed his famous equation $F = ma$." The first sentence is correct, but the second contains an error ($F = ma$ is Newton's second law, not Einstein's). What best explains this type of error?

A) The model has a corrupted internal database of physics facts that needs to be manually corrected
B) The model's training objective (next-token prediction) optimizes for statistical plausibility rather than factual correctness, so it generates tokens that are contextually coherent but not necessarily true
C) The model intentionally fabricates facts to make its output more interesting
D) The model was not trained on any physics data and is guessing randomly

**Answer:** B

**Explanation:** LLMs are trained to predict the most probable next token given context, not to verify factual accuracy. "His famous equation" is a statistically plausible phrase after discussing Einstein, and "$F = ma$" is a famous equation associated with physics. The model conflates contextual plausibility (the next token "sounds right" given the context) with factual truth. The model has no internal fact-checker — it produces text that maximizes the likelihood of the training data distribution. It does not have a "database" (A), does not have intentions (C), and was likely trained on physics text (D) but learned statistical associations, not verified facts.

---

### Question 2

Why do LLMs typically produce more fluent output than factually accurate output?

A) Fluency requires understanding meaning, while factual accuracy only requires memorization
B) The training data contains more grammatically correct text than factually verified text, and the cross-entropy loss heavily penalizes syntactically unlikely tokens at every position, while factual correctness depends on learning rare, specific associations
C) LLMs are explicitly trained with a separate fluency loss function in addition to the language modeling loss
D) Fluent text is easier to generate because it requires fewer parameters

**Answer:** B

**Explanation:** Syntactic patterns are highly consistent across all natural language text — subject-verb agreement, word order, and grammar rules appear in virtually every training sentence. The cross-entropy loss penalizes violations at every token position, providing dense training signal for fluency. Factual knowledge, by contrast, is sparse and context-dependent: the correct answer to "capital of Burkina Faso" might appear in only a handful of training documents. The model gets far more gradient signal for "how to write grammatically" than for "what is the capital of each country." There is no separate fluency loss (C). Fluency actually requires complex pattern learning (A is backwards). Parameter count affects capacity, not the fluency/accuracy trade-off (D).

---

### Question 3

A knowledge cutoff is one reason LLMs generate incorrect outputs about recent events. Which of the following most accurately describes what a knowledge cutoff is and why it causes errors?

A) The model deliberately stops learning after a certain date to prevent overfitting
B) The model's training data has a temporal boundary — it contains no information about events after a certain date, so the model either refuses to answer or generates plausible-sounding but incorrect information based on patterns from older data
C) The model's memory is limited to the most recent 1000 tokens of the conversation, so it forgets earlier context
D) The model can access the internet in real time but chooses not to for privacy reasons

**Answer:** B

**Explanation:** An LLM's knowledge comes exclusively from its training data, which was collected up to a specific date (the knowledge cutoff). For events after this date, the model has zero information. When asked about post-cutoff events, it may refuse to answer, hedge with "I don't have information about that," or — more dangerously — generate a plausible-sounding response based on patterns from pre-cutoff data. For example, asked "Who won the 2028 World Cup?", a model with a 2025 cutoff might generate a plausible but entirely fabricated answer. Option A confuses the cutoff with a training decision. Option C describes the context window, not the knowledge cutoff. Option D is false — standard LLMs do not have internet access.
