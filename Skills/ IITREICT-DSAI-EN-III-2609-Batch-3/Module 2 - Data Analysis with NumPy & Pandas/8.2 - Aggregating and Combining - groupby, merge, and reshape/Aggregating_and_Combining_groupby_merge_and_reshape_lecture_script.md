# Instructor Reference: Session 8.2 — Aggregating and Combining: groupby, merge, and reshape

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas | Prior: Cleaning Data II: Type Conversions and Tidying | Next: Databases and the SQL Landscape: SELECT Basics | Visual load: Medium

**Goal:** Get students to summarise a clean dataset by category with `groupby`, combine tables with `merge`, and reshape data with `pivot_table` and `melt`, then use all three for a reporting question.

**Student profile:** Can load, select, filter, derive, and clean a single table, but has only ever summarised the whole table at once (one mean, one sum).

**Key outcome:** By the end, every student can produce a per-category summary table, join a lookup table onto it while checking the row count, and reshape results between long and wide form.

| Block | Minutes |
|---|---|
| Segment 1 — groupby: split, apply, combine | 18 |
| Segment 2 — Multiple aggregations and group keys | 18 |
| Break 1 | 5 |
| Segment 3 — Combining tables with merge | 18 |
| Segment 4 — Reshaping with pivot_table and melt | 18 |
| Break 2 | 5 |
| Segment 5 — Summarising a dataset by category for reporting | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste these two clean tables at the top of the notebook. `cities` is a small lookup table; note that it has a city (Kolkata) with no restaurant.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop",
             "Spice Route", "Burger Barn", "Idli Express", "Tandoor Tales"],
    "city": ["Pune", "Pune", "Chennai", "Delhi", "Mumbai", "Delhi", "Chennai", "Mumbai"],
    "rating": [4.2, 3.9, 4.5, 4.0, 3.8, 3.6, 4.4, 4.1],
    "votes": [820, 410, 1250, 95, 310, 230, 780, 1520],
    "cost_for_two": [600, 500, 300, 150, 900, 400, 250, 1200],
    "online_order": ["Yes", "Yes", "No", "Yes", "No", "Yes", "No", "Yes"],
})

cities = pd.DataFrame({
    "city": ["Pune", "Delhi", "Mumbai", "Chennai", "Kolkata"],
    "state": ["Maharashtra", "Delhi", "Maharashtra", "Tamil Nadu", "West Bengal"],
    "tier": [1, 1, 1, 2, 1],
})
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — groupby: Split, Apply, Combine `(18 min)`

> Instructor note: Students wrote a manual grouping loop with dictionaries in 4.2 (`totals[city] += amount`). Name it; `groupby` is that loop in one line.

**Hook-in** `(30 sec)`

"In 4.2 you built a dictionary of totals per city with a loop. Today that whole loop becomes `groupby`."

**Concept** `(4 min)`

Analogy: A teacher sorts a stack of exam papers into piles by class, works out the average of each pile, and then writes all the averages on one sheet. That is split, apply, combine.

**`groupby` splits a table into groups that share a value, applies a function such as `mean`, `sum`, or `count` to each group, and combines the results into one summary.**

Why it matters: "Per city", "per month", and "per customer" questions are the most common questions in analysis.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["table of 8 rows"] --> B["split by city"] --> C["apply mean to each pile"] --> D["combine: 4 rows"]
```

> **Say while pointing:** "Eight rows go in on the left, they are split into piles by city, each pile is summarised, and one row per city comes out on the right."

**Implementation / Demonstration** `(8 min)`

```python
print(df.groupby("city")["rating"].mean())
print(df.groupby("city")["votes"].sum())
print(df.groupby("city").size())
print(df.groupby("city")["cost_for_two"].agg(["mean", "min", "max"]))
print(df.groupby("online_order")["rating"].mean().round(2))
print(df.groupby("city")["votes"].sum().sort_values(ascending=False).head(2))
print(df["city"].value_counts().to_dict())
```

Expected:
```
city
Chennai    4.45
Delhi      3.80
Mumbai     3.95
Pune       4.05
Name: rating, dtype: float64
city
Chennai    2030
Delhi       325
Mumbai     1830
Pune       1230
Name: votes, dtype: int64
city
Chennai    2
Delhi      2
Mumbai     2
Pune       2
dtype: int64
           mean  min   max
