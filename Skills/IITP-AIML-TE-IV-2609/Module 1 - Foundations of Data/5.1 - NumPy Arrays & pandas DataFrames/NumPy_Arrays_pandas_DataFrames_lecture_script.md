# Instructor Reference: Session 5.1 — NumPy Arrays & pandas DataFrames

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, NumPy, pandas, `orders.csv` from `_shared_data/` | Prior: SQL in Practice & Spreadsheets | Next: pandas Cleaning & Missing Values | Visual load: Medium

**Goal:** Get students to bring the orders back into Python as NumPy arrays and a pandas DataFrame, and to select and filter rows the way they did with SQL.

**Student profile:** Has answered order questions in SQL and in a spreadsheet, and knows Python lists, loops, dictionaries, and CSV reading from earlier sessions.

**Key outcome:** By the end, every student can build an array, explain why vectorised code is faster than a loop, load `orders.csv` with `read_csv`, inspect it, select with `.loc` and `.iloc`, and filter rows with a boolean mask.

| Block | Minutes |
|---|---|
| Segment 1 — NumPy arrays from lists | 18 |
| Segment 2 — Vectorised operations versus loops | 18 |
| Break 1 | 5 |
| Segment 3 — pandas Series and DataFrame, loading and inspecting the orders | 18 |
| Segment 4 — Selecting with .loc and .iloc | 18 |
| Break 2 | 5 |
| Segment 5 — Boolean masks: the pandas answer to WHERE | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv` into the working folder and install the libraries with `pip install numpy pandas`. Paste the display options at the top of the notebook. Outputs below were produced with pandas 3.x and NumPy 2.x; in older pandas, text columns show `object` instead of `str`.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — NumPy Arrays from Lists `(18 min)`

> Instructor note: SQL (3.2 to 4.2) answered questions inside the database. Name that; today the data comes back into Python.

**Hook-in** `(30 sec)`

"SQL answered our order questions inside the database. To train models later, the numbers have to live in Python, and a Python list of a million orders is slow. NumPy is the fast container we use instead."

**Concept** `(4 min)`

Analogy: A Python list is a shoebox where every item can be a different thing. A NumPy array is an egg carton: every slot holds the same kind of item in a fixed layout, which lets the computer handle the whole carton at once.

**A NumPy array is a fixed-size grid of values that all share one data type, built from a list or a nested list with `np.array`, and indexed by position like a list.**

Why it matters: Same type and fixed layout are what make array maths fast, and pandas is built on top of arrays.

**Implementation / Demonstration** `(8 min)`

```python
amounts = [640, 420, 360, 180]
a = np.array(amounts)
print(a, a.dtype, a.shape)

m = np.array([[640, 2], [420, 1], [360, 3]])
print(m.shape, m.ndim, m[1, 0])
print(m[:, 0], m[:, 1])

print(np.array([1, 2.5]).dtype, np.array([1, "a"]))
print(np.arange(5), np.zeros(3))
print(np.ones((2, 2)))
```

Expected:
```
[640 420 360 180] int64 (4,)
(3, 2) 2 420
[640 420 360] [2 1 3]
float64 ['1' 'a']
[0 1 2 3 4] [0. 0. 0.]
[[1. 1.]
 [1. 1.]]
