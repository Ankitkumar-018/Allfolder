# Lecture Notes: 49.48.11 — Evaluate limitations of LLMs including reasoning gaps, bias, and context constraints

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772461089000-bad488bc0414.png" alt="LO-22.2.11.png" />

## Three Categories of Structural Limitations

These are not bugs to be fixed but **inherent properties** of the current LLM paradigm (Transformer architecture + next-token prediction + web-scale training data).

## 1. Reasoning Gaps

### What LLMs Can Do (Simulated Reasoning)
- Pattern-match on well-known reasoning templates (standard word problems, common syllogisms)
- Perform 1-3 step logical chains with moderate reliability
- Use chain-of-thought prompting to improve multi-step performance

### What LLMs Cannot Reliably Do
- **Multi-step deduction** (5+ steps): Error accumulates at each step
- **Novel reasoning**: Problems with unusual structure that do not match training patterns
- **Counterfactual reasoning**: "What if gravity were twice as strong?"
- **Planning**: Generating a sequence of actions to achieve a goal with constraints
- **Self-correction**: Detecting and fixing its own reasoning errors without external feedback

### Quantified Reasoning Performance

| Reasoning Depth | Typical Accuracy (GPT-4 class) |
|----------------|-------------------------------|
| 1-2 steps | 85-95% |
| 3-4 steps | 60-80% |
| 5+ steps | 30-60% |
| Novel structure | Highly variable |

### Key Vulnerability: Surface Pattern Sensitivity
- Adding irrelevant information to a problem can change the answer
- Rephrasing the same logical problem in unfamiliar language can cause failure
- The model reasons about **how text looks**, not about the underlying logic

## 2. Bias and Fairness

### Three Channels of Bias Entry

| Channel | Source | Example |
|---------|--------|---------|
| **Training data** | Internet overrepresents certain groups | Gender stereotypes in occupations |
| **Annotator preferences** | RLHF raters have their own biases | Culturally Western response preferences |
| **Representation gaps** | Underrepresented groups get worse outputs | Low-resource language quality |

### Types of Bias in LLM Output

| Bias Type | Manifestation |
|-----------|---------------|
| **Gender** | Associating "nurse" with female, "engineer" with male |
| **Racial/Ethnic** | Stereotypical characterizations of racial groups |
| **Cultural** | Western-centric worldview, English-dominant |
| **Socioeconomic** | Responses reflecting middle-class assumptions |
| **Linguistic** | Higher quality for English than other languages |

### Bias Evaluation Benchmarks
- **BBQ** (Bias Benchmark for QA): Tests bias in question-answering scenarios
- **WinoBias**: Tests gender bias in coreference resolution
- **CrowS-Pairs**: Tests stereotypical associations across multiple bias categories
- **BOLD**: Tests bias in open-ended language generation

### Mitigation Approaches
- Curated, balanced training data (reduces but does not eliminate bias)
- Bias-specific fine-tuning / constitutional AI
- Red-teaming: Adversarial testing to find bias failure modes
- Post-hoc filtering of outputs for harmful content

## 3. Context Constraints

### Finite Context Window

| Model | Context Window | ~Pages of Text |
|-------|---------------|---------------|
| GPT-2 (2019) | 1,024 tokens | ~1.5 pages |
| GPT-4 (2023) | 128K tokens | ~200 pages |
| Claude 3 (2024) | 200K tokens | ~300 pages |
| Gemini 1.5 (2024) | 1M+ tokens | ~1,500 pages |

### "Lost in the Middle" Effect
- Information at the **beginning** and **end** of the context is used most reliably
- Information in the **middle** is often ignored or underweighted
- Practical implication: Place the most important information at the start or end of long prompts
- Liu et al. (2023) demonstrated this systematically across multiple models

### No Persistent Memory
- Each conversation / API call starts from a blank slate
- The model cannot remember previous sessions
- The model cannot learn from corrections over time
- Workarounds: external memory systems, conversation summaries, RAG

### Knowledge Cutoff
- Model knowledge is frozen at training data collection date
- Cannot know about: recent events, new publications, updated facts
- Workaround: RAG with up-to-date document stores

## Comparison: Limitations vs. Mitigations

| Limitation | Mitigation | Residual Risk |
|-----------|-----------|--------------|
| Reasoning gaps | Chain-of-thought, tool use | Still fails on novel reasoning |
| Bias | Balanced data, RLHF, red-teaming | Cannot fully eliminate subtle biases |
| Context window | Larger windows, RAG, summarization | Lost-in-the-middle persists |
| No memory | External memory, conversation summaries | Added system complexity |
| Knowledge cutoff | RAG with current documents | Retrieval can fail |

## Key Takeaways

- LLM limitations are **structural**, not incidental -- they follow from the architecture and training paradigm
- **Reasoning gaps**: LLMs pattern-match, they do not reason. Multi-step chains fail, novel problems break the model.
- **Bias**: LLMs absorb training data biases. Gender, racial, cultural, and linguistic biases are measurable and persistent.
- **Context constraints**: Finite windows, lost-in-the-middle effect, no persistent memory, frozen knowledge.
- Every limitation has **partial mitigations** (CoT, RAG, red-teaming) but no complete solutions with current technology.
- Responsible deployment requires explicitly mapping limitations to your use case and designing safeguards for each.
