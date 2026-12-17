# Instructor Reference: Session 15.1 — Math Foundations for Data Science

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed | Tools: Python 3, NumPy, Pandas | Prior: Exploratory Data Analysis: An End-to-End Practice | Next: Probability and Distributions | Visual load: Low

**Goal:** Get students to apply scaling, logs, and exponentials on real columns, treat rows as vectors, measure similarity between vectors, and spot these same operations inside machine learning and embeddings.

**Student profile:** Can load, clean, and explore a dataset with Pandas and NumPy, but has met "maths for data science" only as formulas on a page.

**Key outcome:** By the end, every student can scale a column, log-transform a skewed column, compute a distance and a cosine similarity between two vectors, and say where each operation appears in a model.

| Block | Minutes |
|---|---|
| Segment 1 — Scaling: putting columns on a common footing | 18 |
| Segment 2 — Logs and exponentials | 18 |
| Break 1 | 5 |
| Segment 3 — Vectors as points and directions | 18 |
| Segment 4 — Measuring similarity between vectors | 18 |
| Break 2 | 5 |
| Segment 5 — These operations inside ML and embeddings | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of the notebook. It is the same small restaurants table from Module 2.

```python
import numpy as np
import pandas as pd

np.set_printoptions(precision=4, suppress=True)

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop",
             "Spice Route", "Burger Barn", "Idli Express", "Tandoor Tales"],
    "rating": [4.2, 3.9, 4.5, 4.0, 3.8, 3.6, 4.4, 4.1],
    "votes": [820, 410, 1250, 95, 310, 230, 780, 1520],
    "cost_for_two": [600, 500, 300, 150, 900, 400, 250, 1200],
})
print(df.shape)
```

Expected:
```
(8, 4)
```

---

## SEGMENT 1 — Scaling: Putting Columns on a Common Footing `(18 min)`

> Instructor note: Students computed `mean` and `std` in Module 2 and spotted ranges during the EDA session. Name them; today we use them to rewrite a column.

**Hook-in** `(30 sec)`

"In the EDA session you saw that `votes` runs to 1,500 while `rating` stays near 4. Today we ask what that does to any method that compares rows, and how to fix it."

**Concept** `(4 min)`

Analogy: A judge scores a talent show out of 10, while the audience votes out of 10,000. If you add the two numbers, the audience wins every time, not because it matters more but because its numbers are bigger. Converting both to the same 0 to 1 scale makes the comparison fair.

**Scaling rewrites a column so its values sit on a common scale: min-max scaling squeezes values into 0 to 1, and standardising (z-score) re-centres them on mean 0 with standard deviation 1.**

Why it matters: Distance-based and gradient-based models treat big numbers as important numbers, so unscaled columns quietly dominate.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["raw columns: rating, votes, cost"] --> B["scale each column"] --> C["comparable columns"] --> D["distance or model"]
```

> **Say while pointing:** "Scaling sits between the raw columns on the left and the model on the right; the model only ever sees the comparable version."

**Implementation / Demonstration** `(8 min)`

Two formulas: min-max is `(x - min) / (max - min)`, and z-score is `(x - mean) / std`.

```python
cost = df["cost_for_two"].to_numpy()
print(cost.min(), cost.max(), cost.mean(), round(cost.std(), 2))

minmax = (cost - cost.min()) / (cost.max() - cost.min())
print(np.round(minmax, 3))

z = (cost - cost.mean()) / cost.std()
print(np.round(z, 2))
print(round(z.mean(), 6) + 0.0, round(z.std(), 6))
```

Expected:
```
150 1200 537.5 332.37
[0.429 0.333 0.143 0.    0.714 0.238 0.095 1.   ]
[ 0.19 -0.11 -0.71 -1.17  1.09 -0.41 -0.87  1.99]
0.0 1.0
```

Say: "Worked by hand for Pizza Point: cost 500, so (500 - 150) / (1200 - 150) = 350 / 1050 = 0.333. The cheapest is exactly 0 and the dearest exactly 1. For z-scores, a value of 0.0 means 'exactly average' and the sign says above or below. The last line proves the new column has mean 0 and std 1. Note `np.std` divides by n by default; Pandas `.std()` divides by n - 1, so tiny differences are normal."

Now the reason we bother. Compare two restaurants on `votes` and `cost_for_two` before and after scaling.

```python
def scale01(a):
    return (a - a.min()) / (a.max() - a.min())