city                      
Chennai   275.0  250   300
Delhi     275.0  150   400
Mumbai   1050.0  900  1200
Pune      550.0  500   600
online_order
No     4.23
Yes    3.96
Name: rating, dtype: float64
city
Chennai    2030
Mumbai     1830
Name: votes, dtype: int64
{'Pune': 2, 'Chennai': 2, 'Delhi': 2, 'Mumbai': 2}
```

Say: "Read the pattern aloud: `groupby` the column you want groups for, pick the column to summarise in brackets, then the function. The result is sorted by group name, and the group names become the index. `size()` counts rows per group, and `agg` takes a list when you want several summaries. Because we cleaned the city names last session, we get four groups, not eight."

**Key point**

**`df.groupby(group_column)[value_column].function()` answers every "per category" question.**

**Room check** `(30 sec)`

> **Ask:** "What does `df.groupby('city')['votes'].sum()` return, and how many rows does the result have?"
>
> **Answer:** The total votes per city; one row per city, so four rows here.

**Student try** `(3 min)`

Find the average `cost_for_two` for restaurants that accept online orders versus those that do not.

Success: Prints `No 483.33...` and `Yes 570.0` (No: 300, 900, 250; Yes: 600, 500, 150, 400, 1200).

---

## SEGMENT 2 — Multiple Aggregations and Group Keys `(18 min)`

**Hook-in** `(30 sec)`

"One number per group is a start. A manager's table usually has several columns per group, and sometimes groups of groups."

**Concept** `(4 min)`

Analogy: A school report card per class shows several things: number of students, average mark, highest mark. Named aggregation lets you design that report card column by column.

**Named aggregation `agg(new_name=(column, function))` builds a labelled multi-column summary, grouping by a list of columns gives groups of groups, and `transform` returns the group statistic aligned to every original row.**

Why it matters: This is how you build a summary table in one step, and `transform` lets you compare each row to its own group.

**Implementation / Demonstration** `(8 min)`

```python
r = df.groupby("city").agg(
    restaurants=("name", "count"),
    avg_rating=("rating", "mean"),
    total_votes=("votes", "sum"),
    max_cost=("cost_for_two", "max"),
).round(2)
print(r)
print(r.reset_index())

print(df.groupby(["city", "online_order"])["rating"].mean().round(2))
print(df.groupby(["city", "online_order"]).size().unstack(fill_value=0))

print(df.groupby("city")["rating"].transform("mean").round(2).tolist())
vs = (df["rating"] - df.groupby("city")["rating"].transform("mean")).round(2)
print(df.assign(vs_city=vs)[["name", "vs_city"]].head(4))
```

Expected:
```
         restaurants  avg_rating  total_votes  max_cost
city                                                   
Chennai            2        4.45         2030       300
Delhi              2        3.80          325       400
Mumbai             2        3.95         1830      1200
Pune               2        4.05         1230       600
      city  restaurants  avg_rating  total_votes  max_cost
0  Chennai            2        4.45         2030       300
1    Delhi            2        3.80          325       400
2   Mumbai            2        3.95         1830      1200
3     Pune            2        4.05         1230       600
city     online_order
Chennai  No              4.45
Delhi    Yes             3.80
Mumbai   No              3.80
         Yes             4.10
Pune     Yes             4.05
Name: rating, dtype: float64
online_order  No  Yes
city                 
Chennai        2    0
Delhi          0    2
Mumbai         1    1
Pune           0    2
[4.05, 4.05, 4.45, 3.8, 3.95, 3.8, 4.45, 3.95]
            name  vs_city
