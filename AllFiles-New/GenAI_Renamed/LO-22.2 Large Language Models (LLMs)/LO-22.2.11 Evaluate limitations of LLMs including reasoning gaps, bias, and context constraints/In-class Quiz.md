# In-class Quiz: 49.48.11 — Evaluate limitations of LLMs including reasoning gaps, bias, and context constraints

### Question 1

An LLM correctly solves: "A store sells apples for $2 each and oranges for $3 each. You buy 4 apples and 5 oranges with a 10% discount on oranges only. What is the total?" ($21.50). However, when the same problem is extended to 7 item types with nested conditional discounts and tax, the model produces an incorrect answer. What limitation does this illustrate?

A) The model lacks arithmetic capability entirely and guessed correctly on the simpler problem by chance.

B) LLMs struggle with multi-step compositional reasoning because each token generation step relies on learned statistical patterns rather than executing formal algorithms, and errors accumulate as reasoning chains lengthen.

C) The model's context window was exceeded by the longer problem, causing it to lose track of earlier information.

D) This is a hallucination problem -- the model fabricated a plausible-looking but incorrect numerical answer.

**Answer:** B

**Explanation:** This illustrates the multi-step reasoning limitation of LLMs. While models can handle simple arithmetic through pattern matching on similar training examples, they do not execute formal algorithms. As the number of reasoning steps increases, each step introduces a probability of error that compounds across the chain. The model must maintain intermediate results, apply conditional logic, and sequence operations correctly -- all through next-token prediction rather than symbolic computation. Option A is incorrect because the model demonstrably handles simple arithmetic. Option C is unlikely for a problem of moderate length. Option D mischaracterizes the issue: this is a reasoning failure, not hallucination in the traditional taxonomy.

---

### Question 2

A company deploys an LLM to screen job applications and notices that the model consistently ranks resumes with traditionally male names higher for engineering positions, even when qualifications are identical. Which of the following most accurately identifies the root cause and explains why this limitation is particularly difficult to address?

A) The model is intentionally discriminating based on explicit rules encoded in its architecture by the developers.

B) The model has learned and amplified statistical correlations between gender-associated names and engineering roles from its training data, and because these biases are encoded diffusely across billions of parameters rather than in identifiable rules, they cannot be removed by simply deleting biased training examples.

C) The bias exists only because the model has a small context window and cannot read the full resume, so it relies on the name as a shortcut.

D) This is a factual hallucination where the model incorrectly believes that certain names correlate with engineering ability.

**Answer:** B

**Explanation:** Training data bias amplification is a fundamental LLM limitation. The training corpora reflect historical and societal biases -- if engineering contexts in the training data disproportionately feature male names, the model learns these correlations and may amplify them. Critically, these biases are distributed across the model's parameters in a way that makes them extremely difficult to localize and remove. Techniques like data filtering, fine-tuning, and RLHF can mitigate but not fully eliminate these biases. Option A is wrong because no explicit discriminatory rules are coded. Option C misidentifies the mechanism. Option D misclassifies the problem -- this is systematic bias, not hallucination.

---

### Question 3

A legal firm uses an LLM with a 128K token context window to analyze a 300-page contract (approximately 200K tokens). They split the document into overlapping chunks and process each separately, then ask the model to identify contradictions between clauses. The model misses a critical contradiction between a clause on page 12 and another on page 287. What limitation is primarily responsible, and which mitigation would be most effective?

A) The model lacks legal domain knowledge; fine-tuning on legal corpora would resolve the issue entirely.

B) The context window cannot hold the full document simultaneously, preventing the model from jointly attending across distant sections; a retrieval-augmented generation (RAG) pipeline that retrieves all semantically related clauses into a single context would be the most effective mitigation.

C) The model's attention mechanism treats all tokens with equal weight, so it overlooked the contradiction by random chance; re-running the same query multiple times would eventually catch it.

D) The 128K context window is more than sufficient for 200K tokens because the model compresses information internally; the real problem is that the model does not understand legal language.

**Answer:** B

**Explanation:** Context window limitations are a hard architectural constraint. When a document exceeds the context window, no amount of prompting can allow the model to jointly attend to tokens that are not simultaneously present in the input. The chunking approach creates artificial information boundaries -- contradictions between clauses in different chunks become invisible to the model. A RAG-based approach that retrieves semantically related clauses (regardless of their position in the document) and places them in the same context window is the most practical mitigation. Option A misidentifies the problem (it is about information access, not domain knowledge). Option C is wrong because the issue is structural absence of information, not randomness. Option D is factually incorrect: 200K tokens exceeds a 128K context window.
