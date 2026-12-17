# Pre Read: 49.49.11 — Determine appropriate vs inappropriate use cases for Generative AI systems

Generative AI is powerful, but it is not appropriate for every problem. The enthusiasm surrounding LLMs has led many organizations to apply them where simpler tools would be more effective, more reliable, or more ethical. Knowing when not to use GenAI is as important as knowing when to use it — and arguably more difficult, because the technology is impressive enough to create the illusion of competence even when it is failing.

## When GenAI Works Well

Generative AI excels when the task involves natural language understanding, creative synthesis, or pattern-based generation, and when occasional imperfection is acceptable. Strong use cases share several characteristics: the output is reviewed by a human before consequential action is taken, the cost of errors is low or manageable, the task benefits from the model's broad world knowledge, and deterministic correctness is not required.

Examples of strong fits include drafting marketing copy (a human editor reviews before publication), summarizing long documents (the reader can verify against the original), generating code suggestions (the developer reviews and tests before committing), brainstorming ideas (creative exploration where novel combinations are valuable), and answering frequently asked questions (well-understood topics with low stakes).

## When GenAI Works Poorly or Dangerously

Several categories of tasks are fundamentally unsuitable for Generative AI in its current form:

**Tasks requiring factual precision with no verification.** LLMs hallucinate — they generate plausible but false information with high confidence. If the output will be used directly without human verification and errors have real consequences (medical dosage calculations, legal citations, financial figures), GenAI is inappropriate as the sole decision-maker. It can assist a human expert, but it cannot replace the verification step.

**Tasks requiring mathematical or logical determinism.** LLMs are probabilistic text generators, not calculators. Asking an LLM to compute compound interest, verify a logical proof, or perform precise numerical analysis will produce incorrect results at a non-trivial rate. Traditional software (calculators, spreadsheets, symbolic math libraries) is more appropriate for deterministic computation.

**Tasks involving life-or-death decisions.** Autonomous medical diagnosis, safety-critical system control (aircraft, nuclear plants), and military targeting decisions should not be delegated to probabilistic language models. The error modes of LLMs (confident incorrect outputs) are incompatible with domains where a single error can cost lives.

**Tasks where bias amplification causes harm.** LLMs trained on internet text inherit societal biases. Using GenAI for hiring decisions (resume screening), criminal sentencing recommendations, loan approvals, or any context where biased outputs create discriminatory outcomes requires extreme caution and typically additional bias mitigation systems.

**Tasks where a simpler tool exists.** If a SQL query can answer the question, if a regex can extract the pattern, if a rule-based system can classify the input with 99.9% accuracy — using an LLM adds cost, latency, non-determinism, and failure modes for no benefit. GenAI should be reserved for tasks that genuinely require language understanding or creative generation.

## The Decision Heuristic

Before applying GenAI to a problem, ask three questions: (1) What happens when the AI is wrong? If the answer is "something dangerous, illegal, or irreversible," GenAI should assist a human, not act autonomously. (2) Does a simpler tool exist? If yes, use the simpler tool. (3) Is there a human in the loop for consequential decisions? If not, and the decision matters, add one.
