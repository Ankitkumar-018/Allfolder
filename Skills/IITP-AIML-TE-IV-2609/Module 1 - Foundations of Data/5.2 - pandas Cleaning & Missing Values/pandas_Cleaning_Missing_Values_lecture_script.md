# Instructor Reference: Session 5.2 — pandas Cleaning & Missing Values

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, NumPy, pandas, `orders.csv` | Prior: NumPy Arrays & pandas DataFrames | Next: pandas Merging, Grouping & SQL | Visual load: Medium

**Goal:** Get students to find missing values, including those disguised as placeholders, and to decide between dropping and filling with a stated reason.

**Student profile:** Can load `orders.csv` into a DataFrame, inspect it, and filter with a boolean mask, and noticed in 5.1 that `rating` has gaps and `delivery_min` has a suspicious maximum of 999.

**Key outcome:** By the end, every student can measure missingness per column, convert sentinel values to `NaN`, drop rows while reporting the loss, and fill with the mean or median while explaining the choice and its side effect.

| Block | Minutes |
|---|---|
| Segment 1 — Finding missing values and measuring how much is absent | 18 |
| Segment 2 — Disguised missing values: 999, NA, unknown, and blanks | 18 |
| Break 1 | 5 |
| Segment 3 — Dropping rows or columns and reporting the loss | 18 |
| Segment 4 — Filling with the mean or the median | 18 |
| Break 2 | 5 |
| Segment 5 — How mean filling narrows the spread | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv` into the working folder. Paste this at the top of the notebook. Outputs were produced with pandas 3.x.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("orders.csv")
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Finding Missing Values and Measuring How Much Is Absent `(18 min)`

> Instructor note: Loading, `info()`, and boolean masks were taught in 5.1. Name them; today we act on what they showed.

**Hook-in** `(30 sec)`

"In 5.1 `info()` said `rating` had 20 of 24 values. A model trained on this table will learn from those gaps whether you notice them or not, so first we measure them."

**Concept** `(4 min)`

Analogy: Before repairing a road, the engineer walks it and counts potholes per kilometre. Counting missing values per column is that survey.

**A missing value is a cell with no data, shown in pandas as `NaN`; `isna()` marks each missing cell, and `sum()` or `mean()` on it gives the count or the share of missing values per column.**

Why it matters: How much is missing, and where, decides whether you can drop it, fill it, or must go back to the source.

**Implementation / Demonstration** `(8 min)`

```python
print(df.isna().sum())
print((df.isna().mean() * 100).round(1))
print(df[df.isna().any(axis=1)][["order_id", "delivery_min", "rating"]])

raw = pd.read_csv("orders.csv", keep_default_na=False, dtype=str)
print(raw["rating"].unique().tolist())
print(raw["delivery_min"].unique().tolist())
print((raw["rating"] == "").sum(), (raw["rating"] == "NA").sum(), (raw["delivery_min"] == "").sum())
print(raw["rating"].value_counts().to_dict())
```

Expected:
```
order_id         0
restaurant_id    0
customer_id      0
item_count       0
amount           0
delivery_min     1
rating           4
order_date       0
status           0
dtype: int64
order_id          0.0
restaurant_id     0.0
customer_id       0.0
item_count        0.0
amount            0.0
delivery_min      4.2
rating           16.7
order_date        0.0
status            0.0
dtype: float64
    order_id  delivery_min  rating
