# AI / ML / GenAI Technical Mentor: Interview Prep (Intellipaat)

**Role:** AI, ML & Generative AI Technical Mentor | 4–7 yrs | Hyderabad & Pune
**Key point:** This is a *mentor* role. You are judged on two things: (1) do you know the material, and (2) **can you explain it simply with examples**. For every topic below, practice saying it out loud like you are teaching a beginner.

---

## 0. How to Position Yourself (MERN + Python + SQL background)

- Lead with strengths: Python, SQL, full-stack building (MERN), and APIs. These map directly to "LLM API integration," "AI app building," and "project mentoring."
- Be honest about where you are in ML/DL. Say: "I've built full-stack apps and I'm deepening my AI/ML skills. I can explain the fundamentals clearly and build LLM/RAG apps."
- Have **one project story** ready (see Section 12). A RAG chatbot with a Node/React frontend and a Python backend is a perfect fit.
- Prepare a **2-minute teaching demo** (Section 13). Mentor interviews often ask "explain X to me like I'm a beginner."

**Self-intro template (60 sec):**
> "I'm a developer with X years of experience in the MERN stack, Python, and SQL. I've built and deployed full-stack applications, and recently I've focused on AI: ML fundamentals, neural networks, Transformers, and building LLM apps with RAG. I enjoy explaining concepts through simple examples, and I'm keen to mentor students through hands-on projects."

---

## 1. Learning Roadmap (40 lessons, with priority)

| Phase | Lessons | Priority |
|---|---|---|
| 1. AI fundamentals | 1–4 | MUST |
| 2. Machine Learning | 5–13 | MUST (5–8, 11–13), skim (9–10) |
| 3. Deep Learning | 14–22 | SHOULD (14–18, 20), skim (19, 21, 22) |
| 4. NLP & Transformers | 23–32 | MUST (24–26, 29–31) |
| 5. GenAI & applications | 33–40 | MUST (33, 34, 36, 37, 38) |

---

## 2. Phase 1: AI Fundamentals

### 2.1 AI vs ML vs DL vs GenAI

```
AI  ⊃  ML  ⊃  DL  ⊃  Generative AI
```

| Term | Meaning | Example |
|---|---|---|
| **AI** | Machines doing tasks that normally need human intelligence (includes rule-based systems) | Chess engine, chatbot with if/else rules |
| **ML** | Systems that learn patterns from data instead of hand-coded rules | Spam filter, house price prediction |
| **DL** | ML using multi-layer neural networks; learns features automatically | Image recognition, speech recognition |
| **GenAI** | Models that *create* new content (text, images, code, audio) | ChatGPT, Claude, Midjourney |

**Teaching analogy:** Traditional programming = you write the rules. ML = you show examples and the machine finds the rules.

```
Traditional:  Rules + Data  → Answers
ML:           Data + Answers → Rules (the model)
```

### 2.2 Types of ML

| Type | Data | Goal | Examples |
|---|---|---|---|
| **Supervised** | Labeled (X, y) | Predict a label/value | Regression, classification |
| **Unsupervised** | Unlabeled | Find structure | Clustering, dimensionality reduction |
| **Reinforcement** | Environment + reward | Learn actions that maximize reward | Game agents, robotics, RLHF |
| *Semi/Self-supervised* | Partly labeled / labels made from the data | Pretraining | LLM next-token prediction |

### 2.3 End-to-end AI workflow

1. Define the problem → 2. Collect data → 3. Clean/preprocess → 4. Feature engineering → 5. Split data → 6. Train model → 7. Evaluate → 8. Tune → 9. Deploy → 10. Monitor and retrain.

---

## 3. Phase 2: Machine Learning

### 3.1 Core vocabulary
- **Feature (X):** input variable (area, bedrooms).
- **Label/Target (y):** what we predict (price).
- **Model:** the function learned from data.
- **Parameters:** values learned in training (weights, biases).
- **Hyperparameters:** values *you* set (learning rate, depth, k, epochs).

### 3.2 Train / Validation / Test

| Split | Purpose | Typical % |
|---|---|---|
| Train | Model learns | 60–80 |
| Validation | Tune hyperparameters, choose model | 10–20 |
| Test | Final, unbiased score (touch once) | 10–20 |

