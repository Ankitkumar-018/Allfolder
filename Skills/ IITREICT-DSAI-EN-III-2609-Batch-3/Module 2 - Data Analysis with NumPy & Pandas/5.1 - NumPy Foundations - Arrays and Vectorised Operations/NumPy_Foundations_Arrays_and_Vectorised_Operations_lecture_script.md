# Instructor Reference: Session 5.1 — NumPy Foundations: Arrays and Vectorised Operations

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, NumPy | Prior: Advanced Problem Solving with Python | Next: From NumPy to Pandas: Series and DataFrames | Visual load: Medium

**Goal:** Get students to create and index NumPy arrays and replace item-by-item loops with vectorised operations and broadcasting.

**Student profile:** Comfortable with lists, loops, and functions, and just spent a session hand-writing loops for sums, windows, and counts, so they feel the pain NumPy removes.

**Key outcome:** By the end, every student can create an array, select parts of it, compute a metric across it without a loop, and explain why it is faster than a list.

| Block | Minutes |
|---|---|
| Segment 1 — What a NumPy array is, and how it differs from a list | 18 |
| Segment 2 — Creating and indexing arrays | 18 |
| Break 1 | 5 |
| Segment 3 — Vectorised operations and boolean masks | 18 |
| Segment 4 — Broadcasting and axes | 18 |
| Break 2 | 5 |
| Segment 5 — Computing metrics across an array | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

---

## SEGMENT 1 — What a NumPy Array Is, and How It Differs from a List `(18 min)`

> Instructor note: Last session was loops, slices, and 2D lists written by hand. Name that, and let it motivate why we need something faster.

**Hook-in** `(30 sec)`

"Last session you wrote loops to compute row sums and moving averages. Today we meet the library that does those jobs across a million numbers in a blink."

**Concept** `(4 min)`

Analogy: A Python list is a shoebox where each item can be a different thing, so you must open each item to see what it is. A NumPy array is an egg carton: every slot holds the same kind of thing in a fixed layout, so you can handle the whole carton at once.

**A NumPy array (`ndarray`) is a fixed-size grid of values that all share one data type, stored compactly so operations can run on the whole grid at once.**

Why it matters: Same type and compact storage are what make NumPy fast, and Pandas is built directly on top of it.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Python list: mixed types, one at a time"] --> B["np.array: one dtype, whole grid at once"]
```

> **Say while pointing:** "Left is flexible but slow, right is strict and fast. We are trading flexibility for speed on purpose."

**Implementation / Demonstration** `(8 min)`

```python
import numpy as np

lst = [1, 2, 3]
arr = np.array([1, 2, 3])

print(lst * 2)
print(arr * 2)
print(type(arr))
print(arr.dtype, arr.shape, arr.ndim, arr.size)
print(np.array([1, 2.5, 3]).dtype)
print(np.array([1, "a", 3]))
```

Expected:
```
[1, 2, 3, 1, 2, 3]
[2 4 6]
<class 'numpy.ndarray'>
int64 (3,) 1 3
float64
['1' 'a' '3']
```

Say: "`list * 2` repeated the list, but `array * 2` did maths on every element. And NumPy forced everything to one type: mixing a number and a string turned all of them into strings."

Note: On Windows with older NumPy versions the integer type may print as `int32`. That is normal.

**Key point**

**A list stores anything; an array stores one type, and that single type is why it is fast.**

**Room check** `(30 sec)`

> **Ask:** "What dtype does `np.array([1, 2.5, 3])` get, and why?"
>
> **Answer:** `float64`, because NumPy upgrades all items to a single type that can hold the 2.5.

**Student try** `(3 min)`

Create an array of the numbers `5, 10, 15, 20` and print its shape, dtype, and size.

Success: Prints `(4,)`, `int64` (or `int32`), and `4`.

---

## SEGMENT 2 — Creating and Indexing Arrays `(18 min)`

**Hook-in** `(30 sec)`

"An array is only useful if you can build one quickly and pull out the parts you need. Indexing works just like list indexing, with one extra trick for multiple dimensions."

**Concept** `(4 min)`

Analogy: Think of a spreadsheet. A 1D array is one column of numbers; a 2D array is the sheet. You can point to one cell by giving the row and column, or grab a whole row or column.

**Array indexing uses `a[i]` for 1D and `m[row, col]` for 2D, and slices like `m[:, 1]` select a whole column.**

Why it matters: Selecting rows and columns by position is exactly how Pandas `iloc` will work later.

**Implementation / Demonstration** `(8 min)`

```python
import numpy as np

a = np.array([10, 20, 30, 40, 50])
print(a[0], a[-1], a[1:4], a[::2])

m = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(m.shape, m[1, 2], m[0], m[:, 1])
print(m[:2, 1:])

print(np.arange(0, 10, 2))
print(np.linspace(0, 1, 5))
print(np.zeros((2, 3)))
print(np.ones(3))
print(np.arange(6).reshape(2, 3))

a[0] = 99
print(a)
s = a[1:3]
s[0] = -1
print(a)
c = a[1:3].copy()
c[0] = 0
print(a)
```

Expected:
```
10 50 [20 30 40] [10 30 50]
(3, 3) 6 [1 2 3] [2 5 8]
[[2 3]
 [5 6]]
[0 2 4 6 8]
[0.   0.25 0.5  0.75 1.  ]
[[0. 0. 0.]
 [0. 0. 0.]]
[1. 1. 1.]
[[0 1 2]
 [3 4 5]]
[99 20 30 40 50]
[99 -1 30 40 50]
[99 -1 30 40 50]
```

Say: "Look at the last three prints. Changing the slice `s` changed `a` too, because a slice is a view of the same data, not a copy. If you want an independent copy, call `.copy()`."

**Key point**

**In 2D, `m[row, col]` picks a cell, `m[:, col]` picks a column, and slices are views, not copies.**

**Room check** `(30 sec)`

> **Ask:** "For `m` above, what is `m[:, 0]`?"
>
> **Answer:** `[1 4 7]`, the first column.

**Student try** `(3 min)`

Create `np.arange(12).reshape(3, 4)` and print the second row and the last column.

Success: Prints `[4 5 6 7]` and `[ 3  7 11]`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the part that makes NumPy famous. Do maths on a million numbers without writing a loop."

---

## SEGMENT 3 — Vectorised Operations and Boolean Masks `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1, `arr * 2` doubled every element without a loop. That is vectorisation, and it also gives us a new way to filter."

**Concept** `(4 min)`

Analogy: A teacher can hand each student a graded paper one by one, or the school can print every paper at once with a copier. Vectorising is the copier: one instruction, applied to every item.

**Vectorisation means applying an operation to a whole array at once, so there is no explicit Python loop, and a comparison on an array returns a boolean mask that can select the items where it is True.**

Why it matters: You write less code, make fewer mistakes, and your code runs far faster on large data.

**Implementation / Demonstration** `(8 min)`

```python
import numpy as np
import time

prices = np.array([250, 400, 120, 800])
print(prices * 1.18)
print(prices + 50)
print(prices > 300)
print(prices[prices > 300])

x = np.array([1, 2, 3])
y = np.array([10, 20, 30])
print(x + y, x * y)

t0 = time.perf_counter()
r = [i * 2 for i in range(1_000_000)]
t1 = time.perf_counter()
big = np.arange(1_000_000)
big2 = big * 2
t2 = time.perf_counter()
print(len(r), big2[:3], "loop slower:", (t1 - t0) > (t2 - t1))

print(np.sqrt(np.array([1, 4, 9, 16])))
print(np.round(prices * 1.18, 1))
```

Expected:
```
[295.  472.  141.6 944. ]
[300 450 170 850]
[False  True False  True]
[400 800]
[11 22 33] [10 40 90]
1000000 [0 2 4] loop slower: True
[1. 2. 3. 4.]
[295.  472.  141.6 944. ]
```

Say: "Adding two arrays adds them element by element: `[1,2,3] + [10,20,30]` is `[11,22,33]`, not a joined list. The boolean mask `prices > 300` is the filter we will reuse in Pandas."

**Key point**

**An operation on an array applies to every element, and a comparison gives a mask you can use as a filter.**

**Room check** `(30 sec)`

> **Ask:** "What is `np.array([1, 2, 3]) * np.array([4, 5, 6])`?"
>
> **Answer:** `[4 10 18]`, element by element, not a dot product or a joined list.

**Student try** `(3 min)`

Given `temps = np.array([22, 35, 18, 30])`, print only the temperatures above 25.

Success: Prints `[35 30]`.

---

## SEGMENT 4 — Broadcasting and Axes `(18 min)`

**Hook-in** `(30 sec)`

"We added a single number to a whole array. What about adding a row of numbers to every row of a table? NumPy has a rule for that, called broadcasting."

**Concept** `(4 min)`

Analogy: Picture a teacher with one set of answer keys (a single row) who stretches it over a whole class of answer sheets without photocopying it for each student. The key is virtually repeated to fit.

**Broadcasting is NumPy's rule for combining arrays of different shapes by stretching the smaller one across the larger one, which works when each dimension matches or one of them is 1.**

