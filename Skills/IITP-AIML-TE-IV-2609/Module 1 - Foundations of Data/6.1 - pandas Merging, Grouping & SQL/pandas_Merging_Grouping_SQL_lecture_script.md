# Instructor Reference: Session 6.1 — pandas Merging, Grouping & SQL

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, pandas, `orders.csv`, `restaurants.csv`, `food.db` | Prior: pandas Cleaning & Missing Values | Next: Data Visualisation & Chart Storytelling | Visual load: Medium

**Goal:** Get students to join and summarise DataFrames with `merge` and `groupby`, and to translate any query from 3.2, 4.1, or 4.2 between SQL and pandas.

**Student profile:** Can load, clean, and filter the orders table in pandas, and can write SELECT, WHERE, GROUP BY, and JOIN in SQL, but treats them as two separate skills.

**Key outcome:** By the end, every student can merge orders with restaurants, choose the join type, aggregate with `groupby` and `agg`, and rewrite a SQL query as pandas code and prove the two results agree.

| Block | Minutes |
|---|---|
| Segment 1 — merge: inner, left, right, and outer | 18 |
| Segment 2 — groupby: one aggregate per group | 18 |
| Break 1 | 5 |
| Segment 3 — groupby.agg: several functions at once | 18 |
| Segment 4 — SQL and pandas side by side | 18 |
| Break 2 | 5 |
| Segment 5 — Merge hazards: repeated keys and unmatched rows | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv`, `restaurants.csv`, and `food.db` (from 3.2) into the working folder. The 999 delivery times are converted to `NaN` using the 5.2 step, so the table is clean for this session. Outputs were produced with pandas 3.x.

```python
import sqlite3

import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

orders = pd.read_csv("orders.csv")
rest = pd.read_csv("restaurants.csv")
orders["delivery_min"] = orders["delivery_min"].replace(999, np.nan)
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — merge: Inner, Left, Right, and Outer `(18 min)`

> Instructor note: Joins were taught in SQL in 4.1, and 5.2 cleaned the orders. Name both; today the join happens in pandas.

**Hook-in** `(30 sec)`

"The orders table is clean, but restaurant names and cities still sit in `restaurants.csv`. In 4.1 you matched them with `JOIN ... ON`. In pandas the same matching is `merge`."

**Concept** `(4 min)`

Analogy: It is the same school lookup as in SQL: a list of students with a class code, and a list of class codes with teacher names. `merge` matches the code in both lists and puts each student next to the right teacher.

**`left.merge(right, on="key", how=...)` combines two DataFrames by matching a key column, where `how="inner"` keeps only matches, `"left"` keeps every left row, `"right"` every right row, and `"outer"` all rows from both.**

Why it matters: The `how` argument decides which unmatched rows survive, exactly as in the SQL join types.

**Implementation / Demonstration** `(8 min)`

```python
print(orders.shape, rest.shape)

m = orders.merge(rest, on="restaurant_id", how="inner")
print(m.shape)
print(m[["order_id", "restaurant_id", "name", "city", "amount"]].head(3))

lm = orders.merge(rest, on="restaurant_id", how="left")
print(lm.shape)
print(lm["name"].isna().sum(), lm[lm["name"].isna()]["order_id"].tolist())

print(orders.merge(rest, on="restaurant_id", how="right").shape)
print(orders.merge(rest, on="restaurant_id", how="outer").shape)
print(orders.merge(rest, on="restaurant_id", how="outer", indicator=True)["_merge"].value_counts().to_dict())

o2 = orders.rename(columns={"restaurant_id": "rid"})
print(o2.merge(rest, left_on="rid", right_on="restaurant_id").shape)
print(rest["restaurant_id"].is_unique, orders["restaurant_id"].is_unique)
```

Expected:
```
(24, 9) (6, 5)
(22, 13)
   order_id restaurant_id           name     city  amount
0      1001            R1  Biryani House     Pune     640
1      1002            R2    Pizza Point     Pune     420
2      1003            R3    Dosa Corner  Chennai     360
(24, 13)
2 [1012, 1018]
(23, 13)
(25, 13)
{'both': 22, 'left_only': 2, 'right_only': 1}
(22, 14)
True False
```