**Data leakage:** information from test data leaking into training (e.g., scaling before splitting). Always `fit` the scaler on train only.

### 3.3 Linear Regression
- Predicts a number: `y = w·x + b`
- Fit by minimizing **MSE** (mean squared error).
- Assumptions: linearity, independence, homoscedasticity, normal errors, low multicollinearity.
- Metrics: MAE, MSE, RMSE, **R²**.

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
model = LinearRegression().fit(X_train, y_train)
pred = model.predict(X_test)
print(mean_squared_error(y_test, pred), r2_score(y_test, pred))
```

### 3.4 Classification
- Predicts a category. Algorithms: **Logistic Regression** (despite the name, it is classification; uses sigmoid), KNN, Decision Tree, Random Forest, SVM, Naive Bayes, Gradient Boosting (XGBoost).
- **Sigmoid:** `1 / (1 + e^-z)` → output in (0, 1) = probability.

**Metrics (know these cold):**

| Metric | Formula | Use when |
|---|---|---|
| Accuracy | (TP+TN)/All | Balanced classes |
| Precision | TP/(TP+FP) | False positives are costly (spam flagged wrongly) |
| Recall | TP/(TP+FN) | False negatives are costly (cancer missed) |
| F1 | 2PR/(P+R) | Imbalanced data, balance P and R |
| ROC-AUC | Area under TPR vs FPR | Ranking quality across thresholds |

**Confusion matrix:**
```
              Predicted +   Predicted -
Actual +         TP            FN
Actual -         FP            TN
```

**Imbalanced data:** use F1/PR-AUC, class weights, SMOTE/oversampling, undersampling.

### 3.5 Decision Tree vs Random Forest vs Boosting
- **Decision tree:** splits data by feature thresholds (Gini/entropy). Easy to interpret, overfits easily.
- **Random Forest (bagging):** many trees on random subsets, then average or vote. Reduces variance.
- **Gradient Boosting / XGBoost:** trees built sequentially, each fixing the previous one's errors. Reduces bias; often the best on tabular data.

### 3.6 Unsupervised Learning
- **K-Means:** pick k, assign points to nearest centroid, update centroids, repeat. Choose k with the **elbow method** or **silhouette score**. Sensitive to scale and outliers.
- **Hierarchical clustering, DBSCAN** (density-based, finds noise).
- **PCA:** reduces dimensions by projecting onto directions of maximum variance. Used for visualization, noise reduction, speed.
- Example: group customers by purchasing behavior.

### 3.7 Loss functions and metrics
- **Loss** = how wrong the model is on one prediction or a batch (the training signal).
- **Metric** = how we judge the model (human-facing).
- Regression loss: MSE, MAE, Huber. Classification loss: **cross-entropy**.
- MSE penalizes big errors more; MAE is robust to outliers.

### 3.8 Overfitting / Underfitting / Bias–Variance

| | Train error | Test error | Cause | Fix |
|---|---|---|---|---|
| **Underfitting** (high bias) | High | High | Model too simple | More features, complex model, train longer |
| **Overfitting** (high variance) | Low | High | Memorizes noise | More data, regularization (L1/L2), dropout, early stopping, simpler model, cross-validation |
| **Good fit** | Low | Low (close) | n/a | n/a |

- **L1 (Lasso):** drives some weights to zero (feature selection). **L2 (Ridge):** shrinks weights.
- **Cross-validation (k-fold):** more reliable estimate of generalization.

### 3.9 Gradient Descent (explain simply)
> "Imagine standing on a foggy hill and wanting to reach the valley. You feel the slope under your feet and step downhill. Repeat."

```
w = w - learning_rate × (∂Loss/∂w)
```
- **Learning rate too high:** overshoots/diverges. **Too low:** very slow.
- **Batch GD** (all data), **Stochastic GD** (one sample), **Mini-batch GD** (small batches; the standard).

```python
# Tiny gradient descent for y = w*x
import numpy as np
x = np.array([1,2,3,4]); y = np.array([2,4,6,8])
w, lr = 0.0, 0.01
for _ in range(1000):
    pred = w * x
    grad = (2/len(x)) * np.sum((pred - y) * x)
    w -= lr * grad