votes = df["votes"].to_numpy()
raw = np.column_stack([cost, votes]).astype(float)
scaled = np.column_stack([scale01(cost), scale01(votes)])

def dist(M, i, j):
    return float(np.sqrt(((M[i] - M[j]) ** 2).sum()))

# 3 = Chai Stop, 0 = Biryani House, 4 = Spice Route
print("raw    3-0:", round(dist(raw, 3, 0), 1), " 3-4:", round(dist(raw, 3, 4), 1))
print("scaled 3-0:", round(dist(scaled, 3, 0), 3), " 3-4:", round(dist(scaled, 3, 4), 3))
```

Expected:
```
raw    3-0: 853.3  3-4: 780.2
scaled 3-0: 0.665  3-4: 0.73
```

Say: "Who is Chai Stop closer to, Biryani House or Spice Route? On raw numbers the answer is Spice Route, 780 against 853, because the big `votes` numbers dominate. After scaling, cost and votes both count, and the answer flips to Biryani House, 0.665 against 0.730. Same data, different answer, which is why scaling is a decision, not decoration."

**Key point**

**Scale columns before any method that compares rows or learns weights, so that no column wins just because its numbers are bigger.**

**Room check** `(30 sec)`

> **Ask:** "After min-max scaling, what are the smallest and largest values in the column?"
>
> **Answer:** Exactly 0 and exactly 1.

**Student try** `(3 min)`

Min-max scale the `votes` column and print the scaled value for Chai Stop and for Tandoor Tales.

Success: Prints `0.0` for Chai Stop and `1.0` for Tandoor Tales.

---

## SEGMENT 2 — Logs and Exponentials `(18 min)`

**Hook-in** `(30 sec)`

"Scaling fixed the units, but not the shape. One restaurant with 24,000 votes can still drag the whole column. Logs are the tool for that."

**Concept** `(4 min)`

Analogy: A volume knob works in steps of "twice as loud", not "10 units louder". Going from 1 to 10 and from 10 to 100 feel like equal steps. A log is that knob: it counts how many times you multiplied, instead of how big the number is.

**A logarithm answers "what power gives this number", turning multiplication into addition and compressing huge values, while the exponential `exp` is its exact reverse.**

Why it matters: Money, votes, populations, and counts are right-skewed, and a log makes them closer to symmetric, so means and models behave better.

**Implementation / Demonstration** `(8 min)`

Three ideas, three formulas: `log10(1000) = 3` because `10^3 = 1000`; `exp(log(x)) = x`; and `log(a * b) = log(a) + log(b)`.

```python
v = np.array([95, 230, 310, 410, 780, 820, 1250, 1520, 24000])
print("mean:", v.mean().round(1), " median:", np.median(v))

lv = np.log10(v)
print(np.round(lv, 2))
print("log mean:", lv.mean().round(2), " log median:", np.median(lv).round(2))
print("max/min:", round(v.max() / v.min(), 1), " log gap:", round(lv.max() - lv.min(), 2))
```

Expected:
```
mean: 3268.3  median: 780.0
[1.98 2.36 2.49 2.61 2.89 2.91 3.1  3.18 4.38]
log mean: 2.88  log median: 2.89
max/min: 252.6  log gap: 2.4
```

Say: "The raw mean is far above the median because of one huge value, a sign of right skew. After the log, the mean and median are close, and the roughly 250-times gap between smallest and largest shrinks to 2.4 'powers of ten'."

```python
print(np.log10(1000), np.log2(8), round(np.log(np.e), 1))
print(np.isclose(np.log(6 * 7), np.log(6) + np.log(7)))
print(round(float(np.exp(np.log(1250))), 6))
print(np.log1p(np.array([0, 9, 99])).round(4))

