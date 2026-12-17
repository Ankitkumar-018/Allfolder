# Advanced Problem Solving with Python

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>APIs and REST: Fetching Real-World Data</b><br/><i>&#40;APIs, HTTP&#41;</i><br/>You learned to request data from a web service and turn the JSON reply into a list of records."])
  end
  CS{{Current Session<br/><b>Advanced Problem Solving with Python</b><br/><i>Combine slicing, indexing, loops, and dictionaries to solve multi-step logic problems</i><br/>Slicing &middot; Indexing &middot; Loops &middot; 2D Lists}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Logic Before Libraries</b><br/>NumPy and Pandas automate loops and slices, and you will use them far better once you know what they replace."])
    RV(["Real-Life Value<br/><b>Thinking in Steps</b><br/>Technical interviews and everyday analysis both reward breaking a messy question into small, testable steps."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>NumPy Foundations: Arrays and Vectorised Operations</b><br/><i>&#40;NumPy, Arrays&#41;</i><br/>Replaces item-by-item loops with fast whole-array operations."])
    F2(["Upcoming Session<br/><b>From NumPy to Pandas: Series and DataFrames</b><br/><i>&#40;Pandas, DataFrames&#41;</i><br/>Builds table structures on top of arrays for labelled data."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Data In&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Scale Up&nbsp;| F1
  F1 ==>|&nbsp;Add Labels&nbsp;| F2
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

- A five-step routine that makes unfamiliar problems feel manageable, and why working a tiny example by hand comes before writing any code
- How slicing can replace whole loops: reversing, rotating, and sliding windows in a single line
- How to use running totals, counters, and "seen before" sets to summarise data as you loop over it
- How tables really work: treating a list of lists as rows and columns, and looping through them safely
- How the same few moves (window, group, top-k) answer most business questions on data

---

## Detailed Explanation

### A five-step routine: how to attack a problem you have never seen

Experienced programmers do not stare at a blank screen. They follow a routine.

```
1. Restate     Say the problem in your own words
2. Example     Work a tiny example by hand and write down each step
3. Structure   Choose list, dictionary, or set for the data
4. Code        Turn your hand steps into code
5. Test        Try normal input, empty input, one item, and ties
```

Step 2 is where the answer hides. If you can solve `[3, 1, 4]` on paper, writing the code is just describing what your hand did.

A useful analogy: a chef given a mystery basket lists ingredients and plans the dish before turning on the stove.

> **Habit worth building:** Always write one example and its expected answer before you code. It becomes your first test.

---

### Slicing patterns that replace loops

A **slice** takes a piece of a list or string using `[start:stop:step]`. The stop index is excluded, and negative numbers count from the end.

```
nums = [4, 8, 15, 16, 23, 42, 7, 9]

nums[:3]     -> [4, 8, 15]           first three
nums[-3:]    -> [42, 7, 9]           last three
nums[::2]    -> [4, 15, 23, 7]       every second item
nums[::-1]   -> [9, 7, 42, ...]      reversed copy
nums[2:6]    -> [15, 16, 23, 42]     middle section
```

These simple pieces combine into bigger tools:

```python
def rotate_left(lst, k):
    k = k % len(lst)
    return lst[k:] + lst[:k]

def windows(lst, size):
    return [lst[i:i + size] for i in range(len(lst) - size + 1)]

def is_palindrome(s):
    s = "".join(c.lower() for c in s if c.isalnum())
    return s == s[::-1]
```

A **palindrome** reads the same forwards and backwards. Comparing a string to its reversed slice is the whole trick.

> **Common misconception:** Slicing never raises an error for out-of-range ends. `[1, 2, 3][1:10]` simply returns `[2, 3]`, while a single index like `[1, 2, 3][10]` does raise `IndexError`.

---

### Loops that remember: accumulators, counters, and "seen before"

An **accumulator** is a variable updated on each pass of a loop: a running total, a best-so-far, or a dictionary of counts. It lets you summarise data without looking at it twice.

```python
def frequency(items):
    counts = {}
    for it in items:
        counts[it] = counts.get(it, 0) + 1
    return counts

frequency("to be or not to be".split())
# {'to': 2, 'be': 2, 'or': 1, 'not': 1}
```

`counts.get(it, 0)` returns 0 the first time a word is seen, so the program never crashes on a missing key.

When a problem asks "have I seen this already?", use a **set**:

```python
def first_repeat(items):
    seen = set()
    for it in items:
        if it in seen:
            return it
        seen.add(it)
    return None
```

`enumerate(lst)` gives you the position and the value together, which is handy when you need to return *where* something was found.

> **Key mental model:** A list remembers order, a set remembers membership, and a dictionary remembers a value for each key. Pick the one that matches the question you are asking.

---

### Tables as lists of lists: nested loops and 2D indexing

A **2D list** is a list whose items are themselves lists. The first index selects the row and the second selects the column.

```
grid = [[1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]]

grid[0][2]  -> 3     row 0, column 2
grid[2][0]  -> 7     row 2, column 0
grid[1]     -> [4, 5, 6]    one whole row
```

To visit every cell, put a loop over columns inside a loop over rows:

```python
total = 0
for r in range(3):
    for c in range(3):
        total += grid[r][c]
```

Common grid tasks follow from this: row sums `[sum(row) for row in grid]`, column sums `[sum(row[c] for row in grid) for c in range(3)]`, the main diagonal `[grid[i][i] for i in range(3)]`, and the transpose that swaps rows and columns.

When you look at neighbouring cells, check the edges first (`0 <= r < len(grid)`), or you will step outside the grid and get an `IndexError`.

> **Watch out:** Never build a grid with `[[0] * 3] * 2`. It repeats the same inner list, so changing one row changes all of them. Use `[[0] * 3 for _ in range(2)]` instead.

---

### Cleaning patterns: dedupe, flatten, and compress

Three small functions show up again and again when preparing data.

```python
def dedupe(items):
    seen = set()
    out = []
    for it in items:
        if it not in seen:
            seen.add(it)
            out.append(it)
    return out

def flatten(nested):
    return [x for sub in nested for x in sub]

def compress(s):
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(f"{s[i]}{j - i}")
        i = j
    return "".join(out)
```

Results: `dedupe([3, 1, 3, 2, 1, 5])` gives `[3, 1, 2, 5]`, `flatten([[1, 2], [3], [4, 5, 6]])` gives `[1, 2, 3, 4, 5, 6]`, and `compress("aaabccdddd")` gives `a3b1c2d4`.

Notice that `dedupe` keeps the original order, while `list(set(items))` does not. Anagram checks are also short: two words are anagrams if their sorted letters match.

> **Looking ahead:** In Pandas, `drop_duplicates()` and `explode()` do these jobs in one call. Writing them by hand now shows you exactly what those calls are doing.

---

### Business-style patterns: windows, grouping, and top-k

Most questions about a dataset reduce to three moves.

```
Window   Average each run of neighbouring values        (trend, smoothing)
Group    Add values under a shared key in a dictionary  (total per city)
Top-k    Sort by value and keep the first k             (best two branches)
```

```python
sales = [120, 135, 150, 90, 160, 170, 155]
[round(sum(sales[i:i + 3]) / 3, 1) for i in range(len(sales) - 2)]
# [135.0, 125.0, 133.3, 140.0, 161.7]

orders = [{"city": "Pune", "amount": 450}, {"city": "Delhi", "amount": 300},
          {"city": "Pune", "amount": 250}]
totals = {}
for o in orders:
    totals[o["city"]] = totals.get(o["city"], 0) + o["amount"]
# {'Pune': 700, 'Delhi': 300}

sorted(totals.items(), key=lambda kv: kv[1], reverse=True)[:2]
```

`zip(sales, sales[1:])` pairs each value with the next one, which makes it easy to compare neighbours, for example to find the longest streak of rising sales.

> **Forward connection:** These three moves map directly onto `rolling`, `groupby`, and `nlargest` in Pandas.

---

### Bringing it together: from "I am stuck" to tested code

When a new problem appears, run the routine from the top. Suppose the question is "Which city had the highest total sales?"

```
1. Restate     Add amounts per city, then find the biggest total
2. Example     Pune 450 + 250 = 700, Delhi 300 -> Pune wins
3. Structure   Dictionary: city -> running total
4. Code        Loop over orders, update totals, then take max by value
5. Test        Empty list, one city, a tie between two cities
```

Testing a tie is not a detail: if two cities both total 800, decide whether you return both or the first one. Deciding this in step 5, rather than discovering it in production, is what separates a quick fix from a reliable function.

> **Forward connection:** The datasets ahead have thousands of rows. The routine stays the same; the libraries just do the looping for you.

---

## Practice Exercises

**1. Pattern Recognition — Which tool fits?**

Name the best tool (slice, accumulator, set, dictionary of counts, or nested loop) for each:

- A. Get the last five transactions from a list
- B. Find how many times each product appears in orders
- C. Check whether any customer id appears twice
- D. Add up every number in a table of marks

---

**2. Spot The Error — The missing window**

This code should return every 3-item window of a list, but it misses the last one:

```python
def windows(lst, size):
    return [lst[i:i + size] for i in range(len(lst) - size)]
```

For `[1, 2, 3, 4, 5]` and size 3, say which window is missing and fix the code.

---

**3. Real-Life Application — A week of cafe sales**

Daily sales are `[220, 180, 250, 300, 280, 310, 260]`. Describe how you would find (a) the best single day and its position, (b) a 3-day moving average, and (c) the longest streak of days where sales rose. Name the pattern you use for each.

---

**4. Concept Detective — The grid that changes everywhere**

```python
grid = [[0] * 2] * 3
grid[0][1] = 9
print(grid)
```

The output is `[[0, 9], [0, 9], [0, 9]]`. Why did all three rows change, and how do you build the grid correctly?

---

**5. Planning Ahead — Solve it on paper first**

You must write a function that returns the second-largest distinct number in a list. Use the five-step routine: restate the problem, list at least three edge cases (such as duplicates of the maximum, or a list with only one distinct value), and decide what your function should return in each.
