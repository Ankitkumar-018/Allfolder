# Lecture Script: Classical ML vs. Generative AI in Real-World Scenarios

## Why

Most of you have studied classical machine learning -- linear regression, decision trees, SVMs, XGBoost, random forests. These are the workhorses of production ML and they will remain important for years to come. But Generative AI behaves so differently that applying classical ML intuitions to it will lead you astray.

If you treat a GenAI system like a classical ML model, you will be frustrated by its inconsistency, confused by its hallucinations, and misled by its confident-sounding errors. If you treat a classical ML model like a GenAI system, you will over-engineer it, waste compute, and miss simpler solutions.

This lecture builds a precise behavioral comparison so that, given any real-world problem, you can immediately identify which paradigm fits and what behavior to expect.

## What

### Behavioral Comparison Table

| Dimension | Classical ML | Generative AI |
|-----------|-------------|---------------|
| **Input type** | Structured features (tabular, engineered) | Unstructured (text, images, audio) |
| **Output type** | Fixed format (class label, number, ranking) | Variable-length, open-ended (text, images) |
| **Determinism** | Deterministic (same input = same output) | Non-deterministic (same input = different output) |
| **Task scope** | One model = one task | One model = many tasks (via prompting) |
| **Training data** | Labeled datasets (thousands to millions) | Massive corpora (billions to trillions of tokens) |
| **Feature engineering** | Required (human designs features) | Not required (model learns representations) |
| **Interpretability** | Often interpretable (feature importance) | Black box (attention patterns, but limited insight) |
| **Inference speed** | Milliseconds | Hundreds of ms to seconds |
| **Failure mode** | Wrong prediction (silent) | Hallucination (confident, articulate, wrong) |
| **Evaluation** | Quantitative metrics (accuracy, F1, AUC) | Human preference, subjective quality |
| **Cost per inference** | Fractions of a cent | Cents to dollars |
| **Model size** | KBs to MBs | GBs to TBs |

### Five Real-World Scenario Comparisons

#### Scenario 1: Email Processing

**Classical ML approach**: Train a spam classifier (logistic regression or XGBoost) on labeled email features. Input: word frequencies, sender reputation, link count. Output: spam probability (0.0-1.0). Deterministic. Handles 100,000 emails/second. 99.5% accuracy.

**GenAI approach**: Use an LLM to read the email and generate a natural language analysis: "This email appears to be a phishing attempt because it impersonates your bank and contains a suspicious link to a non-bank domain." Variable output. Handles ~10 emails/second. May hallucinate details.

**Best choice**: Classical ML for high-volume spam filtering (speed and consistency matter). GenAI for a user-facing "explain why this is spam" feature.

#### Scenario 2: Customer Support

**Classical ML approach**: Intent classifier routes customer messages to appropriate departments. Input: customer message text (vectorized). Output: one of 50 intent categories (billing, returns, technical). Fast, consistent, but limited to predefined categories.

**GenAI approach**: LLM-powered chatbot reads the customer's message, understands context, generates a personalized response, and can handle novel situations that were not in the training data. Slower, variable outputs, but handles open-ended questions.

**Best choice**: Hybrid -- classical ML for intent routing, GenAI for response generation.

#### Scenario 3: Medical Diagnosis

**Classical ML approach**: XGBoost model takes 30 lab values and outputs probability of diabetes. 95% AUC on held-out data. Deterministic, fast, auditable. Cannot explain its reasoning in natural language.

**GenAI approach**: LLM receives patient description and lab values, generates a differential diagnosis with natural language reasoning. Can explain its logic. But may hallucinate medical facts, is non-deterministic (different diagnoses for the same patient), and is harder to validate for regulatory approval.

**Best choice**: Classical ML for the actual diagnostic prediction (reliability matters). GenAI as an assistant for generating readable reports from the classical model's output.

#### Scenario 4: Content Creation

**Classical ML approach**: Cannot create content. A classifier can rate content quality (1-5 stars) or categorize it, but cannot generate new text, images, or code.

**GenAI approach**: Generates blog posts, marketing copy, product descriptions, code, images. Open-ended, creative, variable output.

**Best choice**: GenAI (classical ML literally cannot do this task).

#### Scenario 5: Fraud Detection

**Classical ML approach**: Ensemble model analyzes transaction features (amount, merchant category, location, time, velocity) and outputs a fraud probability. Real-time (< 50ms). Handles millions of transactions/day. Clear decision threshold.

**GenAI approach**: Could analyze transaction patterns and generate a narrative explanation, but would be too slow for real-time decisioning and too inconsistent for a system where every millisecond and every false positive costs money.

**Best choice**: Classical ML for the real-time decision. GenAI for post-hoc analysis reports for fraud investigators.

## How

### Side-by-Side Code Comparison

```python
# ============================================================
# CLASSICAL ML: Fraud detection with XGBoost
# ============================================================
import xgboost as xgb
import numpy as np

# Training: structured features, clear labels
X_train = np.array([
    [500, 1, 0, 3, 0.2],    # [amount, is_foreign, is_night, velocity, dist_from_home]
    [20, 0, 0, 1, 0.0],
    [5000, 1, 1, 8, 5.0],
])
y_train = np.array([0, 0, 1])  # 0 = legitimate, 1 = fraud

model = xgb.XGBClassifier()
model.fit(X_train, y_train)

# Inference: deterministic, fast, structured output
transaction = np.array([[1000, 1, 1, 5, 3.0]])
fraud_prob = model.predict_proba(transaction)[0][1]  # e.g., 0.87
print(f"Fraud probability: {fraud_prob:.2f}")         # Always the same for same input

# ============================================================
# GENERATIVE AI: Transaction analysis with LLM
# ============================================================
from openai import OpenAI
client = OpenAI()

# Inference: non-deterministic, slower, unstructured output
response = client.chat.completions.create(
    model="gpt-4",
    messages=[{
        "role": "user",
        "content": """Analyze this transaction for fraud risk:
        Amount: $1000, Foreign: Yes, Night: Yes, Velocity: 5 txn/hr, Distance: 3 miles
        Explain your reasoning."""
    }],
    temperature=0.3
)
print(response.choices[0].message.content)
# Different each run, but provides natural language reasoning
```

The classical ML model gives you a number (0.87) in microseconds. The GenAI model gives you a paragraph of reasoning in seconds. Both are useful, but for different purposes.

### When to Choose Which

| If you need... | Choose |
|---------------|--------|
| Speed (< 100ms) | Classical ML |
| Consistency (same answer every time) | Classical ML |
| Structured output (number, category) | Classical ML |
| Natural language output | Generative AI |
| Handling novel/unseen task types | Generative AI |
| Creative content generation | Generative AI |
| Auditability for regulators | Classical ML |
| Low cost per inference | Classical ML |
| Flexibility across many tasks | Generative AI |