6       1007          38.0     NaN
8       1009          18.0     NaN
14      1015           NaN     4.0
15      1016          48.0     NaN
22      1023          50.0     NaN
['5', '4', '3', 'NA', '', '2']
['32', '45', '28', '22', '55', '999', '38', '30', '18', '60', '35', '40', '52', '25', '', '48', '70', '27', '41', '20', '33', '50', '29']
2 2 1
{'4': 10, '5': 6, '3': 3, 'NA': 2, '': 2, '2': 1}
```

Say: "`isna().sum()` counts per column: 4 ratings and 1 delivery time. As a share, 16.7% of ratings are missing, which is a lot. `any(axis=1)` finds the rows with at least one gap: five orders. Now the revealing part. We reloaded with `keep_default_na=False` and `dtype=str` to see what the file really contains: the missing ratings are written two different ways, the text `NA` (2 times) and an empty cell (2 times). By default `read_csv` turns both into `NaN` for us, which is why 5.1 showed 4 missing. But look at `delivery_min`: a `999` is sitting in there, and pandas cannot know that it means 'unknown'."

**Key point**

**Measure missingness first: count and share per column, and look at the affected rows.**

**Room check** `(30 sec)`

> **Ask:** "`isna().mean()` shows 16.7 for `rating`. What does that number mean?"
>
> **Answer:** 16.7% of the rating values are missing (4 of 24).

**Student try** `(3 min)`

Count the missing values in `rating` and `delivery_min`, and print the `order_id` of the order missing its delivery time.

Success: Prints `4` and `1`, and order `1015`.

---

## SEGMENT 2 — Disguised Missing Values: 999, NA, unknown, and Blanks `(18 min)`

**Hook-in** `(30 sec)`

"A real missing value announces itself as `NaN`. The dangerous ones look like data: a `999` minute delivery, the word `unknown`, a space. Nothing flags them, so we have to hunt."

**Concept** `(4 min)`

Analogy: A form with a box for age where someone who does not want to answer writes 999 or "n/a". The box is full, so it looks answered, but the answer is a placeholder, not an age.

**A sentinel is a placeholder value such as 999, `NA`, `unknown`, or an empty string that stands for "missing"; it must be converted to `NaN` before any statistic is computed, or it will distort results.**

Why it matters: A single 999 in a column of minutes turns a typical delivery of 38 minutes into an average of 122.

**Implementation / Demonstration** `(8 min)`

```python
print(df["delivery_min"].describe().round(1))
print((df["delivery_min"] == 999).sum(), df["delivery_min"].sort_values().tail(4).tolist())

d = df.copy()
d["delivery_min"] = d["delivery_min"].replace(999, np.nan)
print(d["delivery_min"].isna().sum())
print(d["delivery_min"].describe().round(1))
print(df["delivery_min"].mean().round(1), d["delivery_min"].mean().round(1))

r2 = pd.read_csv("orders.csv", na_values=["NA", "unknown", "", 999])
print(r2["delivery_min"].isna().sum(), r2["rating"].isna().sum())

x = pd.Series(["5", "NA", "unknown", "4"]).replace(["NA", "unknown"], np.nan)
print(x.tolist())
print(pd.to_numeric(x).tolist())
print(d.isna().sum().to_dict())
```

Expected:
```
count     23.0
mean     121.6
std      277.2
min       18.0
25%       28.5
50%       38.0
75%       51.0
max      999.0
Name: delivery_min, dtype: float64
2 [70.0, 999.0, 999.0, nan]
3
count    21.0
mean     38.0
std      13.9
min      18.0
25%      28.0
50%      35.0
75%      48.0
max      70.0
Name: delivery_min, dtype: float64
121.6 38.0
3 4
['5', nan, nan, '4']
[5.0, nan, nan, 4.0]
{'order_id': 0, 'restaurant_id': 0, 'customer_id': 0, 'item_count': 0, 'amount': 0, 'delivery_min': 3, 'rating': 4, 'order_date': 0, 'status': 0}
```

Say: "The clues are in `describe()`: the mean is 121.6 but the median is 38, and the maximum is 999 while 75% of the values are below 51. Two rows hold exactly 999, and the next biggest value is 70. We replaced 999 with `NaN`, so the missing count rose from 1 to 3 and the mean fell from 121.6 to 38.0, a drop of 83 minutes caused by two placeholder values. The better habit is to name the placeholders at load time: `na_values=['NA', 'unknown', '', 999]` does it in one step. Be careful, though: `999` is only a placeholder in this column. In `amount`, a value of 999 could be a real price. Decide per column. The last lines show text placeholders: `replace` turns `NA` and `unknown` into `NaN`, and then `pd.to_numeric` can convert the column to numbers."

**Key point**

**Hunt for sentinels with `describe()` and `value_counts()`, then convert them to `NaN` column by column.**

**Room check** `(30 sec)`

> **Ask:** "The mean delivery time is 121 minutes but the median is 38. What do you suspect?"
>
> **Answer:** A placeholder or extreme value, such as 999, is dragging the mean up.

**Student try** `(3 min)`

Replace `999` in `delivery_min` with `NaN` in a copy, and print how many values were replaced and the new mean.

Success: Prints `2` replaced (missing count goes from 1 to 3) and a new mean of `38.0`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: now that every gap is a real `NaN`, we must decide what to do about each one, starting with the simplest option, dropping."

---

## SEGMENT 3 — Dropping Rows or Columns and Reporting the Loss `(18 min)`

**Hook-in** `(30 sec)`

"We now have 4 missing ratings and 3 missing delivery times. The quickest fix is to delete the damaged rows, but that costs data, so we count the cost out loud."

**Concept** `(4 min)`

Analogy: If three students miss an exam, the teacher can leave them out of the class average. That is quick, but the average now describes only the students who sat the exam, and the class is smaller.

**`dropna()` removes rows (or columns) that contain missing values, `subset` limits the check to chosen columns, and the number of rows lost must be reported, because it changes the sample you analyse.**

Why it matters: Dropping can shrink the data a lot and can bias it if the missing rows differ from the rest.

**Implementation / Demonstration** `(8 min)`

```python
d = df.copy()
d["delivery_min"] = d["delivery_min"].replace(999, np.nan)