```

Say: "A list of numbers becomes an array with `np.array`; a list of lists becomes a two-dimensional array, here 3 rows (orders) and 2 columns (amount and item count). `m[1, 0]` is row 1, column 0. `m[:, 0]` means 'every row, column 0', the amounts. If you mix types, NumPy upgrades everything to one type: the 2.5 turns the integers into floats, and mixing in text turns everything into strings. On Windows with older NumPy the integer type may print as `int32`; that is fine."

**Key point**

**An array holds one data type in a fixed grid, and `m[row, col]` indexes it with `:` meaning "all".**

**Room check** `(30 sec)`

> **Ask:** "For the 3-by-2 array `m`, what does `m[:, 1]` return?"
>
> **Answer:** `[2 1 3]`, the second column (item counts) for all rows.

**Student try** `(3 min)`

Create an array from `[640, 420, 360, 180]`, print its `shape` and `dtype`, and print the second item.

Success: Prints `(4,)`, `int64` (or `int32`), and `420`.

---

## SEGMENT 2 — Vectorised Operations versus Loops `(18 min)`

**Hook-in** `(30 sec)`

"In 3.1 and 2.1 you looped over orders to compute totals. NumPy lets you write the calculation once and apply it to every value at once."

**Concept** `(4 min)`

Analogy: A teacher can write comments on 1,000 reports one by one, or the school can print them all at once with a single press of a copier. Vectorising is the copier: one instruction, applied to every item, using fast compiled code instead of a slow Python loop.

**A vectorised expression applies an operation to a whole array at once, so there is no Python loop, and it runs faster because NumPy loops over the array in compiled code.**

Why it matters: Datasets with millions of rows are only practical with vectorised code.

**Implementation / Demonstration** `(8 min)`

```python
import time

a = np.array([640, 420, 360, 180])
m = np.array([[640, 2], [420, 1], [360, 3]])

print(a * 1.18)
print(a > 300)
print(a[a > 300])
print(a.sum(), a.mean(), a.max())
print(m[:, 0] * m[:, 1])

amounts = [640, 420, 360, 180]
print(amounts * 2)
print(a * 2)

big = list(range(1_000_000))
t0 = time.perf_counter()
l = [x * 2 for x in big]
t1 = time.perf_counter()
arr = np.array(big)
t2 = time.perf_counter()
r = arr * 2
t3 = time.perf_counter()
print(len(l), r[:3], "vectorised faster:", (t3 - t2) < (t1 - t0))
```

Expected:
```
[755.2 495.6 424.8 212.4]
[ True  True  True False]
[640 420 360]
1600 400.0 640
[1280  420 1080]
[640, 420, 360, 180, 640, 420, 360, 180]
[1280  840  720  360]
1000000 [0 2 4] vectorised faster: True
```

Say: "`a * 1.18` adds 18% to every amount with no loop. A comparison such as `a > 300` returns a True/False array, called a mask, and using it as an index keeps only the True positions, which we will turn into a filter in Segment 5. `m[:, 0] * m[:, 1]` multiplies two columns element by element, so it is amount times item count. Compare `amounts * 2`, which repeats the list, with `a * 2`, which doubles each number. The timing line compares only the doubling step: the vectorised version is faster because the loop runs inside NumPy. Exact times vary by machine, which is why we print `True` and not the seconds."

**Key point**

**Operations on arrays apply to every element at once, and a comparison gives a True/False mask.**

**Room check** `(30 sec)`

> **Ask:** "What is `[1, 2, 3] * 2` for a list, and what is it for a NumPy array?"
>
> **Answer:** For the list it is `[1, 2, 3, 1, 2, 3]`; for the array it is `[2 4 6]`.

**Student try** `(3 min)`

With `a` above, compute the total of all amounts after adding a 5% fee, in one expression.

Success: `(a * 1.05).sum()` prints `1680.0`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: arrays have no column names. pandas adds labels, and loads our orders file in one line."

---

## SEGMENT 3 — pandas Series and DataFrame: Loading and Inspecting the Orders `(18 min)`

**Hook-in** `(30 sec)`

"An array of numbers cannot tell you which column is the amount and which is the delivery time. pandas keeps the names, and it reads `orders.csv` directly, no `DictReader` loop needed."

**Concept** `(4 min)`

Analogy: A NumPy array is a grid of numbers with no headings. A pandas DataFrame is the same grid with a heading on every column and a label on every row, just like a table in the database. A single column of it is a Series.

**A pandas Series is a labelled one-dimensional array, a DataFrame is a labelled table of Series sharing one row index, and `pd.read_csv` loads a CSV file into a DataFrame in one line.**

Why it matters: Labels let you ask for `df["amount"]` instead of "column 4", and `read_csv` replaces the loading loops from 3.1.

**Implementation / Demonstration** `(8 min)`

```python
df = pd.read_csv("orders.csv")
print(type(df))
print(df.shape)
print(df.head(3))
print(df.dtypes)