0  Biryani House     0.15
1    Pizza Point    -0.15
2    Dosa Corner     0.05
3      Chai Stop     0.20
```

Say: "`reset_index()` moves the city out of the index and back into a normal column, which is what you want before saving or merging. With two group keys you get a two-level index, and `unstack` spreads the second key into columns: a hint of the pivot table we meet shortly. And `transform` gives back a list as long as the original table, so Biryani House's 0.15 means it is 0.15 above the Pune average."

**Key point**

**Use named aggregation for report-style summaries, `reset_index` to flatten, and `transform` to compare each row with its group.**

**Room check** `(30 sec)`

> **Ask:** "What is the difference between `agg` and `transform` on a grouped column?"
>
> **Answer:** `agg` returns one row per group; `transform` returns a value for every original row.

**Student try** `(3 min)`

Build a table per `online_order` value showing the number of restaurants and the average `cost_for_two`.

Success: `No` has 3 restaurants with an average of 483.33; `Yes` has 5 with an average of 570.0.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: when the facts you need live in two different tables. That is the merge, the same idea as a SQL JOIN coming up in the next module."

---

## SEGMENT 3 — Combining Tables with merge `(18 min)`

**Hook-in** `(30 sec)`

"Our restaurants table knows each city but not its state. A second table knows city to state. To answer 'votes per state' we must combine them."

**Concept** `(4 min)`

Analogy: A school has a table of students with their class code, and another table of class codes with the teacher's name. To print a student's teacher, you match the code in both tables. That matching is a merge.

**`merge` combines two tables row by row where a key column matches; `how="inner"` keeps only matching keys, `how="left"` keeps every row of the left table, and `how="outer"` keeps all rows from both.**

Why it matters: Real data lives in several tables, and merge is the Pandas version of SQL joins, which you meet in the SQL module ahead.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["restaurants: name, city, ..."] --> C["merge on city"]
    B["cities: city, state, tier"] --> C
    C --> D["one table: name, city, state, tier"]
```

> **Say while pointing:** "Two tables go in, the shared `city` column is the matching key, and one wider table comes out."

**Implementation / Demonstration** `(8 min)`

```python
m = df.merge(cities, on="city", how="inner")
print(m.shape)
print(m[["name", "city", "state"]].head(3))

print(cities.merge(df, on="city", how="left").shape)
lj = cities.merge(df[["city", "name"]], on="city", how="left")
print(lj[lj["name"].isna()])
print(cities.merge(df, on="city", how="outer", indicator=True)["_merge"].value_counts().to_dict())

print(df.merge(cities[cities["city"] != "Delhi"], on="city", how="left")[["name", "city", "state"]].tail(4))
print(len(df), len(df.merge(cities, on="city")), len(df.merge(cities, on="city", how="left")))

a = pd.DataFrame({"id": [1, 2], "x": [10, 20]})
b = pd.DataFrame({"key": [1, 2], "y": [5, 6]})
print(a.merge(b, left_on="id", right_on="key"))
print(pd.concat([a, pd.DataFrame({"id": [3], "x": [30]})], ignore_index=True))
```

Expected:
```
(8, 8)
            name     city        state
0  Biryani House     Pune  Maharashtra
1    Pizza Point     Pune  Maharashtra
2    Dosa Corner  Chennai   Tamil Nadu
(9, 8)
      city        state  tier name
8  Kolkata  West Bengal     1  NaN
{'both': 8, 'left_only': 1, 'right_only': 0}
            name     city        state
4    Spice Route   Mumbai  Maharashtra
5    Burger Barn    Delhi          NaN
6   Idli Express  Chennai   Tamil Nadu
7  Tandoor Tales   Mumbai  Maharashtra
8 8 8
   id   x  key  y
0   1  10    1  5
1   2  20    2  6
   id   x
0   1  10
1   2  20
2   3  30
```

