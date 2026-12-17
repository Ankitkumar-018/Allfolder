# Instructor Reference: Session 5.2 — From NumPy to Pandas: Series and DataFrames

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, NumPy, Pandas | Prior: NumPy Foundations: Arrays and Vectorised Operations | Next: Loading and Inspecting Data with Pandas | Visual load: Medium

**Goal:** Show students that a Pandas Series and DataFrame are labelled arrays and tables built from the lists, dictionaries, and arrays they already know.

**Student profile:** Knows Python lists and dictionaries and just learned NumPy arrays, but has only ever seen data as unlabelled numbers.

**Key outcome:** By the end, every student can build a small DataFrame from a dictionary or list of dictionaries, explain rows, columns, and the index, and inspect it.

| Block | Minutes |
|---|---|
| Segment 1 — The Series: a labelled array | 18 |
| Segment 2 — Building a DataFrame from lists and dictionaries | 18 |
| Break 1 | 5 |
| Segment 3 — Rows, columns, and the index | 18 |
| Segment 4 — Connecting DataFrames back to Python and NumPy | 18 |
| Break 2 | 5 |
| Segment 5 — Inspecting a small DataFrame | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

All demos use one tiny Zomato-style restaurant table so students see the same data grow across the session.

---

## SEGMENT 1 — The Series: A Labelled Array `(18 min)`

> Instructor note: NumPy arrays, `mean`, and masks were taught last session. Name them and build on them.

**Hook-in** `(30 sec)`

"Last session `np.array([4.2, 3.9, 4.5])` gave us three ratings, but which restaurant is which? Position 0, 1, 2 is easy to forget. Pandas adds names."

**Concept** `(4 min)`

Analogy: A NumPy array is a row of lockers with only numbers on the doors. A Pandas Series puts a name tag on each locker, so you can ask for "Pizza Point" instead of "locker 1".

**A Series is a one-dimensional array with an index, a label attached to every value, and a single data type.**

Why it matters: Labels let you look data up by meaning, and let Pandas line up different Series by name automatically.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["np.array: values only"] --> B["pd.Series: index + values"]
    B --> C["DataFrame: many Series sharing one index"]
```

> **Say while pointing:** "An array has the values; a Series adds labels; a DataFrame is just several Series side by side."

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

s = pd.Series(
    [4.2, 3.9, 4.5],
    index=["Biryani House", "Pizza Point", "Dosa Corner"],
    name="rating",
)
print(s)
print(s["Pizza Point"])
print(s.iloc[0])
print(s.values)
print(type(s.values))
print(s * 2)
print(s[s > 4.0])
print(s.mean())

print(pd.Series([10, 20, 30]))

a = pd.Series([1, 2, 3], index=["a", "b", "c"])
b = pd.Series([10, 20, 30], index=["c", "a", "d"])
print(a + b)
```

Expected:
```
Biryani House    4.2
Pizza Point      3.9
Dosa Corner      4.5
Name: rating, dtype: float64
3.9
4.2
[4.2 3.9 4.5]
<class 'numpy.ndarray'>
Biryani House    8.4
Pizza Point      7.8
Dosa Corner      9.0
Name: rating, dtype: float64
Biryani House    4.2
Dosa Corner      4.5
Name: rating, dtype: float64
4.2
0    10
1    20
2    30
dtype: int64
a    21.0
b     NaN
c    13.0
d     NaN
dtype: float64
```

Say: "`s.values` is a plain NumPy array, so a Series sits on top of an array. Maths and masks work exactly as before. If you give no index, Pandas numbers items 0, 1, 2. And when we add two Series, Pandas matches by label, not by position: `a` plus `a` gave 21, and unmatched labels became `NaN` (missing)."

**Key point**

**A Series is an array plus labels, and Pandas matches data by label, not position.**

**Room check** `(30 sec)`

> **Ask:** "What does `s * 2` return, an array or a Series?"
>
> **Answer:** A Series, with the same labels and doubled values.

**Student try** `(3 min)`