df2 = pd.read_csv("orders.csv", index_col="order_id")
print(df2.head(2))
print(df2.index[:3].tolist())

print(df["amount"].mean(), df["amount"].sum(), type(df["amount"]), type(df[["amount"]]))
df.info()

semi = "order_id;amount\n1;100\n2;200\n"
with open("semi.csv", "w") as f:
    f.write(semi)
print(pd.read_csv("semi.csv").shape, pd.read_csv("semi.csv", sep=";").shape)

print(df.describe())
```

Expected:
```
<class 'pandas.DataFrame'>
(24, 9)
   order_id restaurant_id customer_id  item_count  amount  delivery_min  rating  order_date     status
0      1001            R1         C01           2     640          32.0     5.0  2026-09-01  delivered
1      1002            R2         C05           1     420          45.0     4.0  2026-09-01  delivered
2      1003            R3         C03           3     360          28.0     5.0  2026-09-02  delivered
order_id           int64
restaurant_id        str
customer_id          str
item_count         int64
amount             int64
delivery_min     float64
rating           float64
order_date           str
status               str
dtype: object
         restaurant_id customer_id  item_count  amount  delivery_min  rating  order_date     status
order_id                                                                                           
1001                R1         C01           2     640          32.0     5.0  2026-09-01  delivered
1002                R2         C05           1     420          45.0     4.0  2026-09-01  delivered
[1001, 1002, 1003]
568.3333333333334 13640 <class 'pandas.Series'> <class 'pandas.DataFrame'>
<class 'pandas.DataFrame'>
RangeIndex: 24 entries, 0 to 23
Data columns (total 9 columns):
 #   Column         Non-Null Count  Dtype  
---  ------         --------------  -----  
 0   order_id       24 non-null     int64  
 1   restaurant_id  24 non-null     str    
 2   customer_id    24 non-null     str    
 3   item_count     24 non-null     int64  
 4   amount         24 non-null     int64  
 5   delivery_min   23 non-null     float64
 6   rating         20 non-null     float64
 7   order_date     24 non-null     str    
 8   status         24 non-null     str    
dtypes: float64(2), int64(3), str(4)
memory usage: 1.8 KB
(2, 1) (2, 2)
         order_id  item_count       amount  delivery_min      rating
count    24.000000   24.000000    24.000000     23.000000  20.000000
mean   1012.500000    2.000000   568.333333    121.565217   4.050000
std      7.071068    1.021508   501.759224    277.186650   0.825578
min    1001.000000    1.000000    90.000000     18.000000   2.000000
25%    1006.750000    1.000000   265.000000     28.500000   4.000000
50%    1012.500000    2.000000   410.000000     38.000000   4.000000
75%    1018.250000    2.000000   715.000000     51.000000   5.000000
max    1024.000000    5.000000  2400.000000    999.000000   5.000000
```

Say: "`shape` is `(24, 9)`: 24 orders, 9 columns, the same count as SQL. `dtypes` and `info()` tell us each column's type and how many values are present. Look at `rating`: only 20 of 24 are non-null, and `delivery_min` has 23. pandas read the `NA` and blank cells as `NaN`, its marker for missing, which also made those columns floats. `index_col='order_id'` makes the order id the row label instead of 0, 1, 2. A `sep=';'` handles semicolon files, and without it you get one column, as the last test shows. `df['amount']` with one pair of brackets is a Series; `df[['amount']]` with two is a DataFrame. And the `describe()` output hides something: the maximum `delivery_min` is 999 and the mean is 121.6, while the median is 38. That is the 999 placeholder from the CSV. pandas did not treat it as missing, because it is a valid number. We will deal with that in the next session."

**Key point**

**`read_csv` gives a labelled DataFrame; check `shape`, `dtypes`, and `info()` immediately after loading.**

**Room check** `(30 sec)`

> **Ask:** "`info()` shows `rating` with 20 non-null out of 24. What does that tell you?"
>
> **Answer:** Four ratings are missing (`NaN`).

**Student try** `(3 min)`

Load the orders with `index_col="order_id"` and print the shape and the first three index values.

Success: Prints `(24, 8)` and `[1001, 1002, 1003]`.

---

## SEGMENT 4 — Selecting with .loc and .iloc `(18 min)`

**Hook-in** `(30 sec)`

"With a list you picked items by position. A DataFrame has labels as well, and pandas gives you two tools: `.loc` for labels and `.iloc` for positions."

**Concept** `(4 min)`

Analogy: In a cinema you can find a seat by its printed ticket ("row F, seat 12") or by counting ("the sixth row, the twelfth seat"). `.loc` reads the ticket label; `.iloc` counts.

**`.loc[rows, columns]` selects by label and includes the end of a slice, while `.iloc[rows, columns]` selects by integer position from 0 and excludes the end, like a Python list.**

Why it matters: Picking the wrong one gives the wrong rows silently when the index is not 0, 1, 2.

**Implementation / Demonstration** `(8 min)`

```python
df = pd.read_csv("orders.csv")
df2 = pd.read_csv("orders.csv", index_col="order_id")

