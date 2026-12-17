# Lecture Script: 49.48.10 — Identify tasks where LLMs demonstrate strong vs weak performance

## Why

The hype cycle around LLMs oscillates between "they can do everything" and "they are useless." Neither is true. LLMs are remarkably strong at certain categories of tasks and reliably weak at others. Understanding this distinction is not academic -- it directly determines which products you can build, which tasks you should automate, and where you need human oversight or alternative approaches.

If you deploy an LLM for a task where it is strong (e.g., drafting emails, summarizing documents), you get a productive tool. If you deploy it for a task where it is weak (e.g., precise multi-step arithmetic, real-time fact retrieval), you get a liability. This lecture gives you the map.

## What

### Strong Performance Tasks

LLMs consistently excel at tasks that primarily require **language manipulation**, **pattern recognition in text**, and **knowledge synthesis from common domains**.

| Task Category | Examples | Why LLMs Excel |
|--------------|---------|---------------|
| **Text generation** | Drafting emails, blog posts, marketing copy, stories | Core training objective; massive exposure to text styles |
| **Summarization** | Document summarization, meeting notes, article abstracts | Requires language comprehension + compression -- well-practiced in pretraining |
| **Translation** | General-domain translation across major language pairs | Extensive bilingual and multilingual data in pretraining corpus |
| **Code generation** | Writing functions, debugging, explaining code, converting between languages | Billions of tokens of code in training data; strong pattern matching |
| **Question answering** | Factual Q&A on common knowledge, reading comprehension | Patterns of Q&A widely present in training data |
| **Classification** | Sentiment analysis, topic categorization, intent detection | Can be framed as text completion; in-context learning works well |
| **Paraphrasing/Rewriting** | Tone adjustment, simplification, formality changes | Pure language manipulation -- the model's strongest suit |
| **Brainstorming/Ideation** | Generating ideas, outlining, exploring possibilities | Benefits from broad exposure to diverse domains |

### Weak Performance Tasks

LLMs consistently struggle with tasks that require **precise computation**, **real-time information**, **consistent logical reasoning**, or **grounded perception**.

| Task Category | Examples | Why LLMs Struggle |
|--------------|---------|------------------|
| **Precise arithmetic** | Multi-digit multiplication, complex calculations | No calculator; "math" is pattern matching on token sequences |
| **Counting and tracking** | "How many r's in strawberry?" | Tokenization obscures character-level information |
| **Real-time information** | Current stock prices, today's weather, recent news | Knowledge cutoff; no internet access during generation |
| **Multi-step logical reasoning** | Complex syllogisms, puzzles requiring 5+ steps | Token-by-token generation without planning; error accumulation |
| **Spatial reasoning** | Navigating directions, understanding physical layouts | Trained on text, not on spatial experiences |
| **Long-context consistency** | Maintaining facts over 50+ page documents | Attention dilution; difficulty tracking many constraints simultaneously |
| **Precise structured output** | Valid JSON/XML with exact schema compliance | Free-form generation may violate strict format rules |
| **Temporal reasoning** | "If event A happened before B, and B before C..." | Weak at tracking ordered sequences of events |

### The Grey Zone: Tasks Where Performance Varies

Some tasks fall between strong and weak, depending on complexity:

- **Legal analysis**: Strong for summarizing contracts, weak for novel legal reasoning
- **Medical Q&A**: Strong for common conditions, weak for rare diseases or differential diagnosis
- **Mathematical reasoning**: Strong for simple word problems, weak for multi-step proofs
- **Coding**: Strong for common patterns (CRUD, APIs), weak for novel algorithms or complex system design

### What Determines Task Difficulty for LLMs?

Three factors predict whether an LLM will perform well:

1. **Representation in training data**: Tasks with many examples in the corpus are easier. Translation between English and French is well-represented; translation between Welsh and Basque is not.

2. **Decomposability**: Tasks that can be solved by local pattern matching (sentence-level operations) are easier than tasks requiring global reasoning (tracking constraints across a long document).

3. **Verifiability during generation**: Tasks where each token is locally verifiable (grammar, style) are easier than tasks where correctness depends on global consistency (arithmetic, logical chains).

## How

### Demonstration: Probing Strong vs. Weak Tasks

```python
from transformers import pipeline

gen = pipeline("text-generation", model="meta-llama/Llama-3.2-1B")

# STRONG: Paraphrasing
strong_prompt = "Rewrite this formally: 'The meeting was a total waste of time.'\nFormal version:"

# STRONG: Classification
strong_prompt2 = "Classify as positive or negative: 'Outstanding customer service!'\nSentiment:"

# WEAK: Arithmetic
weak_prompt = "What is 347 * 829?\nAnswer:"

# WEAK: Counting
weak_prompt2 = "How many times does the letter 'e' appear in 'nevertheless'?\nAnswer:"

for label, prompt in [("Strong-Paraphrase", strong_prompt),
                       ("Strong-Classify", strong_prompt2),
                       ("Weak-Arithmetic", weak_prompt),
                       ("Weak-Counting", weak_prompt2)]:
    result = gen(prompt, max_new_tokens=30, temperature=0.1)
    print(f"[{label}] {result[0]['generated_text']}\n")
```

Expected results: The paraphrasing and classification tasks will produce excellent output. The arithmetic task will likely produce an incorrect answer (347 * 829 = 287,663). The counting task will likely be wrong because the tokenizer does not process individual characters.

### Classroom Exercise

Give students a list of 10 proposed LLM applications and ask them to categorize each as "strong," "weak," or "grey zone," with justification:

1. Email drafting assistant -- **Strong**
2. Real-time stock trading bot -- **Weak** (needs real-time data)
3. Legal contract summarization -- **Strong**
4. Mathematical proof verification -- **Weak** (multi-step logical reasoning)
5. Customer support chatbot -- **Strong** (with appropriate guardrails)
6. Medical diagnosis from symptoms -- **Grey zone** (common conditions OK, rare diseases risky)
7. Code review assistant -- **Strong** (pattern detection)
8. Crossword puzzle solver -- **Grey zone** (depends on clue complexity)
9. Meeting transcript summarizer -- **Strong**
10. Architectural floor plan analysis -- **Weak** (spatial reasoning)