print(w)  # ~2.0
```

### 3.10 Feature engineering and preprocessing
- Missing values: mean/median/mode imputation, drop, model-based.
- Encoding: one-hot (nominal), label/ordinal (ordered), target encoding.
- Scaling: **StandardScaler** (mean 0, std 1), **MinMaxScaler** (0–1). Needed for KNN, SVM, gradient descent, and neural nets, but not for trees.
- Outliers: IQR, z-score, capping.
- Feature selection: correlation, feature importance, RFE.

### 3.11 Hyperparameter tuning
`GridSearchCV`, `RandomizedSearchCV`, Bayesian optimization (Optuna).

### 3.12 Pipeline example
```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

pipe = Pipeline([("scale", StandardScaler()), ("clf", RandomForestClassifier(n_estimators=200, random_state=42))])
print(cross_val_score(pipe, X, y, cv=5, scoring="f1").mean())
```

---

## 4. Phase 3: Deep Learning

### 4.1 DL vs ML
- ML needs hand-crafted features; DL learns features automatically from raw data.
- DL needs more data and compute (GPUs) but wins on images, audio, and text.

### 4.2 Neuron
- Biological: dendrites (inputs) → cell body → axon (output).
- Artificial: `output = activation(w1·x1 + w2·x2 + ... + b)`
  - **Weights:** importance of each input. **Bias:** shifts the threshold.

### 4.3 Activation functions

| Function | Formula / Range | Use |
|---|---|---|
| Sigmoid | 1/(1+e⁻ˣ), (0,1) | Binary output; vanishing gradients |
| Tanh | (−1,1) | Zero-centered; still vanishes |
| **ReLU** | max(0,x) | Default for hidden layers; fast; can "die" |
| Leaky ReLU | small slope for x<0 | Fixes dying ReLU |
| **Softmax** | probabilities summing to 1 | Multi-class output |

**Why activation functions?** Without non-linearity, stacked layers collapse into one linear function.

### 4.4 Architecture
`Input layer → Hidden layers → Output layer`
- Regression output: 1 neuron, linear. Binary: 1 neuron, sigmoid. Multi-class: N neurons, softmax.

### 4.5 Forward propagation
Pass inputs layer by layer: `a = activation(W·x + b)` until the output. This produces the prediction.

### 4.6 Loss
- MAE, MSE (regression); Binary cross-entropy, Categorical cross-entropy (classification).

### 4.7 Backpropagation
> "Forward pass makes a guess. Loss measures the error. Backprop uses the **chain rule** to compute how much each weight contributed to the error. The optimizer then nudges the weights to reduce it."

Loop: **forward → loss → backward (gradients) → update → repeat**.

### 4.8 Optimizers
SGD → SGD+Momentum → RMSprop → **Adam** (adaptive learning rates + momentum; the default choice).

### 4.9 Training concepts
- **Epoch** (one pass over the data), **batch size**, **iteration**.
- **Vanishing/exploding gradients:** fix with ReLU, batch norm, residual connections, gradient clipping, good initialization.
- **Regularization:** dropout, L2, early stopping, data augmentation, batch normalization.

### 4.10 CNN / RNN / LSTM

| Model | For | Key idea |
|---|---|---|
| **CNN** | Images | Convolution filters detect local patterns (edges → shapes → objects); pooling reduces size; weight sharing |
| **RNN** | Sequences | Hidden state carries memory across time steps; struggles with long dependencies (vanishing gradient) |
| **LSTM/GRU** | Longer sequences | Gates control what to remember/forget |
| **Transformer** | Sequences (modern) | Attention instead of recurrence; parallelizable |

### 4.11 PyTorch minimal example
```python
import torch, torch.nn as nn

model = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 1))
loss_fn = nn.MSELoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(100):
    pred = model(X)           # forward
    loss = loss_fn(pred, y)   # loss
    opt.zero_grad()
    loss.backward()           # backprop
    opt.step()                # update
