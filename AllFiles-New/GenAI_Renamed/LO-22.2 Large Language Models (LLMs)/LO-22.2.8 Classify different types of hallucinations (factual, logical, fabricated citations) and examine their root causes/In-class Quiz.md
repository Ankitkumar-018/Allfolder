# In-class Quiz: 49.48.8 — Classify different types of hallucinations (factual, logical, fabricated citations) and examine their root causes

### Question 1

An LLM is asked to summarize a research paper and produces the following output: "As demonstrated by Smith et al. (2023) in their paper 'Deep Reinforcement Learning for Protein Folding' published in Nature, the proposed method achieved 98% accuracy." However, no such paper exists -- neither the authors, title, nor results are real. Which type of hallucination does this represent, and what is its primary root cause?

A) Factual hallucination, caused by the model confusing similar but distinct facts encountered during training.

B) Logical hallucination, caused by the model applying invalid deductive reasoning to premises in the prompt.

C) Fabricated citation, caused by the model generating plausible-looking bibliographic details by pattern-matching the statistical structure of academic references in its training data, without any grounding mechanism to verify existence.

D) Factual hallucination, caused by the model's training data containing outdated information that has since been corrected.

**Answer:** C

**Explanation:** This is a textbook case of fabricated citation hallucination. The model has learned the format of academic citations (author et al., year, journal name, quantitative claims) from millions of examples in its training data, but it has no mechanism to verify whether a specific paper actually exists. It generates statistically plausible combinations of author names, titles, venues, and results. This is distinct from factual hallucination (stating wrong facts about real entities) and logical hallucination (invalid reasoning chains). The root cause is that next-token prediction optimizes for distributional plausibility, not factual accuracy.

---

### Question 2

Consider three LLM outputs:

- **Output X:** "The Eiffel Tower is located in Berlin, Germany."
- **Output Y:** "Since all mammals can fly, and dogs are mammals, therefore dogs can fly."
- **Output Z:** "According to Johnson & Lee (2022) in *IEEE Transactions on Neural Networks*, transformer attention complexity is O(n)."

Which correctly classifies all three outputs?

A) X = factual hallucination; Y = logical hallucination; Z = fabricated citation.

B) X = fabricated citation; Y = factual hallucination; Z = logical hallucination.

C) X = logical hallucination; Y = fabricated citation; Z = factual hallucination.

D) X = factual hallucination; Y = factual hallucination; Z = logical hallucination.

**Answer:** A

**Explanation:** Output X attributes a verifiably wrong fact to a real entity (the Eiffel Tower is in Paris, not Berlin) -- this is a factual hallucination. Output Y uses valid deductive form (all A are B; C is A; therefore C is B) but starts from a false premise ("all mammals can fly"), making the reasoning logically unsound -- this is a logical hallucination where the model fails to recognize that a premise contradicts world knowledge. Output Z constructs a specific but non-existent academic reference with plausible formatting -- this is a fabricated citation. Each represents a distinct failure mode: wrong facts, flawed reasoning, and invented sources, respectively.

---

### Question 3

A team is evaluating why their LLM frequently produces factual hallucinations about historical events. Which of the following is the most fundamental root cause of this behavior?

A) The model's training data did not contain any information about historical events, so it has no knowledge to draw upon.

B) The cross-entropy loss used in next-token prediction rewards outputs that are statistically likely continuations of the context, not outputs that are factually correct -- the model has no internal mechanism to distinguish true statements from plausible-sounding false ones.

C) Factual hallucinations occur exclusively because of insufficient model size; scaling to a larger model would eliminate them entirely.

D) The tokenizer splits historical names and dates into subword tokens, making it impossible for the model to represent historical facts accurately.

**Answer:** B

**Explanation:** The fundamental root cause of hallucination is the disconnect between the training objective and factual accuracy. Next-token prediction via cross-entropy loss trains the model to produce text that is distributionally plausible given the preceding context -- it does not train the model to be truthful. The model assigns probability mass to continuations that "sound right" based on patterns in training data, regardless of whether they are factually correct. Option A is wrong because training data does contain historical information, yet hallucinations still occur. Option C is wrong because scaling reduces but does not eliminate hallucinations -- it is a fundamental limitation tied to the training objective, not purely a capacity issue. Option D is wrong because subword tokenization does not prevent factual representation.