Create a Series of three cities' temperatures `[28, 31, 25]` labelled `Pune`, `Delhi`, `Chennai`, then print only the cities above 26.

Success: Prints Pune 28 and Delhi 31.

---

## SEGMENT 2 — Building a DataFrame from Lists and Dictionaries `(18 min)`

**Hook-in** `(30 sec)`

"A Series is one column. A restaurant table has name, city, rating, and cost together. That is a DataFrame, and you already know how to build one: a dictionary."

**Concept** `(4 min)`

Analogy: A DataFrame is a spreadsheet inside Python. Each column is one Series with a header, and each row is one record. A dictionary of lists is the same thing written sideways: key is the column name, list is the column's values.

**A DataFrame is a two-dimensional table of rows and labelled columns, where each column is a Series and all columns share the same row index.**

Why it matters: Almost all real datasets are tables, and this is the structure you will use in every remaining module.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

data = {
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop"],
    "city": ["Pune", "Pune", "Chennai", "Delhi"],
    "rating": [4.2, 3.9, 4.5, 4.0],
    "cost_for_two": [600, 500, 300, 150],
}
df = pd.DataFrame(data)
print(df)

rows = [
    {"name": "Biryani House", "rating": 4.2},
    {"name": "Pizza Point", "rating": 3.9},
    {"name": "Dosa Corner"},
]
print(pd.DataFrame(rows))

print(pd.DataFrame([["A", 1], ["B", 2]], columns=["x", "y"]))
print(df.shape, len(df), df.columns.tolist(), df.index)
```

Expected:
```
            name     city  rating  cost_for_two
0  Biryani House     Pune     4.2           600
1    Pizza Point     Pune     3.9           500
2    Dosa Corner  Chennai     4.5           300
3      Chai Stop    Delhi     4.0           150
            name  rating
0  Biryani House     4.2
1    Pizza Point     3.9
2    Dosa Corner     NaN
   x  y
0  A  1
1  B  2
(4, 4) 4 ['name', 'city', 'rating', 'cost_for_two'] RangeIndex(start=0, stop=4, step=1)
```

Say: "A dictionary of lists gives columns; a list of dictionaries gives rows, exactly what the API returned last week. In the second table `Dosa Corner` has no rating, so Pandas fills `NaN` for the gap. `shape` is `(rows, columns)`."

**Key point**

**A dictionary of lists builds columns; a list of dictionaries builds rows; either way you get a DataFrame.**

**Room check** `(30 sec)`

> **Ask:** "What does `df.shape` return and in what order?"
>
> **Answer:** A tuple `(number of rows, number of columns)`.

**Student try** `(3 min)`

Build a DataFrame of three students with `name` and `marks` columns using a dictionary of lists, and print its shape.

Success: Prints a three-row table and `(3, 2)`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: how to ask for one column, one row, or one cell, and what that index on the left really is."

---

## SEGMENT 3 — Rows, Columns, and the Index `(18 min)`

**Hook-in** `(30 sec)`

"The table from Segment 2 has numbers 0 to 3 on the left that we did not create. That is the index, and understanding it is half of Pandas."

**Concept** `(4 min)`

Analogy: Think of a school register. Each student (row) has a roll number (index), and each subject (column) has a heading. To find a mark you need the roll number and the subject.

**A column is selected with `df["col"]` and returns a Series; several columns with `df[["a", "b"]]` return a DataFrame; the index labels the rows and can be replaced with `set_index`.**

Why it matters: Knowing what each selection returns prevents most beginner errors.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop"],
    "city": ["Pune", "Pune", "Chennai", "Delhi"],
    "rating": [4.2, 3.9, 4.5, 4.0],
    "cost_for_two": [600, 500, 300, 150],
})

print(df["name"])
print(type(df["name"]))
print(df[["name", "rating"]])
print(type(df[["name", "rating"]]))
print(df.iloc[0])
print(df.loc[1, "city"])

d2 = df.set_index("name")
print(d2)
print(d2.loc["Pizza Point", "rating"])
print(d2.index.tolist())
print(df.dtypes)
```