print(df2.loc[1001])
print(df2.loc[1001, "amount"])
print(df2.loc[1001:1003, ["restaurant_id", "amount"]])
print(df2.loc[[1001, 1005], ["amount", "status"]])

print(df.iloc[0, 4])
print(df.iloc[:3, [0, 4]])
print(df.iloc[-1]["order_id"])
print(df.iloc[2:5, 1:3])
print(df2.index.name, df2.index.is_unique)
```

Expected:
```
restaurant_id            R1
customer_id             C01
item_count                2
amount                  640
delivery_min           32.0
rating                  5.0
order_date       2026-09-01
status            delivered
Name: 1001, dtype: object
640
         restaurant_id  amount
order_id                      
1001                R1     640
1002                R2     420
1003                R3     360
         amount     status
order_id                    
1001        640  delivered
1005       1250  delivered
640
   order_id  amount
0      1001     640
1      1002     420
2      1003     360
1024
  restaurant_id customer_id
2            R3         C03
3            R4         C02
4            R5         C04
order_id True
```

Say: "`df2.loc[1001]` asks for the row whose label is 1001. `df2.loc[1001:1003]` returns three rows, 1001, 1002, and 1003, because `.loc` includes the end label. `df.iloc[:3, [0, 4]]` takes the first three rows by position and the columns at positions 0 and 4. `.iloc[2:5]` gives three rows, positions 2, 3, and 4: the end is excluded, just like list slicing. `.iloc[-1]` is the last row. When the index is the default count, label and position agree, which hides the difference. With `order_id` as the index, label 1001 sits at position 0."

**Key point**

**`.loc` is by label and includes the slice end; `.iloc` is by position and excludes it.**

**Room check** `(30 sec)`

> **Ask:** "With `order_id` as the index, which is the order with the label 1003: `df2.loc[1003]` or `df2.iloc[1003]`?"
>
> **Answer:** `df2.loc[1003]`; `iloc[1003]` would look for the 1004th position, which does not exist.

**Student try** `(3 min)`

Using `df2`, print the `status` of order 1010; using `df`, print the `order_id` of the last row.

Success: Prints `cancelled` and `1024`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: filtering. You will see that the `WHERE` clause from 3.2 is a boolean mask in pandas."

---

## SEGMENT 5 — Boolean Masks: The pandas Answer to WHERE `(18 min)`

**Hook-in** `(30 sec)`

"In 3.2 you wrote `WHERE amount > 1000`. In pandas the same thing is a mask, the True/False array we met in Segment 2, used as a row selector."

**Concept** `(4 min)`

Analogy: A bouncer with a list marks each guest yes or no. The mask is that list of yes/no marks, one per row, and the DataFrame lets in only the rows marked yes.

**A boolean mask is a True/False Series made from a condition on a column, and `df[mask]` or `df.loc[mask, columns]` keeps only the rows where it is True; combine conditions with `&`, `|`, `~` and put each in parentheses.**

Why it matters: Almost every analysis starts by selecting the rows that matter.

**Implementation / Demonstration** `(8 min)`

```python
df = pd.read_csv("orders.csv")