print(d.shape, d.dropna().shape)
loss = len(d) - len(d.dropna())
print(loss, round(100 * loss / len(d), 1))

print(d.dropna(subset=["rating"]).shape, d.dropna(subset=["delivery_min"]).shape)
print(d.dropna(subset=["delivery_min", "rating"]).shape)
print(d.dropna(axis=1).columns.tolist())
print(d.dropna(thresh=9).shape, d.dropna(thresh=8).shape)
print(d.isna().sum(axis=1).value_counts().sort_index().to_dict())

c = d.dropna()
print(c["amount"].mean().round(1), d["amount"].mean().round(1), len(c))
print(d["status"].value_counts().to_dict(), c["status"].value_counts().to_dict())
print(d[d.isna().any(axis=1)]["status"].value_counts().to_dict())
```

Expected:
```
(24, 9) (17, 9)
7 29.2
(20, 9) (21, 9)
(17, 9)
['order_id', 'restaurant_id', 'customer_id', 'item_count', 'amount', 'order_date', 'status']
(17, 9) (24, 9)
{0: 17, 1: 7}
624.1 568.3 17
{'delivered': 22, 'cancelled': 2} {'delivered': 15, 'cancelled': 2}
{'delivered': 7}
```

Say: "`d.dropna()` takes the table from 24 rows to 17: we lose 7 rows, 29.2% of our data, to save a few cells. That is a big price, and always worth saying out loud. `subset` narrows the rule: dropping only rows missing a rating loses 4 rows, only rows missing delivery time loses 3. `dropna(axis=1)` drops whole columns that have any gap, here `delivery_min` and `rating`, and we would lose two useful columns, so it is rarely the right call. `thresh=9` keeps rows with at least 9 non-missing values. Now look at what dropping did to the data: the average amount moved from 568.3 to 624.1, because the dropped rows were not a random sample. We can see who they were: all seven dropped orders were delivered ones, so the table now over-represents cancelled orders, 2 of 17 instead of 2 of 24."

**Key point**

**Report the rows and share lost when you drop, and check whether the dropped rows differ from the rest.**

**Room check** `(30 sec)`

> **Ask:** "`dropna()` takes a 24-row table to 17 rows. How would you state the cost?"
>
> **Answer:** "We lost 7 rows, 29.2% of the data."

**Student try** `(3 min)`

Drop only the rows with a missing `rating` and print the row count before, after, and the percentage lost.

Success: Prints 24, 20, and `16.7`.

---

## SEGMENT 4 — Filling with the Mean or the Median `(18 min)`

**Hook-in** `(30 sec)`

"Dropping loses data. The alternative is to fill each gap with a sensible stand-in. The usual choices are the column's mean or its median, and the choice matters."

**Concept** `(4 min)`

Analogy: A teacher who must give a missing student a mark picks either the class average (mean) or the middle student's mark (median). If one student scored absurdly high, the average gets dragged up and no longer represents a typical student; the middle mark does.

**Imputation fills missing numbers with a stand-in; the mean uses the total divided by the count and is pulled by extreme values, while the median is the middle value and ignores them, so a skewed column or one with extreme values should use the median.**

Why it matters: A fill value that is not typical silently changes every later statistic.

**Implementation / Demonstration** `(8 min)`

```python
d = df.copy()
d["delivery_min"] = d["delivery_min"].replace(999, np.nan)

