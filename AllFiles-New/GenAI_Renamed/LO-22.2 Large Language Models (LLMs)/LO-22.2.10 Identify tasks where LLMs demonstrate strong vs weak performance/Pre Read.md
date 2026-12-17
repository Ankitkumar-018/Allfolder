# Pre Read: 49.48.10 — Identify Tasks Where LLMs Demonstrate Strong vs Weak Performance

Large Language Models are extraordinarily capable across a wide range of tasks — but they are not universally competent. Understanding where LLMs excel and where they reliably fail is essential for building effective AI systems and setting appropriate expectations.

## Where LLMs Excel

**Text generation and creative writing.** LLMs produce fluent, coherent prose across styles and genres. They can draft emails, write marketing copy, generate dialogue, and produce technical documentation that often requires minimal editing. This strength follows directly from their training objective — predicting plausible continuations of text.

**Summarization and information synthesis.** Given a long document, LLMs can distill key points into concise summaries. They handle multiple perspectives, extract salient details, and produce readable condensations. This works because summarization is essentially a form of constrained text generation.

**Translation.** Modern LLMs achieve competitive performance with specialized translation systems across major language pairs. Their massive multilingual training corpora give them strong cross-lingual representations.

**Code generation.** LLMs trained on code repositories can generate functional programs from natural language descriptions, complete partial code, explain existing code, and identify bugs. Programming languages have consistent syntax and well-documented patterns — ideal for statistical modeling.

**Few-shot task adaptation.** Through in-context learning, LLMs can perform new tasks given just a few examples in the prompt, without any weight updates. This flexibility is unmatched by traditional ML systems.

## Where LLMs Struggle

**Precise arithmetic and counting.** Ask an LLM to multiply 847 × 293 and it will often produce an incorrect answer. Tokenization splits numbers in ways that obscure their mathematical structure, and next-token prediction does not encode arithmetic operations.

**Reliable factual recall.** While LLMs have absorbed vast knowledge, they cannot guarantee the accuracy of any specific fact. They may confidently state that a paper was published in 2019 when it was actually 2021, or attribute a quote to the wrong person.

**Multi-step logical reasoning.** As reasoning chains grow longer, LLMs accumulate errors. A five-step logical proof is significantly less reliable than a two-step one. Each step introduces a probability of error that compounds.

**Real-time or post-training information.** LLMs have a knowledge cutoff date. They cannot report today's stock price, yesterday's election results, or any event that occurred after their training data was collected.

**Tasks requiring guaranteed correctness.** Safety-critical applications — calculating drug dosages, structural engineering computations, legal compliance verification — require deterministic correctness that probabilistic text generation cannot provide.

## The Pattern

LLMs are strongest when the task resembles text continuation and when approximate correctness is acceptable. They are weakest when the task requires operations fundamentally different from pattern matching — precise computation, guaranteed accuracy, or access to information outside their training data.
