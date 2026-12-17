# Instructor Reference: Session 7.2 — Cleaning Data I: Missing Values and Duplicates

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, NumPy | Prior: Filtering, Sorting, and Deriving Columns | Next: Cleaning Data II: Type Conversions and Tidying | Visual load: Medium

**Goal:** Get students to detect and handle missing values, duplicates, and outliers with simple, defensible rules, and to explain why cleaning comes before analysis.

**Student profile:** Can filter, sort, and derive columns on tidy tables, and has seen `NaN` and a repeated row during the first-look inspection in 6.1, but has not yet fixed any of it.

**Key outcome:** By the end, every student can find missing values and duplicates, choose between dropping and filling with a stated reason, flag outliers with the IQR rule, and show how cleaning changes a result.

| Block | Minutes |
|---|---|
| Segment 1 — Detecting missing values | 18 |
| Segment 2 — Handling missing values: drop or fill | 18 |
| Break 1 | 5 |
| Segment 3 — Finding and removing duplicates | 18 |
| Segment 4 — Detecting and treating outliers | 18 |
| Break 2 | 5 |
| Segment 5 — A cleaning pipeline and why it matters | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this deliberately dirty 12-row table at the top of the notebook. It has two missing ratings, one missing cost, one duplicate row, and one absurd cost (25000).

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

raw = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop", "Spice Route",
             "Burger Barn", "Idli Express", "Tandoor Tales", "Pizza Point", "Green Bowl",
             "Wok Express", "Cafe Mocha"],
    "city": ["Pune", "Pune", "Chennai", "Delhi", "Mumbai", "Delhi", "Chennai", "Mumbai",
             "Pune", "Bengaluru", "Delhi", "Mumbai"],
    "rating": [4.2, 3.9, 4.5, np.nan, 3.8, 3.6, 4.4, 4.1, 3.9, 4.3, np.nan, 4.0],
    "votes": [820, 410, 1250, 95, 310, 230, 780, 1520, 410, 640, 150, 520],
    "cost_for_two": [600, 500, 300, 150, 900, np.nan, 250, 1200, 500, 700, 350, 25000],
})
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Detecting Missing Values `(18 min)`

> Instructor note: Students saw `NaN` and `info()` in 5.2 and 6.1. Name that; today we act on it.

**Hook-in** `(30 sec)`

"In 6.1 you wrote an inspection report that said 'one cost is missing, one row is duplicated'. Today we turn that report into fixes, starting with finding every gap."

**Concept** `(4 min)`

Analogy: A teacher marking attendance finds three blanks in the register. Before deciding anything, she needs to know which students, how many, and whether the blanks follow a pattern.

**A missing value is a cell with no data, shown in Pandas as `NaN`, and `isna()` returns a True/False table that `sum()` and `mean()` turn into counts and percentages per column.**

Why it matters: Missing values silently shrink your sample, bias averages, and crash some calculations, so you must measure the gap first.

**Implementation / Demonstration** `(8 min)`

```python
print(raw.isna().sum())
print((raw.isna().mean() * 100).round(1))
print(raw[raw.isna().any(axis=1)][["name", "rating", "cost_for_two"]])
print(raw.shape, raw.dropna().shape)
```

Expected:
```
name            0
city            0
rating          2
votes           0
cost_for_two    1
dtype: int64
name             0.0
city             0.0
rating          16.7
votes            0.0
cost_for_two     8.3
dtype: float64
           name  rating  cost_for_two
3     Chai Stop     NaN         150.0
5   Burger Barn     3.6           NaN
10  Wok Express     NaN         350.0
(12, 5) (9, 5)
```

Say: "`isna()` gives a table of True/False; `sum()` counts the Trues per column. `any(axis=1)` asks 'does this row have at least one gap?', which lets us look at the damaged rows. And notice the last line: blindly dropping every row with a gap would cost us 3 of 12 rows, a quarter of our data."

**Key point**

**Measure before you fix: count missing values per column, as a number and as a percentage, and look at the affected rows.**

**Room check** `(30 sec)`

> **Ask:** "What does `df.isna().sum()` give you?"
>
> **Answer:** The number of missing values in each column.

**Student try** `(3 min)`

Print the names of restaurants that have a missing `rating`.

Success: Prints `Chai Stop` and `Wok Express`.

