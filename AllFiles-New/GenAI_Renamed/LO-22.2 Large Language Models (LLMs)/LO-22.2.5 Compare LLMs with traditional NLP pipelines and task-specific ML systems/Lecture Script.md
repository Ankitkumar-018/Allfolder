# Lecture Script: 49.48.5 — Compare LLMs with traditional NLP pipelines and task-specific ML systems

## Why

Before LLMs, building an NLP application meant constructing a multi-stage pipeline: tokenization, part-of-speech tagging, named entity recognition, dependency parsing, feature extraction, and finally a task-specific classifier or generator. Each stage required its own model, its own training data, and its own engineering effort. A company that wanted to handle both sentiment analysis and machine translation needed two entirely separate systems.

LLMs collapsed this entire pipeline into a single model. Understanding what was replaced -- and what was lost -- is essential for making informed engineering decisions. In some scenarios, a traditional pipeline still outperforms an LLM (lower latency, guaranteed output format, domain-specific accuracy). In others, an LLM eliminates months of engineering. This lecture gives you the framework to evaluate both paradigms.

## What

### The Traditional NLP Pipeline

A classic NLP system for, say, extracting customer intent from support tickets would involve:

1. **Preprocessing**: Lowercasing, removing punctuation, handling contractions
2. **Tokenization**: Splitting text into words or subwords (often with NLTK or spaCy)
3. **Feature extraction**: TF-IDF vectors, n-grams, hand-crafted features (word length, presence of keywords)
4. **Model**: A classifier (SVM, logistic regression, random forest) trained on labeled examples
5. **Post-processing**: Mapping model output to business categories, confidence thresholds

Each component is developed, tested, and maintained independently. A change in tokenization can break downstream feature extraction. The system requires labeled data for every new task.

### The LLM Approach

The same intent extraction task with an LLM:

1. **Prompt construction**: "Classify the following customer message into one of these categories: [billing, technical, shipping, other]. Message: {input}"
2. **LLM inference**: The model generates the category label
3. **Optional parsing**: Extract the category from the generated text

No tokenizer engineering, no feature extraction, no task-specific training. The same model handles intent classification, sentiment analysis, summarization, and translation through different prompts.

### Head-to-Head Comparison

| Dimension | Traditional NLP Pipeline | LLM-Based Approach |
|-----------|------------------------|--------------------|
| **Development time** | Weeks to months per task | Hours to days (prompt engineering) |
| **Labeled data needed** | Thousands of labeled examples per task | Zero-shot or few-shot (0-50 examples in prompt) |
| **Latency** | 1-10 ms (lightweight models) | 100-2000 ms (large model inference) |
| **Cost per query** | Fraction of a cent | $0.001-$0.06 (API pricing) |
| **Output predictability** | Deterministic, structured | Stochastic, may need parsing |
| **Domain adaptation** | Retrain with domain data | Fine-tune or prompt-engineer |
| **Multi-task** | Separate model per task | Single model, different prompts |
| **Explainability** | Feature importance, decision paths | Black box (attention may mislead) |
| **Maintenance** | Update each pipeline stage | Update one model or prompt |

### Task-Specific ML Systems (Deep Learning Era)

Between traditional pipelines and LLMs, the 2015-2020 era produced task-specific deep learning models:

- **BERT for classification**: Fine-tune a pretrained Transformer on labeled data for each task
- **Seq2seq for translation**: Encoder-decoder models trained on parallel corpora
- **BiLSTM-CRF for NER**: Sequence labeling with recurrent networks

These models were more powerful than traditional pipelines but still required separate fine-tuning for each task. BERT-base (110M parameters) needed thousands of labeled examples and per-task training runs.

### Where Traditional Systems Still Win

LLMs are not universally superior. Traditional or task-specific systems are preferred when:

- **Latency is critical**: A spam filter processing millions of emails needs sub-millisecond inference
- **Output format is strict**: A parser that must return valid JSON with exact field names
- **Domain is narrow and data is abundant**: A medical coding system with 500,000 labeled examples outperforms zero-shot LLM prompting
- **Cost at scale matters**: Processing 100M documents per day at $0.01 each via an LLM API costs $1M/day
- **Regulatory compliance**: Systems requiring deterministic, auditable decision paths

## How

### Code Comparison: Sentiment Analysis

**Traditional pipeline (scikit-learn):**

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# Requires labeled training data
train_texts = ["Great product!", "Terrible service", "Love it", "Worst purchase ever"]
train_labels = [1, 0, 1, 0]  # 1=positive, 0=negative

pipeline = Pipeline([
    ("tfidf", TfidfVectorizer(max_features=5000)),
    ("clf", LogisticRegression())
])
pipeline.fit(train_texts, train_labels)

# Inference: ~0.1 ms
prediction = pipeline.predict(["Amazing quality"])
print(f"Sentiment: {'positive' if prediction[0] == 1 else 'negative'}")
```

**LLM approach (zero-shot):**

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

model_name = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(model_name)

prompt = """Classify the sentiment of the following text as 'positive' or 'negative'.
Text: "Amazing quality"
Sentiment:"""

inputs = tokenizer(prompt, return_tensors="pt")
outputs = model.generate(**inputs, max_new_tokens=5, temperature=0.0)
result = tokenizer.decode(outputs[0], skip_special_tokens=True)
print(result)  # Inference: ~200-500 ms
```

### Classroom Discussion Points

1. **When would you choose the traditional pipeline?** (High volume, low latency, abundant labeled data, deterministic output)
2. **When would you choose the LLM?** (New task with no labeled data, multi-task needs, rapid prototyping, complex reasoning required)
3. **Hybrid approach**: Use an LLM to generate training labels for a traditional classifier, then deploy the lightweight classifier at scale. This combines the LLM's zero-shot capability with the traditional system's speed and cost efficiency.

The key insight is that LLMs did not make traditional NLP obsolete -- they changed the development workflow from "build a pipeline per task" to "start with an LLM, then optimize bottlenecks with specialized components."