Say: "The inner merge keeps 22 rows: the two R9 orders have no restaurant, and the inner merge drops them without a warning, exactly like the SQL INNER JOIN. The left merge keeps all 24, with `NaN` in the restaurant columns for the two R9 orders. Right gives 23 (every restaurant kept, Green Bowl has no orders) and outer gives 25, the same numbers as the SQL join types in 4.1. `indicator=True` adds a `_merge` column telling you where each row came from, `both`, `left_only`, or `right_only`, which is the quickest way to audit a merge. If the key has different names in the two tables, use `left_on` and `right_on`, and note that both key columns are kept. Finally, `is_unique` tells us `restaurant_id` is unique in `restaurants` (good: each order matches at most one restaurant) but not in `orders`."

**Key point**

**`merge(..., how=...)` works exactly like the SQL join types, and `indicator=True` shows which rows matched.**

**Room check** `(30 sec)`

> **Ask:** "You merge 24 orders with `how='inner'` and get 22 rows. Where did two orders go?"
>
> **Answer:** They have a `restaurant_id` (R9) that does not exist in the restaurants table, so the inner merge dropped them.

**Student try** `(3 min)`

Do a left merge of orders and restaurants and list the `order_id` of orders with no matching restaurant.

Success: Prints `[1012, 1018]`.

---

## SEGMENT 2 — groupby: One Aggregate per Group `(18 min)`

**Hook-in** `(30 sec)`

"In 3.2 revenue per restaurant needed `GROUP BY restaurant_id`. In pandas it needs `groupby`, and the idea is exactly the same: split, apply, combine."

**Concept** `(4 min)`

Analogy: A teacher sorts exam papers into one pile per class, works out each pile's average, and writes all the averages on one sheet. `groupby` makes the piles, and the function you add at the end does the calculating.

**`df.groupby("column")["value"].function()` splits the rows into one group per distinct value, applies a function such as `sum`, `mean`, or `count` to each group, and combines the results into one Series.**

Why it matters: Every "per category" question is a groupby.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["24 order rows"] --> B["split by restaurant_id"] --> C["apply sum to each pile"] --> D["combine: 6 rows"]
```

> **Say while pointing:** "Twenty-four rows go in, they are split into one pile per restaurant, each pile is summed, and six rows come out."

**Implementation / Demonstration** `(8 min)`

```python
print(orders.groupby("restaurant_id")["amount"].sum())
print(orders.groupby("restaurant_id")["amount"].agg(["count", "sum", "mean"]).round(1))
print(orders.groupby("status")["amount"].mean().round(1).to_dict())
print(orders.groupby(["restaurant_id", "status"])["amount"].sum())
print(orders.groupby("restaurant_id").size().to_dict())
print(orders.groupby("restaurant_id")["rating"].count().to_dict())
print(orders.groupby("restaurant_id")["amount"].sum().sort_values(ascending=False).head(3))
print(orders.groupby("restaurant_id", as_index=False)["amount"].sum().head(3))
```

Expected:
```
restaurant_id
R1    4720
R2    2820
R3    1320
R4     600
R5    3430
R9     750
Name: amount, dtype: int64
               count   sum   mean
restaurant_id                    
R1                 5  4720  944.0
R2                 4  2820  705.0
R3                 5  1320  264.0
R4                 4   600  150.0
R5                 4  3430  857.5
R9                 2   750  375.0
{'cancelled': 820.0, 'delivered': 545.5}
restaurant_id  status   
R1             cancelled     660
               delivered    4060
R2             delivered    2820
R3             delivered    1320
R4             delivered     600
R5             cancelled     980
               delivered    2450
R9             delivered     750
Name: amount, dtype: int64
{'R1': 5, 'R2': 4, 'R3': 5, 'R4': 4, 'R5': 4, 'R9': 2}
{'R1': 5, 'R2': 3, 'R3': 5, 'R4': 3, 'R5': 2, 'R9': 2}
restaurant_id
R1    4720
R5    3430
R2    2820
Name: amount, dtype: int64
  restaurant_id  amount