day = np.arange(5)
orders = 100 * 1.1 ** day
print(orders.round(2))
print(np.diff(np.log(orders)).round(4))
```

Expected:
```
3.0 3.0 1.0
True
1250.0
[0.     2.3026 4.6052]
[100.   110.   121.   133.1  146.41]
[0.0953 0.0953 0.0953 0.0953]
```

Say: "`log10`, `log2`, and `log` (natural, base e) differ only by a constant, so pick one and be consistent. The `isclose` line shows multiplication becoming addition. `exp` undoes `log`. `log1p` computes log(1 + x), which is the safe choice when a column contains zeros, because `log(0)` is undefined. Last, orders growing 10% a day curve upward, but their logs rise by the same 0.0953 every day, which is a straight line. That is the exponential in action: constant percentage growth."

Also worth knowing: the square root is a milder fix for skew, and `exp` appears again in the next segments and in the probability session.

**Key point**

**Use a log when a column is right-skewed or grows by percentages, use `log1p` when zeros are possible, and use `exp` to get back to the original units.**

**Room check** `(30 sec)`

> **Ask:** "A column has zeros and is heavily skewed. Which function do you reach for, `np.log` or `np.log1p`?"
>
> **Answer:** `np.log1p`, because `np.log(0)` is not defined.

**Student try** `(3 min)`

Apply `np.log10` to the `votes` column of `df` and print the rounded (2 decimals) result for the whole column.

Success: Prints `[2.91 2.61 3.1  1.98 2.49 2.36 2.89 3.18]`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: a row of a table stops being a row and becomes a point in space. That one change is what makes similarity search and embeddings possible."

---

## SEGMENT 3 — Vectors as Points and Directions `(18 min)`

**Hook-in** `(30 sec)`

"Before the break we changed single columns. Now we look across a row: one restaurant is a list of numbers, and a list of numbers is a vector."

**Concept** `(4 min)`

Analogy: Giving someone directions in a city: "3 blocks east, 4 blocks north". That is a pair of numbers, and it is both a place (where you end up) and an arrow (how you get there). A restaurant described by rating and cost is the same thing with more than two directions.

**A vector is an ordered list of numbers that can be read as a point in space or as an arrow from the origin, with a length (norm) and operations such as adding, scaling, and subtracting.**

Why it matters: Once rows are vectors, "which restaurants are alike" becomes "which points are close", and every model in the weeks ahead works on vectors.

**Implementation / Demonstration** `(8 min)`

```python
a = np.array([3, 4])
b = np.array([1, 2])

print(a + b, a - b, 2 * a)
print(np.linalg.norm(a))
print(np.sqrt(3**2 + 4**2))
print(round(float(np.linalg.norm(a - b)), 4))
```

Expected:
```
[4 6] [2 2] [6 8]
5.0
5.0
2.8284
```

Say: "Adding vectors adds each slot. Multiplying by 2 stretches the arrow to twice the length without changing its direction. The length of (3, 4) is the square root of 9 + 16, which is 5, the old right-angled triangle. And `a - b` is the arrow from b to a; its length, the square root of 4 + 4 = 2.8284, is the straight-line (Euclidean) distance between the two points."

Now real rows. Describe each restaurant by scaled rating, scaled cost, and scaled votes, then find who is nearest to Biryani House.

```python
feat = df[["rating", "cost_for_two", "votes"]].to_numpy().astype(float)
X = (feat - feat.min(axis=0)) / (feat.max(axis=0) - feat.min(axis=0))
print(X.shape)
print(X[0].round(3))

d = np.sqrt(((X - X[0]) ** 2).sum(axis=1))
order = np.argsort(d)
for i in order[:3]:
    print(df.loc[i, "name"], round(float(d[i]), 3))
