# In-class Quiz: 49.48.12 — Justify the necessity of human oversight in production LLM systems

### Question 1

A healthcare startup deploys an LLM to answer patient questions about medication dosages. The system operates fully autonomously with no human review. Which of the following best describes the primary risk of this deployment?

A) The LLM will be too slow to respond in real time, frustrating patients
B) The LLM may generate plausible but medically incorrect dosage information, potentially causing patient harm, because its training objective optimizes for fluency rather than medical accuracy
C) The LLM will always refuse to answer medical questions due to built-in safety filters
D) The LLM will accurately answer all questions because it was trained on medical textbooks

**Answer:** B

**Explanation:** LLMs generate text that is statistically plausible, not verified for factual correctness. In a medical context, the model might confidently state an incorrect dosage (e.g., confusing mg with ml, or recommending an adult dose for a child) because the phrasing "sounds right" based on patterns in training data. The consequences of such errors in healthcare are severe — potentially life-threatening. This is precisely why human oversight (a pharmacist or physician reviewing LLM outputs) is essential in high-stakes domains. LLMs do not always refuse medical questions (C), and training on medical data does not guarantee accuracy (D).

---

### Question 2

What is a "guardrail" in the context of production LLM systems?

A) A physical safety device installed on the server hardware running the LLM
B) A mechanism (input filters, output validators, content policies, or secondary models) that constrains the LLM's behavior to prevent harmful, off-topic, or policy-violating outputs
C) A guarantee from the LLM provider that the model will never produce incorrect outputs
D) A training technique that eliminates all biases from the model during pre-training

**Answer:** B

**Explanation:** Guardrails are engineering mechanisms layered around an LLM to constrain its behavior in production. They include: input filters (blocking prompt injection attempts or inappropriate queries), output validators (checking generated text against content policies, detecting hallucinated citations, verifying factual claims), secondary classifier models (flagging toxic or biased outputs), and rate limiters (preventing abuse). Guardrails are necessary because no amount of training can guarantee perfect LLM behavior — they provide defense-in-depth. They are not physical devices (A), cannot guarantee zero errors (C), and cannot eliminate all biases (D), but they significantly reduce the risk of harmful outputs reaching end users.

---

### Question 3

A company implements "human-in-the-loop" (HITL) oversight for their LLM-powered customer support system. Which implementation most effectively balances efficiency and safety?

A) A human writes every response from scratch, and the LLM is not used at all
B) The LLM generates candidate responses, a human reviewer approves or edits them before they are sent to the customer, and flagged responses (low confidence, sensitive topics) are escalated to senior reviewers
C) The LLM operates autonomously, and a human reviews a random 1% sample of responses at the end of each month
D) The LLM generates responses, and a separate LLM automatically approves them without human involvement

**Answer:** B

**Explanation:** Effective HITL oversight requires timely human review before outputs reach end users, not post-hoc sampling. Option B is optimal: the LLM handles the heavy lifting of drafting responses (improving efficiency), while human review catches errors before they affect customers (maintaining safety). Flagging mechanisms (confidence thresholds, topic classifiers) route high-risk responses to experienced reviewers, optimizing human attention. Option A eliminates the LLM's efficiency gains entirely. Option C is too late — harmful responses have already been sent. Option D replaces human judgment with another fallible model, providing no genuine oversight. The key principle: human review must be synchronous (before delivery) and risk-proportional (more scrutiny for higher-stakes outputs).