```

### 4.12 Keras minimal example
```python
from tensorflow import keras
model = keras.Sequential([
    keras.layers.Dense(32, activation="relu", input_shape=(10,)),
    keras.layers.Dense(1)
])
model.compile(optimizer="adam", loss="mse")
model.fit(X, y, epochs=50, batch_size=32, validation_split=0.2)
```

---

## 5. Phase 4: NLP and Transformers

### 5.1 NLP basics
Tokenization, stop-words, stemming/lemmatization, Bag-of-Words, TF-IDF, then word embeddings (Word2Vec, GloVe), then Transformers.

### 5.2 How LLMs generate text
> An LLM predicts the **next token** given all previous tokens. It samples one, appends it, and repeats (autoregressive).

### 5.3 Tokenization
- Text → tokens (subwords, via BPE/WordPiece) → **token IDs** (integers).
- "unbelievable" might become `["un", "believ", "able"]`.
- Why subwords? They handle rare words without an enormous vocabulary.
- Cost, context limits, and speed are all measured in tokens (~4 chars or ~0.75 words per token in English).

### 5.4 Embeddings
- A token ID maps to a dense vector (e.g., 768 or 1536 dims) that captures meaning.
- Similar meanings are close together: `king − man + woman ≈ queen`.
- Similarity: **cosine similarity**.

```python
import numpy as np
def cosine(a, b): return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
```

### 5.5 Why Transformers (history)
- RNNs process words one at a time → slow, can't parallelize, forget long context.
- **"Attention Is All You Need" (2017)** → process all tokens in parallel, and let every token look at every other token directly.

### 5.6 Positional encoding
Attention has no built-in sense of order, so we add position information to embeddings (sinusoidal, learned, or RoPE). Without it, "dog bites man" = "man bites dog".

### 5.7 Self-attention: Query, Key, Value
Library analogy:
- **Query (Q):** what I'm looking for.
- **Key (K):** the label on each book (what I contain).
- **Value (V):** the actual content of the book.

Each token's Q is compared against all K's → attention weights → weighted sum of V's.

### 5.8 Scaled dot-product attention
```
Attention(Q, K, V) = softmax( Q·Kᵀ / √d_k ) · V
```
1. `Q·Kᵀ` = similarity scores between every pair of tokens.
2. Divide by `√d_k` = keeps values small so softmax doesn't saturate (stabilizes gradients).
3. `softmax` = turn scores into probabilities (rows sum to 1).
4. Multiply by `V` = weighted blend of information.

```python
import numpy as np
def attention(Q, K, V):
    d_k = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d_k)
    weights = np.exp(scores - scores.max(-1, keepdims=True))
    weights /= weights.sum(-1, keepdims=True)
    return weights @ V