```

Expected:
```
(8, 3)
[0.667 0.429 0.509]
Biryani House 0.0
Idli Express 0.402
Pizza Point 0.451
```

Say: "`X` has 8 rows and 3 columns: eight points in three-dimensional space. The first line of the loop is distance zero, Biryani House to itself. The closest other restaurants are Idli Express and Pizza Point. We cannot draw three or three hundred dimensions, but the arithmetic is identical to the 2D case."

**Key point**

**A row of numbers is a point in space, and the distance between two points is the length of the arrow between them.**

**Room check** `(30 sec)`

> **Ask:** "What is the length of the vector (6, 8)?"
>
> **Answer:** 10, because the square root of 36 + 64 is 10.

**Student try** `(3 min)`

Using `X`, compute the Euclidean distance between Biryani House (row 0) and Chai Stop (row 3), rounded to 3 decimals.

Success: Prints `0.701`.

---

## SEGMENT 4 — Measuring Similarity Between Vectors `(18 min)`

**Hook-in** `(30 sec)`

"Distance asked 'how far apart are these points'. Sometimes the better question is 'do these two point the same way', and that is similarity."

**Concept** `(4 min)`

Analogy: Two readers each rate four films. One gives 1, 2, 3, 4 and the other, a harsher critic, gives 2, 4, 6, 8. Their scores differ, but their taste is identical: the same films rank high and low. Taste is the direction, not the size.

**The dot product multiplies two vectors slot by slot and adds the results, and cosine similarity divides it by both lengths to give the angle between the vectors: 1 means the same direction, 0 unrelated, and -1 opposite.**

Why it matters: Recommendations, search, and document matching all rank items by similarity of direction, regardless of how big the numbers are.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["vector a"] --> C["dot product"]
    B["vector b"] --> C
    C --> D["divide by length of a and length of b"] --> E["cosine similarity: -1 to 1"]
```

> **Say while pointing:** "Both vectors feed the dot product in the middle, we divide out their lengths on the right, and what is left is purely the angle."

**Implementation / Demonstration** `(8 min)`

Formulas: `dot(a, b) = a1*b1 + a2*b2 + ...` and `cosine(a, b) = dot(a, b) / (norm(a) * norm(b))`.

```python
def cosine(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

x = np.array([1, 2, 3, 4])
y = np.array([2, 4, 6, 8])
w = np.array([4, 3, 2, 1])
u = np.array([0, 0, 1, 0])
v = np.array([1, 0, 0, 0])

print(np.dot(x, y), 1*2 + 2*4 + 3*6 + 4*8)
print(round(cosine(x, y), 3), round(float(np.linalg.norm(x - y)), 3))
print(round(cosine(x, w), 3))
print(round(cosine(u, v), 3))
print(round(cosine(x, -x), 3))
```

Expected:
```
60 60
1.0 5.477
0.667
0.0
-1.0
```

Say: "By hand the dot product of x and y is 2 + 8 + 18 + 32 = 60. Cosine is 1.0 although the distance is 5.477, so the critic and the generous reader have identical taste. `x` and `w` run in opposite orders, giving 0.667, positive but weaker. `u` and `v` share nothing, so cosine is 0. A vector against its own negative gives -1."

Now a real use: which of two users is most like Asha, based on how many times each ordered four cuisines this month?

```python
cuisines = ["north", "south", "chinese", "dessert"]
asha = np.array([8, 1, 0, 3])
ravi = np.array([24, 3, 1, 9])
meena = np.array([0, 9, 4, 0])

print("asha-ravi:", round(cosine(asha, ravi), 3))
print("asha-meena:", round(cosine(asha, meena), 3))
print("asha-ravi distance:", round(float(np.linalg.norm(asha - ravi)), 2))
print("asha-meena distance:", round(float(np.linalg.norm(asha - meena)), 2))
```

