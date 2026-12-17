# Instructor Reference: Cleaning Data I: Missing Values and Duplicates

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, NumPy | Prior: Filtering, Sorting, and Deriving Columns | Next: Cleaning Data II: Type Conversions and Tidying | Room: Virtual | Date: 15 November 2026 | Visual load: Medium

**Goal:** Get students to detect missing values, handle them by dropping or filling with a stated reason, remove duplicate rows, and explain why cleaning must happen before analysis.

**Student profile:** Can select columns, filter rows, sort, and derive new columns on a ready-made DataFrame, but has always worked with tables that were already tidy and has never repaired one.

**Key outcome:** By the end, every student can run a short cleaning recipe on a messy table and show, with numbers, how the totals and averages change between the raw and the cleaned version.

| Block | Minutes |
|---|---|
| Segment 1 — Detecting Missing Values | 18 |
| Segment 2 — Dropping Rows with Missing Values | 18 |
| Break 1 | 5 |
| Segment 3 — Filling Missing Values | 18 |
| Segment 4 — Finding and Removing Duplicate Rows | 18 |
| Break 2 | 5 |
| Segment 5 — An End-to-End Cleaning Workflow: Why It Matters | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Virtual room notes:** Share your screen with the notebook at a large font size. Students answer room checks in the chat (type first, then you unmute one or two students). For each Student try, ask students to paste their output line in the chat so you can see the whole room at once. Ask everyone to keep a notebook open and run each demo cell themselves, not just watch.

**Setup:** Paste this deliberately dirty 12-row table of delivery orders at the top of the notebook and run it. It has one missing city, two missing amounts, three missing delivery times, and one order (104) that appears twice. Students must run it too.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

orders = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 104],
    "customer": ["Anita", "Rahul", "Meera", "Karan", "Anita", "Divya", "Sameer", "Priya", "Vikram", "Neha", "Arjun", "Karan"],
    "city": ["Pune", "Delhi", "Pune", "Mumbai", "Pune", "Delhi", np.nan, "Mumbai", "Delhi", "Pune", "Mumbai", "Mumbai"],
    "amount": [450.0, 320.0, np.nan, 780.0, 260.0, 540.0, 610.0, 390.0, 290.0, np.nan, 700.0, 780.0],
    "delivery_mins": [32, 41, 28, np.nan, 35, 52, 45, np.nan, 38, 30, 48, np.nan],
})
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Detecting Missing Values `(18 min)`

> Instructor note: Students have filtered and sorted clean tables. Name that, and say that real tables arrive with holes; today we find them. Do not reteach filtering.

**Hook-in** `(30 sec)`

"Last session you filtered orders with `amount > 400` and it just worked. Suppose some of those amounts are blank. What does the filter do with a blank? Before we can answer, we have to find every blank."

**Concept** `(4 min)`

Analogy: A delivery manager opens the day's order sheet and sees some boxes left empty: no amount here, no delivery time there. Before phoning anyone, she counts the empty boxes in each column and notes which orders they belong to.

**A missing value is a cell with no data, stored in Pandas as `NaN`, and `isna()` returns a True/False table that `sum()` and `mean()` turn into counts and percentages per column.**

Why it matters: Missing values quietly shrink your sample and shift averages, so you must measure the gap before you decide anything.

**Implementation / Demonstration** `(8 min)`

```python
print(orders.isna().sum())
print((orders.isna().mean() * 100).round(1))
print(orders[orders.isna().any(axis=1)])
print(orders.shape, orders.dropna().shape)
print(orders["amount"].isna().sum(), orders["amount"].count(), len(orders))
```

Expected:
```
order_id         0
customer         0
city             1
amount           2
delivery_mins    3
dtype: int64
order_id          0.0
customer          0.0
city              8.3
amount           16.7
delivery_mins    25.0
dtype: float64
    order_id customer    city  amount  delivery_mins
2        103    Meera    Pune     NaN           28.0
3        104    Karan  Mumbai   780.0            NaN
6        107   Sameer     NaN   610.0           45.0
7        108    Priya  Mumbai   390.0            NaN
9        110     Neha    Pune     NaN           30.0
11       104    Karan  Mumbai   780.0            NaN
(12, 5) (6, 5)
2 10 12
```