Expected:
```
0    Biryani House
1      Pizza Point
2      Dosa Corner
3        Chai Stop
Name: name, dtype: str
<class 'pandas.Series'>
            name  rating
0  Biryani House     4.2
1    Pizza Point     3.9
2    Dosa Corner     4.5
3      Chai Stop     4.0
<class 'pandas.DataFrame'>
name            Biryani House
city                     Pune
rating                    4.2
cost_for_two              600
Name: 0, dtype: object
Pune
                  city  rating  cost_for_two
name                                        
Biryani House     Pune     4.2           600
Pizza Point       Pune     3.9           500
Dosa Corner    Chennai     4.5           300
Chai Stop        Delhi     4.0           150
3.9
['Biryani House', 'Pizza Point', 'Dosa Corner', 'Chai Stop']
name                str
city                str
rating          float64
cost_for_two      int64
dtype: object
```

Say: "One pair of brackets with one name gives a Series; two pairs of brackets gives a DataFrame. A row is also a Series, whose labels are the column names. Setting `name` as the index moved it out of the columns and onto the left. Note: if your Pandas is older than version 3, text columns show as `object` instead of `str`. Same data, different label."

**Key point**

**`df["col"]` gives a Series, `df[["col"]]` gives a DataFrame, and the index is the label for each row.**

**Room check** `(30 sec)`

> **Ask:** "What type does `df[['name']]` return, with two sets of brackets, even for one column?"
>
> **Answer:** A DataFrame, because passing a list of column names always returns a DataFrame.

**Student try** `(3 min)`

From `df`, print only the `city` and `cost_for_two` columns, and print the type of the result.

Success: A two-column table, then `<class 'pandas.DataFrame'>`.

---

## SEGMENT 4 — Connecting DataFrames Back to Python and NumPy `(18 min)`

**Hook-in** `(30 sec)`

"A DataFrame is not a new world. Every piece is something you have met: columns are arrays, rows are dictionaries, and the table is a dictionary of lists."

**Concept** `(4 min)`

Analogy: Think of a three-language dictionary. The same ideas written in Python lists, in NumPy arrays, and in Pandas columns; you just translate between them.

**A DataFrame converts freely to the structures it grew from: `.to_numpy()` for arrays, `.tolist()` for lists, and `.to_dict()` for dictionaries.**

Why it matters: You will often drop back to plain Python or NumPy for a step, and then return to Pandas.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop"],
    "city": ["Pune", "Pune", "Chennai", "Delhi"],
    "rating": [4.2, 3.9, 4.5, 4.0],
    "cost_for_two": [600, 500, 300, 150],
})

df["cost_per_person"] = df["cost_for_two"] / 2
print(df)

df["is_top"] = df["rating"] >= 4.2
print(df[["name", "is_top"]])

print(df["rating"].to_numpy())
print(df.to_dict(orient="records")[0])
print(df["city"].tolist())
print(df["rating"].mean(), df["cost_for_two"].max())

df2 = df.drop(columns=["is_top"])
print(df2.columns.tolist())
```

Expected:
```
            name     city  rating  cost_for_two  cost_per_person
0  Biryani House     Pune     4.2           600            300.0
1    Pizza Point     Pune     3.9           500            250.0
2    Dosa Corner  Chennai     4.5           300            150.0
3      Chai Stop    Delhi     4.0           150             75.0
            name  is_top
