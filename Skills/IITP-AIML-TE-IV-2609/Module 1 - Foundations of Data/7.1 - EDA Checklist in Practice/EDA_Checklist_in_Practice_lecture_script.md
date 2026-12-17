# Instructor Reference: Session 7.1 — EDA Checklist in Practice

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, pandas, NumPy, matplotlib, `orders.csv` | Prior: Data Visualisation & Chart Storytelling | Next: APIs, JSON & Data Ethics | Visual load: High

**Goal:** Get students to explore a new table the same way every time, with a repeatable exploratory data analysis (EDA) checklist, instead of making charts one at a time.

**Student profile:** Can load, clean, merge, group, and chart the orders data, and knows the mean, median, and standard deviation, but explores each dataset in an ad-hoc order and misses things.

**Key outcome:** By the end, every student can state the grain of a dataset, profile every column, read a histogram's shape, compute IQR outlier fences, read a correlation matrix against a target, and wrap the steps in a reusable checklist.

| Block | Minutes |
|---|---|
| Segment 1 — The grain: what does one row represent? | 18 |
| Segment 2 — Profiling every column | 18 |
| Break 1 | 5 |
| Segment 3 — Distributions: shape and modality | 18 |
| Segment 4 — Outliers with the IQR rule | 18 |
| Break 2 | 5 |
| Segment 5 — Correlations with a target, and the reusable checklist | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv` into the working folder and install `pandas`, `numpy`, and `matplotlib`. Outputs were produced with pandas 3.x. The 999 placeholder in `delivery_min` is converted to `NaN` first, as in 5.2.

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("orders.csv")
d = df.copy()
d["delivery_min"] = d["delivery_min"].replace(999, np.nan)
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — The Grain: What Does One Row Represent? `(18 min)`

> Instructor note: Students charted grouped tables in 6.2. Name that; today we start before any chart, by asking what a row means.

**Hook-in** `(30 sec)`

"Last session every chart started from a table we had already grouped. Before grouping anything, the first question of every exploration is: what does one row of this table stand for?"

**Concept** `(4 min)`

Analogy: A supermarket receipt. A receipt can list one line per item bought, or one line per whole shopping trip. The two receipts have the same total but very different rows, and counting rows means different things.

**The grain of a dataset states what a single row represents, such as one order, and it is confirmed by checking which column or combination of columns uniquely identifies a row.**

Why it matters: Counting, summing, and joining only make sense once you know the grain, and a wrong grain gives double-counting.

**Implementation / Demonstration** `(8 min)`

```python
print(df.shape)
print(df["order_id"].is_unique, df["order_id"].nunique(), len(df))
print(df.duplicated().sum(), df.duplicated(subset=["order_id"]).sum())
print(df.groupby("customer_id").size().to_dict())
print(df.groupby("restaurant_id").size().to_dict())
print(df.duplicated(subset=["customer_id", "order_date"]).sum())
print(df["order_date"].min(), df["order_date"].max(), df["order_date"].nunique())
print(df.head(2).T.iloc[:, 0].to_dict())
```

Expected:
```
(24, 9)
True 24 24
0 0
{'C01': 4, 'C02': 4, 'C03': 4, 'C04': 4, 'C05': 4, 'C06': 3, 'C07': 1}
{'R1': 5, 'R2': 4, 'R3': 5, 'R4': 4, 'R5': 4, 'R9': 2}
0
2026-09-01 2026-09-12 12
{'order_id': 1001, 'restaurant_id': 'R1', 'customer_id': 'C01', 'item_count': 2, 'amount': 640, 'delivery_min': 32.0, 'rating': 5.0, 'order_date': '2026-09-01', 'status': 'delivered'}
```

Say: "There are 24 rows and 24 different `order_id` values, so `order_id` is unique and each row is one order. No duplicate rows. A customer appears several times (C01 four times) and a restaurant several times, so those columns identify groups of rows, not single rows. And no customer ordered twice on one day. The dates span 12 September days. Our grain statement: 'one row is one order placed by one customer at one restaurant on one date'. Write it down in one sentence; every later number, average per row, count of rows, is about orders, not customers or restaurants. If someone asks 'how many customers?', counting rows would give 24, the wrong answer, and counting unique `customer_id` gives 7."

**Key point**

**State the grain in one sentence, and prove it by checking which column uniquely identifies a row.**

**Room check** `(30 sec)`

> **Ask:** "`order_id` has 24 unique values in 24 rows. What does that tell you about the grain?"
>
> **Answer:** Each row is exactly one order.

**Student try** `(3 min)`

Count the number of distinct customers and distinct restaurants in the orders table.

Success: Prints `7` customers and `6` restaurants.

---

## SEGMENT 2 — Profiling Every Column `(18 min)`

**Hook-in** `(30 sec)`

"With the grain settled, we profile each column the same way: its type, its range, how much is missing, and how many different values it has."

**Concept** `(4 min)`

Analogy: A doctor's check-up runs the same tests on every patient: height, weight, pulse, blood pressure. A column profile is the same check-up for every column, so nothing is skipped.

**A column profile reports each column's data type, range (minimum and maximum), missing count, cardinality (number of distinct values), and summary statistics.**

Why it matters: Impossible values, wrong types, and surprising categories show up in the profile before they spoil an analysis.

**Implementation / Demonstration** `(8 min)`

```python
prof = pd.DataFrame({
    "dtype": d.dtypes.astype(str),
    "missing": d.isna().sum(),
    "missing_pct": (d.isna().mean() * 100).round(1),
    "unique": d.nunique(),
})
print(prof)