Expected:
```
asha-ravi: 0.999
asha-meena: 0.106
asha-ravi distance: 17.23
asha-meena distance: 12.37
```

Say: "Ravi orders about three times as much as Asha, so his distance from her is larger than Meena's, but his cosine is almost 1 (about 0.999): same habits, bigger appetite. Meena, who eats different food, has a low cosine. Distance reacts to size, cosine reacts to pattern. For a recommender, pattern is usually what we want."

**Key point**

**Cosine similarity compares direction and ignores size; distance compares position and is affected by size.**

**Room check** `(30 sec)`

> **Ask:** "Two vectors give a cosine similarity of 0. What does that tell you?"
>
> **Answer:** They are unrelated: they point at right angles, sharing no pattern.

**Student try** `(3 min)`

Using `cosine`, find the similarity between `ravi` and `meena`.

Success: Prints a value near `0.122`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: we put everything together and see that a word, a song, or a photo can be turned into a vector, and that scaling, exp, and dot products are the working parts of a neural network."

---

## SEGMENT 5 — These Operations Inside ML and Embeddings `(18 min)`

**Hook-in** `(30 sec)`

"You now have four tools: scale, log and exp, vector length, and cosine. This segment shows them at work inside the machine learning and embeddings material coming in later modules."

**Concept** `(4 min)`

Analogy: A map app places every shop at coordinates, so "shops near me" becomes a distance question. An embedding does the same for meaning: it gives every word, product, or sentence coordinates, so "things that mean something similar" becomes a distance or angle question.

**An embedding is a vector of numbers that represents an item, such that similar items get vectors that point in similar directions, so cosine similarity measures similarity of meaning.**

Why it matters: Search, recommendations, and the language models you will meet later all start by turning things into vectors and comparing them.

**Implementation / Demonstration** `(8 min)`

Below is a tiny hand-made embedding with four invented dimensions. Real embeddings have hundreds of dimensions, but the code is the same.

```python
words = ["biryani", "pulao", "pizza", "burger", "dosa"]
E = np.array([
    [0.9, 0.1, 0.8, 0.0],
    [0.8, 0.2, 0.7, 0.1],
    [0.1, 0.9, 0.2, 0.8],
    [0.2, 0.8, 0.1, 0.9],
    [0.3, 0.0, 0.9, 0.1],
])

norms = np.linalg.norm(E, axis=1, keepdims=True)
U = E / norms
print(np.linalg.norm(U, axis=1).round(2))

S = U @ U.T
print(S.round(2))

q = words.index("biryani")
ranked = np.argsort(-S[q])
for i in ranked:
    print(words[i], round(float(S[q, i]), 3))
```

Expected:
```
[1. 1. 1. 1. 1.]
[[1.   0.99 0.23 0.23 0.86]
 [0.99 1.   0.36 0.36 0.85]
 [0.23 0.36 1.   0.99 0.25]
 [0.23 0.36 0.99 1.   0.21]
 [0.86 0.85 0.25 0.21 1.  ]]
biryani 1.0
pulao 0.99
dosa 0.859
burger 0.23
pizza 0.23
```

Say: "Dividing each row by its length makes every vector length 1, so the matrix product `U @ U.T` is every pairwise cosine at once. The nearest word to biryani is pulao, and pizza and burger sit far away. That is a nearest-neighbour search, exactly how semantic search works."

Now the same operations inside a tiny model: a score is a dot product plus a bias, and `exp` turns scores into probabilities.

```python
x = np.array([0.7, 0.2, 0.9])
W = np.array([[1.5, -0.5, 0.2],
              [0.1, 0.8, -0.3],
              [-1.0, 0.4, 1.1]])
b = np.array([0.1, 0.0, -0.2])

scores = W @ x + b
print(scores.round(3))

e = np.exp(scores)
probs = e / e.sum()
print(probs.round(3), probs.sum().round(1))
print("top class index:", int(np.argmax(probs)))
```

