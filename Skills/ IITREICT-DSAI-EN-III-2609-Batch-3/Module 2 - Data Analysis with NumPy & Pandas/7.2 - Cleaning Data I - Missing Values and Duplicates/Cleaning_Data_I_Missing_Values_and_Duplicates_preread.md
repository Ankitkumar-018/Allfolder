# Cleaning Data I: Missing Values and Duplicates

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Filtering, Sorting, and Deriving Columns</b><br/><i>&#40;Filtering, Dates&#41;</i><br/>You combined filters, sorting, new columns, and dates to answer business questions."])
  end
  CS{{Current Session<br/><b>Cleaning Data I: Missing Values and Duplicates</b><br/><i>Find the gaps, repeats, and extreme values in a dataset and fix them with rules you can defend</i><br/>Missing Values &middot; Duplicates &middot; Outliers &middot; Why Cleaning Matters}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Trustworthy Inputs</b><br/>Grouping, charts, and machine learning models are only as good as the data they receive, so cleaning protects every later module."])
    RV(["Real-Life Value<br/><b>Numbers a Manager Can Trust</b><br/>One unnoticed outlier can make average prices look five times too high, and duplicates quietly double-count revenue."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Cleaning Data II: Type Conversions and Tidying</b><br/><i>&#40;Types, Messy Text&#41;</i><br/>Converts columns to the right types and tidies inconsistent text."])
    F2(["Upcoming Session<br/><b>Aggregating and Combining: groupby, merge, and reshape</b><br/><i>&#40;groupby, merge&#41;</i><br/>Summarises clean data by category and combines tables."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Real Data Is Messy&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Fix Columns&nbsp;| F1
  F1 ==>|&nbsp;Summarise&nbsp;| F2
  F2 ==>|&nbsp;Query Data&nbsp;| F3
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

- How to measure exactly how much of a dataset is missing, before touching anything
- Why "drop it" and "fill it" are both defensible, and the rule of thumb that tells you which to pick
- How duplicate rows quietly inflate every count, and why the definition of "the same record" matters
- A simple, explainable rule (the IQR rule) for spotting outliers, and what to do after you spot one
- A real before-and-after example showing how dirty data changed an average cost from 2768 to 550

---

## Detailed Explanation

### Why cleaning comes first

Imagine a teacher computing a class average from a register that has blank marks, a student listed twice, and one mark typed as 1000 instead of 100. The average would be nonsense, and nothing in the calculation would warn you. Data analysis works the same way: Pandas happily computes a mean from dirty data and gives you a confident-looking wrong answer.

```
Dirty data  ->  correct code  ->  wrong answer   (and no error message)
Clean data  ->  correct code  ->  right answer
```

Cleaning means finding and fixing three kinds of dirt: **missing values** (blanks), **duplicates** (repeats), and **outliers** (values that do not belong). The order is: inspect, fix, verify.

> **Key mental model:** Code can only be as correct as the data it sees. Cleaning is not a chore before the analysis; it is part of the analysis.

---

### Detecting missing values

A **missing value** is a cell with no data. Pandas shows it as `NaN` ("Not a Number"). The key tool is `isna()`, which returns True where a value is missing.

```python
raw.isna().sum()            # how many missing, per column
raw.isna().mean() * 100     # what percentage, per column
raw[raw.isna().any(axis=1)] # show the damaged rows
```

For a 12-row restaurant table, `isna().sum()` might show:

```
name            0
rating          2      <-- 16.7% of rows
cost_for_two    1      <--  8.3% of rows
```

`any(axis=1)` asks "does this row contain at least one gap?", so you can look at the actual damaged rows and see if there is a pattern, for example all the gaps being in new restaurants.

Never test for missing values with `== np.nan`. `NaN` is not equal to anything, including itself, so `df[df["rating"] == np.nan]` always returns zero rows.

> **Common misconception:** "If there is no error, nothing is missing." Pandas does not complain about gaps. You must look for them.

---

### Dropping versus filling

Once you know where the gaps are, you have two main choices.

```
Drop   Remove the rows (or columns) that have gaps
       df.dropna()                        any gap in the row
       df.dropna(subset=["rating"])       only if THIS column has a gap

Fill   Replace the gap with a stand-in value
       df["rating"].fillna(df["rating"].median())
```

Think of three students who missed an exam. The teacher can leave them out of the average (drop) or give each the class median (fill). Dropping loses information; filling invents some. Both must be defensible.

A practical rule of thumb:

```
Few rows affected and the column is essential  ->  drop those rows
Numeric column                                  ->  fill with median (or a group median)
Category column                                 ->  fill with "Unknown" or the most common value
Ordered data, like days in a row                ->  forward-fill (ffill) is sometimes sensible
```

The **median** is usually safer than the mean for filling because outliers do not move it. A **group median** is even better when groups differ: fill a missing rating with the median rating of that city, using `groupby("city")["rating"].transform("median")`.

Never fill a numeric column with 0 unless zero genuinely means "none". Filling a missing cost with 0 invents free restaurants and drags averages down.

> **Rule of thumb:** Whatever you choose, write one sentence explaining why. If you cannot justify it, you have not chosen yet.

---

### Finding and removing duplicates

A **duplicate row** repeats the values of another row. Duplicates double-count votes, revenue, and customers.

```python
raw.duplicated().sum()                 # how many repeats
raw[raw.duplicated(keep=False)]        # show ALL copies side by side
raw.drop_duplicates()                  # keep the first copy, drop the rest
```

The important question is: *what makes two rows the same record?* By default Pandas compares every column. You can narrow that with `subset`:

```python
raw.drop_duplicates(subset=["name", "city"])    # same name AND same city
```

Choose the subset carefully. Two restaurants called "Pizza Point" in different cities are two branches, not duplicates, so `subset=["name"]` alone would wrongly delete one. After removal, `reset_index(drop=True)` renumbers the rows.

```
Row 1   Pizza Point  Pune  3.9  410  500
Row 8   Pizza Point  Pune  3.9  410  500     <-- identical: a true duplicate
```

> **Habit worth building:** Look at the duplicates with `keep=False` before dropping, so you see what you are about to delete.

---

### Detecting outliers with a simple, defensible rule

An **outlier** is a value far from the rest. In a class where heights run from 140 to 180 cm, a recorded 1,800 cm is almost certainly a typing error. The **IQR rule** spots such values without eyeballing:

```
Q1  = the 25th percentile          Q3 = the 75th percentile
IQR = Q3 - Q1
Lower fence = Q1 - 1.5 * IQR       Upper fence = Q3 + 1.5 * IQR
Anything outside the fences is flagged
```

```python
c = raw["cost_for_two"]
q1, q3 = c.quantile(0.25), c.quantile(0.75)
iqr = q3 - q1
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
raw[(c < lo) | (c > hi)]
```

For the restaurant costs, Q1 is 325 and Q3 is 800, so the upper fence is 1512.5, and a cafe with a cost of 25000 is clearly flagged.

Why does it matter? Compare the average with and without that one value:

```
Mean with the outlier:     2768
Mean without the outlier:   545
Median either way:          500
```

Notice that the median hardly moves. That is why the median is the robust choice.

A flagged value is a question, not a verdict. You have three options: **remove** the row if it is clearly an error, **cap** it at the fence using `clip(upper=hi)`, or **investigate** it, because it might be a real luxury restaurant.

> **Common misconception:** "Outliers are always mistakes." Sometimes they are the most interesting rows in the dataset. Look before you delete.

---

### Bringing it together: a cleaning pipeline with proof

Do the steps in a sensible order, like washing a car: mud first, then soap, then dry.

```
1. Remove duplicates        raw.drop_duplicates()
2. Fill missing values      median for numbers, "Unknown" for categories
3. Treat outliers           flag with IQR, then remove, cap, or investigate
4. Verify                   isna().sum().sum() == 0 and duplicated().sum() == 0
5. Compare before/after     shapes and key averages
```

Remove duplicates before filling, so a repeated row does not count twice in the median you use. After the steps, check your work:

```
Before cleaning:   12 rows,  average cost = 2768
After cleaning:    10 rows,  average cost =  550     (0 missing, 0 duplicates)
```

A manager who read 2768 would think restaurants are wildly expensive. The cleaned number tells the truth. That difference is the whole reason cleaning comes first.

> **Forward connection:** Even after this session, two columns in the data may still be stored as the wrong type or hold messy text. The next session fixes types, formatting, and column names.

---

## Practice Exercises

**1. Pattern Recognition — Drop, fill, or investigate?**

For each situation, say whether you would drop, fill (and with what), or investigate:

- A. 2 of 5,000 rows have a missing `city`
- B. 30% of `rating` values are missing in a numeric column
- C. A `cost_for_two` of 25000 in a table where most values are 150 to 1200
- D. A missing `delivery_minutes` value in a column where ratings differ a lot by city

---

**2. Spot The Error — The missing values that were not found**

```python
missing = df[df["rating"] == np.nan]
print(len(missing))   # prints 0, but df.info() shows 2 missing ratings
```

Why does this print 0, and what is the correct way to find the rows?

---

**3. Real-Life Application — A double-counted revenue report**

A sales table lists order #1041 twice (all columns identical). Revenue for the month looks higher than the bank statement. Describe the steps you would take to confirm the cause, remove the problem, and verify it is fixed, naming the functions you would use.

---

**4. Concept Detective — The average that changed fivefold**

Costs are `[150, 250, 300, 350, 500, 600, 700, 900, 1200, 25000]`. The mean is far above every value except one, but the median is 550. Explain why, and say which one you would report to describe a "typical" restaurant.

---

**5. Planning Ahead — Your cleaning checklist**

You receive a file of 20,000 food-delivery orders. Write a numbered cleaning plan (at least five steps) that states the order of the steps, the exact check you would run after each, and one sentence on how you would justify each decision to a manager.