num = d.select_dtypes("number")
print(num.agg(["min", "max"]).T)
print(d[["item_count", "amount", "delivery_min", "rating"]].describe().round(2))
print(d["status"].value_counts().to_dict())
print(d["restaurant_id"].value_counts().to_dict())
print(d["status"].value_counts(normalize=True).round(3).to_dict())
print((d["amount"] <= 0).sum(), d["rating"].between(1, 5).sum(), (d["item_count"] < 1).sum())
print(pd.to_datetime(d["order_date"]).dt.day_name().value_counts().to_dict())
```

Expected:
```
                 dtype  missing  missing_pct  unique
order_id         int64        0          0.0      24
restaurant_id      str        0          0.0       6
customer_id        str        0          0.0       7
item_count       int64        0          0.0       5
amount           int64        0          0.0      24
delivery_min   float64        3         12.5      21
rating         float64        4         16.7       4
order_date         str        0          0.0      12
status             str        0          0.0       2
                 min     max
order_id      1001.0  1024.0
item_count       1.0     5.0
amount          90.0  2400.0
delivery_min    18.0    70.0
rating           2.0     5.0
       item_count  amount  delivery_min  rating
count       24.00   24.00         21.00   20.00
mean         2.00  568.33         38.00    4.05
std          1.02  501.76         13.94    0.83
min          1.00   90.00         18.00    2.00
25%          1.00  265.00         28.00    4.00
50%          2.00  410.00         35.00    4.00
75%          2.00  715.00         48.00    5.00
max          5.00  2400.00         70.00    5.00
{'delivered': 22, 'cancelled': 2}
{'R1': 5, 'R3': 5, 'R2': 4, 'R4': 4, 'R5': 4, 'R9': 2}
{'delivered': 0.917, 'cancelled': 0.083}
0 20 0
{'Tuesday': 4, 'Wednesday': 4, 'Thursday': 4, 'Friday': 4, 'Saturday': 4, 'Sunday': 2, 'Monday': 2}
```

Say: "The profile table is the first deliverable of any exploration. Read it column by column. Types look right: numbers are numbers, ids and statuses are text; `order_date` is still text, to be converted when we need date arithmetic. Missing: 12.5% of delivery times (after removing the 999s) and 16.7% of ratings. Cardinality: `status` has 2 values, `restaurant_id` 6, `item_count` 5 (a small whole-number set), `amount` 24 (every amount different, so a continuous value). The ranges check for impossible values: no amount at or below zero, no item count below 1, and the 20 non-missing ratings are all within 1 to 5 (the other 4 are missing). `value_counts(normalize=True)` shows 91.7% of orders are delivered, so cancellations are rare, which matters if we ever try to predict them. And the weekday count shows the 12 days cover each weekday evenly except two. Each check is one line, which is why a checklist works."

**Key point**

**Profile every column the same way: type, range, missing, distinct values, and summary statistics.**

**Room check** `(30 sec)`

> **Ask:** "`item_count` has 5 unique values in 24 rows but `amount` has 24. What does that suggest about each column?"
>
> **Answer:** `item_count` is a small set of whole numbers (like a category), while `amount` is a continuous value where nearly every order differs.

**Student try** `(3 min)`

Print the number of missing values and the unique count for `rating`, and the minimum and maximum of `delivery_min` after removing 999.

Success: Prints `4` missing and `4` unique ratings, and `18.0` and `70.0`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: a column's summary numbers hide its shape. We look at distributions, and learn to read what a histogram is telling us."

---

## SEGMENT 3 — Distributions: Shape and Modality `(18 min)`

**Hook-in** `(30 sec)`

"In 6.2 you drew histograms and picked bin widths. Now we read them: which way does the data lean, and does it have one peak or two?"

**Concept** `(4 min)`

Analogy: A pile of sand poured from a funnel. If it forms one heap in the middle, the data is symmetric; if the heap sits to one side with a long slope trailing off, the data is skewed; two separate heaps mean two different groups mixed together.

**A histogram's shape is symmetric or skewed (the long tail points the way it is skewed), and its modality is the number of peaks: one peak is unimodal, two is bimodal.**

Why it matters: Shape decides whether the mean is trustworthy, and a second peak often means two hidden groups.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["most orders: Rs 0-500"] --> B["fewer: 500-1000"] --> C["very few: 1500-2500"]
```