Say: "`isna()` gives a True/False table the same shape as the data. `sum()` counts the Trues in each column, and `mean()` gives the share, so one in four delivery times is missing. `any(axis=1)` asks, for each row, 'is there at least one gap?', and filtering with it shows the damaged orders. Notice that the delivery times print as 28.0, not 28: a column that holds NaN has to be stored as decimals. And look at the last two lines: `count()` counts only the non-missing cells, 10 for amount, while `len` counts every row, 12. Finally, `dropna()` would leave only 6 of 12 rows, so blind dropping would cost us half the table."

Also worth knowing: `notna()` is the opposite of `isna()`, and `info()` shows non-null counts per column in one view.

**Key point**

**Measure before you fix: count the missing values per column, as a number and as a percentage, and look at the affected rows.**

**Room check** `(30 sec)`

> **Ask:** "`orders['amount'].isna().sum()` printed 2. What does the 2 mean?"
>
> **Answer:** Two rows have no value in the amount column.

**Student try** `(3 min)`

Print the list of `order_id` values whose `amount` is missing.

Success: Your code prints `[103, 110]`.

---

## SEGMENT 2 — Dropping Rows with Missing Values `(18 min)`

**Hook-in** `(30 sec)`

"A moment ago `dropna()` left us with 6 rows out of 12. That is the first lesson of this segment: dropping is easy to type and easy to overdo. Today we control how much it removes."

**Concept** `(4 min)`

Analogy: A teacher marking a class survey finds a few forms with a blank. She can bin every form with any blank at all, bin only the forms missing the question she needs for her report, or keep forms that are mostly complete. Each rule throws away a different amount of information.

**Dropping removes rows (or columns) that contain missing values, and the `subset`, `how`, and `thresh` options of `dropna()` decide which gaps matter enough to cost you a row.**

Why it matters: A careless `dropna()` can discard half your data, while a targeted one removes only the rows that are useless for the question you are asking.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["Missing value found"] --> B{"Is this column needed for the question?"}
    B -->|"no"| C["Ignore it, or drop the column"]
    B -->|"yes"| D{"How many rows are affected?"}
    D -->|"few"| E["dropna with subset"]
    D -->|"many"| F["Do not drop: fill instead (Segment 3)"]
```

> **Say while pointing:** "Start at the top box and ask whether the question even needs this column. Only if it does, check how many rows are affected: few means drop those rows, many means we must fill, which is the next segment."

**Implementation / Demonstration** `(8 min)`

```python
print(orders.dropna().shape)
print(orders.dropna(subset=["amount"]).shape)
print(orders.dropna(subset=["amount", "city"]).shape)
print(orders.dropna(thresh=4).shape)
print(orders.dropna(axis=1).columns.tolist())
print(orders.shape)

