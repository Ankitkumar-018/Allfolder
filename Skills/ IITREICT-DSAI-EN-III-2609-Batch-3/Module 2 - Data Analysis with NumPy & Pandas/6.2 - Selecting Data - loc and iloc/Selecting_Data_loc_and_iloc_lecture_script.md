# Instructor Reference: Session 6.2 — Selecting Data: loc and iloc

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas | Prior: Loading and Inspecting Data with Pandas | Next: Filtering, Sorting, and Deriving Columns | Visual load: Medium

**Goal:** Get students to select exactly the rows and columns they need, by label with `loc`, by position with `iloc`, and by condition with boolean masks.

**Student profile:** Can load and inspect a DataFrame and knows list indexing and slicing, but selects data with ad-hoc brackets and gets confused by the index.

**Key outcome:** By the end, every student can say whether a selection is label-based or position-based, write it with `loc` or `iloc`, and retrieve a targeted slice from a restaurant dataset.

| Block | Minutes |
|---|---|
| Segment 1 — Label versus position | 18 |
| Segment 2 — Selecting by label with loc | 18 |
| Break 1 | 5 |
| Segment 3 — Selecting by position with iloc | 18 |
| Segment 4 — Filtering rows with boolean conditions | 18 |
| Break 2 | 5 |
| Segment 5 — Retrieving a targeted slice from a real dataset | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** All demos use this clean 8-row restaurant table (the cleaned-up sibling of last session's file). Paste it at the top of the notebook.

```python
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
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Label versus Position `(18 min)`

> Instructor note: List indexing and slicing were taught in Session 3.1 and drilled in 4.2. Name them; do not reteach.

**Hook-in** `(30 sec)`

"With lists you only ever had one way to point at an item: its position. A DataFrame gives every row and column a name as well, so now there are two ways, and mixing them up is the number one Pandas bug."

**Concept** `(4 min)`

Analogy: In a cinema, you can find a seat by its printed ticket label ("row F, seat 12") or by counting ("the sixth row, the twelfth seat from the left"). Same seat, two addressing systems. `loc` reads the ticket label, `iloc` counts.

**`loc` selects by label (index values and column names), while `iloc` selects by integer position counted from 0, exactly like list indexing.**

Why it matters: When the index is not 0, 1, 2, and so on (after sorting or filtering), label and position stop agreeing, and the wrong choice returns the wrong row silently.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["df.loc[label]"] --> C["same row, found by name"]
    B["df.iloc[position]"] --> C
```

> **Say while pointing:** "Left asks 'which row is called this?', right asks 'which row is this far down?'. They only agree when the index is the default count."

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

fruits = ["apple", "banana", "cherry"]
print(fruits[1])

s = pd.Series([10, 20, 30], index=["x", "y", "z"])
print(s.iloc[1])
print(s.loc["y"])
print(s["y"])

s2 = pd.Series([10, 20, 30], index=[2, 0, 1])
print(s2.loc[0])
print(s2.iloc[0])
print(df.index.tolist())
```

Expected:
```
banana
20
20
20
20
10
[0, 1, 2, 3, 4, 5, 6, 7]
```

Say: "Last two prints: `s2` has labels 2, 0, 1. `loc[0]` finds the label 0 and gives 20, while `iloc[0]` takes the first position and gives 10. Same number, different answers. That is the whole reason both tools exist."

**Key point**

**`loc` means label, `iloc` means integer position: decide which one you mean before you type.**

**Room check** `(30 sec)`

> **Ask:** "A Series has index `[5, 6, 7]`. What does `iloc[0]` look at, and what does `loc[0]` do?"
>
> **Answer:** `iloc[0]` looks at the first item (label 5); `loc[0]` looks for a label 0 and raises `KeyError` because none exists.

**Student try** `(3 min)`

Create `t = pd.Series([100, 200, 300], index=["a", "b", "c"])` and print the value for label `"c"` using `loc`, and the first value using `iloc`.

Success: Prints `300` then `100`.

---

## SEGMENT 2 — Selecting by Label with `loc` `(18 min)`

**Hook-in** `(30 sec)`

"Now we use label-based selection on the restaurant table: one row, a block of rows, and specific columns."

**Concept** `(4 min)`

Analogy: `loc` is like asking a librarian for "shelf B, books Austen to Dickens". You name where to start and where to stop, and the librarian includes both ends.

**`df.loc[rows, columns]` selects by label, accepts a single label, a list of labels, or a slice, and slices include the end label.**

Why it matters: The inclusive end is the opposite of list slicing, and forgetting it causes off-by-one errors.

**Implementation / Demonstration** `(8 min)`

```python
print(df.loc[2])
print(df.loc[2, "name"])
print(df.loc[1:3])
print(df.loc[1:3, "name":"rating"])
print(df.loc[[0, 2, 4], ["name", "city"]])

d = df.set_index("name")
print(d.loc["Dosa Corner"])
print(d.loc["Dosa Corner", "rating"])
print(d.loc["Pizza Point":"Chai Stop", ["city", "votes"]])
```

Expected:
```
name            Dosa Corner
city                Chennai
rating                  4.5
votes                  1250
cost_for_two            300
online_order             No
Name: 2, dtype: object
Dosa Corner
          name     city  rating  votes  cost_for_two online_order
1  Pizza Point     Pune     3.9    410           500          Yes
2  Dosa Corner  Chennai     4.5   1250           300           No
3    Chai Stop    Delhi     4.0    95           150          Yes
          name     city  rating
1  Pizza Point     Pune     3.9
2  Dosa Corner  Chennai     4.5
3    Chai Stop    Delhi     4.0
            name     city
0  Biryani House     Pune
2    Dosa Corner  Chennai
4    Spice Route   Mumbai
city            Chennai
rating              4.5
votes              1250
cost_for_two         300
online_order          No
Name: Dosa Corner, dtype: object
4.5
                city  votes
name                       
Pizza Point     Pune    410
Dosa Corner  Chennai   1250
Chai Stop      Delhi     95
```

Say: "`df.loc[1:3]` returned three rows: 1, 2, and 3. The end label is included. And once `name` is the index, we can ask for a restaurant by its actual name, which reads like English."

**Key point**

**`loc[row_labels, column_labels]`: rows first, columns second, and the end of a slice is included.**

**Room check** `(30 sec)`

> **Ask:** "How many rows does `df.loc[1:3]` return?"
>
> **Answer:** Three (labels 1, 2, and 3), because `loc` slices include the end.

**Student try** `(3 min)`

Print the `name` and `cost_for_two` of rows labelled 3 to 5 using `loc`.

Success: Three rows: Chai Stop 150, Spice Route 900, Burger Barn 400.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break, `iloc`: the same ideas, but counting by position and with the list-slicing rule you already know."

---

## SEGMENT 3 — Selecting by Position with `iloc` `(18 min)`

**Hook-in** `(30 sec)`

"Segment 2 pointed at rows by name. `iloc` ignores all names and just counts, so it behaves exactly like the list slicing you practised in 4.2."

**Concept** `(4 min)`

Analogy: `iloc` is like telling a taxi "take the third turn, then go to the second house". No street names, just counting.

**`df.iloc[rows, columns]` selects by integer position starting at 0, supports negative positions, and slices exclude the end, exactly like Python lists.**

Why it matters: Position-based selection is the right tool when you care about "the first five" or "the last row", whatever their labels are.

**Implementation / Demonstration** `(8 min)`

```python
print(df.iloc[0])
print(df.iloc[0, 1])
print(df.iloc[1:3])
print(df.iloc[:3, [0, 2]])
print(df.iloc[-1])
print(df.iloc[-2:, :2])
print(df.iloc[::3, 0])
```

Expected:
```
name            Biryani House
city                     Pune
rating                    4.2
votes                     820
cost_for_two              600
online_order              Yes
Name: 0, dtype: object
Pune
          name     city  rating  votes  cost_for_two online_order
1  Pizza Point     Pune     3.9    410           500          Yes
2  Dosa Corner  Chennai     4.5   1250           300           No
            name  rating
0  Biryani House     4.2
1    Pizza Point     3.9
2    Dosa Corner     4.5
name            Tandoor Tales
city                   Mumbai
rating                    4.1
votes                    1520
cost_for_two             1200
online_order              Yes
Name: 7, dtype: object
            name     city
6   Idli Express  Chennai
7  Tandoor Tales   Mumbai
0    Biryani House
3        Chai Stop
6     Idli Express
Name: name, dtype: str
```

Say: "`df.iloc[1:3]` returned two rows, positions 1 and 2. The end is excluded here. Compare with `df.loc[1:3]` which gave three. Same numbers, different counts. Also, `iloc[-1]` is the last row, just like `lst[-1]`."

**Key point**

**`iloc` counts from 0 and excludes the end, so it behaves exactly like list slicing.**

**Room check** `(30 sec)`

> **Ask:** "What does `df.iloc[:3, [0, 2]]` select?"
>
> **Answer:** The first three rows (positions 0, 1, 2) and the columns at positions 0 and 2 (name and rating).

**Student try** `(3 min)`

Print the last 3 rows and only the first two columns using `iloc`.

Success: Rows 5, 6, 7 with `name` and `city` (Burger Barn, Idli Express, Tandoor Tales).

---

## SEGMENT 4 — Filtering Rows with Boolean Conditions `(18 min)`

**Hook-in** `(30 sec)`

"Position and label work when you know where the data is. Most business questions say 'all restaurants where...'. That is a condition, and you met its engine in NumPy: the boolean mask."

**Concept** `(4 min)`

Analogy: A bouncer with a guest list looks at each person and says yes or no. The mask is that list of yes/no answers, one per row, and `loc` lets in only the rows marked yes.

**A boolean mask is a True/False Series made by a comparison, and `df.loc[mask, columns]` keeps the rows where it is True; combine conditions with `&` (and), `|` (or), `~` (not), each condition in parentheses.**

Why it matters: Almost every real question is a filter, and `loc` lets you filter and choose columns in one step.

**Implementation / Demonstration** `(8 min)`

```python
print(df["rating"] >= 4.2)
print(df.loc[df["rating"] >= 4.2])
print(df.loc[df["rating"] >= 4.2, ["name", "rating"]])
print(df.loc[(df["city"] == "Delhi") | (df["city"] == "Pune"), ["name", "city"]])
print(df.loc[(df["rating"] > 4.0) & (df["cost_for_two"] < 500), ["name", "rating", "cost_for_two"]])
print(df.loc[df["city"].isin(["Mumbai", "Chennai"]), "name"].tolist())
print(df.loc[~(df["online_order"] == "Yes"), "name"].tolist())
```

Expected:
```
0     True
1    False
2     True
3    False
4    False
5    False
6     True
7    False
Name: rating, dtype: bool
            name     city  rating  votes  cost_for_two online_order
0  Biryani House     Pune     4.2    820           600          Yes
2    Dosa Corner  Chennai     4.5   1250           300           No
6   Idli Express  Chennai     4.4    780           250           No
            name  rating
0  Biryani House     4.2
2    Dosa Corner     4.5
6   Idli Express     4.4
            name   city
0  Biryani House   Pune
1    Pizza Point   Pune
3      Chai Stop  Delhi
5    Burger Barn  Delhi
           name  rating  cost_for_two
2   Dosa Corner     4.5           300
6  Idli Express     4.4           250
['Dosa Corner', 'Spice Route', 'Idli Express', 'Tandoor Tales']
['Dosa Corner', 'Spice Route', 'Idli Express']
```

Say: "Notice the parentheses around each condition. Python's `&` binds tighter than `>`, so without them you get an error. And note that the filtered table keeps the original labels 0, 2, 6: filtering does not renumber rows."

Also worth knowing: `isin` is a shorter way to write several `or` conditions on one column.

**Key point**

**Filter with `df.loc[mask, columns]`, and wrap every condition in parentheses when combining with `&`, `|`, `~`.**

**Room check** `(30 sec)`

> **Ask:** "Why does the filtered table above show row labels 0, 2, 6 instead of 0, 1, 2?"
>
> **Answer:** Filtering keeps the original index labels; rows are not renumbered.

**Student try** `(3 min)`

Print the `name` and `votes` of restaurants with more than 500 votes that take online orders.

Success: Biryani House 820 and Tandoor Tales 1520.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: put it all together by pulling targeted slices from the dataset, and even updating values safely with `loc`."

---

## SEGMENT 5 — Retrieving a Targeted Slice from a Real Dataset `(18 min)`

**Hook-in** `(30 sec)`

"Today's three tools are position, label, and condition. Real questions use them together: 'show me the popular restaurants' names and cities, and tell me which is first.'"

**Concept** `(4 min)`

Analogy: Think of a GPS. You can say "the third building on this street" (position), "Mehta Towers" (label), or "any building with a pharmacy" (condition). Good analysts switch freely between all three.

**A targeted slice combines a condition for the rows, a list of column names, and optionally `iloc` or `idxmax` to pick one result from what comes back.**

Why it matters: This is the pattern behind every dashboard filter and every "top restaurant" question.

**Implementation / Demonstration** `(8 min)`

```python
top = df.loc[df["votes"] >= 700, ["name", "city", "votes"]]
print(top)
print(top.index.tolist(), top.iloc[0]["name"])

df2 = df.copy()
df2.loc[df2["name"] == "Chai Stop", "rating"] = 4.1
print(df2.loc[3, "rating"])

df2.loc[df2["cost_for_two"] >= 900, "tier"] = "premium"
print(df2.loc[[4, 7], ["name", "tier"]])
print(df2["tier"].isna().sum())

print(df.loc[df["rating"].idxmax(), "name"], df["cost_for_two"].idxmin())

sub = df.loc[df["rating"] >= 4.0].reset_index(drop=True)
print(sub.loc[0, "name"], sub.index.tolist())
print(df.iloc[2:5, 0].tolist())
```

Expected:
```
            name     city  votes
0  Biryani House     Pune    820
2    Dosa Corner  Chennai   1250
6   Idli Express  Chennai    780
7  Tandoor Tales   Mumbai   1520
[0, 2, 6, 7] Biryani House
4.1
            name     tier
4    Spice Route  premium
7  Tandoor Tales  premium
6
Dosa Corner 3
Biryani House [0, 1, 2, 3, 4]
['Dosa Corner', 'Chai Stop', 'Spice Route']
```

Say: "Three things to notice. `top.iloc[0]` is the first row of the filtered result by position, even though its label is 0 here; try it on a different filter and the label would differ. Second, `df2.loc[mask, 'rating'] = 4.1` updates values in one safe step, and a brand new column `tier` was created with `NaN` for the rows that did not match. Third, `idxmax` returns a label, which we feed straight into `loc`. And `reset_index(drop=True)` renumbers a filtered table when you want positions to match labels again."

**Key point**

**Use a condition to choose rows, a list to choose columns, and `loc` to read or update them in one step.**

**Room check** `(30 sec)`

> **Ask:** "`df['cost_for_two'].idxmin()` returned 3. Is that a label or a position, and how do I get the name?"
>
> **Answer:** A label; use `df.loc[3, "name"]`, which gives Chai Stop.

**Student try** `(3 min)`

Print the name and city of the restaurant with the most votes, using `idxmax` and `loc`.

Success: Prints `Tandoor Tales` and `Mumbai`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using a column name with `iloc`

**Wrong:**
```python
df.iloc[0, "name"]
```

**Right:**
```python
df.loc[0, "name"]
```

**Why it matters:** `iloc` accepts only integers and raises `ValueError`; names belong to `loc`.

### Mistake 2: Forgetting the different slice endings

**Wrong:**
```python
df.loc[1:3]   # expecting 2 rows
```

**Right:**
```python
df.iloc[1:3]  # 2 rows (positions 1 and 2)
```

**Why it matters:** `loc[1:3]` returns 3 rows and `iloc[1:3]` returns 2, so mixing them gives the wrong count.

### Mistake 3: Missing parentheses in conditions

**Wrong:**
```python
df.loc[df["rating"] > 4 & df["votes"] > 500]
```

**Right:**
```python
df.loc[(df["rating"] > 4) & (df["votes"] > 500)]
```

**Why it matters:** Without parentheses Python raises `ValueError: The truth value of a Series is ambiguous`.

### Mistake 4: Using `and` / `or` instead of `&` / `|`

**Wrong:**
```python
df.loc[(df["rating"] > 4) and (df["votes"] > 500)]
```

**Right:**
```python
df.loc[(df["rating"] > 4) & (df["votes"] > 500)]
```

**Why it matters:** `and` works on single values, not a whole column of True/False values, so it raises the same ambiguity error.

### Mistake 5: Assuming the index is positions after filtering

**Wrong:**
```python
top = df.loc[df["votes"] >= 700]
top.loc[0]   # works by luck; top.loc[1] raises KeyError
```

**Right:**
```python
top.iloc[0]   # or top.reset_index(drop=True)
```

**Why it matters:** Filtering keeps old labels, so `loc[1]` looks for a label that was filtered out and raises `KeyError`.

**Live room check:**

> **Ask:** "I filtered `top = df.loc[df['votes'] >= 700]` and now `top.loc[1]` raises `KeyError`. Why, and what two ways can I fix it?"
>
> **Answer:** Row label 1 (Pizza Point) was filtered out. Use `top.iloc[1]` for the second row, or `top.reset_index(drop=True)` first.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Distinguish label-based from position-based selection, building on Python list indexing | `loc` uses labels, `iloc` uses positions counted from 0 like list indexing; they agree only when the index is the default count. |
| Select rows and columns by label with loc | `df.loc[rows, cols]` accepts labels, lists, and slices, and the end of a slice is included. |
| Select rows and columns by position with iloc | `df.iloc[rows, cols]` takes integer positions and excludes the slice end, exactly like lists. |
| Filter rows with a boolean condition | `df.loc[mask, cols]` with each condition in parentheses joined by `&`, `|`, `~`. |
| Retrieve a targeted slice from a real dataset | Combine a row condition, a column list, and `idxmax` or `iloc` to answer a specific question. |

Quick fire (2 min, cold-call): "Which tool uses names? Which excludes the slice end? What joins two conditions? Does filtering renumber rows?"

**Path forward:**
Filtering, Sorting, and Deriving Columns — You can now pick any part of a table. Next, you go further: filter with several conditions, sort by one or more columns, create new columns from existing ones, and parse dates, to answer real business questions.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Draw the two ruler picture again and again: `loc` is a ruler with names, `iloc` is a ruler with numbers.
- After Segment 4, ask students to predict the row labels before running code. It builds the habit of respecting the index.
- Output was generated with Pandas 3.x; in older versions the `name` column dtype prints as `object`, and the ambiguity error message wording may differ slightly.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install pandas`
- [ ] The setup DataFrame pasted at the top of the notebook
- [ ] `pd.set_option("display.max_columns", None)`

### Timing Contingencies

- Running short: Skip `isin`, `~`, and the `iloc[::3, 0]` step.
- Running ahead: Run the same selections on the 10-row `zomato_sample.csv` from 6.1 and discuss what happens with the `NEW` rating.

### Answer Key

- S1 Student try: `print(t.loc["c"]); print(t.iloc[0])` gives `300` and `100`.
- S2 Student try: `df.loc[3:5, ["name", "cost_for_two"]]`.
- S3 Student try: `df.iloc[-3:, :2]`.
- S4 Student try: `df.loc[(df["votes"] > 500) & (df["online_order"] == "Yes"), ["name", "votes"]]`.
- S5 Student try: `i = df["votes"].idxmax(); print(df.loc[i, "name"], df.loc[i, "city"])`.

### Glossary

- **loc:** Label-based selection of rows and columns.
- **iloc:** Position-based selection using integers from 0.
- **Index:** The row labels of a DataFrame.
- **Boolean mask:** A True/False Series used to filter rows.
- **isin:** Checks whether each value is in a given list.
- **idxmax / idxmin:** Return the label of the largest or smallest value.
- **reset_index:** Replaces the index with a fresh 0, 1, 2, ... count.