> **Say while pointing:** "The bars fall from left to right with a thin tail to the high end: a right-skewed distribution."

**Implementation / Demonstration** `(8 min)`

```python
counts, edges = np.histogram(d["amount"], bins=[0, 500, 1000, 1500, 2000, 2500])
print(counts.tolist(), edges.tolist())

counts, edges = np.histogram(d["amount"], bins=5)
print(counts.tolist(), edges.round(0).tolist())

c2, _ = np.histogram(d["delivery_min"].dropna(), bins=[15, 25, 35, 45, 55, 65, 75])
print(c2.tolist())
print(d["rating"].value_counts().sort_index().to_dict())
print(d["amount"].skew().round(2), d["delivery_min"].skew().round(2), d["rating"].skew().round(2))
print(d["amount"].mean().round(1), d["amount"].median())

fig, axes = plt.subplots(1, 3, figsize=(12, 3.5))
axes[0].hist(d["amount"], bins=[0, 500, 1000, 1500, 2000, 2500])
axes[0].set_title("Amount (Rs)")
axes[1].hist(d["delivery_min"].dropna(), bins=[15, 25, 35, 45, 55, 65, 75])
axes[1].set_title("Delivery time (min)")
axes[2].hist(d["rating"].dropna(), bins=[1.5, 2.5, 3.5, 4.5, 5.5])
axes[2].set_title("Rating (stars)")
plt.tight_layout()
plt.show()
```

Expected:
```
[14, 7, 2, 0, 1] [0, 500, 1000, 1500, 2000, 2500]
[15, 6, 2, 0, 1] [90.0, 552.0, 1014.0, 1476.0, 1938.0, 2400.0]
[3, 7, 4, 4, 2, 1]
{2.0: 1, 3.0: 3, 4.0: 10, 5.0: 6}
2.32 0.61 -0.72
568.3 410.0
(three histograms side by side)
```