---

## SEGMENT 2 — Handling Missing Values: Drop or Fill `(18 min)`

**Hook-in** `(30 sec)`

"We found three damaged rows. Do we throw them away, or patch them? The answer is 'it depends', and today you learn what it depends on."

**Concept** `(4 min)`

Analogy: If three students miss an exam, the teacher can leave them out of the class average (drop) or give each of them the class median score (fill). Leaving them out loses information; filling invents some. Both are choices you must be able to defend.

**Dropping removes rows or columns with missing data, filling replaces `NaN` with a stand-in such as the median, a group median, or a label, and the right choice depends on how much is missing and how the column will be used.**

Why it matters: A bad fill (such as 0 for a cost) can distort results far more than the gap itself.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["Missing value found"] --> B{"Few rows, and column is critical?"}
    B -->|"yes"| C["Drop the rows"]
    B -->|"no"| D{"Numeric or category?"}
    D -->|"numeric"| E["Fill with median or group median"]
    D -->|"category"| F["Fill with Unknown or the mode"]
```

> **Say while pointing:** "Start at the top box. If few rows are affected and the column is essential, drop. Otherwise follow the arrows to a fill that suits the column type."

**Implementation / Demonstration** `(8 min)`

```python
print(raw.dropna(subset=["rating"]).shape)
print(raw["rating"].mean().round(3), raw["rating"].median())

f = raw.copy()
f["rating"] = f["rating"].fillna(f["rating"].median())
print(f.loc[[3, 10], "rating"].tolist())
f["cost_for_two"] = f["cost_for_two"].fillna(f["cost_for_two"].median())
print(f.loc[5, "cost_for_two"])
f["city"] = f["city"].fillna("Unknown")

g = raw.copy()
g["rating"] = g["rating"].fillna(g.groupby("city")["rating"].transform("median"))
print(g.loc[[3, 10], "rating"].tolist())

print(raw["cost_for_two"].fillna(0).mean().round(1), raw["cost_for_two"].mean().round(1), raw["cost_for_two"].median())
print(raw.dropna(subset=["rating", "cost_for_two"]).shape)
print(raw["rating"].ffill().tolist()[:5])
```

Expected:
```
(10, 5)
4.07 4.05
[4.05, 4.05]
500.0
[3.6, 3.6]
2537.5 2768.2 500.0
(9, 5)
[4.2, 3.9, 4.5, 4.5, 3.8]
```

Say: "`dropna(subset=[...])` drops rows only when those columns are missing, so we lose 2 rows, not 3. The median of ratings is 4.05, so both blanks became 4.05. The group version fills each city's gaps with that city's median: both are in Delhi, whose only known rating is 3.6. Look at the cost line: filling with 0 drags the mean to 2537.5, while the median fill is sensible. Never fill a numeric column with 0 unless zero truly means 'none'. And `ffill` copies the previous row's value forward, only appropriate for ordered data like time series. In our table it gave Chai Stop Dosa Corner's rating, which is meaningless."

Also worth knowing: A fill using the median is robust to outliers; the mean is not (we will see why in Segment 4).

**Key point**

**Drop when few rows are affected, fill with the median or a group median for numbers, and always be able to state why.**

**Room check** `(30 sec)`

> **Ask:** "Why is filling a missing `cost_for_two` with 0 a bad idea?"
>
> **Answer:** Zero is a real, wrong value; it pulls averages down and makes the restaurant look free.

**Student try** `(3 min)`

Create `x = raw.copy()`, fill the missing `cost_for_two` with its **mean**, and print the filled value for Burger Barn.

Success: Prints about `2768.2`, and students should notice it is far above any normal cost, preparing the outlier discussion.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the second type of dirt in your report, rows that appear twice, and why they quietly inflate every count."

---

## SEGMENT 3 — Finding and Removing Duplicates `(18 min)`

**Hook-in** `(30 sec)`

"In 6.1 `describe(include='all')` told us 12 names but only 11 unique ones. Now we find the repeated row and decide what 'duplicate' means."

**Concept** `(4 min)`

Analogy: A guest list accidentally contains the same person twice. Counting seats from that list overstates attendance. Duplicate rows do the same to counts, sums, and averages.

**A duplicate row repeats the values of another row, `duplicated()` marks the repeats, and `drop_duplicates()` removes them, either across all columns or by a chosen subset of columns that defines a record's identity.**

Why it matters: Duplicates double-count revenue, votes, and customers.

**Implementation / Demonstration** `(8 min)`

```python
print(raw.duplicated().sum())
print(raw[raw.duplicated(keep=False)])
print(raw.drop_duplicates().shape)
print(raw.duplicated(subset=["name", "city"]).sum())
print(raw.drop_duplicates(subset=["name"], keep="last").shape)