Why it matters: It lets you scale or centre a whole table by its column values without any loop.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["shape (2,3)"] --> C["result shape (2,3)"]
    B["shape (3,) stretched down rows"] --> C
```

> **Say while pointing:** "The big table stays as it is, and the small row on the bottom is virtually copied down each row to match."

**Implementation / Demonstration** `(8 min)`

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
print(m + 10)
print(m + np.array([100, 200, 300]))
print(m * np.array([[1], [10]]))

try:
    np.array([1, 2, 3]) + np.array([1, 2])
except ValueError as e:
    print("ValueError:", e)

mx = np.array([[50, 60, 70], [80, 90, 100]])
print(mx.mean(axis=0))
print(mx.mean(axis=1))

scaled = (mx - mx.mean(axis=0)) / mx.std(axis=0)
print(scaled)
```

Expected:
```
[[11 12 13]
 [14 15 16]]
[[101 202 303]
 [104 205 306]]
[[ 1  2  3]
 [40 50 60]]
ValueError: operands could not be broadcast together with shapes (3,) (2,) 
[65. 75. 85.]
[60. 90.]
[[-1. -1. -1.]
 [ 1.  1.  1.]]
```

Say: "`axis=0` collapses down the rows and gives one answer per column; `axis=1` collapses across columns and gives one answer per row. Shapes `(3,)` and `(2,)` cannot be stretched to match, so NumPy refuses instead of guessing."

**Key point**

**Broadcasting stretches a smaller array to fit a larger one, and `axis=0` means per column while `axis=1` means per row.**

**Room check** `(30 sec)`

> **Ask:** "For a table of 5 students by 3 subjects, which axis gives each student's average?"
>
> **Answer:** `axis=1`, because it collapses across the columns (subjects), leaving one value per row (student).

**Student try** `(3 min)`

With `mx` above, subtract each row's mean from that row's values using `mx - mx.mean(axis=1, keepdims=True)` and print the result.

Success: Prints `[[-10. 0. 10.] [-10. 0. 10.]]`.

---

## Break 2 `(5 min)`

Re-entry hook: "Now we put it all to work: computing real metrics across an array in a single line each."

---

## SEGMENT 5 — Computing Metrics Across an Array `(18 min)`

**Hook-in** `(30 sec)`

"Filtering, scaling, and averaging were three separate ideas. Today's last segment combines them to answer questions about a whole class of marks."

**Concept** `(4 min)`

Analogy: A dashboard on a car shows speed, fuel, and temperature all computed from raw sensors. Aggregate functions are the dashboard dials for your data.

**An aggregation reduces an array to a summary value such as `sum`, `mean`, `max`, or `std`, and combining it with a boolean mask lets you answer conditional questions like "how many passed?"**

Why it matters: Every report starts with a handful of summary numbers; this is how you produce them efficiently.

**Implementation / Demonstration** `(8 min)`

```python
import numpy as np

marks = np.array([72, 85, 90, 66, 78, 95, 58, 81])
print(marks.sum(), marks.mean(), np.median(marks), marks.max(), marks.min())
print(marks.argmax(), round(marks.std(), 2))
print((marks >= 75).sum(), (marks >= 75).mean())
print(np.where(marks >= 75, "Pass+", "Pass"))
print(np.percentile(marks, 90))

orders = np.array([[2, 3], [1, 5], [4, 1]])
price = np.array([100, 50])
print((orders * price).sum(axis=1))
print((orders * price).sum())

temps_c = np.array([22.5, 30.1, 18.4, 35.0])
print(np.round(temps_c * 9 / 5 + 32, 1))

v = np.array([3, 4])
print(np.sqrt((v ** 2).sum()))
```

Expected:
```
625 78.125 79.5 95 58
5 11.57
5 0.625
['Pass' 'Pass+' 'Pass+' 'Pass' 'Pass+' 'Pass+' 'Pass' 'Pass+']
91.5
[350 350 450]
1150
[72.5 86.2 65.1 95. ]
5.0
```

Say: "`(marks >= 75).sum()` counts the True values because True is 1, and `.mean()` of the same mask is the fraction, 62.5%. `np.where` is an if-else for the whole array. And `orders * price` multiplies each row by the price row via broadcasting: that is a revenue calculation in one line."

Also worth knowing: `np.cumsum`, `np.sort`, and `np.unique` are other everyday NumPy tools.

**Key point**

**To compute a metric, express it as array operations plus an aggregation, and avoid a loop.**

**Room check** `(30 sec)`

> **Ask:** "What does `(marks > 80).mean()` tell you?"
>
> **Answer:** The fraction of students who scored above 80.

