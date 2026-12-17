# NumPy Foundations: Arrays and Vectorised Operations

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Advanced Problem Solving with Python</b><br/><i>&#40;Slicing, Loops&#41;</i><br/>You solved multi-step problems by hand using slices, loops, dictionaries, and 2D lists."])
  end
  CS{{Current Session<br/><b>NumPy Foundations: Arrays and Vectorised Operations</b><br/><i>Replace slow item-by-item loops with fast whole-array calculations</i><br/>NumPy &middot; Arrays &middot; Vectorization &middot; Broadcasting}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>The Engine Under Pandas</b><br/>Pandas, scikit-learn, and most Python data tools are built on NumPy arrays, so the ideas you learn today appear in every later module."])
    RV(["Real-Life Value<br/><b>Speed on Big Data</b><br/>Analysing a million sales records or sensor readings takes seconds with arrays instead of minutes with loops."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>From NumPy to Pandas: Series and DataFrames</b><br/><i>&#40;Pandas, DataFrames&#41;</i><br/>Adds labels and named columns on top of arrays to make tables."])
    F2(["Upcoming Session<br/><b>Loading and Inspecting Data with Pandas</b><br/><i>&#40;CSV, Inspection&#41;</i><br/>Loads real files into DataFrames and takes a first look at them."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Scale Up&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Add Labels&nbsp;| F1
  F1 ==>|&nbsp;Real Files&nbsp;| F2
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

- Why a NumPy array is not just "a list with a fancy name", and what the single-data-type rule buys you
- How to build arrays in several ways and pick out rows, columns, and cells with one line
- How one instruction can transform a million numbers at once, with no loop in sight
- How broadcasting lets a small array quietly stretch to fit a bigger one, and when it refuses
- How to compute everyday metrics (averages, counts, percentages) in a single expression

---

## Detailed Explanation

### Lists versus arrays: the egg carton and the shoebox

A Python list is like a shoebox: you can throw anything in, and each item carries its own type. A **NumPy array** (`ndarray`) is like an egg carton: every slot holds the same kind of thing in a fixed layout.

```
Python list                       NumPy array
[1, "a", 2.5, True]               np.array([1, 2, 3, 4])
 any types, any length             one dtype, fixed size
 handle items one at a time        handle the whole grid at once
```

Compare what the same operator does:

```python
import numpy as np

[1, 2, 3] * 2             # [1, 2, 3, 1, 2, 3]   list repeats
np.array([1, 2, 3]) * 2   # [2 4 6]              array does maths
```

Every array has a few properties you will check constantly: `.dtype` (the shared type), `.shape` (size of each dimension), `.ndim` (number of dimensions), and `.size` (total elements). If you mix types, NumPy upgrades everything to one type: `np.array([1, 2.5, 3])` becomes floats, and `np.array([1, "a", 3])` becomes strings.

> **Key mental model:** An array trades flexibility for speed. One type and a fixed size are exactly what let NumPy process the whole grid in one go.

---

### Creating arrays and picking things out

You can build arrays from a list, or generate them:

```python
np.array([10, 20, 30])        # from a list
np.arange(0, 10, 2)           # [0 2 4 6 8]       like range()
np.linspace(0, 1, 5)          # [0. 0.25 0.5 0.75 1.]   5 even steps
np.zeros((2, 3))              # 2 rows x 3 columns of 0.
np.arange(6).reshape(2, 3)    # [[0 1 2] [3 4 5]]
```

Indexing starts like lists. For two dimensions, put row and column in one bracket:

```
m = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]

m[1, 2]     -> 6            row 1, column 2
m[0]        -> [1 2 3]      first row
m[:, 1]     -> [2 5 8]      second column
m[:2, 1:]   -> [[2 3] [5 6]]   top two rows, last two columns
```

The `:` before the comma means "all rows". Remember this pattern, because Pandas `iloc` uses the same idea.

> **Common misconception:** A slice of an array is a **view**, not a copy. If `s = a[1:3]` and you change `s`, the original `a` changes too. Use `a[1:3].copy()` when you need independence.

---

### Vectorisation: one instruction, every element

**Vectorisation** means applying an operation to a whole array at once instead of writing a loop. A useful analogy: a school can hand graded papers out one by one, or print them all with a single copier press.

```python
prices = np.array([250, 400, 120, 800])

prices * 1.18      # [295.  472.  141.6 944. ]    add 18% tax to all
prices + 50        # [300 450 170 850]
np.sqrt(np.array([1, 4, 9, 16]))   # [1. 2. 3. 4.]
```

Two arrays of the same shape combine element by element:

```
[1, 2, 3] + [10, 20, 30]  ->  [11, 22, 33]
[1, 2, 3] * [10, 20, 30]  ->  [10, 40, 90]
```

Comparisons are vectorised too, and give a **boolean mask** of True/False values that you can use as a filter:

```python
prices > 300            # [False  True False  True]
prices[prices > 300]    # [400 800]
```

On a million numbers, the array version is dramatically faster than a Python loop because NumPy runs its loop in fast compiled code.

> **Key mental model:** If you catch yourself writing `for x in array:`, stop and ask whether one array expression could do the job.

---

### Broadcasting: when small meets big

**Broadcasting** is the rule NumPy uses to combine arrays of different shapes by virtually stretching the smaller one. It works when, going from the last dimension backwards, each pair of sizes is equal or one of them is 1.

```
m (2x3)                 row (3,)                 result (2x3)
[[1, 2, 3],      +      [100, 200, 300]    =     [[101, 202, 303],
 [4, 5, 6]]             stretched down rows       [104, 205, 306]]
```

A single number is just the simplest case: `m + 10` adds 10 to every cell. Shapes that cannot line up raise an error instead of guessing:

```python
np.array([1, 2, 3]) + np.array([1, 2])
# ValueError: operands could not be broadcast together with shapes (3,) (2,)
```

Many aggregations work along an **axis**. `axis=0` collapses down the rows, giving one result per column. `axis=1` collapses across the columns, giving one result per row.

```python
mx = np.array([[50, 60, 70], [80, 90, 100]])
mx.mean(axis=0)   # [65. 75. 85.]   per column
mx.mean(axis=1)   # [60. 90.]       per row
```

> **Habit worth building:** Before combining arrays, print both `.shape` values. Most broadcasting errors are visible in two seconds.

---

### Computing metrics across an array

Aggregations such as `sum`, `mean`, `median`, `max`, `min`, and `std` reduce an array to one number. Combined with a mask, they answer conditional questions.

```python
marks = np.array([72, 85, 90, 66, 78, 95, 58, 81])

marks.sum()              # 625
marks.mean()             # 78.125
marks.argmax()           # 5      the position of the highest mark
(marks >= 75).sum()      # 5      how many passed 75
(marks >= 75).mean()     # 0.625  62.5% of students
np.where(marks >= 75, "Pass+", "Pass")
```

The trick is that `True` counts as 1 and `False` as 0, so `.sum()` counts matches and `.mean()` gives the fraction. `np.where(condition, a, b)` is an if-else applied to every element.

Broadcasting also makes business calculations short. With `orders` as rows of quantities and `price` as a row of unit prices:

```python
orders = np.array([[2, 3], [1, 5], [4, 1]])
price = np.array([100, 50])
(orders * price).sum(axis=1)   # [350 350 450]   revenue per order
(orders * price).sum()         # 1150            total revenue
```

> **Forward connection:** In Pandas you will write almost identical expressions on columns, such as `df["price"] * 1.18`. It works because Pandas columns are built on NumPy arrays.

---

### Bringing it together: from loop to one-liner

Take the question: "What fraction of products cost more than the average, after adding 18% tax?" The loop version needs several lines. The NumPy version follows a short recipe:

```
1. Put the data in an array         prices = np.array([...])
2. Transform every element          taxed = prices * 1.18
3. Build a mask                     taxed > taxed.mean()
4. Aggregate the mask               (taxed > taxed.mean()).mean()
```

This pattern of array, transform, mask, aggregate will appear again with DataFrames, only with named columns instead of positions.

> **Forward connection:** Next session adds labels to arrays: a Series is a labelled 1D array and a DataFrame is a table of them, so everything you learned today carries over.

---

## Practice Exercises

**1. Pattern Recognition — List or array?**

For each task, say whether a plain list or a NumPy array is the better fit, and why:

- A. Storing a customer record with name, age, and city
- B. Applying a 10% discount to 100,000 prices
- C. Keeping a to-do list where items are added and removed often
- D. Computing the average of each column in a table of numbers

---

**2. Spot The Error — The silent shape mismatch**

A student wants to add a bonus to three students' marks:

```python
marks = np.array([70, 80, 90])
bonus = np.array([5, 10])
print(marks + bonus)
```

What error appears, why does it happen, and how do you fix it?

---

**3. Real-Life Application — Cafe revenue in one line**

A cafe sells 3 items. Each row of `sales` is one day (quantities of tea, coffee, sandwich) and `prices = np.array([20, 40, 60])`. Write the expression that gives revenue per day and the one that gives total revenue for all days.

```python
sales = np.array([[10, 5, 3], [8, 7, 2], [12, 4, 6]])
```

---

**4. Concept Detective — The array that changed itself**

```python
a = np.array([1, 2, 3, 4])
s = a[1:3]
s[0] = 99
print(a)
```

The output is `[ 1 99  3  4]`, even though you never touched `a` directly. Explain why, and show how to avoid it.

---

**5. Planning Ahead — Choose the axis**

You have a table with 200 students (rows) and 5 subjects (columns). Decide which `axis` you need for (a) each student's average, (b) each subject's highest score, and (c) the overall class average. Write the one-line NumPy expression for each and say what shape the result has.