Say: "The first count is the histogram of amount in numbers: 14 orders under 500, 7 between 500 and 1000, 2 between 1000 and 1500, none in 1500 to 2000, and one beyond. The bars fall steadily to a thin tail, so the shape is unimodal and right-skewed, the skew value of 2.32 is large and positive, and the mean (568) sits above the median (410). Different bin settings tell the same story, 15, 6, 2, 0, 1, which is the reassuring check: do not trust a shape that appears for only one bin width. Delivery time, `[3, 7, 4, 4, 2, 1]`, has one broad hump around 25 to 45 minutes with a mild tail, roughly symmetric, skew 0.61. Ratings pile up at 4 and 5 with a long tail to the left, skew -0.72, a left-skewed distribution, the tail points to the low scores. Notice the sign: positive skew means the tail is on the right, negative on the left. None of the three is bimodal. Had amounts shown two humps, say one near 300 and one near 1200, that would suggest two groups of customers mixed together."

**Key point**

**Read a histogram for its lean (the tail side) and its number of peaks, and confirm it with a second bin width.**

**Room check** `(30 sec)`

> **Ask:** "A histogram has most bars on the left and a thin tail to the right. What is its skew, and where is the mean compared with the median?"
>
> **Answer:** Right-skewed (positive), and the mean is above the median.

**Student try** `(3 min)`

Compute the histogram counts of `item_count` using bins `[0.5, 1.5, 2.5, 3.5, 4.5, 5.5]` and say what the shape is.

Success: Counts `[8, 11, 3, 1, 1]`: unimodal with a peak at 2 items and a right tail.

---

## SEGMENT 4 — Outliers with the IQR Rule `(18 min)`

**Hook-in** `(30 sec)`

"The amount histogram had a lone bar far out at 2400. Is that an outlier, an error, or a real big order? We need a rule that decides objectively which values to flag."

**Concept** `(4 min)`

Analogy: A teacher flags exam scores far outside the range where most of the class scored. The interquartile range (IQR) is the width of the box that holds the middle half of the class; anything more than one and a half box-widths beyond the box is flagged.

**The IQR rule flags values below Q1 minus 1.5 times the IQR or above Q3 plus 1.5 times the IQR, where Q1 and Q3 are the 25th and 75th percentiles and IQR is Q3 minus Q1.**

Why it matters: It is a simple, defensible rule that does not depend on the mean and standard deviation, which outliers themselves distort.

**Implementation / Demonstration** `(8 min)`

```python
def iqr_fences(s):
    q1, q3 = s.quantile(0.25), s.quantile(0.75)
    iqr = q3 - q1
    return q1, q3, iqr, q1 - 1.5 * iqr, q3 + 1.5 * iqr


for col in ["amount", "delivery_min", "item_count", "rating"]:
    s = d[col].dropna()
    q1, q3, iqr, lo, hi = iqr_fences(s)
    out = s[(s < lo) | (s > hi)]
    print(col, q1, q3, iqr, lo, hi, out.tolist())

q1, q3, iqr, lo, hi = iqr_fences(d["amount"])
print(d.loc[d["amount"] > hi, ["order_id", "amount", "item_count", "restaurant_id"]])

raw = df["delivery_min"].dropna()
q1, q3, iqr, lo, hi = iqr_fences(raw)
print(q1, q3, iqr, lo, hi, raw[(raw < lo) | (raw > hi)].tolist())
print(d["amount"].quantile([0, 0.25, 0.5, 0.75, 1]).tolist())
```

Expected:
```
amount 265.0 715.0 450.0 -410.0 1390.0 [2400]
delivery_min 28.0 48.0 20.0 -2.0 78.0 []
item_count 1.0 2.0 1.0 -0.5 3.5 [4, 5]
rating 4.0 5.0 1.0 2.5 6.5 [2.0]
    order_id  amount  item_count restaurant_id
16      1017    2400           5            R1
28.5 51.0 22.5 -5.25 84.75 [999.0, 999.0]
[90.0, 265.0, 410.0, 715.0, 2400.0]
```

Say: "For `amount`, Q1 is 265 and Q3 is 715, so the IQR is 450 and the fences are -410 and 1390. Only the 2400 order lies above, order 1017: 5 items at Biryani House. The next question is not 'delete it' but 'is it real?': five items is the largest basket in the data, so the amount is plausible: a genuine big order, flagged but kept. Delivery time after cleaning has no outliers, fences from -2 to 78. But run the rule on the raw column, with the 999s, and it flags exactly the two 999 values, which is the sentinel problem from 5.2 showing up again. `item_count` flags 4 and 5 items as unusual, and `rating` flags a score of 2 as unusual, but in both cases these are legitimate values of a small scale, a reminder that the IQR rule is a flag, not a verdict, and works best on continuous columns. The last line is the five-number summary: minimum, Q1, median, Q3, maximum."