Expected:
```
[ 1.23 -0.04  0.17]
[0.615 0.173 0.213] 1.0
top class index: 0
```

Say: "Each row of `W` is a vector, and `W @ x` is three dot products at once, one per class. The scores can be any size, so we apply `exp`, which makes every value positive, and divide by the total. The result sums to 1 and reads as 'confidence in each class'; this step is called softmax. Scaling the inputs first, as in Segment 1, is what keeps these scores from blowing up. You will see this exact pattern when we build models."

Also worth knowing: log appears as the loss that models minimise, and the vector norm appears as a penalty that keeps weights small.

**Key point**

**Models are built from the operations you just learned: scaled inputs, dot products with weights, and an exp to turn scores into probabilities.**

**Room check** `(30 sec)`

> **Ask:** "If every embedding vector is first scaled to length 1, what does the dot product of two of them equal?"
>
> **Answer:** Their cosine similarity.

**Student try** `(3 min)`

Using `S` and `words`, print the cosine similarity between "pizza" and "burger", rounded to 3 decimals.

Success: Prints `0.987`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Scaling before splitting the data

**Wrong:**
```python
scaled_all = (df["votes"] - df["votes"].min()) / (df["votes"].max() - df["votes"].min())
# then split into train and test
```

**Right:**
```python
# split first, then compute min and max on the training part only, reuse them on the test part
```

**Why it matters:** Using test rows to compute min and max leaks information from the future into training; you will meet this properly in the ML workflow.

### Mistake 2: Taking the log of zero or negative values

**Wrong:**
```python
np.log(np.array([0, 5, 10]))
```

**Right:**
```python
np.log1p(np.array([0, 5, 10]))
```

**Why it matters:** `np.log(0)` gives `-inf` (with a warning) and negative inputs give `nan`, which silently ruin every statistic downstream.

### Mistake 3: Reporting log values as if they were original units

**Wrong:**
```python
print(np.log10(v).mean())   # 2.88, reported as "average votes"
```

**Right:**
```python
print(10 ** np.log10(v).mean())   # about 756, back in vote units
```

**Why it matters:** A mean of logs is a number of "powers of ten", not votes. Convert back with `exp` or `10 **` before you report.

### Mistake 4: Using raw distance on unscaled columns

**Wrong:**
```python
np.linalg.norm(raw[0] - raw[3])
```

**Right:**
```python
np.linalg.norm(scaled[0] - scaled[3])
```

**Why it matters:** The column with the biggest numbers decides the distance, so "nearest" means "nearest in votes".

### Mistake 5: Using the wrong similarity for the question

**Wrong:**
```python
np.linalg.norm(asha - ravi)   # "Ravi is far from Asha, so they differ"
```

**Right:**
```python
cosine(asha, ravi)   # about 1.0, so same pattern
```

**Why it matters:** Distance mixes size with pattern. If you care about taste or topic, compare direction.

**Live room check:**

> **Ask:** "Vector a is (2, 2) and vector b is (10, 10). Is their cosine similarity small or large, and is their distance small or large?"
>
> **Answer:** Cosine is exactly 1 (same direction), while the distance is large (about 11.3).

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Apply transformations: scaling, logs, and exponentials, and explain when each helps | Scale columns before comparing rows or training; use a log (or `log1p`) for right-skewed or percentage-growth data; use `exp` to go back and to turn scores into probabilities. |
| Build intuition for vectors as points and directions in space | A row is a vector: a point, or an arrow with a length; distance is the length of the difference. |
| Measure similarity between vectors and connect it to real applications | Dot product and cosine compare direction; they power recommendations and search. |
| Recognise these operations inside the machine learning and embeddings work ahead | Embeddings are vectors, nearest neighbours use cosine, and model scores use dot products and `exp`. |

Quick fire (2 min, cold-call): "Which scaling gives values from 0 to 1? When do you use `log1p`? What does a cosine of 1 mean? What is the first step of turning an item into something a model can compare?"