kept = orders.dropna(subset=["amount"]).reset_index(drop=True)
print(kept.index.tolist())
```

Expected:
```
(6, 5)
(10, 5)
(9, 5)
(12, 5)
['order_id', 'customer']
(12, 5)
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
```

Say: "Plain `dropna()` removes any row with any gap: 6 rows survive. With `subset=['amount']` we drop only rows where amount is missing, so 10 survive; if the question is about revenue, that is the honest rule. Adding city drops one more row. `thresh=4` means 'keep a row if it has at least 4 real values', and since no row has more than one gap, nothing is dropped. `axis=1` drops columns instead: only two columns have no gaps, so we would lose three useful columns, which is almost never what you want. The original `orders` still has 12 rows, because `dropna` returns a new table and leaves the old one alone. After dropping, `reset_index(drop=True)` gives clean labels 0 to 9."

**Key point**

**Drop only the rows that cannot answer your question, use `subset` to say which columns matter, and remember that the result is a new table.**

**Room check** `(30 sec)`

> **Ask:** "You are summing revenue by city. Which call is better: `dropna()` or `dropna(subset=['amount', 'city'])`?"
>
> **Answer:** The subset version, because a missing delivery time does not affect revenue by city, and the plain version throws those rows away for no reason.

**Student try** `(3 min)`

Drop only the rows where `delivery_mins` is missing and print the new shape.

Success: Your code prints `(9, 5)`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: dropping lost us rows, and sometimes we cannot afford that. We will learn to patch the gaps with sensible stand-in values, and how to tell a sensible fill from a harmful one."

---

## SEGMENT 3 — Filling Missing Values `(18 min)`

**Hook-in** `(30 sec)`

"Before the break, `dropna(subset=['amount'])` kept 10 of 12 orders. If we also needed delivery times we would be down to 6. When dropping costs too much, we fill, and the fill value is a decision you must defend."

**Concept** `(4 min)`

Analogy: A shop owner has no price tag on two items. She can write 0 on them, which says the items are free, or she can give each the typical price of similar items. The first is a wrong claim, the second is a reasonable estimate.

**Filling replaces `NaN` with a stand-in value, such as the median for a number, a group median for a number that depends on a category, or a label such as "Unknown" for text, and the stand-in must not claim something false.**

Why it matters: A bad fill, such as 0 for an amount, can distort results more than leaving the gap would.

**Implementation / Demonstration** `(8 min)`

```python
print(orders["delivery_mins"].mean().round(2), orders["delivery_mins"].median())

filled = orders.copy()
filled["delivery_mins"] = filled["delivery_mins"].fillna(filled["delivery_mins"].median())
filled["amount"] = filled["amount"].fillna(filled["amount"].median())
filled["city"] = filled["city"].fillna("Unknown")
print(filled)
print(filled.isna().sum().sum())

print(orders["amount"].fillna(0).mean().round(2), orders["amount"].mean().round(2), orders["amount"].median())

g = orders.copy()
g["amount"] = g["amount"].fillna(g.groupby("city")["amount"].transform("median"))
print(g.loc[[2, 9], ["order_id", "city", "amount"]])
```

Expected:
```
38.78 38.0
    order_id customer     city  amount  delivery_mins
0        101    Anita     Pune   450.0           32.0
1        102    Rahul    Delhi   320.0           41.0
2        103    Meera     Pune   495.0           28.0
3        104    Karan   Mumbai   780.0           38.0
4        105    Anita     Pune   260.0           35.0
5        106    Divya    Delhi   540.0           52.0
6        107   Sameer  Unknown   610.0           45.0
7        108    Priya   Mumbai   390.0           38.0
8        109   Vikram    Delhi   290.0           38.0
9        110     Neha     Pune   495.0           30.0
10       111    Arjun   Mumbai   700.0           48.0
11       104    Karan   Mumbai   780.0           38.0
0
426.67 512.0 495.0
   order_id  city  amount
