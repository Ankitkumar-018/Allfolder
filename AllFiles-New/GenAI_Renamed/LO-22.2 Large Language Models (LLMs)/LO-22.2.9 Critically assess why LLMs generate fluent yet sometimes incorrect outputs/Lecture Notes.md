# Lecture Notes: 49.48.9 — Critically assess why LLMs generate fluent yet sometimes incorrect outputs

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893791-de03d55c4dfb.png" alt="LO-22.2.9.png" />

## The Central Problem

LLMs produce text that is **always fluent** but **not always accurate**. Users cannot distinguish correct from incorrect output based on surface characteristics alone. This is the most dangerous property of LLMs in production.

## Fluency vs. Accuracy: Two Different Learning Problems

| Dimension | Fluency (Linguistic Form) | Accuracy (Factual Content) |
|-----------|--------------------------|---------------------------|
| What it covers | Grammar, syntax, coherence, style | Facts, numbers, dates, causal relationships |
| Signal in training | Every sentence teaches grammar | Only specific passages teach specific facts |
| Redundancy | Grammar rules: billions of examples | Specific facts: possibly dozens of examples |
| Data consistency | Grammar is consistent | Facts may be contradicted |
| Model size needed | ~1B params for near-perfect fluency | Even 1T+ params make factual errors |
| Verifiable at generation? | Yes (grammar is self-consistent) | No (no fact-checking mechanism) |

**Key insight**: Fluency saturates early in training; accuracy improves more slowly and never reaches 100%.

## Five Mechanisms Behind Fluent-but-Wrong Output

### 1. Statistical Approximation of Knowledge
- Knowledge is stored as distributed patterns, not as a lookup table
- Facts compressed into shared parameters can interfere with each other
- The model outputs the most **probable** continuation, not the most **true** one
- Example: "The capital of Myanmar is" -- the model may output "Rangoon" (old name) or "Naypyidaw" (current), depending on training data distribution

### 2. Exposure Bias (Error Accumulation)
- **Training**: Model always sees correct previous tokens (teacher forcing)
- **Inference**: Model sees its own outputs, which may contain errors
- One early error causes all subsequent text to be conditioned on that error
- The text remains fluent (grammar is intact) but becomes factually wrong

### 3. The Reversal Curse
- LLMs store knowledge directionally, not relationally
- Trained on "A is B" but cannot reliably answer "B is what?"
- Example: Knows "The Mona Lisa was painted by Leonardo da Vinci" but may fail on "What did Leonardo da Vinci paint?" (producing a different answer)
- Research by Berglund et al. (2023) demonstrated this systematically

### 4. Confidence Without Calibration
- The model's token probabilities do not reliably indicate factual correctness
- High-probability tokens can be wrong; low-probability tokens can be right
- The output text shows no visible markers of uncertainty
- Users interpret fluent, assertive language as confident and trustworthy

### 5. Sycophancy from RLHF
- Alignment training rewards helpful, specific, complete answers
- Saying "I don't know" received lower reward during RLHF training
- Result: model prefers fabricating a plausible answer over admitting uncertainty
- Particularly dangerous for questions at the boundary of the model's knowledge

## The Stochastic Parrot Perspective

- Bender et al. (2021) described LLMs as "stochastic parrots"
- The model generates text by matching statistical patterns, not by "understanding"
- Fluent output about quantum physics does not mean the model understands quantum physics
- It means the model has learned what quantum physics *text* looks like
- This distinction matters for evaluating LLM outputs in expert domains

## Why Bigger Models Do Not Fully Solve This

| Model Size | Fluency | Factual Accuracy | Reasoning |
|-----------|---------|-------------------|-----------|
| 1B | Excellent | Moderate | Weak |
| 7B | Excellent | Good | Moderate |
| 70B | Excellent | Very Good | Good |
| 400B+ | Excellent | Strong | Good-Strong |

- Larger models are more accurate **on average** but still make errors
- The fluency-accuracy gap narrows but never closes
- The training objective (next-token prediction) fundamentally does not optimize for truth
- Even a "perfect" LLM would err when training data contains errors

## Practical Implications

1. **Never trust LLM output without verification** in high-stakes domains (medicine, law, finance)
2. **Use RAG** to ground the model in verified external sources
3. **Design UIs that discourage blind trust** -- show confidence indicators, suggest verification
4. **Implement automated fact-checking** for claims that can be verified against databases
5. **Train users** to treat LLM output as a "first draft" that requires human review

## Key Takeaways

- Fluency and accuracy are learned at different rates and from different signals
- The training objective (next-token prediction) optimizes for plausibility, not truth
- Five mechanisms create fluent-but-wrong output: statistical approximation, exposure bias, reversal curse, poor calibration, and sycophancy
- Users naturally trust fluent text, making LLM errors harder to detect than errors from other systems
- Mitigation requires external verification -- the model itself cannot reliably signal when it is wrong