Say: "Inner merge gave 8 rows, each restaurant now carrying its state and tier. Kolkata has no restaurants, so an inner merge drops it, but a left merge starting from `cities` keeps it with `NaN` in the restaurant columns, which is a useful way to find 'cities with no restaurant'. `indicator=True` adds a `_merge` column that says where each row came from: `both`, `left_only`, or `right_only`. In the sixth print, Delhi was removed from the lookup, so a left merge keeps the Delhi restaurant but its state is `NaN`. A golden habit: compare row counts before and after, as in the `8 8 8` line. When key names differ, use `left_on` and `right_on`. And `concat` stacks rows, which is a different job from merge: stacking versus matching."

**Key point**

**Merge matches rows by a key, choose `inner`, `left`, or `outer` on purpose, and always compare row counts before and after.**

**Room check** `(30 sec)`

> **Ask:** "I want every restaurant kept even if its city is missing from the lookup table. Which `how`?"
>
> **Answer:** `how="left"`, with the restaurants table on the left.

**Student try** `(3 min)`

Merge `df` with `cities` and print the `name` and `tier` of restaurants in tier 2 cities.

Success: Prints `Dosa Corner` and `Idli Express`.

---

## SEGMENT 4 — Reshaping with `pivot_table` and `melt` `(18 min)`

**Hook-in** `(30 sec)`

"A moment ago `unstack` turned a second group key into columns. `pivot_table` does that deliberately, and `melt` is its reverse."

**Concept** `(4 min)`

Analogy: A school timetable can be written as a long list of lines ("Monday, period 1, Maths") or as a grid with days across and periods down. The grid is wide, the list is long. Pivot goes long to wide; melt goes wide to long.

**`pivot_table` turns a long table into a grid by choosing which column becomes rows, which becomes columns, and which values are aggregated, while `melt` collapses several columns back into one column of names and one column of values.**

Why it matters: Reports read best wide, while plotting tools and databases usually prefer long.

**Implementation / Demonstration** `(8 min)`

```python
p = df.pivot_table(index="city", columns="online_order", values="rating", aggfunc="mean").round(2)
print(p)
print(df.pivot_table(index="city", values=["votes", "cost_for_two"], aggfunc="sum"))
print(df.pivot_table(index="city", columns="online_order", values="name", aggfunc="count", fill_value=0))
print(df.pivot_table(index="city", values="votes", aggfunc="sum", margins=True))

w = pd.DataFrame({"city": ["Pune", "Delhi"], "jan": [100, 80], "feb": [120, 90], "mar": [130, 95]})
long = w.melt(id_vars="city", var_name="month", value_name="orders")
print(long)
print(long.pivot_table(index="city", columns="month", values="orders", aggfunc="sum")[["jan", "feb", "mar"]])
```

Expected:
```
online_order    No   Yes
city                    
Chennai       4.45   NaN
Delhi          NaN  3.80
Mumbai        3.80  4.10
Pune           NaN  4.05
         cost_for_two  votes
city                        
Chennai           550   2030
Delhi             550    325
Mumbai           2100   1830
Pune             1100   1230
online_order  No  Yes
city                    
Chennai        2    0
Delhi          0    2
Mumbai         1    1
Pune           0    2
         votes
city          
Chennai   2030
Delhi      325
Mumbai    1830
Pune      1230
All       5415
    city month  orders
0   Pune   jan     100
1  Delhi   jan      80
2   Pune   feb     120
3  Delhi   feb      90
4   Pune   mar     130
5  Delhi   mar      95
month  jan  feb  mar
city                
Delhi   80   90   95
Pune   100  120  130
```

Say: "In the first grid the `NaN` cells mean 'no restaurant in that combination', for example Pune has no online-`No` restaurant. `fill_value=0` turns gaps into zeros, which is right for counts. `margins=True` adds an `All` total row. For `melt`, `id_vars` stays put, the other columns collapse into `month` and `orders`, and we then pivoted it back, selecting the months in order."

**Key point**

**`pivot_table` makes long data wide for reading, `melt` makes wide data long for plotting and storing.**

**Room check** `(30 sec)`

> **Ask:** "A pivot cell shows `NaN` for Pune and `No`. What does that mean, and what shows 0 instead?"
>
> **Answer:** There is no Pune row with `No`; use `fill_value=0` (best for counts).