**Key point**

**The IQR rule flags candidates, and a human decides whether each is an error, a legitimate extreme, or a placeholder.**

**Room check** `(30 sec)`

> **Ask:** "A column has Q1 = 28 and Q3 = 48. What is the upper fence?"
>
> **Answer:** IQR = 20, so the upper fence is 48 + 1.5 × 20 = 78.

**Student try** `(3 min)`

Compute the IQR fences for `delivery_min` on the cleaned column and list any flagged values.

Success: Fences `-2.0` and `78.0`, with no values flagged.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: which columns move together with the amount? Correlation gives us a number for that, and then we bundle everything into a checklist."

---

## SEGMENT 5 — Correlations with a Target, and the Reusable Checklist `(18 min)`

**Hook-in** `(30 sec)`

"In 6.3 the scatter of items against amount rose to the right and the correlation was 0.86. That one number, between -1 and 1, summarises how closely two columns move together. Now we compute it for every column against a target."

**Concept** `(4 min)`

Analogy: Two dancers. If one steps forward whenever the other steps forward, they are positively correlated (+1 is perfect). If one steps back whenever the other steps forward, they are negatively correlated (-1). If they move independently, the correlation is near 0.

**A correlation coefficient measures the strength and direction of a straight-line relationship between two numeric columns, from -1 (perfect opposite) through 0 (none) to +1 (perfect together), and a correlation matrix lists it for every pair.**

Why it matters: It shortlists which columns might help predict a target, but it never proves that one causes the other.

**Implementation / Demonstration** `(8 min)`

```python
cm = d[["item_count", "amount", "delivery_min", "rating"]].corr().round(2)
print(cm)
print(cm["amount"].drop("amount").sort_values(key=abs, ascending=False).to_dict())

print(df[["item_count", "amount", "delivery_min", "rating"]].corr().round(2)["delivery_min"].to_dict())
print(d[["amount", "delivery_min"]].corr().round(2).iloc[0, 1], df[["amount", "delivery_min"]].corr().round(2).iloc[0, 1])
print(d.groupby("item_count")["amount"].mean().round(1).to_dict())
print(round(np.corrcoef([1, 2, 3, 4], [2, 4, 6, 8])[0, 1], 2),
      round(np.corrcoef([1, 2, 3, 4], [8, 6, 4, 2])[0, 1], 2),
      round(np.corrcoef([1, 2, 3, 4, 5], [1, 4, 2, 5, 3])[0, 1], 2))
```

Expected:
```
              item_count  amount  delivery_min  rating
item_count          1.00    0.86          0.66   -0.60
amount              0.86    1.00          0.84   -0.67
delivery_min        0.66    0.84          1.00   -0.81
rating             -0.60   -0.67         -0.81    1.00
{'item_count': 0.86, 'delivery_min': 0.84, 'rating': -0.67}
{'item_count': -0.12, 'amount': -0.08, 'delivery_min': 1.0, 'rating': -0.06}
0.84 -0.08
{1: 252.5, 2: 502.7, 3: 813.3, 4: 1250.0, 5: 2400.0}
1.0 -1.0 0.5
```

Say: "Treat `amount` as the target. The matrix shows `item_count` at 0.86 and `delivery_min` at 0.84 are strongly positive: bigger baskets cost more, and take longer to deliver. Rating is -0.67, negative: longer, larger orders tend to get lower ratings. In the matrix the strongest link of all to rating is `delivery_min` at -0.81: late orders get lower stars, which is a driver worth investigating. Now the warning. Use the raw delivery times with the 999 placeholders and the correlation with amount collapses from 0.84 to -0.08; two bad values hid a strong relationship. Always clean before correlating. Three tiny examples show the extremes: a perfect rising line gives 1.0, a perfect falling line -1.0, and scattered points 0.5. Finally, correlation only shows how much two columns move together: with just 20 to 24 rows the numbers are unstable, and an order that is large takes longer because it needs more items, so item count may be the real driver behind both. The correlation shortlists drivers, it does not prove cause."

