# Lecture Notes: 49.48.8 — Classify different types of hallucinations (factual, logical, fabricated citations) and examine their root causes

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772460893791-e322cb6dd629.png" alt="LO-22.2.8.png" />

## Definition

**Hallucination**: When an LLM generates content that is fluent and confident but factually wrong, logically inconsistent, or entirely fabricated. Hallucinations look indistinguishable from correct output -- this is what makes them dangerous.

## Hallucination Taxonomy

### 1. Factual Hallucinations
- The model states things that contradict established facts
- **Examples**:
  - "The capital of Australia is Sydney" (it is Canberra)
  - "GPT-3 was released in 2018" (it was 2020)
  - "Water boils at 90 degrees Celsius at sea level" (it is 100)
- **How to detect**: Cross-reference with reliable sources

### 2. Logical Hallucinations
- The model produces internally inconsistent or logically invalid reasoning
- **Examples**:
  - "All cats are mammals. All mammals have fur. Therefore, cats do not have fur."
  - Getting 4 out of 5 arithmetic steps right, then making an error in the final step
  - Contradicting an earlier statement within the same response
- **How to detect**: Check each reasoning step for validity

### 3. Fabricated Citations
- The model generates references that look authentic but do not exist
- **Examples**:
  - Inventing author names, paper titles, and journal names
  - Generating valid-looking DOIs (10.xxxx/xxxxx) that resolve to nothing
  - Creating plausible conference paper entries at real venues
- **How to detect**: Look up every cited reference in a database (Google Scholar, Semantic Scholar)
- **Real-world impact**: A lawyer was sanctioned in 2023 for submitting ChatGPT-fabricated case citations to a federal court

### 4. Intrinsic vs. Extrinsic Hallucinations
| Type | Definition | Example |
|------|-----------|---------|
| **Intrinsic** | Contradicts the provided source/input | Summary says "revenue increased" when source says "revenue decreased" |
| **Extrinsic** | Adds information not in the source | Summary adds statistics not mentioned in the original article |

## Root Causes

| Root Cause | Mechanism | Types Affected |
|-----------|-----------|---------------|
| **Statistical objective** | Model predicts what is probable, not what is true | All |
| **Training data noise** | Corpus contains errors, outdated info, contradictions | Factual |
| **No world model** | Parameters store compressed, imprecise knowledge -- not a verified database | Factual |
| **Token-by-token generation** | No global planning or consistency checking across the full output | Logical |
| **No retrieval mechanism** | Model generates from parameters, cannot look up external sources | Citations |
| **Exposure bias** | At inference, model conditions on its own errors (not ground-truth tokens) | All |
| **Sycophancy (RLHF)** | Reward model incentivizes helpful, confident answers over "I don't know" | All |
| **Knowledge cutoff** | No awareness of events after training data collection | Factual |

## Why Hallucinations Are Fundamental, Not Bugs

The next-token prediction objective optimizes for:
$$P(x_t \mid x_{<t}) \text{ -- statistical plausibility}$$

NOT for:
$$\text{Truth}(x_t) \text{ -- factual correctness}$$

A perfectly trained model generates text that **sounds right** (high probability under the learned distribution) rather than text that **is right** (verified against ground truth). This is an inherent property of the training objective, not an implementation flaw.

## Mitigation Strategies

| Strategy | Description | Effective Against |
|----------|-------------|-------------------|
| **RAG** | Retrieve relevant documents; condition generation on them | Factual, Citations |
| **Low temperature** | Reduce randomness in sampling | Reduces creative hallucinations |
| **Chain-of-thought** | Force explicit reasoning steps | Logical |
| **Self-consistency** | Generate N answers, take majority vote | All (reduces variance) |
| **Fact-checking** | Post-hoc verification against knowledge base | Factual, Citations |
| **Abstention training** | Train model to say "I don't know" | All |
| **Citation verification** | Require the model to cite specific sources from retrieved context | Citations |

## Key Takeaways

- Hallucinations come in three major types: **factual**, **logical**, and **fabricated citations**
- They are **inherent** to probabilistic text generation, not implementation bugs
- The root cause is that LLMs optimize for **statistical plausibility**, not truth
- Hallucinations are especially dangerous because they are **fluent and confident** -- indistinguishable from correct output without verification
- Mitigation requires a combination of strategies (RAG, consistency checks, human oversight) -- no single approach eliminates hallucinations entirely
