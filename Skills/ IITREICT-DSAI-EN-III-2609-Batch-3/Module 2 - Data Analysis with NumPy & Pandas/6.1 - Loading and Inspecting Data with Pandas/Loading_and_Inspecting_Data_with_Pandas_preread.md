# Loading and Inspecting Data with Pandas

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>From NumPy to Pandas: Series and DataFrames</b><br/><i>&#40;Series, DataFrames&#41;</i><br/>You learned that a DataFrame is a table of labelled columns and built small ones by hand."])
  end
  CS{{Current Session<br/><b>Loading and Inspecting Data with Pandas</b><br/><i>Bring a real CSV file into Python and learn to read it critically before using it</i><br/>Loading Data &middot; CSV &middot; Inspecting DataFrames &middot; Column Types}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Starting Point of Every Analysis</b><br/>Every remaining session, from cleaning to machine learning, begins with loading data and checking what you actually received."])
    RV(["Real-Life Value<br/><b>Catch Problems Early</b><br/>Companies lose money on reports built from files with wrong types or missing values, and a ten-second inspection prevents most of it."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Selecting Data: loc and iloc</b><br/><i>&#40;Selection, Indexing&#41;</i><br/>Pulls out exactly the rows and columns you need by label or by position."])
    F2(["Upcoming Session<br/><b>Filtering, Sorting, and Deriving Columns</b><br/><i>&#40;Filtering, Dates&#41;</i><br/>Answers business questions by filtering and sorting rows and creating new columns."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Real Files&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Pick Precisely&nbsp;| F1
  F1 ==>|&nbsp;Ask Questions&nbsp;| F2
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

- How a single line of Pandas replaces the CSV-reading loop you wrote earlier, and what to do when a file is not a plain comma-separated one
- The quick "walk-through" routine (head, tail, sample, shape) that tells you what you are dealing with
- Why `info()` is the most valuable command for catching hidden problems, including how one stray word can turn a number column into text
- How to summarise a table in seconds with `describe` and `value_counts`
- How to write an inspection report of a messy restaurant dataset before you fix anything

---

## Detailed Explanation

### Loading a CSV: one line replaces a loop

In the earlier CSV session you opened a file and processed it line by line. Pandas does the same job in a single call.

```python
import pandas as pd

df = pd.read_csv("zomato_sample.csv")
```

**`pd.read_csv`** reads a comma-separated file, uses the first row as column names, builds a DataFrame, and guesses a data type for each column. The file on disk is never changed. You get a copy in memory.

A useful analogy: loading a CSV is like importing a spreadsheet into a fresh workbook. The original stays safe on the drive.

Not every file is plain. A few options cover most real cases:

```
sep=";"                     the fields are separated by semicolons, not commas
usecols=["name", "rating"]  load only the columns you need
nrows=1000                  load only the first 1000 rows (useful for huge files)
```

If you forget `sep=";"` on a semicolon file, Pandas will not complain. It loads one giant column holding the whole line, which is a classic silent mistake.

> **Common misconception:** "No error means the file loaded correctly." Pandas only reports an error when it cannot read the file at all, not when it reads it wrongly.

---

### The walk-through: head, tail, sample, and shape

When you move into a new flat you walk through it: the front door, the last room, a couple of random cupboards. Do the same with a table.

```
df.head()          first 5 rows         (head(3) for the first 3)
df.tail(2)         last 2 rows
df.sample(3)       3 random rows        (random_state=1 makes it repeatable)
df.shape           (rows, columns)      (10, 7)
df.columns         the column names
```

Why look at more than the top? Files are often sorted, so the first rows may be the best ones, and the broken rows may be at the bottom or in the middle. In a real Zomato file, the top rows might be popular restaurants with full information, while new restaurants further down have missing ratings.

Pandas may hide columns with `...` when a table is wide. This line fixes that:

```python
pd.set_option("display.max_columns", None)
```

> **Habit worth building:** Always check `df.shape` right after loading. If you expected 9,000 restaurants and see 90, something went wrong before you wrote a single line of analysis.

---

### Reading `info()`: types and gaps in one view

`df.info()` is the health check of a DataFrame. For every column it shows the name, how many values are present (**non-null count**), and the **dtype**.

```
 #   Column        Non-Null Count  Dtype
 0   name          10 non-null     str
 1   rating        10 non-null     str        <-- ratings should be numbers!
 2   votes         10 non-null     int64
 3   cost_for_two  9 non-null      float64    <-- 9 of 10: one missing value
```

Two warning signs to learn:

- **A numeric-looking column shown as text.** If even one value is something like `NEW` or `Rs. 500`, Pandas reads the whole column as text, and you cannot calculate an average.
- **A non-null count below the number of rows.** That means missing values (shown as `NaN`).

There is also a subtle effect: a whole-number column with a missing value becomes `float64`, because `NaN` is a decimal-style value. That is why `600` appears as `600.0`.

You can also get these facts separately: `df.dtypes` lists types and `df.isna().sum()` counts missing values per column.

> **Key mental model:** Pandas guesses types from the data. When the guess is wrong, the data is telling you it is dirty.

---

### Summarising: describe, value_counts, and unique

Once the structure looks right, ask about the values.

```python
df.describe()                  # numeric columns: count, mean, std, min, 25%, 50%, 75%, max
df["city"].value_counts()      # how many restaurants per city
df["city"].nunique()           # how many different cities
df["online_order"].unique()    # which different values exist
```

`describe()` tells you a lot at once. A `min` of 0 where it should be impossible, a `max` far above the 75% value, or a `count` lower than the others are all clues. Here is an example of the output for the numeric columns:

```
        votes  cost_for_two
count    10.0           9.0       <-- 9, not 10: a gap
mean    615.5         583.3
min       0.0         150.0       <-- zero votes: new restaurants?
max    1520.0        1200.0
```

Notice what is missing. `rating` does not appear in `describe()` at all, because it is stored as text. When a column you expect is absent, it has the wrong type.

For text columns, `describe(include="all")` shows `unique` (how many different values) and `freq` (how often the most common one occurs). If `unique` is lower than `count` in a column that should be unique, such as restaurant names, you may have duplicates.

> **Rule of thumb:** A column missing from `describe()` is almost always a column with the wrong type.

---

### Spotting obvious issues: writing an inspection report

A building inspector does not repair a house on the first visit. They walk through, note every problem, and hand over a list. Treat your first look at data the same way.

```
Problem                     Evidence                              Check
Rating stored as text       info() says str; one value is "NEW"   df["rating"].unique()
Missing cost                9 non-null of 10                      df.isna().sum()
Duplicate row               Pizza Point appears twice             df.duplicated().sum()
Zero votes                  min of votes is 0                     (df["votes"] == 0).sum()
```

Each check is one line:

```python
df["rating"].unique()                   # reveals "NEW" among the numbers
df[df["rating"] == "NEW"]               # shows the affected row
df.duplicated().sum()                   # counts exact duplicate rows
df[df.duplicated(keep=False)]           # shows all copies of duplicates
```

Do not fix anything yet. A written list of issues with evidence becomes the plan for the next sessions: duplicates and missing values come first, then type conversions and tidying.

> **Forward connection:** You will meet each of these problems again as a named topic: missing values and duplicates in the cleaning session, and wrong types and messy text a session after that.

---

### Bringing it together: the first-look routine

Whenever you receive a new CSV, run the same routine:

```
1. Load           df = pd.read_csv("file.csv")        (add sep= if needed)
2. Size           df.shape
3. Look           df.head(), df.tail(), df.sample(5)
4. Types and gaps df.info()
5. Summarise      df.describe(), df["col"].value_counts()
6. Write the report   problem, column, how many rows
```

This takes about two minutes and prevents hours of confusion later. Every analyst, from a student to a senior data scientist, does some version of it.

> **Forward connection:** Next session you will learn to select exactly the rows and columns you want, and the first look you did today tells you which ones to pick.

---

## Practice Exercises

**1. Pattern Recognition — Which command answers the question?**

Match each question to the best command (`shape`, `info`, `describe`, `value_counts`, `duplicated`):

- A. How many restaurants are in each city?
- B. Is any column stored as the wrong type?
- C. How many rows and columns are there?
- D. Are there repeated rows?

---

**2. Spot The Error — The one-column table**

```python
df = pd.read_csv("prices.csv")
print(df.shape)   # (500, 1)
print(df.head(2))
```

The output shows one column named `item;price;city` and values like `Tea;20;Pune`. What went wrong and how do you fix the load?

---

**3. Real-Life Application — Inspecting a delivery file**

Your manager sends a CSV of 8,000 food-delivery orders with columns `order_id`, `city`, `amount`, `delivery_minutes`. Write the first five commands you would run and what you hope to learn from each.

---

**4. Concept Detective — The vanished column**

You run `df.describe()` on a restaurant table and the `rating` column is not in the output, even though it clearly exists. Also, `df["rating"].mean()` raises a `TypeError`. Explain what is going on and how you would confirm it with one command.

---

**5. Planning Ahead — An inspection report**

Given this `info()` output, write a short report listing each problem, the column, and how many rows are affected, and say which one you would investigate first and why:

```
 #   Column        Non-Null Count  Dtype
 0   name          200 non-null    str
 1   rating        200 non-null    str
 2   votes         200 non-null    int64
 3   cost_for_two  188 non-null    float64
```