0  Biryani House    True
1    Pizza Point   False
2    Dosa Corner    True
3      Chai Stop   False
[4.2 3.9 4.5 4. ]
{'name': 'Biryani House', 'city': 'Pune', 'rating': 4.2, 'cost_for_two': 600, 'cost_per_person': 300.0, 'is_top': True}
['Pune', 'Pune', 'Chennai', 'Delhi']
4.15 600
['name', 'city', 'rating', 'cost_for_two', 'cost_per_person']
```

Say: "The `cost_per_person` column was created with the same vector maths from last session, `df['cost_for_two'] / 2`. And `to_dict(orient='records')` gives back the list-of-dictionaries shape, the same shape that JSON and APIs use."

**Key point**

**A DataFrame is a dictionary of Series, so list, dictionary, and NumPy skills transfer directly.**

**Room check** `(30 sec)`

> **Ask:** "How would I get the `rating` column as a NumPy array?"
>
> **Answer:** `df["rating"].to_numpy()`.

**Student try** `(3 min)`

Add a column `rating_pct` equal to `rating / 5 * 100` and print the name and `rating_pct` columns.

Success: Biryani House shows 84.0, Pizza Point 78.0, Dosa Corner 90.0, Chai Stop 80.0.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the three-command first look that you will run on every table you ever open."

---

## SEGMENT 5 — Inspecting a Small DataFrame `(18 min)`

**Hook-in** `(30 sec)`

"Now we have a table. Before touching it, a good analyst looks at it: how big, which types, what summary. Next session we do this on a real file; today we practise on our small one."

**Concept** `(4 min)`

Analogy: Before cooking with new ingredients you glance at them, smell them, and check the labels. Inspection commands are the glance, smell, and label check for data.

**`head` and `tail` show the first and last rows, `info` shows column types and missing counts, `describe` summarises the numeric columns, and `value_counts` counts the categories in a column.**

Why it matters: These commands catch wrong types and missing values before they ruin an analysis.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop"],
    "city": ["Pune", "Pune", "Chennai", "Delhi"],
    "rating": [4.2, 3.9, 4.5, 4.0],
    "cost_for_two": [600, 500, 300, 150],
})
df["cost_per_person"] = df["cost_for_two"] / 2
df["is_top"] = df["rating"] >= 4.2

print(df.head(2))
print(df.tail(1))
df.info()
print(df.describe())
print(df["city"].value_counts())
```

Expected:
```
            name  city  rating  cost_for_two  cost_per_person  is_top
0  Biryani House  Pune     4.2           600            300.0    True
1    Pizza Point  Pune     3.9           500            250.0   False
        name   city  rating  cost_for_two  cost_per_person  is_top
3  Chai Stop  Delhi     4.0           150             75.0   False
<class 'pandas.DataFrame'>
RangeIndex: 4 entries, 0 to 3
Data columns (total 6 columns):
 #   Column           Non-Null Count  Dtype  
---  ------           --------------  -----  
 0   name             4 non-null      str    
 1   city             4 non-null      str    
 2   rating           4 non-null      float64
 3   cost_for_two     4 non-null      int64  
 4   cost_per_person  4 non-null      float64
 5   is_top           4 non-null      bool   
dtypes: bool(1), float64(2), int64(1), str(2)
memory usage: 296.0 bytes
         rating  cost_for_two  cost_per_person
count  4.000000      4.000000         4.000000
mean   4.150000    387.500000       193.750000
std    0.264575    201.556444       100.778222
min    3.900000    150.000000        75.000000
25%    3.975000    262.500000       131.250000
50%    4.100000    400.000000       200.000000
75%    4.275000    525.000000       262.500000
max    4.500000    600.000000       300.000000
city
Pune       2
Chennai    1
Delhi      1
Name: count, dtype: int64
```

Say: "`info` is the health check: 4 rows, 6 columns, 4 non-null in every column, meaning nothing is missing. `describe` only covers numeric columns. Memory usage and `str` versus `object` can differ by Pandas version; do not worry about those lines."

**Key point**

**Before analysing any table, run `head`, `info`, and `describe`.**

**Room check** `(30 sec)`

> **Ask:** "Which command tells you whether any column has missing values?"
>
> **Answer:** `df.info()`, via the Non-Null Count column.

**Student try** `(3 min)`

On the restaurant table, print the three-row `head`, then print how many rows have `rating` of 4.0 or above using `(df["rating"] >= 4.0).sum()`.

Success: A three-row table, then `3`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Wrong column name or case

**Wrong:**
```python
df["Rating"]
```

**Right:**
```python
df["rating"]
```

**Why it matters:** Column names are case-sensitive, and this raises `KeyError: 'Rating'`; print `df.columns` when unsure.

### Mistake 2: Columns of different lengths