**Path forward:**
Probability and Distributions — You can now describe data as scaled numbers and vectors. Next we describe uncertainty: how likely events are, how to update that likelihood when we learn something new, and the shapes, called distributions, that data and model confidence tend to take.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep a calculator mindset: do the 5-number hand calculations aloud (the 350/1050 and the 3-4-5 triangle) before running code.
- Students often confuse "scaling" with "normalising a distribution". Say clearly that scaling changes the units, not the shape; only the log changes the shape.
- The embeddings in Segment 5 are invented and tiny on purpose. Say so, and promise real ones in Module 6.
- Outputs were generated with NumPy 2.x and Pandas 3.x.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] Setup cell with `df` pasted at the top of the notebook
- [ ] The `cosine` function defined once in Segment 4 and kept for Segment 5
- [ ] Screen share ready, font size large enough for the back of the room

### Timing Contingencies

- Running short: Skip the percentage-growth block in Segment 2 and the softmax block in Segment 5.
- Running ahead: Show `np.sqrt` as a milder skew fix, and compute cosine between two restaurant rows of `X`.

### Answer Key

- S1 Student try: `s = (votes - votes.min()) / (votes.max() - votes.min()); print(s[3], s[7])` prints `0.0 1.0`.
- S2 Student try: `print(np.log10(df["votes"]).round(2).to_numpy())` prints `[2.91 2.61 3.1  1.98 2.49 2.36 2.89 3.18]`.
- S3 Student try: `print(round(float(np.linalg.norm(X[0] - X[3])), 3))` prints `0.701`.
- S4 Student try: `print(round(cosine(ravi, meena), 3))` prints `0.122`.
- S5 Student try: `print(round(float(S[2, 3]), 3))` prints `0.987`; pizza and burger are nearly identical in direction.
- Room checks: S1 0 and 1; S2 `np.log1p`; S3 length 10; S4 unrelated; S5 cosine similarity.
- Mistake room check: (2, 2) and (10, 10) have cosine 1.0 and distance 11.31.

### Glossary

- **Scaling:** Rewriting a column so values sit on a common scale.
- **Min-max scaling:** Mapping the smallest value to 0 and the largest to 1.
- **Z-score:** How many standard deviations a value is from the mean.
- **Logarithm:** The power a base must be raised to in order to give a number.
- **Exponential:** The reverse of a log; growth by a constant factor.
- **Skew:** A lopsided distribution with a long tail on one side.
- **Vector:** An ordered list of numbers; a point or an arrow.
- **Norm:** The length of a vector.
- **Dot product:** Multiply slot by slot, then add.
- **Cosine similarity:** The dot product after dividing by both lengths; compares direction.
- **Embedding:** A vector that represents an item so that similar items are close.
- **Softmax:** Turns scores into probabilities using exp, then divides by the total.

### Recap Quiz (10 questions)

1. A column has minimum 150 and maximum 1200. What is the min-max scaled value of 150?
2. What is the mean of a z-scored column?
3. Name the function you use for a skewed column that contains zeros.
4. What does `np.exp(np.log(x))` return?
5. What is the length of the vector (5, 12)?
6. What does `a - b` represent for two vectors?
7. What is the dot product of (1, 2, 3) and (4, 5, 6)?
8. Two vectors have a cosine similarity of -1. How are they related?
9. Why can a larger order count make a user look "far" from another user with the same taste?
10. In a softmax, why is `exp` used before dividing by the total?

**Quiz answers:** 1) 0.0. 2) 0 (zero). 3) `np.log1p`. 4) x itself (up to tiny rounding). 5) 13, since 25 + 144 = 169. 6) The arrow from b to a; its length is the distance between the two points. 7) 32, since 4 + 10 + 18. 8) They point in exactly opposite directions. 9) Distance reacts to size, so a heavier user is far away even with the same pattern; cosine ignores size. 10) `exp` makes every score positive so the shares add to 1 and larger scores get larger shares.