mask = df["amount"] > 1000
print(mask.head(6).tolist())
print(mask.sum())
print(df[mask][["order_id", "amount"]])
print(df.loc[df["status"] == "cancelled", ["order_id", "amount"]])

print(df[(df["amount"] >= 300) & (df["amount"] <= 450)].shape[0])
print(df[(df["status"] == "delivered") & (df["restaurant_id"] == "R3")]["amount"].sum())
print(df[df["restaurant_id"].isin(["R1", "R2"])].shape[0])
print(df[~(df["status"] == "delivered")].shape[0])
print(df[df["delivery_min"] == 999].shape[0])
print(df[(df["status"] == "cancelled") & (df["amount"] > 700)][["order_id", "amount"]])

df["amount_with_gst"] = df["amount"] * 1.05
print(df[["order_id", "amount", "amount_with_gst"]].head(3))
print(df.sort_values("amount", ascending=False).head(3)[["order_id", "amount"]])
```

Expected:
```
[False, False, False, False, True, False]
3
    order_id  amount
4       1005    1250
12      1013    1100
16      1017    2400
    order_id  amount
9       1010     980
21      1022     660
7
1320
9
2
2
   order_id  amount
9      1010     980
   order_id  amount  amount_with_gst
0      1001     640            672.0
1      1002     420            441.0
2      1003     360            378.0
    order_id  amount
