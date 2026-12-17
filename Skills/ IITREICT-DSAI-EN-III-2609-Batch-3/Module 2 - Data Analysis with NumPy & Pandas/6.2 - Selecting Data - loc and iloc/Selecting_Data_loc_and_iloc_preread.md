# Selecting Data: loc and iloc

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Loading and Inspecting Data with Pandas</b><br/><i>&#40;read_csv, info&#41;</i><br/>You loaded a CSV, took a first look, and wrote down the problems you found."])
  end
  CS{{Current Session<br/><b>Selecting Data: loc and iloc</b><br/><i>Pull out exactly the rows and columns you need, by label, by position, or by condition</i><br/>Selection &middot; loc &middot; iloc &middot; Indexing}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Precise Control Over Tables</b><br/>Filtering, cleaning, grouping, and later model preparation all start with choosing the right rows and columns."])
    RV(["Real-Life Value<br/><b>Answering Specific Questions</b><br/>Questions like 'which restaurants in Pune have more than 500 votes' become one line of code instead of manual scrolling."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Filtering, Sorting, and Deriving Columns</b><br/><i>&#40;Filtering, Dates&#41;</i><br/>Combines conditions, sorting, and new columns to answer business questions."])
    F2(["Upcoming Session<br/><b>Cleaning Data I: Missing Values and Duplicates</b><br/><i>&#40;Missing Values, Outliers&#41;</i><br/>Finds and fixes the gaps, repeats, and extreme values in a dataset."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Know Your Data&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Ask Questions&nbsp;| F1
  F1 ==>|&nbsp;Fix Data&nbsp;| F2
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

- Why a DataFrame gives you two ways to point at data, and how the cinema-seat analogy keeps them straight
- How `loc` finds rows and columns by name, and the surprising way its slices include the end
- How `iloc` counts by position exactly like the list slicing you already know
- How to filter rows with conditions, and why parentheses suddenly matter
- How to combine all three tools to answer a specific question from a restaurant dataset

---

## Detailed Explanation

### Label or position? Two ways to point at the same data

In a cinema you can find a seat by its printed ticket ("row F, seat 12") or by counting ("sixth row, twelfth seat"). A DataFrame offers the same two addressing systems.

```
loc    selects by LABEL      the names in the index and the column headings
iloc   selects by POSITION   integers counted from 0, just like list indexing
```

With a list, you only ever had positions: `fruits[1]` gives the second item. A DataFrame has labels as well. When the index is the default `0, 1, 2, ...` the two systems agree, which hides the difference. When they disagree, you find out:

```python
s2 = pd.Series([10, 20, 30], index=[2, 0, 1])
s2.loc[0]    # 20   the item labelled 0
s2.iloc[0]   # 10   the first item
```

> **Key mental model:** Ask yourself first: "Do I mean the row *called* this, or the row *this far down*?" Then pick `loc` or `iloc`.

---

### `loc`: selecting by label

The pattern is `df.loc[rows, columns]`: rows first, then columns, both by label.

```python
df.loc[2]                         # the whole row labelled 2
df.loc[2, "name"]                 # one cell
df.loc[1:3]                       # rows labelled 1, 2 AND 3
df.loc[1:3, "name":"rating"]      # a block: rows 1-3, columns name through rating
df.loc[[0, 2, 4], ["name", "city"]]   # specific rows and columns by list
```

Pay attention to the slice: **`loc` includes the end label**, so `df.loc[1:3]` returns three rows. This is the opposite of list slicing.

`loc` becomes very readable when a meaningful column is the index:

```python
d = df.set_index("name")
d.loc["Dosa Corner", "rating"]    # 4.5
```

> **Common misconception:** "Slices always exclude the end." That is true for lists and `iloc`, but not for `loc`, because labels have no natural "one past" position.

---

### `iloc`: selecting by position

`iloc` ignores every label. It counts from 0, supports negative positions, and **excludes the end** of a slice, exactly like a Python list.

```python
df.iloc[0]            # first row
df.iloc[0, 1]         # first row, second column
df.iloc[1:3]          # positions 1 and 2 (two rows)
df.iloc[:3, [0, 2]]   # first three rows, columns at positions 0 and 2
df.iloc[-1]           # last row
df.iloc[-2:, :2]      # last two rows, first two columns
```

A side-by-side check shows why mixing them is risky:

```
df.loc[1:3]    ->  3 rows   (labels 1, 2, 3)
df.iloc[1:3]   ->  2 rows   (positions 1, 2)
```

Use `iloc` when you care about "the first five" or "the last row", whatever their labels happen to be.

> **Rule of thumb:** `iloc` is `loc` with the labels switched off. If you know list slicing, you already know `iloc`.

---

### Filtering rows with boolean conditions

Most business questions say "all the rows where...". That is a condition, and it works through a **boolean mask**, a True/False value for each row, just like the NumPy masks you met earlier.

```python
mask = df["rating"] >= 4.2           # True/False for every row
df.loc[mask]                         # keep only the True rows
df.loc[mask, ["name", "rating"]]     # ...and choose columns at the same time
```

To combine conditions, use `&` for and, `|` for or, and `~` for not, and put each condition in parentheses:

```python
df.loc[(df["rating"] > 4.0) & (df["cost_for_two"] < 500), ["name", "rating"]]
df.loc[(df["city"] == "Delhi") | (df["city"] == "Pune"), "name"]
df.loc[df["city"].isin(["Mumbai", "Chennai"]), "name"]    # shorter "or"
```

Python's `and` and `or` do not work here, because they cannot handle a whole column of True/False values at once.

Notice that the result keeps the **original index labels**. If rows 0, 2, and 6 pass the filter, those are the labels you see, which matters when you later use `loc` on the result.

> **Common misconception:** "Filtering renumbers the rows." It does not. Use `reset_index(drop=True)` if you want a fresh count.

---

### Targeted slices: combining position, label, and condition

Real questions mix the tools. Think of a GPS: "the third building" (position), "Mehta Towers" (label), "any building with a pharmacy" (condition).

```python
# Names, cities, and votes of popular restaurants
top = df.loc[df["votes"] >= 700, ["name", "city", "votes"]]

# The first row of that result, by position
top.iloc[0]["name"]

# The name of the best-rated restaurant: idxmax gives a label, loc uses it
df.loc[df["rating"].idxmax(), "name"]
```

`loc` can also update values safely in one step:

```python
df.loc[df["name"] == "Chai Stop", "rating"] = 4.1
```

The pattern is: **condition for rows, list for columns**. Write the rows first (which restaurants?), then the columns (which facts about them?).

> **Habit worth building:** Before running a selection, say it out loud: "These rows, by this rule; these columns, by name." It prevents most mistakes.

---

### Bringing it together: a decision flow for selecting

```
Do I know the exact row/column NAMES?         -> df.loc[...]
Do I know the exact POSITIONS (first, last)?  -> df.iloc[...]
Do I know a RULE ("rating above 4")?          -> df.loc[condition, columns]
Do I need one result from a filtered table?   -> .iloc[0], idxmax(), or reset_index()
```

Keep three facts in mind: `loc` includes the slice end, `iloc` excludes it, and filtering keeps the old labels.

> **Forward connection:** Next session extends the condition idea with several rules at once, sorting, and new columns made from old ones.

---

## Practice Exercises

**1. Pattern Recognition — loc or iloc?**

Say which tool fits each request best:

- A. The last five rows of the table
- B. The `rating` of the restaurant named `Dosa Corner` (name is the index)
- C. All restaurants with `cost_for_two` under 300
- D. The first three columns of the table

---

**2. Spot The Error — The wrong row count**

A student wants the first two rows and writes:

```python
df.loc[0:2]
```

How many rows come back? Why is that not two, and how would you fix it using `iloc` or by changing the `loc` slice?

---

**3. Real-Life Application — A delivery-app filter**

Using a table with columns `name`, `city`, `rating`, `votes`, `online_order`, write one `loc` line that returns the name and rating of restaurants in `Pune` that have a rating of at least 4.0 and accept online orders. Describe each part of the line.

---

**4. Concept Detective — The key that disappeared**

```python
top = df.loc[df["votes"] >= 700]
print(top.loc[1])
```

This raises `KeyError: 1`, even though `top` clearly has several rows. Explain why, and give two different ways to get the second row of `top`.

---

**5. Planning Ahead — Choose the tool**

You are building a report: (a) the top three restaurants by votes, (b) the name of the cheapest restaurant, (c) all restaurants in Delhi or Mumbai. For each, decide whether you would use `iloc`, `loc` with a label, or `loc` with a condition, and outline the steps (for example, sorting or `idxmin`) before writing code.