0            R1    4720
1            R2    2820
2            R3    1320
```

Say: "The result is indexed by the group key, which is why `restaurant_id` is printed as the row label. These are the same numbers as the SQL in 3.2 (R1 4720, R5 3430, and so on). Two keys give a two-level index. `size()` counts rows per group, like `COUNT(*)`, while `count()` on a column skips `NaN`, like `COUNT(rating)`: R5 has 4 orders but only 2 ratings. `sort_values(ascending=False).head(3)` is `ORDER BY ... DESC LIMIT 3`. And `as_index=False` keeps the group key as a normal column instead of the index."

**Key point**

**`groupby(key)[column].function()` is `GROUP BY`; `size()` counts rows and `count()` skips missing values.**

**Room check** `(30 sec)`

> **Ask:** "What is the difference between `groupby('restaurant_id').size()` and `groupby('restaurant_id')['rating'].count()`?"
>
> **Answer:** `size()` counts all rows in each group; `count()` on `rating` counts only the non-missing ratings.

**Student try** `(3 min)`

Compute the total `amount` per `restaurant_id` for delivered orders only.

Success: R1 4060, R2 2820, R3 1320, R4 600, R5 2450, R9 750.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: one table with several different summaries per group, the pandas version of a SELECT with many aggregates."

---

## SEGMENT 3 — groupby.agg: Several Functions at Once `(18 min)`

**Hook-in** `(30 sec)`

"A real report wants order count, revenue, average amount, average delivery time, and average rating per restaurant, all in one table. In SQL that was five aggregates in one SELECT."

**Concept** `(4 min)`

Analogy: A report card for each class: number of students, average mark, best mark. Named aggregation lets you design each column of that report card.

**`groupby(...).agg(new_name=("column", "function"), ...)` builds a labelled summary table in one step, applying a different function to each column.**

Why it matters: It produces the final report table directly, and it reads like the SELECT list of a query.

**Implementation / Demonstration** `(8 min)`

```python
summary = orders.groupby("restaurant_id").agg(
    orders=("order_id", "count"),
    revenue=("amount", "sum"),
    avg_amount=("amount", "mean"),
    avg_delivery=("delivery_min", "mean"),
    avg_rating=("rating", "mean"),
).round(2)
print(summary)
print(summary.reset_index().sort_values("revenue", ascending=False).head(3))

m = orders.merge(rest, on="restaurant_id", how="inner")
print(m.groupby("city").agg(orders=("order_id", "count"), revenue=("amount", "sum"))
        .sort_values("revenue", ascending=False))

print(m[m["status"] == "delivered"].groupby("cuisine")
        .agg(n=("order_id", "count"), avg=("amount", "mean")).round(1)
        .sort_values("avg", ascending=False))

lm = orders.merge(rest, on="restaurant_id", how="left")
print(lm.assign(name=lm["name"].fillna("(unknown restaurant)"))
        .groupby("name")["amount"].sum().sort_values(ascending=False))
```

Expected:
```
               orders  revenue  avg_amount  avg_delivery  avg_rating
restaurant_id                                                       
R1                  5     4720       944.0         42.50        4.00
R2                  4     2820       705.0         44.00        3.33
R3                  5     1320       264.0         27.80        4.80
R4                  4      600       150.0         20.00        4.33
R5                  4     3430       857.5         53.25        3.00
R9                  2      750       375.0         40.00        4.00
  restaurant_id  orders  revenue  avg_amount  avg_delivery  avg_rating
0             R1       5     4720       944.0         42.50        4.00
4             R5       4     3430       857.5         53.25        3.00
1             R2       4     2820       705.0         44.00        3.33
         orders  revenue
city                      
Pune          9     7540
Mumbai        4     3430
Chennai       5     1320
Delhi         4      600
              n     avg
