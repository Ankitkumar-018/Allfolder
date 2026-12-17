# From NumPy to Pandas: Series and DataFrames

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>NumPy Foundations: Arrays and Vectorised Operations</b><br/><i>&#40;Arrays, Broadcasting&#41;</i><br/>You learned that arrays hold one data type and let you compute across all values without loops."])
  end
  CS{{Current Session<br/><b>From NumPy to Pandas: Series and DataFrames</b><br/><i>See how labels turn arrays into the tables that real analysis runs on</i><br/>Pandas &middot; Series &middot; DataFrames &middot; Index}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Table You Will Use Everywhere</b><br/>From cleaning to SQL comparisons to machine learning, nearly every later session works on a DataFrame."])
    RV(["Real-Life Value<br/><b>Spreadsheets in Code</b><br/>Analysts at companies replace manual spreadsheet work with DataFrames because the same steps can be repeated on new data in seconds."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Loading and Inspecting Data with Pandas</b><br/><i>&#40;CSV, Inspection&#41;</i><br/>Brings real files into DataFrames and gives them a first look."])
    F2(["Upcoming Session<br/><b>Selecting Data: loc and iloc</b><br/><i>&#40;Selection, Indexing&#41;</i><br/>Teaches precise row and column selection by label and by position."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Add Labels&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Real Files&nbsp;| F1
  F1 ==>|&nbsp;Pick Precisely&nbsp;| F2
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

- Why Pandas is "NumPy with name tags", and what a Series adds to an array
- How a DataFrame is really a dictionary of columns in disguise, and how to build one in two different ways
- What the mysterious numbers on the left of every table (the index) actually do
- The one-bracket versus two-bracket rule that decides whether you get a Series or a DataFrame
- A quick first-look routine for any small table

---

## Detailed Explanation

### A Series: an array with name tags

Last session you stored ratings as `np.array([4.2, 3.9, 4.5])`. The trouble is that positions 0, 1, 2 do not tell you which restaurant is which. A **Series** fixes this by attaching a label to every value.

```
NumPy array                       Pandas Series
[4.2, 3.9, 4.5]                   Biryani House   4.2
                                  Pizza Point     3.9
                                  Dosa Corner     4.5
 values only                       index (labels) + values
```

```python
import pandas as pd

s = pd.Series([4.2, 3.9, 4.5],
              index=["Biryani House", "Pizza Point", "Dosa Corner"],
              name="rating")
s["Pizza Point"]     # 3.9    look up by label
s.iloc[0]            # 4.2    look up by position
s * 2                # vectorised maths still works
s[s > 4.0]           # masks still work
```

A Series is a one-dimensional array with an **index** (the labels) and one data type. Underneath, `s.values` is an ordinary NumPy array, which is why everything from last session still works. A useful analogy: an array is a row of lockers with numbers; a Series gives each locker a name tag.

> **Key mental model:** Pandas matches data by label, not by position. If you add two Series, Pandas lines up matching labels and gives `NaN` (missing) where a label is in only one of them.

---

### A DataFrame: a table made of Series

A **DataFrame** is a two-dimensional table of rows and labelled columns. Each column is a Series, and all the columns share the same row index.

```
          name           city     rating  cost_for_two
0   Biryani House        Pune      4.2        600
1   Pizza Point          Pune      3.9        500
2   Dosa Corner          Chennai   4.5        300
3   Chai Stop            Delhi     4.0        150
 ^
index (row labels)     columns (each is a Series)
```

You already know two ways to hold this data in plain Python, and both make a DataFrame:

```python
# 1) Dictionary of lists -> each key becomes a column
df = pd.DataFrame({
    "name":   ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop"],
    "city":   ["Pune", "Pune", "Chennai", "Delhi"],
    "rating": [4.2, 3.9, 4.5, 4.0],
})

# 2) List of dictionaries -> each dictionary becomes a row
df = pd.DataFrame([
    {"name": "Biryani House", "rating": 4.2},
    {"name": "Dosa Corner"},          # missing rating -> NaN
])
```

The second shape is exactly what you got from the API in the earlier session: a list of records. If a record lacks a key, Pandas fills the gap with `NaN`.

> **Habit worth building:** Always check `df.shape` after building a table. It returns `(rows, columns)`, and is the quickest way to confirm you got the table you expected.

---

### Rows, columns, and the index

Think of a school register: each student (row) has a roll number (index) and each subject (column) has a heading. To read a mark you need both.

```python
df["name"]                 # one column   -> a Series
df[["name", "rating"]]     # two columns  -> a DataFrame
df.iloc[0]                 # one row      -> a Series (labels = column names)
df.loc[1, "city"]          # one cell by row label and column name
```

The rule to remember: **one name inside the brackets returns a Series; a list of names inside the brackets returns a DataFrame.** That is why `df[["name"]]` (with double brackets) gives a one-column DataFrame rather than a Series.

By default the index is `0, 1, 2, ...`, but you can promote any column to be the index:

```python
d2 = df.set_index("name")
d2.loc["Pizza Point", "rating"]    # 3.9
```

Now the restaurant name labels each row, and the `name` column is no longer a regular column.

> **Common misconception:** The index is not a column of data. It is the set of labels for rows, and it does not appear in `df.columns`.

---

### Connecting DataFrames to the Python you already know

Everything in a DataFrame translates back to a structure you have met.

```
Pandas                          Plain Python / NumPy
df["rating"]                    a NumPy array   -> df["rating"].to_numpy()
df["city"]                      a list          -> df["city"].tolist()
one row                         a dictionary    -> df.to_dict(orient="records")[0]
whole table                     dict of lists   -> the shape you passed to DataFrame()
```

Because columns are built on arrays, last session's vectorised maths works directly on columns:

```python
df["cost_per_person"] = df["cost_for_two"] / 2     # new column from an old one
df["is_top"] = df["rating"] >= 4.2                 # a True/False column
df["rating"].mean()                                # 4.15
```

Assigning to a new column name creates the column. Dropping works the other way, but note that `df.drop(columns=[...])` returns a new DataFrame, so you write `df = df.drop(...)`.

> **Forward connection:** The comparison `df["rating"] >= 4.2` is a boolean mask, the same idea as in NumPy. Soon you will use masks to filter whole tables.

---

### Inspecting a small DataFrame

Before you analyse anything, take a quick first look. Four commands cover most needs:

```
df.head(2)          first 2 rows        (tail() gives the last rows)
df.info()           column names, types, and how many values are present
df.describe()       count, mean, std, min, quartiles, max for number columns
df["city"].value_counts()     how many times each category appears
```

`info()` is the health check. It lists each column's **dtype** (data type) and a Non-Null Count. If a count is lower than the number of rows, some values are missing. `describe()` only summarises numeric columns by default.

A sample of what `info()` shows for our four-restaurant table:

```
RangeIndex: 4 entries, 0 to 3
 #   Column        Non-Null Count  Dtype
 0   name          4 non-null      str
 1   rating        4 non-null      float64
 2   cost_for_two  4 non-null      int64
```

In older Pandas versions text columns show as `object` instead of `str`; they mean the same thing for now.

> **Habit worth building:** Run `head`, `info`, and `describe` on every table you open, before any analysis. It takes ten seconds and catches wrong types and gaps early.

---

### Bringing it together: from Python data to an inspected table

Here is the whole workflow in one place, using only what this session covered:

```
1. Start with Python data    dictionary of lists or list of dictionaries
2. Build the table           df = pd.DataFrame(data)
3. Check its shape           df.shape  ->  (4, 4)
4. Select what you need      df["rating"], df[["name", "city"]]
5. Add a derived column      df["cost_per_person"] = df["cost_for_two"] / 2
6. Inspect                   df.head(), df.info(), df.describe()
```

Every one of these steps reuses a skill from earlier: dictionaries and lists to build, indexing to select, and NumPy-style maths to derive.

> **Forward connection:** In the next session the data will not come from a dictionary typed by hand. It will come from a CSV file with thousands of rows, and the same `head`, `info`, and `describe` routine will be your first look.

---

## Practice Exercises

**1. Pattern Recognition — Series or DataFrame?**

What does each expression return (a Series, a DataFrame, or a single value)?

- A. `df["rating"]`
- B. `df[["rating"]]`
- C. `df[["name", "city"]]`
- D. `df["rating"].mean()`

---

**2. Spot The Error — The table that will not build**

```python
import pandas as pd

df = pd.DataFrame({"name": ["A", "B", "C"], "marks": [70, 80]})
```

Which error appears, why, and how do you fix it? Also say which Python structure you could use instead to let the missing mark become `NaN`.

---

**3. Real-Life Application — Turning an API reply into a table**

An API returns this list of records:

```python
users = [
    {"name": "Asha", "city": "Pune"},
    {"name": "Ravi", "city": "Delhi"},
    {"name": "Meera"},
]
```

Describe what `pd.DataFrame(users)` produces: its shape, and what value appears for Meera's city. Then say which command you would run to confirm that a value is missing.

---

**4. Concept Detective — Two Series that will not add up**

```python
a = pd.Series([1, 2, 3], index=["a", "b", "c"])
b = pd.Series([10, 20, 30], index=["c", "a", "d"])
print(a + b)
```

The result is `a 21.0, b NaN, c 13.0, d NaN`. Explain why Pandas did not just add position 0 to position 0, and why the numbers became floats.

---

**5. Planning Ahead — A first-look checklist**

You are given a new table of 5,000 online orders. Write a numbered checklist of at least four commands you would run first, and say what question each one answers (for example, "How big is it?" or "Are any values missing?").