print(d["delivery_min"].mean().round(2), d["delivery_min"].median())
print(d["rating"].mean(), d["rating"].median())
print(d["amount"].mean().round(1), d["amount"].median())
print(d["amount"].skew().round(2), d["delivery_min"].skew().round(2), d["rating"].skew().round(2))

f = d.copy()
f["delivery_min"] = f["delivery_min"].fillna(f["delivery_min"].median())
f["rating"] = f["rating"].fillna(f["rating"].median())
print(f.isna().sum().sum())
print(f.loc[f["order_id"].isin([1006, 1007, 1015]), ["order_id", "delivery_min", "rating"]].values.tolist())

print(df["delivery_min"].mean().round(2), "<- mean if 999 were never removed")

print(d.groupby("restaurant_id")["delivery_min"].median().to_dict())
h = d.copy()
h["delivery_min"] = h["delivery_min"].fillna(h.groupby("restaurant_id")["delivery_min"].transform("median"))
print(h["delivery_min"].isna().sum())
print(h.loc[h["order_id"].isin([1006, 1015, 1018]), ["order_id", "delivery_min"]].values.tolist())
```

Expected:
```
38.0 35.0
4.05 4.0
568.3 410.0
2.32 0.61 -0.72
0
[[1006.0, 35.0, 4.0], [1007.0, 38.0, 4.0], [1015.0, 35.0, 4.0]]
121.57 <- mean if 999 were never removed
{'R1': 34.0, 'R2': 43.0, 'R3': 28.0, 'R4': 20.0, 'R5': 52.5, 'R9': 40.0}
0
[[1006.0, 34.0], [1015.0, 20.0], [1018.0, 40.0]]
```

Say: "Compare mean and median per column. For `amount` the mean is 568 but the median is 410, and its skew is 2.32: a strongly right-skewed column with a few huge orders, a clear case for the median. Skew near zero, like `delivery_min` at 0.61 after removing the 999s, means the mean and median are close, so either works; the median is still the safe default. `rating` has a mild skew of -0.72, mean 4.05 versus median 4.0. We filled the gaps with medians: 35 minutes and a rating of 4, and `isna().sum().sum()` is now 0. Notice the cost of skipping Segment 2: if the 999s had stayed, the mean fill value would have been 121.57 minutes, absurd for a typical delivery. Last, a smarter fill: each restaurant's own median, using `groupby` and `transform`, so order 1015 from the cafe gets 20 minutes, not the global 35."

**Key point**

**Use the median to fill skewed columns or columns with extreme values, and clean sentinels first.**

**Room check** `(30 sec)`

> **Ask:** "A column of order amounts has a mean of 568 and a median of 410. Which do you use to fill gaps, and why?"
>
> **Answer:** The median, because a few very large orders pull the mean up and make it unrepresentative.

**Student try** `(3 min)`

Fill the missing `rating` values with the median and print the number of remaining missing values and the filled value.

Success: Prints `0` missing and a filled value of `4.0`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: filling has a hidden cost. It is not wrong, but you should know what it does to the data's spread."

---

## SEGMENT 5 — How Mean Filling Narrows the Spread `(18 min)`

**Hook-in** `(30 sec)`

"Filling with the mean keeps the average unchanged, so it feels harmless. But watch what happens to the spread of the data."

**Concept** `(4 min)`

Analogy: A class where some students are absent and you give each of them exactly the class average mark. The class average stays the same, but now several students sit exactly at the middle, and the marks look more bunched together than reality.

**Mean imputation leaves the mean unchanged but adds many identical values at the centre, so the standard deviation and variance shrink and the distribution looks narrower than the truth.**

Why it matters: A model or a chart built on the filled column underestimates how much the real values vary.

**Implementation / Demonstration** `(8 min)`

```python
d = df.copy()
d["delivery_min"] = d["delivery_min"].replace(999, np.nan)