16      1017    2400
4       1005    1250
12      1013    1100
```

Say: "The mask has one True or False per row, and `mask.sum()` counts the Trues: 3 orders over 1000, exactly what `SELECT ... WHERE amount > 1000` returned in 3.2. Notice the results keep their original row numbers, 4, 12, 16, because filtering does not renumber. Each condition goes in its own parentheses when you combine with `&`, and you use `&` and `|`, not `and` and `or`. `isin` is the pandas version of SQL `IN`, `~` is `NOT`. We counted the `999` delivery times: 2 rows. We also add a derived column with one line, `df['amount'] * 1.05`, and sort with `sort_values`, the counterpart of `ORDER BY`."

Show this mapping on screen:

| SQL (3.2 to 4.2) | pandas (today) |
|---|---|
| `WHERE amount > 1000` | `df[df["amount"] > 1000]` |
| `WHERE status = 'cancelled' AND amount > 700` | `df[(df["status"] == "cancelled") & (df["amount"] > 700)]` |
| `WHERE restaurant_id IN ('R1','R2')` | `df[df["restaurant_id"].isin(["R1", "R2"])]` |
| `ORDER BY amount DESC` | `df.sort_values("amount", ascending=False)` |

**Key point**

**A boolean mask is the pandas version of WHERE: a condition on a column, used to pick rows.**

**Room check** `(30 sec)`

> **Ask:** "`df[df['amount'] > 1000 and df['status'] == 'delivered']` raises an error. What is wrong?"
>
> **Answer:** `and` does not work on whole columns; use `&` with each condition in parentheses.

**Student try** `(3 min)`

Select the delivered orders from restaurant `R5` with an amount above 500 and print their `order_id` and `amount`.

Success: Prints orders 1005 (1250) and 1016 (800).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using `.loc` with a position

**Wrong:**
```python
df2.loc[0]   # index is order_id
```

**Right:**
```python
df2.iloc[0]
```

**Why it matters:** The wrong version raises `KeyError: 0` because there is no label 0.

### Mistake 2: `and` instead of `&` in a filter

**Wrong:**
```python
df[df["amount"] > 1000 and df["status"] == "delivered"]
```

**Right:**
```python
df[(df["amount"] > 1000) & (df["status"] == "delivered")]
```

**Why it matters:** The wrong version raises `ValueError: The truth value of a Series is ambiguous`.

### Mistake 3: Missing parentheses around conditions

**Wrong:**
```python
df[df["amount"] > 1000 & df["status"] == "delivered"]
```

**Right:**
```python
df[(df["amount"] > 1000) & (df["status"] == "delivered")]
```

**Why it matters:** `&` binds tighter than `>`, so the wrong version raises a `TypeError`.

### Mistake 4: Adding two lists expecting maths

**Wrong:**
```python
[1, 2, 3] + [10, 20, 30]   # [1, 2, 3, 10, 20, 30]
```

**Right:**
```python
np.array([1, 2, 3]) + np.array([10, 20, 30])   # [11 22 33]
```

**Why it matters:** Lists join end to end, while arrays add element by element.

### Mistake 5: Forgetting that an array slice is a view

**Wrong:**
```python
b = a[:2]
b[0] = 0     # also changes a
```

**Right:**
```python
b = a[:2].copy()
```

**Why it matters:** The wrong version changes the original array to `[0 420 360 180]`.

**Live room check:**

> **Ask:** "`df.loc[1:3]` and `df.iloc[1:3]`: how many rows does each return on the default index?"
>
> **Answer:** `loc[1:3]` returns 3 rows (1, 2, 3, end included); `iloc[1:3]` returns 2 rows (positions 1 and 2).

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Construct a NumPy array from a Python list or nested list | `np.array(list)` makes a one-dimension array and `np.array(list of lists)` a two-dimension one, with one data type throughout. |
| Explain why a vectorised array expression runs faster than an equivalent element loop | The operation is applied to the whole array in compiled code, with no Python loop. |
| Parse a CSV file into a DataFrame using read_csv with a stated separator and index column | `pd.read_csv(path, sep=";", index_col="order_id")`; check `shape`, `dtypes`, and `info()`. |
| Retrieve rows and columns by label using .loc | `df.loc[rows, cols]` by label; the slice end is included. |
| Retrieve rows and columns by position using .iloc | `df.iloc[rows, cols]` by integer position; the slice end is excluded. |
| Filter rows of a DataFrame using a boolean mask on one column | `df[df["amount"] > 1000]`; combine with `&`, `|`, `~` and parentheses. |

Quick fire (2 min, cold-call): "Why is a vectorised expression faster? What does `info()` show? Which of `loc` and `iloc` includes the slice end? What is the pandas version of WHERE?"

**Path forward:**
pandas Cleaning & Missing Values — The loaded orders table has gaps, and a model trained on gaps learns the gaps. Next, we find missing values, including the ones disguised as `999`, and decide whether to drop or fill them.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The `999` in `delivery_min` and the `NA` ratings are planted on purpose. pandas converts `NA` to `NaN` automatically but does not touch `999`, which is the lesson of 5.2; point at it in `describe()` without fixing it.
- Keep the SQL-to-pandas mapping table visible. It is the bridge to 6.1, where the same links are completed for GROUP BY and JOIN.
- Timing printouts depend on the machine; the demo prints a True/False comparison instead.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter, Colab, or VS Code)
- [ ] `pip install numpy pandas`
- [ ] `orders.csv` in the working folder (from `_shared_data/make_data.py`)

### Timing Contingencies

- Running short: Skip `np.zeros`/`np.ones`, the `sep=";"` test, and `describe()`.
- Running ahead: Add `df["amount"].describe()` and a `value_counts()` on `restaurant_id` to preview 7.1.

### Answer Key

- S1 Student try: `a = np.array([640, 420, 360, 180]); print(a.shape, a.dtype, a[1])`.
- S2 Student try: `(a * 1.05).sum()` gives `1680.0`.
- S3 Student try: `d = pd.read_csv("orders.csv", index_col="order_id"); print(d.shape, d.index[:3].tolist())`.
- S4 Student try: `df2.loc[1010, "status"]` gives `cancelled`; `df.iloc[-1]["order_id"]` gives `1024`.
- S5 Student try: `df[(df["status"] == "delivered") & (df["restaurant_id"] == "R5") & (df["amount"] > 500)][["order_id", "amount"]]`.

### Glossary

- **ndarray:** NumPy's array type.
- **dtype / shape:** The data type and dimensions of an array.
- **Vectorisation:** Applying an operation to a whole array at once.
- **Series / DataFrame:** A labelled column and a labelled table in pandas.
- **Index:** The row labels of a Series or DataFrame.
- **`.loc` / `.iloc`:** Label-based and position-based selection.
- **Boolean mask:** A True/False array used to choose rows.