cuisine                
Biryani       4  1015.0
North Indian  3   816.7
Pizza         4   705.0
South Indian  5  264.0
Cafe          4  150.0
name
Biryani House           4720
Tandoor Tales           3430
Pizza Point             2820
Dosa Corner             1320
(unknown restaurant)     750
Chai Stop                600
Name: amount, dtype: int64
```

Say: "Each keyword argument is `new_column=('source_column', 'function')`. The mean functions skip `NaN`, which is why we cleaned the 999s first: R1's average delivery of 42.5 is over the four known times. `reset_index()` turns the group key back into a column before sorting. After merging in `city`, we can group by a column that only the restaurants table has, which is what a join is for. The last example uses the left merge from Segment 1 so that the two R9 orders appear as `(unknown restaurant)` with 750 of revenue, instead of silently vanishing. The whole summary table is the pandas version of `SELECT restaurant_id, COUNT(*), SUM(amount), AVG(...) ... GROUP BY restaurant_id`."

**Key point**

**Named aggregation builds the whole summary table in one `agg` call, with one function per column.**

**Room check** `(30 sec)`

> **Ask:** "In `agg(revenue=('amount', 'sum'))`, what are `revenue`, `'amount'`, and `'sum'`?"
>
> **Answer:** `revenue` is the new column name, `'amount'` is the source column, and `'sum'` is the function applied to each group.

**Student try** `(3 min)`

After merging orders with restaurants, build a table per `city` with the number of orders and the average `amount` rounded to 1 decimal.

Success: Chennai (5, 264.0), Delhi (4, 150.0), Mumbai (4, 857.5), Pune (9, 837.8).

---

## SEGMENT 4 — SQL and pandas Side by Side `(18 min)`

**Hook-in** `(30 sec)`

"You have now written the same questions twice: in SQL in 3.2 to 4.2, and in pandas today. They are one skill in two syntaxes, and a dictionary between them makes you fluent in both."

**Concept** `(4 min)`

Analogy: Two languages for the same recipe. The ingredients and the steps are identical; only the words differ. If you know the steps, you can translate any recipe.

**Each SQL clause has a pandas twin: WHERE is a boolean mask, GROUP BY is `groupby`, JOIN is `merge`, aggregates are `agg`, HAVING is a filter on the grouped result, and ORDER BY is `sort_values`.**

Why it matters: You can pick whichever tool fits (database or DataFrame) and check one against the other.

**Implementation / Demonstration** `(8 min)`

Show this dictionary first:

| SQL clause | pandas equivalent |
|---|---|
| `WHERE status = 'delivered'` | `df[df["status"] == "delivered"]` |
| `JOIN restaurants r ON o.restaurant_id = r.restaurant_id` | `orders.merge(rest, on="restaurant_id")` |
| `LEFT JOIN` | `merge(..., how="left")` |
| `GROUP BY city` | `.groupby("city")` |
| `COUNT(*)`, `SUM(amount)` | `.agg(orders=("order_id", "count"), revenue=("amount", "sum"))` |
| `HAVING SUM(amount) > 1000` | `.query("revenue > 1000")` on the grouped result |
| `ORDER BY revenue DESC` | `.sort_values("revenue", ascending=False)` |

Then run a query from 4.2 in both languages and compare:

```python
conn = sqlite3.connect("food.db")

sql = """SELECT r.city, COUNT(*) AS orders, SUM(o.amount) AS revenue
         FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
         WHERE o.status = 'delivered'
         GROUP BY r.city
         HAVING SUM(o.amount) > 1000
         ORDER BY revenue DESC"""
sql_result = pd.read_sql(sql, conn)
print(sql_result)

pd_result = (
    orders.merge(rest, on="restaurant_id")
    .query("status == 'delivered'")
    .groupby("city")
    .agg(orders=("order_id", "count"), revenue=("amount", "sum"))
    .query("revenue > 1000")
    .sort_values("revenue", ascending=False)
    .reset_index()
)
print(pd_result)
print(pd_result.values.tolist() == sql_result.values.tolist())

print(orders[orders["amount"] > 1000][["order_id", "amount"]].values.tolist())
print(pd.read_sql("SELECT order_id, amount FROM orders WHERE amount > 1000", conn).values.tolist())

print(orders.groupby("status")["amount"].agg(["count", "sum"]).to_dict("index"))
print(pd.read_sql("SELECT status, COUNT(*) c, SUM(amount) s FROM orders GROUP BY status", conn).values.tolist())

pdq = orders.merge(rest, on="restaurant_id", how="left")
print(pdq[pdq["name"].isna()][["order_id", "restaurant_id", "amount"]])
```

Expected:
```
      city  orders  revenue
0     Pune       8     6880
1   Mumbai       3     2450
2  Chennai       5     1320
      city  orders  revenue
0     Pune       8     6880
1   Mumbai       3     2450
2  Chennai       5     1320
True
[[1005, 1250], [1013, 1100], [1017, 2400]]
[[1005, 1250], [1013, 1100], [1017, 2400]]
{'cancelled': {'count': 2, 'sum': 1640}, 'delivered': {'count': 22, 'sum': 12000}}
[['cancelled', 2, 1640], ['delivered', 22, 12000]]
    order_id restaurant_id  amount