dd = raw.drop_duplicates().reset_index(drop=True)
print(dd.index.tolist()[-3:], dd.shape)
print(raw["name"].duplicated().sum(), raw["city"].nunique())
```

Expected:
```
1
          name  city  rating  votes  cost_for_two
1  Pizza Point  Pune     3.9    410         500.0
8  Pizza Point  Pune     3.9    410         500.0
(11, 5)
1
(11, 5)
[8, 9, 10] (11, 5)
1 5
```

Say: "`duplicated()` marks the second and later copies; `keep=False` shows all copies so you can compare them. The default `drop_duplicates()` keeps the first. The `subset` argument defines identity: here a restaurant is the same if name and city match. Be careful with subsets: two real branches with the same name in different cities are not duplicates. After dropping, `reset_index(drop=True)` tidies the labels."

**Key point**

**Decide what makes two rows "the same record", then use `drop_duplicates` with that subset.**

**Room check** `(30 sec)`

> **Ask:** "Two rows have the same restaurant name but different cities. Are they duplicates?"
>
> **Answer:** Not if identity is name plus city; they are probably two branches, so use `subset=["name", "city"]`.

**Student try** `(3 min)`

Count how many rows would be removed by `drop_duplicates()` on `raw`, then print the shape after removal.

Success: Prints `1` and `(11, 5)`.

---

## SEGMENT 4 — Detecting and Treating Outliers `(18 min)`

**Hook-in** `(30 sec)`

"One more thing in the table looks off: a cafe whose cost for two is 25000. Missing values and duplicates are blanks and repeats; outliers are values that exist but do not belong."

**Concept** `(4 min)`

Analogy: In a class where everyone's height is between 140 and 180 cm, a recorded height of 1,800 cm is almost certainly a typing error. An outlier rule is a way to flag that automatically instead of by eye.

**An outlier is a value far from the rest, and the IQR rule flags values below Q1 minus 1.5 times the IQR or above Q3 plus 1.5 times the IQR, where IQR is the gap between the 25th and 75th percentiles.**

Why it matters: One outlier can ruin a mean, but the IQR rule is simple, robust, and easy to defend to a manager.

**Implementation / Demonstration** `(8 min)`

```python
c = raw["cost_for_two"]
print(c.describe().round(1))

q1, q3 = c.quantile(0.25), c.quantile(0.75)
iqr = q3 - q1
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(q1, q3, iqr, lo, hi)
print(raw[(c < lo) | (c > hi)][["name", "cost_for_two"]])

z = (c - c.mean()) / c.std()
print(z.round(2).tolist())
print(raw[z.abs() > 3].shape[0], raw[z.abs() > 2].shape[0])

print("with:", c.mean().round(1), "without:", c[c <= hi].mean().round(1))
cl = raw.copy()
cl["cost_capped"] = cl["cost_for_two"].clip(upper=hi)
print(cl.loc[11, "cost_capped"])
print(raw["cost_for_two"].median(), c[(c >= lo) & (c <= hi)].median())
```

Expected:
```
count       11.0
mean      2768.2
std       7379.7
min        150.0
25%        325.0
50%        500.0
75%        800.0
max      25000.0
Name: cost_for_two, dtype: float64
325.0 800.0 475.0 -387.5 1512.5
          name  cost_for_two