```

### 5.9 Multi-head attention and Transformer block
- **Multi-head:** several attention "heads" in parallel; each learns a different relationship (syntax, coreference, etc.), then outputs are concatenated.
- **Transformer block:** Multi-head attention → Add & LayerNorm → Feed-forward network → Add & LayerNorm (with residual connections).
- Stack N blocks to get the full model.

### 5.10 Encoder vs Decoder

| Type | Sees | Examples | Best for |
|---|---|---|---|
| Encoder-only | Full sentence both directions | BERT | Classification, NER, embeddings |
| Decoder-only | Left context only (**causal mask**) | GPT, Claude, Llama | Text generation (most LLMs) |
| Encoder-decoder | Both | T5, original Transformer | Translation, summarization |

### 5.11 Training LLMs
1. **Pretraining:** next-token prediction on huge text → general knowledge.
2. **Instruction tuning / SFT:** train on (instruction, response) pairs → follows instructions.
3. **RLHF / preference tuning:** align with human preferences (helpful, harmless).

---

## 6. Phase 5: Generative AI and Applications

### 6.1 Prompt engineering
- **Zero-shot**, **few-shot** (give examples), **chain-of-thought** ("think step by step"), role prompting, structured output (JSON), delimiters, and constraints.
- Good prompt = role + task + context + format + examples + constraints.

```
You are a senior Python tutor.
Task: Explain list comprehension to a beginner.
Format: 3 bullet points + 1 code example.
Constraint: under 100 words.
```

### 6.2 Key LLM parameters
- **Temperature:** randomness. Low (0–0.3) = focused/deterministic; high (0.8+) = creative.
- **Top-p (nucleus), top-k:** limit the sampling pool.
- **Max tokens:** output limit.
- **Context window:** max tokens (input + output) the model can see.

### 6.3 Hallucinations
- The model produces fluent but false output because it predicts plausible text, not verified truth.
- Mitigate with: **RAG** (ground in documents), lower temperature, "answer only from the context / say I don't know," citations, validation, human review.

### 6.4 Pretraining vs Fine-tuning vs RAG vs Prompting

| Approach | When | Cost |
|---|---|---|
| Prompting | First try; cheap | Lowest |
| **RAG** | Need fresh/private knowledge, citations | Low–Med |
| **Fine-tuning** | Change style/format/behavior, domain skill | Med–High |
| Pretraining | Build a base model | Very high |

**Rule:** RAG for *knowledge*, fine-tuning for *behavior*.
**PEFT / LoRA / QLoRA:** fine-tune a small number of added parameters instead of the whole model, which is cheaper.

### 6.5 Embeddings and Vector Databases
- Convert text to vectors, store them, and find the nearest vectors to a query (semantic search, meaning rather than keywords).
- Vector DBs: Pinecone, Chroma, FAISS, Weaviate, Milvus, pgvector (Postgres).
- ANN indexes (HNSW, IVF) make search fast. Distance: cosine, dot product, Euclidean.

### 6.6 RAG (Retrieval-Augmented Generation)

**Pipeline:**
```
INDEXING:  Documents → Chunk → Embed → Store in vector DB
QUERY:     Question → Embed → Retrieve top-k chunks → Build prompt (question + chunks) → LLM → Answer
```

Key decisions:
- **Chunking:** size (~300–1000 tokens), overlap, semantic chunking.
- **Retrieval:** top-k, hybrid search (BM25 + vector), **re-ranking**, metadata filters.
- **Evaluation:** retrieval quality (recall@k, MRR) and answer quality (faithfulness, relevance; RAGAS).
- **Common failures:** bad chunking, irrelevant retrieval, context overload ("lost in the middle"), no grounding instruction.

```python
# Minimal RAG skeleton (LangChain-style, conceptual)
docs = load_docs("handbook.pdf")
chunks = splitter.split_documents(docs)
vectordb = Chroma.from_documents(chunks, embedding_model)
retriever = vectordb.as_retriever(search_kwargs={"k": 4})

def answer(q):
    ctx = "\n\n".join(d.page_content for d in retriever.invoke(q))
    prompt = f"Answer only from the context. If unknown, say so.\n\nContext:\n{ctx}\n\nQuestion: {q}"
    return llm.invoke(prompt)
```

### 6.7 AI Agents and tool calling
- **Agent** = LLM + tools + memory + a loop (reason → act → observe → repeat).
- **Tool/function calling:** the model returns structured JSON (`{"tool": "get_weather", "args": {"city": "Pune"}}`); *your code* runs the function and returns the result to the model.
- **Patterns:** ReAct (reason + act), plan-and-execute, multi-agent, human-in-the-loop.
- **Frameworks:** **LangChain** (chains, tools, RAG), **LangGraph** (stateful agent graphs, with nodes, edges, and conditional routing), LlamaIndex, CrewAI.
- **MCP (Model Context Protocol):** a standard way to connect LLMs to tools and data.
- Memory: short-term (conversation), long-term (vector store).

```python
# Tool-calling loop (conceptual)
messages = [{"role": "user", "content": "Weather in Pune?"}]
while True:
    resp = llm(messages, tools=tools)
    if resp.tool_call:
        result = run_tool(resp.tool_call)          # your backend code
        messages += [resp.message, {"role": "tool", "content": result}]
    else:
        print(resp.text); break