2       103  Pune   355.0
9       110  Pune   355.0
```

Say: "We work on a copy, `filled`, so the raw table stays available for comparison. The median delivery time is 38 minutes, so all three blanks become 38.0. The two missing amounts become the median amount, 495, and the missing city becomes the label 'Unknown' because a median of text makes no sense. Afterwards the number of remaining gaps is 0. Now the warning line: filling amount with 0 drags the average from 512 down to 426.67, because it invents two free orders. The median fill is the honest choice. The last block is smarter: `groupby('city')` with `transform('median')` gives every row its own city's median, so Meera and Neha, both in Pune, receive Pune's typical amount, 355, instead of the overall 495. Choose the group fill when the value clearly depends on a category."

Also worth knowing: `ffill()` copies the previous row's value down and suits ordered data such as daily readings, but not an unordered list of orders; `mean()` is a fill option too, but it is pulled by extreme values, which is why the median is the safer default.

**Key point**

**Fill numbers with the median or a group median, fill text with a label, never use 0 unless zero truly means none, and always state why.**

**Room check** `(30 sec)`

> **Ask:** "Why did the city blank become 'Unknown' and not a median?"
>
> **Answer:** City is text, so a median does not exist; a label records that the value is unknown without inventing a city.

**Student try** `(3 min)`

Copy `orders`, fill the missing `amount` values with each city's median using `groupby` and `transform`, and print the filled amount for order 103 (row label 2).

Success: Your code prints `355.0`.

---

## SEGMENT 4 — Finding and Removing Duplicate Rows `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1 the damaged-rows list showed order 104 twice, rows 3 and 11. A blank is a missing fact; a duplicate is a fact counted twice. Today we find it and remove it without removing real orders."

**Concept** `(4 min)`

Analogy: A guest list for a wedding accidentally contains the same family twice. Counting plates from that list overstates how many people are coming. Duplicate rows do the same to order counts, revenue, and averages.

**A duplicate row repeats the values of another row, `duplicated()` marks the repeated copies, and `drop_duplicates()` removes them, either across all columns or by a chosen `subset` of columns that defines what makes a record unique.**

Why it matters: Duplicates double-count revenue and customers, so every total built on them is wrong before you even start.

**Implementation / Demonstration** `(8 min)`

```python
print(orders.duplicated().sum())
print(orders[orders.duplicated(keep=False)])
print(orders.drop_duplicates().shape)

print(orders.duplicated(subset=["order_id"]).sum())
print(orders.duplicated(subset=["customer"]).sum())

d = orders.drop_duplicates().reset_index(drop=True)
print(d.index.tolist()[-3:], d.shape)
print(orders["amount"].sum(), d["amount"].sum())
print(orders["order_id"].duplicated().sum(), orders["order_id"].nunique())
```

Expected:
```
1
    order_id customer    city  amount  delivery_mins
3        104    Karan  Mumbai   780.0            NaN
11       104    Karan  Mumbai   780.0            NaN
(11, 5)
1
2
[8, 9, 10] (11, 5)
5120.0 4340.0
1 11
```

Say: "`duplicated()` marks the second and later copies as True, so the sum is 1 repeated row. `keep=False` marks every copy, so we can see both and compare them: they are identical, even the missing delivery time. The default `drop_duplicates()` keeps the first copy and leaves 11 rows. Now the important idea: the subset defines identity. Using `order_id` alone finds 1 duplicate, which is correct, because an order number is unique. Using `customer` alone finds 2, because Anita placed two real, different orders, 101 and 105, and Karan's is the true duplicate. If we had deduplicated by customer, we would have deleted a real order. Lastly, the total amount drops from 5120 to 4340: the duplicate had inflated revenue by 780."

**Key point**

**Decide what makes two rows the same record, usually an ID, then use `drop_duplicates` with that subset.**

**Room check** `(30 sec)`

> **Ask:** "Anita appears in two rows with different order IDs and different amounts. Are they duplicates?"
>
> **Answer:** No. They are two genuine orders by the same customer; identity here is `order_id`, not `customer`.

**Student try** `(3 min)`

Count how many rows `drop_duplicates()` would remove from `orders`, then print the shape after removal.

Success: Your code prints `1` and `(11, 5)`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break we chain everything into one cleaning recipe and run the same questions on the raw and the cleaned table. You will see which answers change, and by how much."

---

## SEGMENT 5 — An End-to-End Cleaning Workflow: Why It Matters `(18 min)`

**Hook-in** `(30 sec)`

"We now have three tools: detect gaps, drop or fill them, and remove duplicates. In this segment we answer the question hiding behind the whole session: does any of this actually change the numbers a manager would read?"

**Concept** `(4 min)`