11  Cafe Mocha         25000.0
[-0.29, -0.31, -0.33, -0.35, -0.25, nan, -0.34, -0.21, -0.31, -0.28, -0.33, 3.01]
1 1
with: 2768.2 without: 545.0
1512.5
500.0 500.0
```

Say: "`describe` already hinted at it: max 25000 versus a median of 500. With Q1 = 325 and Q3 = 800, the IQR is 475, so the upper fence is 1512.5, and only Cafe Mocha is beyond it. The z-score approach asks 'how many standard deviations from the mean?'; Cafe Mocha is 3.01, but the outlier itself inflated the standard deviation, which is why z-scores are weaker on tiny samples. The mean with the outlier is 2768 and without it is 545, a fivefold gap, while the median barely moves, 500 both ways. Treatment options: remove the row, cap it at the fence with `clip`, or investigate it. A flagged value is a question to ask, not automatically an error."

**Key point**

**Flag outliers with the IQR rule, then decide to remove, cap, or investigate, and never delete without a reason.**

**Room check** `(30 sec)`

> **Ask:** "Why is the median barely affected by the outlier while the mean is not?"
>
> **Answer:** The median depends only on the middle position, not on how extreme the largest value is; the mean adds every value, so one huge number drags it.

**Student try** `(3 min)`

Using `votes`, compute the IQR fences and print any restaurants flagged as outliers.

Success: Prints an empty result. Q1 is 290, Q3 is 790, so the fences are -460 and 1540, and the largest value (Tandoor Tales, 1520) sits just inside.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break we chain all four fixes into one cleaning recipe and compare results before and after, to prove cleaning matters."

---

## SEGMENT 5 — A Cleaning Pipeline and Why It Matters `(18 min)`

**Hook-in** `(30 sec)`

"We now have four tools: detect gaps, fill or drop, remove duplicates, treat outliers. The order and the proof are what make them a pipeline."

**Concept** `(4 min)`

Analogy: Washing a car goes in order: rinse the mud, soap, rinse the soap, then dry. Doing the steps out of order leaves streaks. Cleaning data also has a sensible order: remove duplicates first, then handle missing values, then outliers.

**A cleaning pipeline applies the steps in a stated order, records how many rows each step changes, and checks the final table for leftover gaps and duplicates.**

Why it matters: Analysis on unclean data gives confident-looking but wrong numbers, and a documented pipeline lets someone else reproduce and trust your work.

**Implementation / Demonstration** `(8 min)`

```python
cl = raw.drop_duplicates().copy()

cl["rating"] = cl["rating"].fillna(cl["rating"].median())
cl["cost_for_two"] = cl["cost_for_two"].fillna(cl["cost_for_two"].median())

cc = cl["cost_for_two"]
q1, q3 = cc.quantile(0.25), cc.quantile(0.75)
hi = q3 + 1.5 * (q3 - q1)
cl = cl[cl["cost_for_two"] <= hi]