```

### 6.8 LLM API integration (your MERN advantage)
- REST call with API key from environment variables, messages array, parameters, streaming (SSE), error handling and retries, rate limits, cost tracking (tokens), caching.
- Architecture: React frontend → Node/Express (or FastAPI) backend → LLM API + vector DB + SQL/Mongo.

### 6.9 Evaluation, safety, guardrails
- **Evaluation:** benchmark sets, LLM-as-judge, human review, RAGAS, regression tests on prompts.
- **Risks:** hallucination, prompt injection, data leakage/PII, bias, toxic output, jailbreaks.
- **Guardrails:** input/output filters, schema validation, content moderation, least-privilege tools, human approval for risky actions, logging.
- **Prompt injection:** malicious text inside user input or documents tries to override instructions. Treat retrieved/user content as untrusted data.

---

## 7. Python (core + OOP)

**Likely questions:**
- List vs tuple vs set vs dict (mutability, ordering, uniqueness, lookup O(1) for set/dict).
- Shallow vs deep copy; mutable default arguments pitfall.
- `*args`, `**kwargs`; decorators; generators (`yield`); iterators; context managers (`with`).
- List comprehension vs generator expression; lambda, map, filter, zip.
- GIL (global interpreter lock): threads vs multiprocessing vs asyncio.
- `is` vs `==`; `__init__`, `__str__`, `__repr__`; `@staticmethod`, `@classmethod`, `@property`.
- Exceptions: try/except/else/finally; custom exceptions.

**OOP pillars:** Encapsulation, Abstraction, Inheritance, Polymorphism. Know MRO and `super()`.

```python
class Animal:
    def __init__(self, name): self.name = name
    def speak(self): raise NotImplementedError

class Dog(Animal):
    def speak(self): return f"{self.name} says Woof"

for a in [Dog("Rex")]:
    print(a.speak())   # polymorphism
```

---

## 8. Libraries: NumPy, Pandas, Matplotlib, Scikit-learn

**NumPy**
```python
import numpy as np
a = np.array([[1,2],[3,4]])
a.shape, a.T, a @ a, a.mean(axis=0), np.where(a>2, 1, 0)
```
- Broadcasting, vectorization (faster than loops), `reshape`, `axis` semantics.

**Pandas**
```python
import pandas as pd
df = pd.read_csv("data.csv")
df.head(); df.info(); df.describe(); df.isna().sum()
df.dropna(); df.fillna(df.mean(numeric_only=True))
df[df["age"] > 30]; df.groupby("city")["sales"].sum()
df.merge(other, on="id", how="left"); df.pivot_table(index="a", values="b", aggfunc="mean")
df["col"].apply(lambda x: x*2); df.sort_values("age", ascending=False)
```
- `loc` (label) vs `iloc` (position); `merge` vs `join` vs `concat`.

**Matplotlib**
```python
import matplotlib.pyplot as plt
plt.plot(x, y); plt.scatter(x, y); plt.hist(data, bins=20); plt.show()
```

**Scikit-learn pattern:** `fit()` → `predict()` → `score()`; `train_test_split`, `Pipeline`, `GridSearchCV`, `classification_report`.

---

## 9. SQL

**Must know:**
- `SELECT / WHERE / GROUP BY / HAVING / ORDER BY / LIMIT`
- **JOINs:** INNER, LEFT, RIGHT, FULL, SELF, CROSS
- **WHERE vs HAVING:** WHERE filters rows before grouping; HAVING filters groups after.
- Aggregates: COUNT, SUM, AVG, MIN, MAX
- Subqueries, CTEs (`WITH`), **window functions** (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM() OVER)
- Keys: primary, foreign, unique; normalization (1NF–3NF); indexes; ACID; transactions.
- `DELETE` vs `TRUNCATE` vs `DROP`; `UNION` vs `UNION ALL`.

**Classic queries:**
```sql
-- 2nd highest salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Nth highest using window function
SELECT salary FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) rnk FROM employees
) t WHERE rnk = 2;

-- Duplicates
SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;

-- Top earner per department
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) rn FROM employees
) t WHERE rn = 1;

-- Customers with no orders
SELECT c.* FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL;
```

---

## 10. DSA (the role lists it explicitly)

**Know complexity:** Big-O of array, hash map, stack, queue, linked list, heap, BST, sorting (quick/merge O(n log n)), binary search O(log n).

**Patterns to practice (a few problems each):**
- Two pointers, sliding window, hash map (frequency/two-sum), prefix sum
- Stack (valid parentheses), queue/BFS, DFS, binary search, recursion/backtracking, basic DP (fibonacci, knapsack, LCS), heaps (top-k), sorting, linked list reversal, tree traversals

**Quick solutions:**
```python
# Two Sum
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen: return [seen[target - n], i]
        seen[n] = i