**Student try** `(3 min)`

Build a pivot with `online_order` as rows and `city` as columns showing the sum of `votes`, with gaps filled as 0.

Success: `No` row: Chennai 2030, Mumbai 310, others 0; `Yes` row: Delhi 325, Mumbai 1520, Pune 1230, Chennai 0.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the three tools together on one reporting question, the way you will use them in the weeks ahead."

---

## SEGMENT 5 — Summarising a Dataset by Category for Reporting `(18 min)`

**Hook-in** `(30 sec)`

"A manager asks: 'Give me a one-screen summary by state: how many restaurants, how good, how popular, and who is the best in each?' That needs merge, groupby, and a reshape."

**Concept** `(4 min)`

Analogy: Producing a monthly report is an assembly line: bring in the lookup data (merge), summarise (groupby), arrange for reading (pivot), and check that the totals still match the raw data.

**A reporting workflow merges the lookup columns first, then groups and aggregates, then reshapes for reading, and ends with a reconciliation check that the totals match the source.**

Why it matters: A summary that does not reconcile to the source is worse than no summary.

**Implementation / Demonstration** `(8 min)`

```python
mm = df.merge(cities, on="city", how="left")

rep = (
    mm.groupby("state")
    .agg(restaurants=("name", "count"),
         avg_rating=("rating", "mean"),
         total_votes=("votes", "sum"))
    .round(2)
    .sort_values("total_votes", ascending=False)
)
print(rep)

print(mm.pivot_table(index="state", columns="online_order", values="votes", aggfunc="sum", fill_value=0))

top = (mm.sort_values("rating", ascending=False)
         .groupby("state").head(1)[["state", "name", "rating"]]
         .sort_values("state"))
print(top)

print(rep["total_votes"].sum() == df["votes"].sum())
```

Expected:
```
             restaurants  avg_rating  total_votes
state                                            
Maharashtra            4        4.00         3060
Tamil Nadu             2        4.45         2030
Delhi                  2        3.80          325
online_order    No   Yes
state                   
Delhi            0   325
Maharashtra    310  2750
Tamil Nadu    2030     0
         state           name  rating
3        Delhi      Chai Stop     4.0
0  Maharashtra  Biryani House     4.2
2   Tamil Nadu    Dosa Corner     4.5
True
```

Say: "Step one merged `state` onto every restaurant, with a left merge so none is lost. Step two is the headline table: Maharashtra has four restaurants and the most votes. Step three pivots votes by state and online order. The 'best in each group' trick is sort, then `groupby().head(1)`. The last line is the reconciliation: the summary's total votes equal the raw total, so no row was lost or doubled by the merge."

**Key point**

**Merge, group, reshape, then reconcile: always check that totals in the summary match the source.**

**Room check** `(30 sec)`

> **Ask:** "What would the `True` at the end become if the lookup table had two rows for Pune?"
>
> **Answer:** `False`; the merge would duplicate the Pune restaurants and inflate the votes.

**Student try** `(3 min)`

Using `mm`, find the average `cost_for_two` per `tier` and print it.

Success: Tier 1 average is 625.0 and tier 2 average is 275.0.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Forgetting the aggregation

**Wrong:**
```python
df.groupby("city")["rating"]
```

**Right:**
```python
df.groupby("city")["rating"].mean()
```

**Why it matters:** Without a function you only get a grouped object, not numbers.

### Mistake 2: Grouping with non-numeric columns in a numeric summary

**Wrong:**
```python
df.groupby("city").mean()
```

**Right:**
```python
df.groupby("city")[["rating", "votes"]].mean()
```

**Why it matters:** The wrong version tries to average text columns such as `name` and raises `TypeError`; select the numeric columns you want.

### Mistake 3: Merging on a key with duplicates

**Wrong:**
```python
c2 = pd.concat([cities, pd.DataFrame({"city": ["Pune"], "state": ["Maharashtra"], "tier": [1]})])
df.merge(c2, on="city")   # 10 rows, not 8
```