Analogy: A chef washes, peels, then chops the vegetables, and tastes the dish at the end. If he chopped first and washed later, grit would end up in the food; and if he never tasted, nobody would know. Cleaning data has a sensible order and a final check.

**A cleaning workflow applies its steps in a stated order, which is duplicates first, then missing values, and finishes by verifying that no gaps or repeats remain and by comparing key results before and after.**

Why it matters: Analysis on uncleaned data looks confident but is wrong, and a written, repeatable workflow lets you and others trust and reproduce the result.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Raw orders: 12 rows"] --> B["Remove duplicates"]
    B --> C["Fill missing values"]
    C --> D["Verify: no gaps, no repeats"]
    D --> E["Compare raw vs cleaned"]
```

> **Say while pointing:** "Read left to right: duplicates go first so they cannot bias the median we use to fill, and the last two boxes are the proof step that shows why we bothered."

**Implementation / Demonstration** `(8 min)`

```python
def clean(df):
    out = df.drop_duplicates().copy()
    out["city"] = out["city"].fillna("Unknown")
    out["amount"] = out["amount"].fillna(out["amount"].median())
    out["delivery_mins"] = out["delivery_mins"].fillna(out["delivery_mins"].median())
    return out.reset_index(drop=True)

cl = clean(orders)
print(orders.shape, cl.shape)
print(cl.isna().sum().sum(), cl.duplicated().sum())

summary = pd.DataFrame({
    "orders": [len(orders), len(cl)],
    "total_amount": [orders["amount"].sum(), cl["amount"].sum()],
    "avg_amount": [orders["amount"].mean().round(2), cl["amount"].mean().round(2)],
    "avg_delivery": [orders["delivery_mins"].mean().round(2), cl["delivery_mins"].mean().round(2)],
}, index=["raw", "cleaned"])
print(summary)

by_city = pd.DataFrame({
    "raw": orders.groupby("city")["amount"].sum(),
    "cleaned": cl.groupby("city")["amount"].sum(),
})
print(by_city)
```

Expected:
```
(12, 5) (11, 5)
0 0
         orders  total_amount  avg_amount  avg_delivery
raw          12        5120.0      512.00         38.78
cleaned      11        5240.0      476.36         38.64
            raw  cleaned
