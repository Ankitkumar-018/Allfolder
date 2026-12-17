# Lecture Notes: 49.48.10 — Identify tasks where LLMs demonstrate strong vs weak performance

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772461089000-97748f71935c.png" alt="LO-22.2.10.png" />

## Strong Performance Tasks

LLMs excel at tasks involving **language manipulation, pattern recognition in text, and synthesis of commonly-represented knowledge**.

| Task | Example | Why Strong |
|------|---------|-----------|
| **Text generation** | Emails, blog posts, creative writing | Core training objective |
| **Summarization** | Document condensation, meeting notes | Comprehension + compression, widely practiced |
| **Translation** | EN-FR, EN-ES, EN-DE, etc. | Massive bilingual data in pretraining |
| **Code generation** | Function writing, bug fixing, code explanation | Billions of code tokens in training |
| **Classification** | Sentiment, topic, intent | Zero-shot/few-shot via in-context learning |
| **Paraphrasing** | Tone change, simplification, formalization | Pure language transformation |
| **Q&A** | Factual questions, reading comprehension | Q&A patterns common in training data |
| **Brainstorming** | Idea generation, outlining | Broad exposure to diverse domains |

## Weak Performance Tasks

LLMs struggle with tasks requiring **precise computation, real-time data, strict logical reasoning, or non-textual understanding**.

| Task | Example | Why Weak |
|------|---------|---------|
| **Precise arithmetic** | 347 x 829 = ? | No calculator; "math" is token pattern matching |
| **Character counting** | How many r's in "strawberry"? | Tokenizer groups characters into subwords |
| **Real-time info** | Current stock price, today's weather | Knowledge cutoff, no internet access |
| **Multi-step reasoning** | 5+ step logic chains, complex puzzles | Token-by-token, no planning, error accumulation |
| **Spatial reasoning** | Navigating directions, physical layouts | Trained on text, not spatial data |
| **Long-context consistency** | Tracking facts over 50+ pages | Attention dilution across long sequences |
| **Strict structured output** | Valid JSON with exact schema | Free-form generation may violate format rules |
| **Temporal reasoning** | Ordering events across time | Weak at tracking sequential constraints |

## Grey Zone Tasks (Performance Varies)

| Task | Strong When | Weak When |
|------|------------|-----------|
| **Legal analysis** | Summarizing contracts, finding clauses | Novel legal reasoning, case law analysis |
| **Medical Q&A** | Common conditions, drug side effects | Rare diseases, differential diagnosis |
| **Math reasoning** | Simple word problems, basic algebra | Multi-step proofs, competition math |
| **Coding** | CRUD apps, APIs, common patterns | Novel algorithms, complex system architecture |

## Three Predictors of LLM Task Performance

### 1. Training Data Representation
- Tasks with many examples in the corpus are easy
- English translation: strong. Low-resource language translation: weak
- Common programming languages (Python): strong. Niche languages (Haskell): weaker

### 2. Decomposability
- Tasks solvable by **local** pattern matching are easy (sentence-level operations)
- Tasks requiring **global** reasoning across a long document are hard
- Example: Classifying sentiment of a single sentence (local) vs. detecting contradictions across a 100-page report (global)

### 3. Verifiability During Generation
- Each token's correctness depends on local vs. global context
- Grammar: each token is locally correct -> strong
- Arithmetic: correctness depends on the global computation -> weak

## Why Arithmetic Is Hard for LLMs

```python
# The model "sees" multiplication as a token prediction problem:
# Input tokens: ["347", " *", " 829", " ="]
# It must predict: [" 287", ",", "663"]
# But it has no calculator -- it guesses based on patterns of
# similar multiplications seen during training
```

- The model has seen examples like "2 x 3 = 6" thousands of times (correct)
- It has seen far fewer examples of "347 x 829 = 287663"
- For novel large-number arithmetic, it pattern-matches approximately
- **Solution**: Use tool-augmented LLMs that call a calculator for math

## Why Character Counting Is Hard

```
Text: "strawberry"
Tokens: ["str", "aw", "berry"]  # 3 tokens, not 10 characters
```

The model processes **tokens**, not characters. It literally cannot "see" individual letters because the tokenizer has already grouped them. Asking an LLM to count characters is like asking someone to count letters while reading words -- the information has been abstracted away.

## Practical Decision Framework

When evaluating whether to use an LLM for a task, ask:

1. Is this primarily a **language** task? (If yes, likely strong)
2. Does it require **precise computation**? (If yes, likely weak -- use tools)
3. Is the domain **well-represented** in training data? (If yes, stronger; if no, weaker)
4. Does correctness require **global consistency** across a long context? (If yes, higher risk)
5. Can errors be **caught by human review** before causing harm? (If not, add extra safeguards)

## Key Takeaways

- LLMs are strong at language manipulation tasks and weak at precise computation and reasoning
- Task performance is predicted by: training data representation, decomposability, and verifiability
- Arithmetic and counting fail because the model processes tokens, not numbers or characters
- Real-time information is inaccessible without tool augmentation (RAG, API calls)
- The "grey zone" is where most real-world applications live -- requiring careful evaluation and guardrails