**Right:**
```python
c2 = c2.drop_duplicates(subset="city")
df.merge(c2, on="city")   # 8 rows
```

**Why it matters:** Duplicate keys in the lookup table duplicate the matching rows and inflate every sum.

### Mistake 4: Using inner when you meant left

**Wrong:**
```python
df.merge(lookup, on="city", how="inner")
```

**Right:**
```python
df.merge(lookup, on="city", how="left")
```

**Why it matters:** Inner silently drops rows whose key is missing from the lookup, so totals shrink without warning.

### Mistake 5: Reading a group average as the overall average

**Wrong:**
```python
df.groupby("city")["rating"].mean().loc["Pune"]   # 4.05, then reported as "the average rating"
```

**Right:**
```python
df["rating"].mean()   # 4.0625 across all rows
```

**Why it matters:** A group average describes one group only; confusing it with the overall figure misleads the reader.

**Live room check:**

> **Ask:** "After a merge, my row count went from 8 to 10. What is the first thing to check?"
>
> **Answer:** Duplicate keys in the table you merged in (use `drop_duplicates` or `duplicated` on the key).

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Group and aggregate data with groupby | `df.groupby(col)[value].function()` splits, applies, and combines; use named `agg` for multi-column summaries and `reset_index` to flatten. |
| Combine DataFrames with merge, a pattern you will meet again as joins in the SQL module ahead | `merge` matches rows on a key; `inner`, `left`, and `outer` decide which rows survive; compare row counts before and after. |
| Reshape data with pivot_table or melt | `pivot_table` goes long to wide, `melt` goes wide to long. |
| Summarise a dataset by category for reporting | Merge lookups, group and aggregate, reshape for reading, then reconcile totals with the source. |

Quick fire (2 min, cold-call): "What are the three steps inside groupby? Which merge keeps all left rows? What does `melt` do? How do you check a merge did not duplicate rows?"

**Path forward:**
Databases and the SQL Landscape: SELECT Basics — You now summarise and join tables in Pandas. Next, the SQL module teaches the same ideas, selecting, filtering, grouping, and joining, directly inside relational databases, where your merge becomes a JOIN and your groupby becomes GROUP BY.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Draw the split-apply-combine picture on the first segment and point back to it every time a new aggregation appears.
- Merge is the most error-prone topic of the module. Insist on the habit of printing row counts before and after.
- Outputs were generated with Pandas 3.x; the `groupby().apply` pattern is avoided on purpose because its behaviour changed across versions.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] The setup DataFrames `df` and `cities` pasted at the top of the notebook

### Timing Contingencies

- Running short: Skip `melt` and `transform`.
- Running ahead: Show `how="right"`, `pd.merge` with `suffixes=`, and `df.groupby("city")["rating"].agg(["mean", "std"])`.

### Answer Key

- S1 Student try: `df.groupby("online_order")["cost_for_two"].mean()` gives No 483.33 and Yes 570.0.
- S2 Student try: `df.groupby("online_order").agg(restaurants=("name", "count"), avg_cost=("cost_for_two", "mean")).round(2)`.
- S3 Student try: `m = df.merge(cities, on="city"); print(m[m["tier"] == 2][["name", "tier"]])`.
- S4 Student try: `df.pivot_table(index="online_order", columns="city", values="votes", aggfunc="sum", fill_value=0)`.
- S5 Student try: `mm.groupby("tier")["cost_for_two"].mean()`, which gives tier 1 as 625.0 and tier 2 as 275.0.

### Glossary

- **groupby:** Splits a table into groups, summarises each, and combines the results.
- **Aggregation:** A function like `mean`, `sum`, or `count` that reduces a group to one value.
- **merge:** Combines two tables by matching a key column.
- **Key:** The column used to match rows between tables.
- **Left / inner / outer join:** Rules for which unmatched rows are kept.
- **pivot_table:** Long to wide reshape with aggregation.
- **melt:** Wide to long reshape.
- **Reconciliation:** Checking that summary totals equal the source totals.
