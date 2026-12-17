# In-class Quiz: 49.48.10 — Identify tasks where LLMs demonstrate strong vs weak performance

### Question 1

Which of the following tasks is an LLM most likely to perform well on without any fine-tuning or external tools?

A) Computing the exact product of two 7-digit numbers (e.g., 4839271 x 7293048)
B) Summarizing a 500-word news article into a 50-word abstract
C) Providing the current stock price of Apple Inc.
D) Counting the exact number of times the letter "r" appears in the word "strawberry"

**Answer:** B

**Explanation:** Text summarization is a strength of LLMs because it relies on the same capabilities the model develops through language modeling: understanding context, identifying key information, and generating coherent, condensed text. These are pattern-matching and language generation tasks where LLMs excel. Large multiplication (A) requires precise multi-step arithmetic that autoregressive token prediction handles poorly — the model cannot "carry" digits reliably. Current stock prices (C) require real-time data access, which a pre-trained LLM does not have. Character counting (D) is a known LLM weakness because tokenization breaks words into subword units, not individual characters, making precise character-level operations unreliable.

---

### Question 2

An LLM is asked to translate a paragraph from English to French and also to solve a system of three linear equations with three unknowns. For which task is the LLM more likely to produce a correct result, and why?

A) The linear equations, because mathematical problems have unambiguous correct answers that the model can verify
B) The translation, because translation requires pattern matching over linguistic structures — a task well-suited to statistical language models — while solving linear equations requires systematic multi-step computation that token-by-token generation handles unreliably
C) Both tasks are equally easy because the model has seen examples of both in training
D) Neither task is possible because LLMs can only generate creative text, not perform structured tasks

**Answer:** B

**Explanation:** Translation aligns closely with the statistical patterns LLMs learn during training. Parallel texts in training data provide extensive examples of cross-lingual correspondences. The model generates the translation token by token, and each token choice benefits from the linguistic patterns it has learned. Solving a system of equations, however, requires exact multi-step symbolic manipulation (row reduction, substitution) where a single arithmetic error invalidates the entire answer. The model cannot "go back and check" a previous step — each token is generated sequentially and irrevocably. LLMs do not have an internal symbolic math engine. They can solve simple arithmetic by pattern matching, but reliability degrades rapidly with problem complexity.

---

### Question 3

Which of the following statements best characterizes the performance profile of current LLMs?

A) LLMs are uniformly strong across all tasks, with performance determined solely by model size
B) LLMs are strong on tasks that benefit from broad knowledge and language fluency (summarization, translation, creative writing, code generation) but weak on tasks requiring precise computation, real-time information, or guaranteed factual accuracy
C) LLMs are weak at language tasks but strong at mathematical reasoning and logical deduction
D) LLM performance is random and unpredictable — there is no systematic pattern to their strengths and weaknesses

**Answer:** B

**Explanation:** LLMs have a systematic performance profile tied to their training objective. They excel at tasks where success requires fluent language production and pattern matching over broad knowledge: summarization, translation, creative writing, conversational Q&A, code generation, and text classification. They struggle with tasks requiring: (1) precise multi-step computation (arithmetic, symbolic algebra), (2) access to information not in their training data (real-time data, post-cutoff events), (3) guaranteed factual accuracy (they produce plausible text, not verified facts), and (4) exact counting or character-level operations (due to tokenization). This profile is not random (D) but directly predictable from the training objective and architecture.