base = d["delivery_min"]
mi = base.fillna(base.mean())
md = base.fillna(base.median())
print(round(base.std(), 2), round(mi.std(), 2), round(md.std(), 2))
print(round(base.mean(), 2), round(mi.mean(), 2), round(md.mean(), 2))
print((mi == base.mean()).sum(), (md == base.median()).sum())

rb = d["rating"]
rm = rb.fillna(rb.mean())
print(round(rb.std(), 3), round(rm.std(), 3), rb.count(), rm.count(), (rm == rb.mean()).sum())
print(round(rb.var(), 3), round(rm.var(), 3))
print(rb.value_counts().sort_index().to_dict())
print(rm.round(2).value_counts().sort_index().to_dict())
print(base.quantile([0.25, 0.75]).tolist(), mi.quantile([0.25, 0.75]).tolist())
print("missing share:", round(d["rating"].isna().mean() * 100, 1))
```

Expected:
```
13.94 12.99 13.03
38.0 38.0 37.62
4 4
0.826 0.75 20 24 4
0.682 0.563
{2.0: 1, 3.0: 3, 4.0: 10, 5.0: 6}
{2.0: 1, 3.0: 3, 4.0: 10, 4.05: 4, 5.0: 6}
[28.0, 48.0] [28.75, 45.75]
missing share: 16.7
```

Say: "Start with delivery time. The mean stays 38.0 after mean filling, but the standard deviation falls from 13.94 to 12.99. Ratings show it more clearly: the standard deviation drops from 0.826 to 0.75 and the variance from 0.682 to 0.563, about 17% smaller, which is the same share as the missing data. The value counts explain why: four new rows all sit at exactly 4.05, a rating nobody can give, in a column that only holds whole numbers. The middle half of the data, the 25th to 75th percentile, also tightens from 28 to 48 into 28.75 to 45.75. So mean filling is not free: the more you fill, the more the column's variation shrinks. Median filling distorts similarly, and it moves the mean slightly, 37.62. When a big share is missing, such as 16.7% here, consider whether to fill at all, or to fill and add an indicator column that records which rows were filled."

**Key point**

**Mean filling keeps the mean but shrinks the spread, and the more you fill, the narrower the data looks.**

**Room check** `(30 sec)`

> **Ask:** "After mean-filling, the average rating is unchanged but the standard deviation dropped. Why?"
>
> **Answer:** The filled rows all sit exactly at the mean, so the data is bunched closer to the centre than the real values were.

**Student try** `(3 min)`

Compute the standard deviation of `rating` before filling and after mean-filling, and print both rounded to 2 places.

Success: Prints `0.83` and `0.75`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Not assigning the result of dropna or fillna

**Wrong:**
```python
d.dropna()
d["rating"].fillna(0)
```

**Right:**
```python
d = d.dropna()
d["rating"] = d["rating"].fillna(d["rating"].median())
```

**Why it matters:** Both return a new object and leave `d` unchanged, so the gaps are still there.

### Mistake 2: Filling a rating with zero

**Wrong:**
```python
d["rating"].fillna(0).mean()   # 3.375
```

**Right:**
```python
d["rating"].fillna(d["rating"].median()).mean()
```

**Why it matters:** Zero is a real, impossible rating, and it pulls the average from 4.05 down to 3.375.

### Mistake 3: Leaving sentinels in place

**Wrong:**
```python
df["delivery_min"].mean()   # 121.6
```

**Right:**
```python
df["delivery_min"].replace(999, np.nan).mean()   # 38.0
```

**Why it matters:** Two 999 values nearly quadruple the average delivery time.

### Mistake 4: Dropping without reporting the loss

**Wrong:**
```python
d = d.dropna()
```

**Right:**
```python
before = len(d)
d = d.dropna()
print(before - len(d), "rows lost")
```

**Why it matters:** Silently losing 29% of the rows changes the conclusions, and the reader cannot see it.

### Mistake 5: Using `== np.nan` to find missing values

**Wrong:**
```python
d[d["rating"] == np.nan]
```

**Right:**
```python
d[d["rating"].isna()]
```

**Why it matters:** `NaN` is never equal to anything, so the wrong version returns zero rows.

**Live room check:**

> **Ask:** "You ran `d.fillna(d.median(numeric_only=True))` but `d.isna().sum()` still shows the gaps. What did you forget?"
>
> **Answer:** To assign the result: `d = d.fillna(...)`, because `fillna` returns a new DataFrame.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Identify missing values disguised as sentinels such as 999, 'NA', 'unknown' or an empty string | Hunt with `describe()` and `value_counts()`, then convert placeholders to `NaN` per column (`replace` or `na_values`). |
| Remove rows or columns with missing values, reporting the row loss caused | `dropna()` removes rows; `subset` narrows the check; always report rows and percentage lost. |
| Impute missing numeric values using the column mean or median | `fillna(df[col].mean())` or `fillna(df[col].median())`, assigned back to the column. |
| Select between mean and median imputation, justifying by the column's skew and extreme values | Skewed columns or columns with extreme values use the median, because the mean is pulled by outliers. |
| Diagnose the distribution distortion introduced by mean imputation | The mean is unchanged but the standard deviation and variance shrink, and many rows share one value. |

Quick fire (2 min, cold-call): "Which function counts missing values? What is a sentinel? Which fill suits a skewed column? What happens to the standard deviation after mean filling?"

**Path forward:**
pandas Merging, Grouping & SQL — The orders table is now clean, but restaurant details still sit in a separate file, and the questions are the ones 3.2 and 4.1 answered in SQL. Next, we merge, group, and aggregate in pandas, and map every SQL clause to its pandas twin.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The `999` sentinel and the `NA` ratings were planted in `make_data.py` so that students discover them in `describe()` and `value_counts()`. Do not tell them where the placeholders are before Segment 2.
- Stress that `999` is a placeholder only in `delivery_min`; the same number could be a real value elsewhere. The decision is per column, and must be justified.
- Keep the cost-of-dropping figures on screen: 7 rows lost (29.2%) for `dropna()`, and 4 rows (16.7%) for dropping only missing ratings.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install numpy pandas`
- [ ] `orders.csv` in the working folder