print(raw.shape, cl.shape)
print(cl.isna().sum().sum(), cl.duplicated().sum())
print(cl["cost_for_two"].max(), cl["rating"].mean().round(2))
print(raw["rating"].mean().round(2), raw["cost_for_two"].mean().round(0), cl["cost_for_two"].mean().round(0))
```

Expected:
```
(12, 5) (10, 5)
0 0
1200.0 4.1
4.07 2768.0 550.0
```

Say: "We went from 12 rows to 10: one duplicate and one outlier removed, with the three gaps filled rather than dropped. Verification: zero missing values and zero duplicates remain. The proof: the average cost before cleaning was 2768, after cleaning 550. A manager who read 2768 would conclude restaurants are wildly expensive; the cleaned number tells the truth. That is why cleaning comes before analysis."

**Key point**

**Clean in order (duplicates, gaps, outliers), verify the result, and show how cleaning changed the answer.**

**Room check** `(30 sec)`

> **Ask:** "Why remove duplicates before computing the median used for filling?"
>
> **Answer:** A duplicate row would count twice in the median and slightly bias the fill value.

**Student try** `(3 min)`

Write the pipeline as a function `clean(raw)` that returns the cleaned table, and call it.

Success: `clean(raw).shape` is `(10, 5)`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Comparing to NaN with `==`

**Wrong:**
```python
raw[raw["rating"] == np.nan]
```

**Right:**
```python
raw[raw["rating"].isna()]
```

**Why it matters:** `NaN == NaN` is `False`, so the wrong version returns zero rows and you conclude nothing is missing.

### Mistake 2: Forgetting that `dropna` returns a new table

**Wrong:**
```python
x = raw.copy()
x.dropna()
print(x.shape)   # (12, 5): unchanged
```

**Right:**
```python
x = x.dropna()
```

**Why it matters:** Without assigning the result, nothing changes and the later analysis still contains the gaps.

### Mistake 3: Filling a numeric column with zero

**Wrong:**
```python
raw["cost_for_two"].fillna(0)
```

**Right:**
```python
raw["cost_for_two"].fillna(raw["cost_for_two"].median())
```

**Why it matters:** The wrong fill creates fake free restaurants and drags the mean from 2768 to 2537 for no real reason.

### Mistake 4: Deleting outliers without looking at them

**Wrong:**
```python
df = df[df["cost_for_two"] < 2000]
```

**Right:**
```python
print(df[df["cost_for_two"] >= 2000])   # inspect first, then decide
```

**Why it matters:** A high value could be a real luxury restaurant; deleting it unseen biases the result and hides a finding.

### Mistake 5: Removing duplicates on the wrong columns

**Wrong:**
```python
raw.drop_duplicates(subset=["name"])
```

**Right:**
```python
raw.drop_duplicates(subset=["name", "city"])
```

**Why it matters:** Two real branches with the same name would be merged, losing legitimate rows.

**Live room check:**

> **Ask:** "`raw[raw['rating'] == np.nan]` returns 0 rows but `info()` shows 2 missing ratings. Why?"
>
> **Answer:** NaN never equals anything, even itself; use `isna()`.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Detect missing values in a DataFrame | `isna().sum()` counts gaps per column and `isna().mean()` gives the share; look at the affected rows. |
| Handle missing values by dropping or filling, and choose sensibly | Drop when few rows and the column is critical; fill numbers with the median or group median; never fill costs with 0. |
| Find and remove duplicate rows | `duplicated()` finds them, `drop_duplicates(subset=...)` removes them, and the subset defines identity. |
| Explain why cleaning matters before analysis | Dirty data changes answers: the average cost fell from 2768 to 550 after cleaning. |
| Detect and treat outliers with simple, defensible rules | The IQR rule flags values outside Q1 minus 1.5 IQR and Q3 plus 1.5 IQR; then remove, cap, or investigate. |

Quick fire (2 min, cold-call): "How do you count missing values? Why not `== np.nan`? What does the subset in `drop_duplicates` mean? What is the upper IQR fence?"

**Path forward:**
Cleaning Data II: Type Conversions and Tidying — The gaps, repeats, and extreme values are handled. Next, we fix the columns themselves: converting text to numbers and dates, cleaning inconsistent text, and renaming and reorganising columns so a messy dataset is ready for analysis.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Segment 2's Student try is deliberately a lead-in to outliers: filling with the mean is dragged up by the 25000. Let students discover it themselves.
- Stress that every cleaning choice is a decision that should be written down.
- Outputs were generated with Pandas 3.x and NumPy 2.x; fill results and statistics are the same in older versions.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] The setup DataFrame `raw` pasted at the top of the notebook

### Timing Contingencies

- Running short: Skip `ffill`, the group-median fill, and the z-score line.
- Running ahead: Discuss when to keep an outlier (a genuine premium restaurant) and when to cap it.

### Answer Key

- S1 Student try: `print(raw[raw["rating"].isna()]["name"].tolist())` gives `['Chai Stop', 'Wok Express']`.
- S2 Student try: `x["cost_for_two"] = x["cost_for_two"].fillna(x["cost_for_two"].mean()); print(x.loc[5, "cost_for_two"])` gives about 2768.2.
- S3 Student try: `print(raw.duplicated().sum(), raw.drop_duplicates().shape)` gives `1 (11, 5)`.
- S4 Student try: compute `q1, q3` of `raw["votes"]`, then `hi = q3 + 1.5 * (q3 - q1)`; Q1 = 290, Q3 = 790, upper fence = 1540, so no restaurant is flagged (the largest is 1520).
- S5 Student try: wrap the Segment 5 steps in `def clean(raw): ... return cl`; `clean(raw).shape` is `(10, 5)`.

### Glossary

- **NaN:** Pandas' marker for a missing value.
- **dropna / fillna:** Remove or replace missing values.
- **Median:** The middle value; unaffected by extreme values.
- **Duplicate row:** A row repeating the values of another.
- **Quartile / IQR:** Quartiles split sorted data in four; IQR is Q3 minus Q1.
- **Outlier:** A value far from the rest of the data.
- **Winsorising / capping:** Replacing extreme values with a fence value (`clip`).
