# Aggregating and Combining: groupby, merge, and reshape

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Cleaning Data II: Type Conversions and Tidying</b><br/><i>&#40;Types, Messy Text&#41;</i><br/>You turned a messy table into one with correct types, consistent labels, and clean column names."])
  end
  CS{{Current Session<br/><b>Aggregating and Combining: groupby, merge, and reshape</b><br/><i>Summarise clean data by category, join tables together, and reshape results for reporting</i><br/>groupby &middot; merge &middot; pivot_table &middot; Reshaping}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>From Rows to Answers</b><br/>Summaries, joins, and reshapes turn a pile of rows into the tables behind SQL queries, charts, and model features."])
    RV(["Real-Life Value<br/><b>The Monthly Report</b><br/>Sales by region, ratings by city, and orders by month are all one groupby away, and joining a lookup table adds the labels managers care about."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Databases and the SQL Landscape: SELECT Basics</b><br/><i>&#40;SQL, Tables&#41;</i><br/>Starts querying relational databases with SELECT."])
    F2(["Upcoming Session<br/><b>Filtering: WHERE and Operators</b><br/><i>&#40;WHERE, LIKE&#41;</i><br/>Filters rows in SQL, the counterpart of boolean masks in Pandas."])
    F3(["Upcoming Module<br/><b>Module 3 Part B: Visualization and Data Storytelling</b><br/><i>&#40;Charts, Insights&#41;</i><br/>Turns summarised data into charts and business stories."])
  end
  P1 ==>|&nbsp;Clean Data&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Same Ideas, SQL&nbsp;| F1
  F1 ==>|&nbsp;Filter Rows&nbsp;| F2
  F2 ==>|&nbsp;Show Insights&nbsp;| F3
  classDef previous fill:#eef4ff,stroke:#4f7ccf,color:#111827,stroke-width:2px;
  classDef current fill:#fff4d6,stroke:#d9a321,color:#111827,stroke-width:3px;
  classDef value fill:#eaf8ef,stroke:#3f9f63,color:#111827,stroke-width:2px;
  classDef future fill:#f4ecff,stroke:#8a61d1,color:#111827,stroke-width:2px;
  class P1 previous;
  class CS current;
  class CV,RV value;
  class F1,F2,F3 future;
  linkStyle default stroke-width:3px
```

---

## What You'll Learn

In this pre-read, you'll discover:

- How `groupby` replaces the dictionary-and-loop grouping you wrote by hand, using a simple three-step idea: split, apply, combine
- How to build a one-screen summary table with several columns per category
- How `merge` joins two tables on a shared key, and why checking row counts is the most important habit
- How to flip data between long and wide shapes with `pivot_table` and `melt`
- How to produce a reporting table whose totals you can prove match the original data

---

## Detailed Explanation

### groupby: split, apply, combine

A teacher sorts a stack of exam papers into piles by class, works out the average of each pile, and writes the averages on one sheet. `groupby` does exactly that.

```
Split      divide the rows into piles that share a value (one pile per city)
Apply      run a function on each pile (mean, sum, count, min, max)
Combine    collect the results into one summary table
```

In an earlier session you did this with a loop and a dictionary of totals. In Pandas it is one line:

```python
df.groupby("city")["rating"].mean()      # average rating per city
df.groupby("city")["votes"].sum()        # total votes per city
df.groupby("city").size()                # how many rows per city
```

Read it like a sentence: group by `city`, take the `rating` column, compute the `mean`. The result has one row per group, sorted by group name, and the group names become the index.

```
city
Chennai    4.45
Delhi      3.80
Mumbai     3.95
Pune       4.05
```

You can ask for several summaries at once with `agg(["mean", "min", "max"])`, and chain sorting to rank the groups: `.sort_values(ascending=False).head(2)` gives the top two.

> **Key mental model:** `groupby` does not calculate anything by itself. It prepares the piles. The function you add at the end does the calculating.

---

### Multiple aggregations and group keys

A real report card per class shows several facts: number of students, average mark, best mark. **Named aggregation** lets you design each column of the summary:

```python
summary = df.groupby("city").agg(
    restaurants=("name", "count"),
    avg_rating=("rating", "mean"),
    total_votes=("votes", "sum"),
    max_cost=("cost_for_two", "max"),
).round(2)
```

Each line says `new_column_name=("source_column", "function")`. After this, `reset_index()` moves `city` from the index back into a normal column, which is what you want before saving or merging.

You can group by two columns to get groups inside groups:

```python
df.groupby(["city", "online_order"])["rating"].mean()
df.groupby(["city", "online_order"]).size().unstack(fill_value=0)
```

`unstack` spreads the second key across the columns, giving a grid. A third tool, `transform`, returns the group statistic for **every original row** rather than one row per group:

```python
df["rating"] - df.groupby("city")["rating"].transform("mean")
```

This tells you how far each restaurant sits above or below its own city's average.

> **Common misconception:** "`transform` and `agg` are the same." `agg` shrinks the table to one row per group; `transform` keeps every row.

---

### merge: combining tables on a key

Often the facts you need live in two tables. The restaurants table knows each restaurant's city, and a separate `cities` table knows each city's state. To get votes per state, you match the tables on `city`.

```
restaurants: name, city, rating, votes ...      cities: city, state, tier
                    \                               /
                     ------ merge on "city" ------
                                  |
              one wider table: name, city, rating, ..., state, tier
```

```python
df.merge(cities, on="city", how="inner")
```

The `how` argument decides which rows survive:

```
inner   only keys found in BOTH tables
left    every row of the left table; NaN where the right has no match
outer   every row from both tables
```

Using `indicator=True` adds a column saying where each row came from (`both`, `left_only`, `right_only`), which is excellent for finding unmatched keys. If the key columns have different names, use `left_on="id", right_on="key"`. To simply stack rows from two tables with the same columns, use `pd.concat`, which is a different job: stacking, not matching.

Merge is the Pandas version of a SQL `JOIN`. You will meet the same idea with the same names, `INNER JOIN` and `LEFT JOIN`, in the SQL module ahead.

The most important habit: **compare row counts before and after.** If 8 restaurants go in and 10 come out, the lookup table probably has duplicate keys, and every sum you calculate afterwards will be inflated.

> **Watch out:** An inner merge silently drops rows whose key is missing from the other table. If you wanted to keep every restaurant, use `how="left"` and check for `NaN` afterwards.

---

### Reshaping: pivot_table and melt

A school timetable can be written as a long list ("Monday, period 1, Maths") or as a grid with days across and periods down. The grid is **wide**, the list is **long**. Reporting reads best wide; plotting tools and databases prefer long.

```python
# long -> wide
df.pivot_table(index="city", columns="online_order", values="rating", aggfunc="mean")
```

```
online_order    No   Yes
city
Chennai       4.45   NaN
Delhi          NaN  3.80
Mumbai        3.80  4.10
Pune           NaN  4.05
```

You choose three things: which column becomes the **rows** (`index`), which becomes the **columns** (`columns`), and which values are aggregated with which function (`values`, `aggfunc`). A `NaN` cell means no rows exist for that combination, for example Pune has no restaurant that refuses online orders. `fill_value=0` replaces gaps with zero, which is right for counts, and `margins=True` adds an `All` total.

The reverse is `melt`, which collapses several columns into one column of names and one of values:

```python
wide.melt(id_vars="city", var_name="month", value_name="orders")
```

```
city  jan  feb  mar        city   month  orders
Pune  100  120  130   ->   Pune   jan    100
Delhi  80   90   95        Delhi  jan     80
                          Pune   feb    120   ... and so on
```

`id_vars` are the columns that stay put; everything else is melted.

> **Rule of thumb:** Pivot to read, melt to plot or store.

---

### Summarising by category for reporting

A report usually needs all three tools in sequence.

```
Question: "One summary by state: how many restaurants, how good, how popular,
           and which restaurant is best in each?"

1. Merge     add the state to every restaurant        df.merge(cities, on="city", how="left")
2. Group     count, average, and sum per state        groupby("state").agg(...)
3. Reshape   votes by state and online-order          pivot_table(...)
4. Rank      best restaurant in each state            sort_values then groupby().head(1)
5. Reconcile does the summary total equal the source? rep["total_votes"].sum() == df["votes"].sum()
```

The last step is the one beginners skip, and it is the one that catches mistakes. If the totals in your summary do not match the totals in the raw data, a merge duplicated or dropped rows somewhere. A summary that does not reconcile is worse than no summary, because people will trust it.

> **Habit worth building:** End every report with one line that proves the totals match the source.

---

### Bringing it together: from clean rows to a trusted summary

```
Clean table  ->  merge in lookup columns (check row count)
             ->  groupby + agg for the headline table
             ->  pivot_table for the readable grid
             ->  reconcile with the source
```

Notice how every step depends on the earlier sessions: clean labels make groups and merge keys match, correct types make aggregations possible, and boolean filters often narrow the rows before you group.

> **Forward connection:** The next module teaches SQL, where a `groupby` becomes `GROUP BY` and a `merge` becomes a `JOIN`. The thinking is identical; only the syntax changes.

---

## Practice Exercises

**1. Pattern Recognition — Which tool?**

For each question, choose `groupby`, `merge`, `pivot_table`, `melt`, or `concat`:

- A. Average rating per city
- B. Add each restaurant's state, using a separate city-to-state table
- C. A grid of total votes with cities down the side and online-order Yes/No across the top
- D. Stack January's sales table under February's (same columns)

---

**2. Spot The Error — The summary that crashes**

```python
df.groupby("city").mean()
```

This raises a `TypeError` on a table that has `name` and `online_order` text columns. Why, and how would you change the line to average only `rating` and `votes`?

---

**3. Real-Life Application — Sales by region**

You have an `orders` table with `order_id`, `store_id`, and `amount`, and a `stores` table with `store_id`, `region`, and `manager`. Describe the steps to produce total sales per region, naming the Pandas functions and which `how` you would use for the merge and why.

---

**4. Concept Detective — The inflated total**

Before a merge, a table of 8 restaurants has total votes of 5415. After merging with a city lookup, the total is 6645 and the table has 10 rows. Nothing raised an error. Explain what probably happened and how you would confirm and fix it.

---

**5. Planning Ahead — Design the report**

A manager wants: "For each state, the number of restaurants, the average rating, and the best-rated restaurant, plus a grid of votes by state and online-order status." Write the plan: which tables you need, the order of steps (merge, group, reshape, rank), the `how` for the merge, and the reconciliation check you would run at the end.