11      1012            R9     300
17      1018            R9     450
```

Say: "Read the pandas chain top to bottom like the SQL clause order: merge is the JOIN, the first `query` is WHERE, `groupby` and `agg` are GROUP BY with its aggregates, the second `query` is HAVING (it filters the grouped result), `sort_values` is ORDER BY. The two tables are identical and the comparison prints `True`. That check is a technique worth keeping: write the query both ways and compare. `pd.read_sql` runs SQL straight into a DataFrame. In the last example, filtering the left merge for a missing name is the pandas version of the anti-join: it finds the two orders from the unknown restaurant R9."

**Key point**

**WHERE is a mask, GROUP BY is `groupby`, JOIN is `merge`: any query can be written either way, and the results should match.**

**Room check** `(30 sec)`

> **Ask:** "Which pandas step corresponds to SQL `HAVING`?"
>
> **Answer:** Filtering the grouped, aggregated result, for example `.query("revenue > 1000")` after `agg`.

**Student try** `(3 min)`

Translate `SELECT status, COUNT(*) FROM orders WHERE amount > 500 GROUP BY status` into pandas.

Success: `orders[orders["amount"] > 500].groupby("status").size()` gives cancelled 2 and delivered 8.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the merge hazards you saw in SQL, now in pandas, and the tools pandas gives you to catch them."

---

## SEGMENT 5 — Merge Hazards: Repeated Keys and Unmatched Rows `(18 min)`

**Hook-in** `(30 sec)`

"In 4.1 a key that repeated on one side multiplied the rows and inflated the totals. The same trap exists in pandas, and pandas can warn us if we ask."

**Concept** `(4 min)`

Analogy: One student listed with two phone numbers. Printing each student next to each number makes that student appear twice, and charging their fees from that printout charges them double.

**When the right table's key repeats, a merge repeats every matching left row once per match, inflating counts and sums, and `validate="many_to_one"` makes pandas raise an error if the right key is not unique.**

Why it matters: The merge succeeds silently, and the totals are wrong.

**Implementation / Demonstration** `(8 min)`

```python
zones = pd.DataFrame({
    "restaurant_id": ["R1", "R1", "R2", "R3", "R4", "R5"],
    "zone": ["North", "South", "North", "South", "North", "South"],
})

z = orders.merge(zones, on="restaurant_id")
print(z.shape, z["amount"].sum(), orders[orders["restaurant_id"] != "R9"]["amount"].sum())
print(zones["restaurant_id"].duplicated().sum(), zones[zones["restaurant_id"].duplicated(keep=False)]["restaurant_id"].tolist())

z2 = orders.merge(zones.drop_duplicates("restaurant_id"), on="restaurant_id")
print(z2.shape, z2["amount"].sum())

try:
    orders.merge(zones, on="restaurant_id", validate="many_to_one")
except Exception as e:
    print(type(e).__name__, str(e)[:60])