**Wrong:**
```python
pd.DataFrame({"a": [1, 2], "b": [3]})
```

**Right:**
```python
pd.DataFrame({"a": [1, 2], "b": [3, 4]})
```

**Why it matters:** Pandas raises `ValueError: All arrays must be of the same length`, because a table must be rectangular.

### Mistake 3: Confusing Series and DataFrame

**Wrong:**
```python
df["name", "rating"]
```

**Right:**
```python
df[["name", "rating"]]
```

**Why it matters:** Several columns need a list inside the brackets, otherwise Pandas looks for a column whose name is a tuple.

### Mistake 4: Forgetting that `shape` is not a function

**Wrong:**
```python
df.shape()
```

**Right:**
```python
df.shape
```

**Why it matters:** `shape` is an attribute, so adding parentheses raises `TypeError`; `head()` and `info()` are methods and do need them.

### Mistake 5: Expecting `df.drop` to change the original

**Wrong:**
```python
df.drop(columns=["is_top"])
print(df.columns.tolist())  # still has is_top
```

**Right:**
```python
df = df.drop(columns=["is_top"])
```

**Why it matters:** Most Pandas methods return a new object and leave the original untouched, so you must assign the result.

**Live room check:**

> **Ask:** "I ran `df.drop(columns=['city'])` and then `print(df.columns.tolist())` and `city` is still there. Why?"
>
> **Answer:** `drop` returns a new DataFrame and did not change `df`; I need `df = df.drop(...)`.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain how a Pandas Series and DataFrame build on arrays | A Series is an array plus an index of labels; a DataFrame is a table of Series sharing one index. |
| Create a DataFrame and understand rows, columns, and the index | Build from a dictionary of lists or a list of dictionaries; `shape` is `(rows, columns)` and the index labels the rows. |
| Connect Python list and dictionary knowledge to DataFrame structure | Dictionary of lists gives columns, list of dictionaries gives rows, and `.tolist()`, `.to_numpy()`, `.to_dict()` convert back. |
| Inspect a small DataFrame | Use `head`, `tail`, `info`, `describe`, and `value_counts` to understand a table before using it. |

Quick fire (2 min, cold-call): "What does `df['a']` return? What about `df[['a']]`? What is the index? What does `shape` give?"

**Path forward:**
Loading and Inspecting Data with Pandas — You can now build and inspect tables by hand. Next, we load real tabular data from a CSV file, including a first look at a restaurant dataset, and learn to spot obvious problems.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Students often think `df["col"]` returns a list. Keep reminding them it is a Series with labels.
- Output was generated with Pandas 3.x. In Pandas 2.x, text columns show `object` and some `info()` memory numbers differ.
- The index confuses beginners; show `df.index` several times and use `set_index` once to prove it is just a label.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] No data files needed (all tables are built from dictionaries)

### Timing Contingencies

- Running short: Skip the label-alignment example (`a + b`) in Segment 1.
- Running ahead: Show `df.sort_values("rating")` and `df.rename(columns=...)` as a preview of upcoming sessions.

### Answer Key

- S1 Student try: `t = pd.Series([28, 31, 25], index=["Pune", "Delhi", "Chennai"]); print(t[t > 26])`.
- S2 Student try: `pd.DataFrame({"name": ["A", "B", "C"], "marks": [70, 80, 90]}).shape` is `(3, 2)`.
- S3 Student try: `df[["city", "cost_for_two"]]` and `type(...)` is `pandas.DataFrame`.
- S4 Student try: `df["rating_pct"] = df["rating"] / 5 * 100`.
- S5 Student try: `print(df.head(3)); print((df["rating"] >= 4.0).sum())` prints `3`.

### Glossary

- **Series:** A one-dimensional labelled array.
- **DataFrame:** A two-dimensional labelled table.
- **Index:** The labels for the rows.
- **Column:** One named Series inside a DataFrame.
- **NaN:** "Not a Number", Pandas' marker for a missing value.
- **dtype:** The data type of a column.
- **Attribute vs method:** `df.shape` is read as is; `df.head()` is called with parentheses.
