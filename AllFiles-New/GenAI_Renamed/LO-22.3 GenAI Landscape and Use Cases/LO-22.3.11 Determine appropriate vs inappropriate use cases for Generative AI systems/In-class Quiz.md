# In-class Quiz: 49.49.11 — Determine appropriate vs inappropriate use cases for Generative AI systems

### Question 1

A hospital is considering four applications of Generative AI. Which of the following represents an INAPPROPRIATE use case that could lead to serious harm?

A) Using an LLM to generate first-draft radiology reports that are always reviewed and edited by a board-certified radiologist before being finalized.

B) Using an LLM to summarize medical research papers for physicians, with links to original sources provided alongside each summary.

C) Using an LLM as the sole decision-maker for prescribing medication dosages to patients, with no pharmacist or physician review of the output before administration.

D) Using an LLM to help patients navigate appointment scheduling and answer general questions about hospital visiting hours and parking.

**Answer:** C

**Explanation:** Using an LLM as the sole decision-maker for medication dosages is inappropriate and dangerous. LLMs can hallucinate, lack access to real-time patient data (allergies, drug interactions, renal function), and cannot bear clinical responsibility. A dosage error can be fatal. Options A and B represent appropriate uses because they keep a qualified human in the loop -- the LLM assists but does not make final decisions. Option D is appropriate because scheduling and logistics are low-stakes informational tasks where errors are easily caught and non-harmful. The key principle: generative AI should never be the sole authority in safety-critical decisions where errors can cause irreversible harm.

---

### Question 2

A software company is evaluating where Generative AI can add value across its operations. Which of the following correctly pairs each task with its appropriateness for GenAI and the underlying reason?

A) Code autocompletion = appropriate (developer reviews suggestions); calculating quarterly tax liability = appropriate (LLMs excel at arithmetic); writing marketing copy = inappropriate (creative tasks require human originality).

B) Code autocompletion = appropriate (developer reviews and accepts/rejects each suggestion); calculating quarterly tax liability = inappropriate (requires deterministic precision and legal accountability that LLMs cannot guarantee); writing marketing copy = appropriate (human editors refine drafts, and creative generation is a core LLM strength).

C) Code autocompletion = inappropriate (LLMs cannot understand programming languages); calculating quarterly tax liability = appropriate (LLMs excel at numerical computation); writing marketing copy = inappropriate (LLMs produce only generic content).

D) All three tasks are equally appropriate because modern LLMs can perform any text-based task with near-perfect accuracy.

**Answer:** B

**Explanation:** Code autocompletion is appropriate because developers actively review each suggestion, providing human-in-the-loop quality control -- the AI augments productivity while the developer retains decision authority. Tax calculation is inappropriate for GenAI because it requires deterministic arithmetic precision, must follow specific legal rules that vary by jurisdiction and change annually, and carries legal liability for errors. LLMs are probabilistic and may produce plausible but incorrect calculations; dedicated tax software with verified algorithms is the correct tool. Marketing copy generation is appropriate because it is an inherently creative, non-safety-critical task where human editors refine and approve the output, and approximate quality is acceptable.

---

### Question 3

A government agency proposes the following principle for GenAI use: "Generative AI may be used for any task where (1) the output will be reviewed by a qualified human before action is taken, (2) errors are recoverable rather than irreversible, and (3) the task does not require real-time access to information the model was not trained on." An analyst argues this principle is too restrictive. Which use case provides the BEST counterexample showing the principle is indeed overly restrictive?

A) Using GenAI to autonomously launch military strikes without human review -- this is blocked by condition (1) but should be allowed for faster response times.

B) Using GenAI to assist emergency dispatchers by summarizing incoming 911 call transcripts in real-time -- this violates condition (3) since it processes real-time information not in the training data, yet it is clearly a valuable and appropriate use case because the dispatcher still makes all decisions.

C) Using GenAI to replace all human judges in the court system -- this is blocked by condition (1) but should be allowed to reduce case backlogs.

D) Using GenAI to generate cryptographic keys -- this violates condition (2) but is otherwise a suitable application.

**Answer:** B

**Explanation:** The 911 transcript summarization example reveals that condition (3) is overly restrictive. Modern GenAI systems can effectively process real-time input such as streaming transcripts. The concern should not be whether the model was "trained on" the specific information, but whether the model can process and summarize the information accurately enough to be useful. Summarizing incoming text is a core LLM capability, the dispatcher provides human oversight (satisfying the spirit of condition 1), and errors in summaries are recoverable because the dispatcher has access to the original audio (satisfying condition 2). Options A and C involve removing human oversight from high-stakes irreversible decisions, which should indeed be blocked. Option D mischaracterizes the task -- LLMs are not suitable random number generators, but for reasons unrelated to condition (2).