city                    
Delhi    1150.0   1150.0
Mumbai   2650.0   1870.0
Pune      710.0   1610.0
Unknown     NaN    610.0
```

Say: "The function wraps the steps in order: drop the duplicate, label the missing city, fill amount and delivery with their medians. We verify straight away: 12 rows became 11, and the count of leftover gaps and repeats is 0 and 0. Now read the summary table. The order count falls from 12 to 11, because one order was counted twice. The average amount falls from 512 to 476.36. The raw average only looked right: it skipped the two blanks and counted Karan's order twice. Now the city table, which is the real punchline. Raw Mumbai revenue says 2650, but 780 of it is the duplicate, so the truth is 1870. Raw Pune says 710 and the truth is 1610, because two Pune orders had no amount. And the 610 order from Sameer did not appear in any city at all, because `groupby` silently ignores rows whose city is missing. A manager reading the raw table would move delivery staff to the wrong city. That is why cleaning comes before analysis."

Also worth knowing: the median fill is an estimate, not a fact; in a real project you would also record how many values you filled, here 3 amounts, delivery times and a city, so readers know the limits of the result.

**Key point**

**Clean in a stated order, verify that nothing is left, and always show how cleaning changed the answer, because that change is the reason to clean.**

**Room check** `(30 sec)`

> **Ask:** "Why do we remove duplicates before computing the median used to fill?"
>
> **Answer:** The duplicate row would count twice in the median and bias the fill value; the amount median is 495 with the duplicate present and 450 after removing it.

**Student try** `(3 min)`

Call `clean(orders)` and print its shape and the total of its `amount` column.

Success: Your code prints `(11, 5)` and `5240.0`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Comparing to NaN with `==`

**Wrong:**
```python
print(orders[orders["city"] == np.nan].shape)   # (0, 5): finds nothing
```

**Right:**
```python
print(orders[orders["city"].isna()].shape)      # (1, 5)
```

**Why it matters:** `NaN == NaN` is `False`, so the wrong version returns zero rows and you wrongly conclude nothing is missing.

### Mistake 2: Forgetting that `dropna` returns a new table

**Wrong:**
```python
x = orders.copy()
x.dropna()
print(x.shape)   # (12, 5): unchanged
```

**Right:**
```python
x = x.dropna()
print(x.shape)   # (6, 5)
```

**Why it matters:** Without assigning the result, nothing changes, and your later analysis still contains the gaps. The same is true of `fillna` and `drop_duplicates`.

### Mistake 3: Filling a numeric column with zero

**Wrong:**
```python
print(orders["amount"].fillna(0).mean().round(2))   # 426.67
```

**Right:**
```python
print(orders["amount"].fillna(orders["amount"].median()).mean().round(2))   # 509.17
```

**Why it matters:** Zero is a real value that invents free orders and pulls the average from 512 down to 426.67.

### Mistake 4: Deduplicating on the wrong columns

**Wrong:**
```python
print(orders.drop_duplicates(subset=["customer"]).shape)   # (10, 5): Anita's second order is lost
```

**Right:**
```python
print(orders.drop_duplicates(subset=["order_id"]).shape)   # (11, 5)
```

**Why it matters:** A customer can order twice; using the wrong identity deletes genuine rows and understates revenue.

### Mistake 5: Using `dropna()` with no `subset` on a wide table

**Wrong:**
```python
print(orders.dropna().shape)   # (6, 5): half the orders gone
```

**Right:**
```python
print(orders.dropna(subset=["amount"]).shape)   # (10, 5)
```

**Why it matters:** The plain call also removes rows whose gaps are irrelevant to your question, shrinking the sample and biasing the result.

**Live room check:**

> **Ask:** "`orders[orders['city'] == np.nan]` returns 0 rows, but `isna().sum()` showed 1 missing city. Type in the chat why."
>
> **Answer:** NaN is never equal to anything, not even itself, so `==` can never match it; use `isna()`.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Detect missing values in a DataFrame | `isna().sum()` counts the gaps per column, `isna().mean()` gives the share, and filtering with `isna().any(axis=1)` shows the damaged rows. |
| Handle missing values by dropping or filling them appropriately | Drop with `dropna(subset=...)` only the rows that cannot answer your question; fill numbers with the median or group median and text with a label; never fill with 0 unless zero is true. |
| Identify and remove duplicate rows | `duplicated()` finds repeats, `drop_duplicates(subset=...)` removes them, and the subset (usually an ID) defines what counts as the same record. |
| Understand why data cleaning is important before analysis | Dirty data changes answers: cleaning moved the average amount from 512 to 476.36 and Mumbai revenue from 2650 to 1870. |

Quick fire (2 min, cold-call, answer in chat): "How do you count missing values per column? Why does `== np.nan` fail? What does the subset in `drop_duplicates` mean? Why remove duplicates before filling?"

**Path forward:**
Cleaning Data II: Type Conversions and Tidying — The gaps and repeats are handled. Next, we fix the columns themselves: converting text to numbers and dates, cleaning inconsistent text such as "Pune " and "pune", and renaming and reorganising columns so the dataset is ready for analysis.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Segment 1's `dropna()` shock, 6 of 12 rows, sets up Segments 2 and 3. Let students react before explaining.
- Stress that every cleaning choice is a decision that should be written down: what was dropped, what was filled, and with what.
- In Segment 4, the Anita and Karan contrast is the key teaching moment. Pause and let students argue which one is the duplicate.
- Likely questions: "Why not fill with the mean?" (the median is safer when values can be extreme; with this small table they are close). "Is filling not cheating?" (it is an estimate; document it, and compare results with and without it).
- Virtual room: ask students to turn on line numbers or a large font, and to type their Student try output in the chat before you reveal the answer.
- Outputs were generated with Pandas 3.x and NumPy 2.x. Every example assigns its results, so no code depends on in-place modification or chained assignment.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab) for every student
- [ ] `pip install numpy pandas` completed before the session
- [ ] The setup DataFrame `orders` pasted at the top of your notebook and shared with students in the chat
- [ ] Screen share tested with a large font size
- [ ] Chat window visible for room checks and Student try output
- [ ] Break timer set for two 5-minute breaks

### Timing Contingencies

- Running short: Skip the group-median fill and the `thresh` and `axis=1` lines in Segment 2, and the `by_city` table in Segment 5 (state the Mumbai figures aloud instead).
- Running ahead: Ask students to use `fillna` with a dictionary, `orders.fillna({"city": "Unknown"})`, or to compare mean and median fills on the amount column.

### Answer Key

- S1 Student try: `print(orders[orders["amount"].isna()]["order_id"].tolist())` gives `[103, 110]`.
- S2 Student try: `print(orders.dropna(subset=["delivery_mins"]).shape)` gives `(9, 5)`.
- S3 Student try: `g = orders.copy(); g["amount"] = g["amount"].fillna(g.groupby("city")["amount"].transform("median")); print(g.loc[2, "amount"])` gives `355.0`.
- S4 Student try: `print(orders.duplicated().sum(), orders.drop_duplicates().shape)` gives `1 (11, 5)`.
- S5 Student try: `r = clean(orders); print(r.shape, r["amount"].sum())` gives `(11, 5) 5240.0`.
- Live room check (Segment 6): NaN never equals anything, even itself, so use `isna()`.

### Glossary

- **NaN:** Pandas' marker for a missing value (not a number).
- **isna / notna:** Return True/False tables showing which cells are missing or present.
- **dropna:** Removes rows or columns that contain missing values; `subset`, `how`, and `thresh` control which.
- **fillna:** Replaces missing values with a given value or Series.
- **Median:** The middle value of sorted data; not pulled by extreme values.
- **Group median:** The median calculated within each category, such as each city.
- **Duplicate row:** A row repeating the values of another row.
- **Subset:** The columns that together define whether two rows are the same record.
- **Data cleaning:** Repairing or removing errors, gaps, and repeats so analysis is reliable.

### Recap Quiz (10 questions)

1. Which method returns a True/False table showing which cells are missing?
2. How would you get the number of missing values in each column?
3. What is the difference between `count()` and `len()` on a column with gaps?
4. What does `dropna(subset=["amount"])` do that plain `dropna()` does not?
5. Why is `df[df["city"] == np.nan]` unreliable for finding missing cities?
6. Name two sensible fills for a numeric column and one for a text column.
7. Why is filling a missing amount with 0 usually wrong?
8. What does `duplicated(keep=False)` show?
9. Why should you pick the `subset` of `drop_duplicates` carefully?
10. In the session, how did cleaning change the raw average amount, and why does that matter?

**Answers**

1. `isna()` (its opposite is `notna()`).
2. `df.isna().sum()`.
3. `count()` counts only non-missing cells, `len()` counts all rows; for amount they were 10 and 12.
4. It drops a row only when the named columns are missing, so unrelated gaps do not cost you rows (10 rows kept instead of 6).
5. `NaN == NaN` is `False`, so nothing matches; use `isna()`.
6. Median or group median for numbers; a label such as "Unknown" for text.
7. Zero is a real value; it invents free orders and drags the average down (512 to 426.67).
8. Every copy of a repeated row, including the first, so you can compare the copies.
9. The subset defines what counts as the same record; a wrong subset (such as `customer`) deletes genuine rows like Anita's second order.
10. The average amount went from 512.00 (raw) to 476.36 (cleaned); it matters because decisions based on the raw number, or on raw city totals, would be wrong.