Then the reusable checklist:

```python
def eda(df, target=None):
    print("grain check: rows", len(df), "| unique ids", df.iloc[:, 0].is_unique)
    print("columns:", len(df.columns))
    miss = df.isna().sum()
    print("missing:", miss[miss > 0].to_dict())
    print("duplicates:", df.duplicated().sum())
    num = df.select_dtypes("number")
    for c in num.columns:
        s = num[c].dropna()
        q1, q3 = s.quantile(0.25), s.quantile(0.75)
        i = q3 - q1
        n = ((s < q1 - 1.5 * i) | (s > q3 + 1.5 * i)).sum()
        print(f"{c}: {s.min()}..{s.max()}, median {s.median()}, outliers {n}")
    if target:
        print(num.corr()[target].drop(target).round(2).to_dict())


eda(d, "amount")
```

Expected:
```
grain check: rows 24 | unique ids True
columns: 9
missing: {'delivery_min': 3, 'rating': 4}
duplicates: 0
order_id: 1001..1024, median 1012.5, outliers 0
item_count: 1..5, median 2.0, outliers 2
amount: 90..2400, median 410.0, outliers 1
delivery_min: 18.0..70.0, median 35.0, outliers 0
rating: 2.0..5.0, median 4.0, outliers 1
{'order_id': 0.0, 'item_count': 0.86, 'delivery_min': 0.84, 'rating': -0.67}
```

Say: "This function is the whole session in 15 lines: grain, size, missing, duplicates, range and outliers per numeric column, and correlations with the target. Run it on any new table. The `order_id` correlation of 0.0 is meaningless: an identifier is not a measurement, one more reason to read the checklist's output and not just print it. In the next module we will extend it as a function you carry from project to project."

Write the checklist on a slide as a list:

- [ ] State the grain and prove it with a unique key
- [ ] Profile every column: type, range, missing, distinct values
- [ ] Convert sentinels to missing, then re-profile
- [ ] Plot the distribution of each numeric column and read its shape
- [ ] Flag outliers with the IQR rule and decide: error, real, or placeholder
- [ ] Correlate numeric columns with the target and shortlist drivers
- [ ] Write down what you found and what you will check next

**Key point**

**Correlation shortlists candidate drivers between -1 and 1, but clean first and never read it as cause.**

**Room check** `(30 sec)`

> **Ask:** "A correlation of -0.81 between delivery time and rating: what does it say, and what does it not say?"
>
> **Answer:** Longer deliveries tend to come with lower ratings (a strong negative link); it does not prove that late delivery causes the low rating.

**Student try** `(3 min)`

Using the cleaned data, find which numeric column has the strongest correlation with `rating` (ignoring `order_id`) and print its value.

Success: `delivery_min` with `-0.81`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Skipping the grain

**Wrong:**
```python
print(len(df), "customers")
```

**Right:**
```python
print(df["customer_id"].nunique(), "customers")
```

**Why it matters:** Rows are orders, so counting rows gives 24 instead of the 7 customers.

### Mistake 2: Computing statistics before removing placeholders

**Wrong:**
```python
df[["amount", "delivery_min"]].corr()   # -0.08
```

**Right:**
```python
d[["amount", "delivery_min"]].corr()    # 0.84
```

**Why it matters:** Two 999 values hid a strong relationship.

### Mistake 3: Deleting every flagged outlier

**Wrong:**
```python
d = d[d["amount"] <= 1390]
```

**Right:**
```python
print(d[d["amount"] > 1390])   # inspect order 1017, then decide
```

**Why it matters:** The 2400 order is a real 5-item order; deleting it removes true information.

### Mistake 4: Trusting a histogram from one bin width

**Wrong:**
```python
plt.hist(d["amount"], bins=2)
```

