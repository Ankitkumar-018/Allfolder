# Lecture Notes: Classical ML vs. Generative AI Behavior

<img src="https://s13n-curr-images-bucket.s3.ap-south-1.amazonaws.com/images/1772470106590-dec0b2943ea8.png" alt="ChatGPT Image Mar 2, 2026, 10_18_17 PM.png" />

## Master Comparison Table

| Dimension | Classical ML | Generative AI |
|-----------|-------------|---------------|
| **Input** | Structured features (tabular) | Unstructured (text, images, audio) |
| **Output** | Fixed format (label, number) | Variable-length, open-ended |
| **Determinism** | Deterministic | Non-deterministic (sampling-based) |
| **Tasks per model** | One | Many (via prompting) |
| **Training data** | Thousands-millions labeled examples | Billions-trillions of tokens |
| **Feature engineering** | Required | Learned automatically |
| **Interpretability** | Often interpretable | Black box |
| **Inference speed** | Microseconds-milliseconds | 100ms-seconds |
| **Failure mode** | Silent wrong prediction | Confident hallucination |
| **Evaluation** | Quantitative (accuracy, AUC, F1) | Human preference, subjective |
| **Cost per prediction** | < $0.001 | $0.01-$1.00 |
| **Model size** | KB-MB | GB-TB |

## Real-World Scenario Breakdown

### Scenario 1: Email Spam Detection
- **Classical ML**: Logistic regression on email features. 99.5% accuracy. 100K emails/sec. Deterministic.
- **GenAI**: LLM reads and explains why email is spam. 10 emails/sec. Non-deterministic. Rich explanation.
- **Winner**: Classical ML for filtering; GenAI for explanation.

### Scenario 2: Customer Support
- **Classical ML**: Intent classifier routes to correct department (50 categories). Fast, limited.
- **GenAI**: Chatbot generates personalized responses, handles novel situations.
- **Winner**: Hybrid -- ML routes, GenAI responds.

### Scenario 3: Medical Diagnosis
- **Classical ML**: XGBoost on lab values. 95% AUC. Auditable. Cannot explain in English.
- **GenAI**: Generates differential diagnosis with reasoning. May hallucinate. Hard to validate.
- **Winner**: Classical ML for diagnosis; GenAI for report generation.

### Scenario 4: Content Creation
- **Classical ML**: Cannot generate content (can only classify/rate it).
- **GenAI**: Generates text, images, code, music.
- **Winner**: GenAI (classical ML cannot do this task).

### Scenario 5: Real-Time Fraud Detection
- **Classical ML**: Ensemble on transaction features. <50ms. Millions of txn/day.
- **GenAI**: Too slow for real-time, too inconsistent for critical decisions.
- **Winner**: Classical ML for decision; GenAI for post-hoc analysis.

## Code Comparison

```python
# Classical ML: deterministic, fast, structured output
model = XGBClassifier()
model.fit(X_train, y_train)
prob = model.predict_proba(X_test)[0][1]  # 0.87 -- always the same
# Inference: ~0.1ms

# Generative AI: non-deterministic, slower, unstructured output
response = llm.generate("Analyze this transaction for fraud...")
# Returns different paragraph each time
# Inference: ~500ms-2s
```

## Key Behavioral Differences Explained

### 1. Determinism vs. Non-Determinism
- Classical ML: `f(x) = y` always. Same features, same prediction.
- GenAI: `f(x) = y_1, y_2, y_3, ...` different each time due to sampling.

### 2. Narrow vs. General Intelligence
- Classical ML: Each model does ONE thing. A spam classifier cannot do sentiment analysis.
- GenAI: ONE model does MANY things. GPT-4 can classify spam, analyze sentiment, write code, translate languages -- all via different prompts.

### 3. Feature Engineering vs. Representation Learning
- Classical ML: Human expert decides features (e.g., "number of exclamation marks in email").
- GenAI: Model learns its own features from raw data (word embeddings, attention patterns).

### 4. Failure Modes
- Classical ML: Fails silently. Outputs wrong number/label without any indication of uncertainty.
- GenAI: Fails loudly and convincingly. Generates plausible-sounding but factually wrong text (hallucination). More dangerous because it sounds authoritative.

### 5. Evaluation
- Classical ML: Clear metrics on held-out test set. Accuracy = 94.3%. Done.
- GenAI: Subjective quality. Is this poem "good"? Is this summary "accurate"? Requires human evaluation, which is expensive and inconsistent.

## Decision Framework

```
Is the task well-defined with structured input/output?
  YES --> Classical ML (faster, cheaper, more reliable)
  NO  --> Is the task open-ended or creative?
          YES --> Generative AI
          NO  --> Do you need natural language interaction?
                  YES --> Generative AI
                  NO  --> Classical ML
```

## Hybrid Architecture Pattern

The most effective production systems combine both:

```
User Input (text)
    |
    v
[GenAI: Understand intent & extract structured data]
    |
    v
[Classical ML: Make prediction on structured data]
    |
    v
[GenAI: Generate natural language explanation of prediction]
    |
    v
User Output (readable explanation + reliable prediction)
```

Example: Insurance claim processing
1. GenAI reads claim description and extracts structured fields (damage type, amount, date)
2. Classical ML model predicts fraud probability from structured fields (fast, reliable)
3. GenAI generates a human-readable assessment for the claims adjuster