# Valid Parentheses
def valid(s):
    pairs, st = {")":"(", "]":"[", "}":"{"}, []
    for ch in s:
        if ch in pairs:
            if not st or st.pop() != pairs[ch]: return False
        else: st.append(ch)
    return not st

# Binary search
def bs(a, t):
    lo, hi = 0, len(a)-1
    while lo <= hi:
        mid = (lo+hi)//2
        if a[mid]==t: return mid
        lo, hi = (mid+1, hi) if a[mid]<t else (lo, mid-1)
    return -1

# Reverse linked list
def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev

# Longest substring without repeating chars (sliding window)
def longest(s):
    seen, l, best = {}, 0, 0
    for r, c in enumerate(s):
        if c in seen and seen[c] >= l: l = seen[c] + 1
        seen[c] = r
        best = max(best, r - l + 1)
    return best
```

---

## 11. Git and GitHub
`init, clone, add, commit, push, pull, fetch, branch, checkout/switch, merge, rebase, stash, reset, revert, log, diff, cherry-pick`
- **merge vs rebase:** merge preserves history with a merge commit; rebase rewrites it into a linear history (don't rebase shared branches).
- **reset vs revert:** reset moves the pointer (rewrites history); revert creates a new undoing commit (safe for shared branches).
- Pull request flow, code review, resolving merge conflicts, `.gitignore`.

---

## 12. Project Stories to Prepare

Have 1–2 ready, using this structure: **Problem → Approach → Tech → Challenge → Result → What you'd improve.**

**Idea: "Chat with your documents" RAG app**
- Frontend: React. Backend: Node/Express or FastAPI. Embeddings + Chroma/FAISS/pgvector. LLM via API. SQL/Mongo for users and chat history.
- Challenges to mention: chunk size tuning, hallucination control (grounded prompts), streaming responses, cost/latency.
- Improvements: re-ranking, hybrid search, evaluation set, caching.

**Classical ML project:** house price prediction or churn classification (Pandas cleaning → feature engineering → compare models → cross-validation → metrics → deploy with Flask/FastAPI).

---

## 13. Mentor-Specific Prep (very important for this role)

**They will likely ask you to explain a concept, review code, or describe how you'd handle students.**

### 13.1 Teaching framework (use for any concept)
1. **One-line definition** (plain English)
2. **Real-life analogy**
3. **Tiny example or code**
4. **Common mistake**
5. **Check understanding** (ask a question back)

### 13.2 Sample analogies
| Concept | Analogy |
|---|---|
| ML | Teaching a child to recognize dogs by showing many pictures |
| Overfitting | Student memorizes past exam answers but fails new questions |
| Gradient descent | Walking downhill in fog, feeling the slope |
| Learning rate | Step size while walking downhill |
| Train/val/test | Practice problems / mock test / final exam |
| Embeddings | GPS coordinates for the meaning of words |
| Attention | Highlighting the relevant words while reading a sentence |
| RAG | Open-book exam: look up the answer, then write it |
| Fine-tuning | Specialized training after general education |
| Agent | An assistant who can use tools (search, calculator) to finish a task |
| Temperature | Dial between "play it safe" and "get creative" |

### 13.3 Questions they may ask about mentoring
- A student keeps failing to grasp backpropagation. What do you do? *(Go back to the chain rule with a 2-neuron numeric example, draw it, let them compute by hand, then code it.)*
- How do you handle a mixed-ability class? *(Layered exercises: core task + stretch goals; peer pairing; quick diagnostic questions.)*
- How do you review a student's code? *(Run it first, check correctness, readability, edge cases, then give specific, kind feedback with one improvement at a time.)*
- How do you keep online students engaged? *(Short segments, live coding, polls, small tasks, quick feedback.)*
- How do you make students industry-ready? *(Real projects, Git workflow, code reviews, mock interviews, deployment.)*
- A student's model has 99% accuracy and you suspect something is wrong. *(Check data leakage, class imbalance, and train/test contamination.)*

### 13.4 Be ready to whiteboard
- Draw a neural network with weights.
- Draw the RAG pipeline.
- Draw the Transformer block.
- Draw the confusion matrix.

---

## 14. Rapid-Fire Q&A (answer each in 2–3 sentences)

**ML**
1. *Bias vs variance?* Bias = error from overly simple assumptions (underfit); variance = sensitivity to training data (overfit). Goal is a balance.
2. *How to handle missing data?* Impute (mean/median/mode/model), drop, or flag with an indicator; choose based on how much is missing and why.
3. *Why scale features?* Distance- and gradient-based models are skewed by large-range features.
4. *Precision vs recall?* Precision = of predicted positives, how many are right. Recall = of actual positives, how many we found.
5. *Why can't accuracy be used on imbalanced data?* Predicting the majority class always gives a high score yet is useless.
6. *Bagging vs boosting?* Bagging = parallel models to cut variance. Boosting = sequential models to cut bias.
7. *What is regularization?* A penalty on model complexity to reduce overfitting.
8. *Curse of dimensionality?* In high dimensions, data becomes sparse and distances lose meaning.

**DL**
9. *Why ReLU over sigmoid?* Cheaper, no saturation for positive values, less vanishing gradient.
10. *What is dropout?* Randomly disables neurons during training so the network doesn't over-rely on any of them.
11. *What is batch normalization?* Normalizes layer inputs to stabilize and speed up training.
12. *Why CNN for images?* Local filters and weight sharing capture spatial patterns with far fewer parameters.
13. *Why Transformers beat RNNs?* Parallel processing and direct long-range dependencies via attention.

**LLM / GenAI**
14. *What is a token?* A subword chunk of text mapped to an integer ID.
15. *Why divide by √d_k?* Large dot products push softmax into regions with tiny gradients; scaling keeps it stable.
16. *Encoder vs decoder?* Encoders read the whole input bidirectionally (understanding); decoders generate left-to-right with a causal mask.
17. *RAG vs fine-tuning?* RAG injects external knowledge at query time; fine-tuning changes model behavior or weights.
18. *How do you reduce hallucination?* Ground with RAG, instruct "only use context," lower temperature, validate and cite.
19. *What is a context window?* The maximum tokens the model can process at once (prompt plus output).
20. *What is LoRA?* Fine-tuning by training small low-rank adapter matrices instead of all weights.
21. *What is an embedding model vs an LLM?* An embedding model turns text into vectors for search; an LLM generates text.
22. *What is prompt injection?* Untrusted text that tries to override your instructions; mitigate with input separation, validation, and least-privilege tools.
23. *LangChain vs LangGraph?* LangChain composes chains, tools, and RAG; LangGraph models stateful, multi-step, branching agent workflows as graphs.
24. *How do you evaluate a RAG system?* Measure retrieval (recall@k) and generation (faithfulness, answer relevance) on a test set.

---

## 15. Last-Night Checklist

- [ ] Can I explain AI ⊃ ML ⊃ DL ⊃ GenAI in 30 seconds?
- [ ] Can I explain overfitting and bias-variance with an analogy?
- [ ] Can I explain gradient descent and backprop without jargon?
- [ ] Can I draw a neural net and say what forward/backward do?
- [ ] Can I explain self-attention (Q/K/V) and the formula?
- [ ] Can I draw and explain the RAG pipeline?
- [ ] Can I explain how an agent uses tool calling?
- [ ] Can I write 3 SQL queries (2nd highest, duplicates, window function)?
- [ ] Can I solve two-sum, valid parentheses, and binary search?
- [ ] Do I have a project story and a self-intro ready?
- [ ] Do I have a 2-minute teaching demo ready?
- [ ] Sleep at least 6 hours.

---

## 16. Interview-Day Tips
- If you don't know something, say: "I haven't used that in depth, but here's how I'd approach it." Never bluff.
- Think aloud when solving problems.
- Use simple words and examples throughout. They are evaluating your teaching ability.
- Ask the interviewer a question at the end: "What does the first 90 days of a mentor look like?" or "What do the students' capstone projects look like?"

Good luck. 🚀