**Right:**
```python
plt.hist(d["amount"], bins=5)   # and compare with another width
```

**Why it matters:** Too few bins hide the shape, and a shape that appears for only one bin width may be an accident.

### Mistake 5: Reading correlation as causation

**Wrong:**
```python
print("Fast delivery makes customers happy")   # from r = -0.81
```

**Right:**
```python
print("Delivery time and rating are strongly negatively correlated; investigate further")
```

**Why it matters:** Correlation shows association only, and a third factor can drive both.

**Live room check:**

> **Ask:** "The IQR rule flagged a rating of 2 and item counts of 4 and 5. Should you delete them?"
>
> **Answer:** No. They are valid values on a small scale; the rule flags candidates, and you decide by looking at them.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Describe the grain of a dataset, stating what a single row represents | One sentence, proven by a unique key: here, one row is one order. |
| Profile a tabular dataset reporting per-column type, range, cardinality and summary statistics | Build a profile with `dtypes`, `isna().sum()`, `nunique()`, min and max, and `describe()`. |
| Interpret a histogram to describe a variable's distribution shape and modality | Read the lean (tail side) and the number of peaks, and check with a second bin width. |
| Compute outlier boundaries for a numeric column using the interquartile-range rule | Fences at Q1 minus 1.5 IQR and Q3 plus 1.5 IQR; flagged values are candidates to inspect. |
| Interpret a correlation matrix to shortlist candidate drivers of a target variable | Values from -1 to +1; clean placeholders first; association is not cause. |
| Design a reusable exploratory checklist for a new tabular dataset | Grain, profile, sentinels, distributions, outliers, correlations, notes, wrapped in a function. |

Quick fire (2 min, cold-call): "What is the grain of the orders table? What does a long tail to the right imply for the mean? What is the upper IQR fence? Does a correlation of 0.9 prove cause?"

**Path forward:**
APIs, JSON & Data Ethics — So far the data came from static files. Next, we fetch fresh data (such as ratings or weather) from web APIs with the `requests` library, turn nested JSON into rows, and learn the rules that come with APIs: terms of service, usage limits, and using data only for its stated purpose.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The three planted features show up again here: the 999 placeholders (correlation collapse and IQR flags), the missing ratings, and the single large order 1017.
- Students often want to delete the 2400 order. Ask them to look at its row first: it has 5 items, the largest basket, so it is plausible.
- With only 24 rows the correlations are illustrative, not reliable. Say so, and tell students the process matters more than these particular numbers.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install pandas numpy matplotlib`
- [ ] `orders.csv` in the working folder

### Timing Contingencies

- Running short: Skip the weekday count and the `rating` outlier discussion.
- Running ahead: Draw a box plot of `amount` with `plt.boxplot` and match its whiskers to the fences.

### Answer Key

- S1 Student try: `df["customer_id"].nunique()` is `7`; `df["restaurant_id"].nunique()` is `6`.
- S2 Student try: `d["rating"].isna().sum()` is `4`; `d["rating"].nunique()` is `4`; `d["delivery_min"].min()` is `18.0` and `.max()` is `70.0`.
- S3 Student try: `np.histogram(d["item_count"], bins=[0.5, 1.5, 2.5, 3.5, 4.5, 5.5])[0]` is `[8, 11, 3, 1, 1]`.
- S4 Student try: `iqr_fences(d["delivery_min"].dropna())` gives fences `-2.0` and `78.0` and no flagged values.
- S5 Student try: `d[["item_count", "amount", "delivery_min", "rating"]].corr()["rating"]` has `delivery_min` at `-0.81` as its strongest link.

### Glossary

- **Grain:** What a single row of a table represents.
- **Cardinality:** The number of distinct values in a column.
- **Histogram:** A chart of how often values fall into each range.
- **Skew / modality:** Which side the tail leans to, and the number of peaks.
- **IQR:** Interquartile range, Q3 minus Q1.
- **Outlier fence:** The boundary beyond which the IQR rule flags a value.
- **Correlation:** A number from -1 to +1 for how closely two columns move together in a straight line.