### Timing Contingencies

- Running short: Skip `thresh`, `dropna(axis=1)`, and the per-restaurant median fill.
- Running ahead: Add an indicator column `rating_was_missing = d["rating"].isna()` and discuss why it preserves information.

### Answer Key

- S1 Student try: `df["rating"].isna().sum()` is `4`; `df["delivery_min"].isna().sum()` is `1`; `df[df["delivery_min"].isna()]["order_id"]` is `1015`.
- S2 Student try: `n = (df["delivery_min"] == 999).sum()`; `c = df.copy(); c["delivery_min"] = c["delivery_min"].replace(999, np.nan)`; `c["delivery_min"].mean()` is `38.0`.
- S3 Student try: `before = len(df); after = len(df.dropna(subset=["rating"])); print(before, after, round(100 * (before - after) / before, 1))` prints `24 20 16.7`.
- S4 Student try: `d["rating"] = d["rating"].fillna(d["rating"].median())`; `d["rating"].isna().sum()` is `0`, and the filled value is `4.0`.
- S5 Student try: `round(d["rating"].std(), 2)` is `0.83`; after `fillna(d["rating"].mean())` it is `0.75`.

### Glossary

- **NaN:** pandas' marker for a missing value.
- **Sentinel:** A placeholder value (999, `NA`, `unknown`) standing for "missing".
- **Imputation:** Filling missing values with a stand-in.
- **Skew:** How lopsided a distribution is; large positive skew means a long right tail.
- **Standard deviation / variance:** Measures of how spread out values are.
- **Indicator column:** A True/False column recording which rows were imputed.
