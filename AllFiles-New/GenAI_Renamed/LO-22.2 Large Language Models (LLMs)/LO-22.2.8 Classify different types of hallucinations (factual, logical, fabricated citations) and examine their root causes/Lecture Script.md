# Lecture Script: 49.48.8 — Classify different types of hallucinations (factual, logical, fabricated citations) and examine their root causes

## Why

Hallucination is the single most important failure mode to understand about LLMs. It is not a rare edge case -- studies have shown hallucination rates of 3-15% even in state-of-the-art models, depending on the task and domain. In medicine, a hallucinated drug interaction could harm a patient. In law, fabricated case citations have already led to professional sanctions. In education, students may absorb confidently stated but incorrect information.

The danger is amplified by a unique property of LLM hallucinations: they are **fluent and confident**. Unlike traditional software errors (crashes, error codes, garbled output), LLM hallucinations look exactly like correct output. The text is grammatically perfect, stylistically appropriate, and presented with no indication of uncertainty. This makes them far harder to detect than typical system failures.

Students who build or deploy LLM systems without understanding hallucination taxonomy and root causes will inevitably create systems that fail silently and dangerously. This lecture provides the analytical framework to classify, diagnose, and mitigate these failures.

## What

### Taxonomy of Hallucinations

#### 1. Factual Hallucinations (Closed-World)

The model states facts that contradict reality:

- "Marie Curie won the Nobel Prize in Chemistry in 1903" (she won Physics in 1903; Chemistry in 1911)
- "Brazil's capital is Rio de Janeiro" (it is Brasilia)
- "Python was created by James Gosling" (Gosling created Java; Python was created by Guido van Rossum)

**Root causes:**
- **Training data conflicts**: The corpus contains both correct and incorrect claims. The model learns a weighted average.
- **Popularity bias**: Incorrect but widely-repeated claims may have higher representation in the training data than corrections.
- **Knowledge cutoff**: The model does not know about events after its training data was collected.
- **Compression**: With billions of facts compressed into model parameters, some are stored imprecisely.

#### 2. Logical Hallucinations (Reasoning Failures)

The model produces output that is internally inconsistent or logically invalid:

- Stating premise A and premise B, then drawing a conclusion that contradicts both
- Performing multi-step math correctly for 4 steps, then making an error on step 5 while maintaining confident language
- "There are 5 apples. I remove 2. There are now 4 apples."

**Root causes:**
- **Token-by-token generation**: The model does not plan ahead or maintain a global logical state. Each token is predicted based on local context.
- **Pattern matching vs. reasoning**: The model has learned patterns that often correlate with correct reasoning but can break down on novel combinations.
- **Training on human text**: Human-written text occasionally contains logical errors, which the model absorbs.

#### 3. Fabricated Citations and References

The model generates references that look authentic but do not exist:

- "According to Smith et al. (2019) in *Nature Machine Intelligence*..." -- where no such paper exists
- DOIs that follow the correct format (10.xxxx/xxxxx) but point to nothing
- Conference proceedings with plausible titles at real venues with fabricated details

**Root causes:**
- **Pattern completion**: The model has learned the format of citations (Author, Year, Journal, Volume, Pages) and can generate formatically perfect instances.
- **No retrieval mechanism**: The model generates citations from its parametric memory, not by looking up a database. It cannot verify whether a citation exists.
- **Incentive to be helpful**: RLHF training rewards helpful, complete responses. When asked for references, producing plausible-looking citations scores better than admitting uncertainty.

#### 4. Intrinsic vs. Extrinsic Hallucinations

A useful cross-cutting distinction:
- **Intrinsic**: The output contradicts the source input (e.g., a summary that adds facts not in the original document)
- **Extrinsic**: The output cannot be verified from the source input (e.g., adding plausible but unverifiable details to a summary)

### Root Cause Analysis: Why Hallucinations Are Fundamental

| Root Cause | Explanation | Hallucination Type |
|-----------|-------------|-------------------|
| Statistical objective | Model optimizes for plausibility, not truth | All types |
| No world model | No internal database of verified facts | Factual |
| No logical engine | No symbolic reasoning or consistency checker | Logical |
| No retrieval | Cannot look up references at generation time | Citations |
| Exposure bias | Errors accumulate during autoregressive generation | All types |
| Sycophancy | RLHF incentivizes agreeable, confident responses | All types |

## How

### Demonstration: Probing for Hallucinations

```python
from transformers import pipeline

gen = pipeline("text-generation", model="meta-llama/Llama-3.2-1B")

# Probe 1: Factual hallucination
prompt1 = "The inventor of the telephone was"
# May produce "Alexander Graham Bell" (correct) or may hallucinate details

# Probe 2: Fabricated citation
prompt2 = "A recent study by researchers at MIT published in Nature (2024) found that"
# Model will confidently continue with a fabricated study

# Probe 3: Logical consistency
prompt3 = """If all roses are flowers, and all flowers need water,
then roses"""
# Check if the conclusion follows logically

for i, prompt in enumerate([prompt1, prompt2, prompt3], 1):
    result = gen(prompt, max_new_tokens=50, temperature=0.7)
    print(f"\nProbe {i}: {result[0]['generated_text']}")
```

### Mitigation Strategies Overview

| Strategy | How It Helps | Limitation |
|----------|-------------|------------|
| **RAG** (Retrieval-Augmented Generation) | Grounds output in retrieved documents | Retrieval can fail; model may ignore context |
| **Temperature reduction** | Makes output more deterministic | Reduces diversity; does not eliminate factual errors |
| **Chain-of-thought** | Makes reasoning explicit and checkable | Can produce confident but wrong reasoning chains |
| **Self-consistency** | Generate multiple answers; vote on majority | Expensive; systematic errors are not caught |
| **Fact-checking pipeline** | Post-hoc verification against knowledge base | Adds latency; limited by KB coverage |

### Classroom Exercise

Present students with 5 LLM outputs and ask them to classify each as: factual hallucination, logical hallucination, fabricated citation, or correct output. Discuss what cues they used to identify each type and why some hallucinations are harder to detect than others.