print(orders.merge(rest, on="restaurant_id", validate="many_to_one").shape)
print(orders.merge(rest, on="restaurant_id").shape, orders.merge(rest, on="restaurant_id", how="left").shape)
```

Expected:
```
(27, 10) 17610 12890
1 ['R1', 'R1']
(22, 10) 12890
MergeError Merge keys are not unique in right dataset; not a many-to-on
(22, 13)
(22, 13) (24, 13)
```

Say: "The merge returned 27 rows instead of 22, and the revenue is 17,610 against the true 12,890. That is exactly the SQL result from 4.1. To find the culprit, `duplicated()` on the key shows `R1` appears twice in `zones`. Reducing `zones` to one row per key with `drop_duplicates` restores 22 rows and 12,890. The safety net is `validate='many_to_one'`: pandas raises a `MergeError` when the right table's key is not unique, so the bug is loud instead of silent. The check passes for `restaurants`. And again note the last line: inner merge gives 22, left merge 24; always compare against the left table's row count."

**Key point**

**Check key uniqueness before merging, and use `validate="many_to_one"` so a repeated key raises an error.**

**Room check** `(30 sec)`

> **Ask:** "A merge turns 22 matched orders into 27 rows. What is the first thing to check?"
>
> **Answer:** Whether the key repeats in the right table (`right["key"].duplicated().sum()`).

**Student try** `(3 min)`

Predict the number of rows of `orders.merge(zones, on="restaurant_id")` before running it, then run it.

Success: The prediction is 27 (R1's 5 orders count twice: 22 + 5), and the code prints `27`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using inner when every left row must survive

**Wrong:**
```python
orders.merge(rest, on="restaurant_id")   # 22 rows
```

**Right:**
```python
orders.merge(rest, on="restaurant_id", how="left")   # 24 rows
```

**Why it matters:** The default is `inner`, so the two R9 orders vanish and revenue is understated by 750.

### Mistake 2: Merging without checking the key is unique

**Wrong:**
```python
orders.merge(zones, on="restaurant_id")
```

**Right:**
```python
orders.merge(zones.drop_duplicates("restaurant_id"), on="restaurant_id", validate="many_to_one")
```

**Why it matters:** The wrong version returns 27 rows and a revenue of 17,610 instead of 12,890.

### Mistake 3: Averaging text columns in a groupby

**Wrong:**
```python
orders.groupby("restaurant_id").mean()
```

**Right:**
```python
orders.groupby("restaurant_id")[["amount", "rating"]].mean()
```

**Why it matters:** The wrong version raises a `TypeError` because the text columns cannot be averaged.

### Mistake 4: Forgetting that count skips missing values

**Wrong:**
```python
orders.groupby("restaurant_id")["rating"].count()   # orders per restaurant?
```

**Right:**
```python
orders.groupby("restaurant_id").size()
```

**Why it matters:** `count()` on `rating` gives R5 only 2, although R5 has 4 orders.

### Mistake 5: Reading a group average as the overall average

**Wrong:**
```python
orders.groupby("restaurant_id")["amount"].mean()["R1"]   # 944.0, reported as "average order"
```

**Right:**
```python
orders["amount"].mean()   # 568.33 across all orders
```

**Why it matters:** A group's average describes that group only, and quoting it as the overall figure misleads.

**Live room check:**

> **Ask:** "Your merged table has more rows than the left table, and the left join should not add rows. What happened?"
>
> **Answer:** The right table's key repeats, so each left row was matched more than once.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Join two DataFrames on a shared key using merge | `left.merge(right, on="key")`, with `left_on` and `right_on` when the key names differ. |
| Compare inner, left, right and outer joins by which rows survive each | Inner keeps matches, left keeps all left rows, right all right rows, outer everything; `indicator=True` audits it. |
| Aggregate one column by a grouping key using groupby | `df.groupby("key")["col"].sum()` splits, applies, and combines; `size()` counts rows. |
| Aggregate several columns with different functions using groupby.agg | `agg(name=("column", "function"), ...)` builds the summary table in one step. |
| Convert a SQL query that filters, groups or joins into equivalent pandas code | WHERE is a mask, JOIN is `merge`, GROUP BY is `groupby`, HAVING filters the grouped result; write both and compare. |

Quick fire (2 min, cold-call): "What does the default `how` do? Which method is GROUP BY? How do you count rows per group? How does pandas protect you from a repeated key?"

**Path forward:**
Data Visualisation & Chart Storytelling — The cleaned, grouped tables from pandas, SQL, and pivots do not persuade on their own. Next, we turn them into charts with matplotlib and seaborn, choose the right chart for each question, and write titles that state the takeaway.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Make students predict the row count before every merge and compare it with the result; it is the most effective habit in this session.
- The `R9` and `C07` ids and the 999 placeholders are planted and have been handled in earlier sessions; refer back to them rather than re-teaching.
- `pd.read_sql` needs only the built-in `sqlite3` connection used in 3.2.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install numpy pandas`
- [ ] `orders.csv`, `restaurants.csv`, and `food.db` in the working folder

### Timing Contingencies

- Running short: Skip `left_on`/`right_on`, `as_index=False`, and the last example in Segment 3.
- Running ahead: Rewrite the 4.2 three-table query (orders, restaurants, customers) in pandas with two merges and compare with SQL.

### Answer Key

- S1 Student try: `lm = orders.merge(rest, on="restaurant_id", how="left"); lm[lm["name"].isna()]["order_id"].tolist()` gives `[1012, 1018]`.
- S2 Student try: `orders[orders["status"] == "delivered"].groupby("restaurant_id")["amount"].sum()`.
- S3 Student try: `m.groupby("city").agg(orders=("order_id", "count"), avg_amount=("amount", "mean")).round(1)`.
- S4 Student try: `orders[orders["amount"] > 500].groupby("status").size()`.
- S5 Student try: 27 rows (22 matched orders plus 5 extra for R1); `orders.merge(zones, on="restaurant_id").shape[0]`.

### Glossary

- **merge:** Combines two DataFrames by matching a key column.
- **how:** The merge type: inner, left, right, or outer.
- **groupby:** Splits rows into groups, applies a function, and combines the results.
- **agg:** Applies one or more aggregate functions per group.
- **validate:** A merge option that raises an error if the key relationship is not as expected.
- **indicator:** A merge option adding a column that shows where each row came from.