**Student try** `(3 min)`

Using `marks`, print how many students scored below the class mean and what percent that is.

Success: Prints `3` and `0.375` (or 37.5%), since the mean is 78.125 and 72, 66, 58 are below it.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using `+` on lists and expecting maths

**Wrong:**
```python
[1, 2, 3] + [4, 5, 6]
```

**Right:**
```python
np.array([1, 2, 3]) + np.array([4, 5, 6])
```

**Why it matters:** Lists join together (`[1, 2, 3, 4, 5, 6]`), while arrays add element by element (`[5 7 9]`).

### Mistake 2: Mismatched shapes

**Wrong:**
```python
np.array([1, 2, 3]) + np.array([1, 2])
```

**Right:**
```python
np.array([1, 2, 3]) + np.array([1, 2, 3])
```

**Why it matters:** NumPy raises `ValueError` because it cannot stretch shapes `(3,)` and `(2,)` to match; always check `.shape` first.

### Mistake 3: Forgetting that slices are views

**Wrong:**
```python
s = a[1:3]
s[0] = -1
```

**Right:**
```python
s = a[1:3].copy()
s[0] = -1
```

**Why it matters:** The wrong version silently changes the original array.

### Mistake 4: Writing a loop when a vector operation exists

**Wrong:**
```python
out = []
for p in prices:
    out.append(p * 1.18)
```

**Right:**
```python
out = prices * 1.18
```

**Why it matters:** The loop is slower and longer, and it returns a list instead of an array.

### Mistake 5: Mixing up the axis

**Wrong:**
```python
mx.mean(axis=0)  # intended: average per row
```

**Right:**
```python
mx.mean(axis=1)
```

**Why it matters:** `axis=0` gives one value per column, so you get the wrong answer with no error.

**Live room check:**

> **Ask:** "`b = a` then `b[0] = 9`. Does `a` change?"
>
> **Answer:** Yes. Assignment does not copy an array; both names point at the same data. Use `a.copy()`.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Explain what a NumPy array is and how it differs from a list | An array holds one data type in a fixed grid, which makes whole-array maths fast, while a list can hold anything but works item by item. |
| Create and index arrays | Build with `np.array`, `arange`, `zeros`, and `reshape`; index with `a[i]` and `m[row, col]`, and remember slices are views. |
| Apply vectorised operations and broadcasting for fast computation | Operations apply to every element, comparisons give masks, and broadcasting stretches smaller shapes to fit larger ones. |
| Compute a metric across an array efficiently | Combine array operations with `sum`, `mean`, `std`, and masks, using `axis` to choose rows or columns. |

Quick fire (2 min, cold-call): "What does `axis=0` do? What is a mask? Is a slice a copy? What does `arr * 2` do?"

**Path forward:**
From NumPy to Pandas: Series and DataFrames — Arrays are fast but have no labels. Next, Pandas adds row labels and named columns on top of arrays, giving us the table we use for real analysis.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep the egg-carton analogy visible; it explains dtype, shape, and speed in one picture.
- Students often assume `np.array([1, 2, 3])` is a list with a different name. Re-ask the `list * 2` versus `array * 2` question during Segment 3.
- Timings in the speed demo vary by machine; the point is the comparison, so the demo prints a True/False instead of exact milliseconds.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] NumPy installed (`pip install numpy`)
- [ ] All code runs without data files

### Timing Contingencies

- Running short: Skip `np.where` and the revenue example in Segment 5.
- Running ahead: Introduce `np.cumsum` and `np.sort`, or show `np.random.default_rng(0).integers(...)` for sample data.

### Answer Key

- S1 Student try: `a = np.array([5, 10, 15, 20]); print(a.shape, a.dtype, a.size)`.
- S2 Student try: `m = np.arange(12).reshape(3, 4); print(m[1], m[:, -1])`.
- S3 Student try: `print(temps[temps > 25])`.
- S4 Student try: `mx - mx.mean(axis=1, keepdims=True)`.
- S5 Student try: `below = marks < marks.mean(); print(below.sum(), below.mean())`.

### Glossary

- **ndarray:** NumPy's array type.
- **dtype:** The data type shared by every element in an array.
- **shape:** The size of each dimension, such as `(3, 4)`.
- **Vectorisation:** Applying an operation to a whole array without a Python loop.
- **Broadcasting:** Stretching a smaller array to match a larger one.
- **Axis:** A dimension along which to compute; `axis=0` is down the rows, `axis=1` is across the columns.
- **View:** A slice that shares memory with the original array.
- **Mask:** A boolean array used to select elements.
