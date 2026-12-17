# Instructor Reference: Session 4.2 — Advanced Problem Solving with Python

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3 (no external libraries) | Prior: APIs and REST: Fetching Real-World Data | Next: NumPy Foundations: Arrays and Vectorised Operations | Visual load: Low

**Goal:** Give students a repeatable way to attack logic problems using slicing, indexing, loops, dictionaries, and sets, so they are ready to handle large datasets with libraries.

**Student profile:** Has finished the Python foundations (variables, conditionals, loops, functions, core data structures, CSV/JSON, APIs) and can solve single-concept exercises, but freezes when a problem mixes several ideas.

**Key outcome:** By the end, every student can break a new problem into steps, pick the right structure (list, dict, or set), and write and test a small function for it.

| Block | Minutes |
|---|---|
| Segment 1 — A problem-solving routine and slicing patterns | 18 |
| Segment 2 — Loops with accumulators, counters, and lookups | 18 |
| Break 1 | 5 |
| Segment 3 — Nested loops and 2D lists | 18 |
| Segment 4 — Strings and lists: dedupe, flatten, compress | 18 |
| Break 2 | 5 |
| Segment 5 — Data-style problems: windows, grouping, top-k | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

---

## SEGMENT 1 — A Problem-Solving Routine and Slicing Patterns `(18 min)`

> Instructor note: Slicing and indexing were taught in Lists, Dictionaries, Tuples and Sets. Do not reteach the syntax; use it as a tool.

**Hook-in** `(30 sec)`

"Last session you pulled data from an API into a list of dictionaries. Today is about what you do with a list once you have it, and the habit that turns a scary problem into five small ones."

**Concept** `(4 min)`

Analogy: A chef given a mystery basket does not start cooking at random. They list the ingredients, decide the dish, and cook one step at a time, tasting along the way. A programmer does the same: read the problem, pick an example, work it by hand, then write code.

**The problem-solving routine is: restate the problem, work a tiny example by hand, choose a data structure, write the code, and test it on normal and edge cases.**

Why it matters: Most "hard" problems are easy once you can do the example by hand, because the code is just that process written down.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["Restate"] --> B["Tiny example by hand"] --> C["Pick structure"] --> D["Code"] --> E["Test edge cases"]
```

> **Say while pointing:** "Most people jump straight to the fourth box. We spend our time in the second box, because that is where the answer is hiding."

**Implementation / Demonstration** `(8 min)`

Live-code slicing patterns that show up inside many problems.

```python
nums = [4, 8, 15, 16, 23, 42, 7, 9]
print(nums[:3])
print(nums[-3:])
print(nums[::2])
print(nums[::-1])
print(nums[2:6])


def rotate_left(lst, k):
    k = k % len(lst)
    return lst[k:] + lst[:k]


print(rotate_left(nums, 3))


def windows(lst, size):
    return [lst[i:i + size] for i in range(len(lst) - size + 1)]


print(windows([1, 2, 3, 4, 5], 3))


def is_palindrome(s):
    s = "".join(c.lower() for c in s if c.isalnum())
    return s == s[::-1]


print(is_palindrome("Was it a car or a cat I saw?"), is_palindrome("hello"))
```

Expected:
```
[4, 8, 15]
[42, 7, 9]
[4, 15, 23, 7]
[9, 7, 42, 23, 16, 15, 8, 4]
[15, 16, 23, 42]
[16, 23, 42, 7, 9, 4, 8, 15]
[[1, 2, 3], [2, 3, 4], [3, 4, 5]]
True False
```

Say: "`rotate_left` is just two slices glued together. The `k % len(lst)` guard means rotating by 11 on an 8-item list still works. Edge cases come from asking 'what if k is larger than the list?'."

**Key point**

**Slicing replaces many loops: first n, last n, every nth, reversed, and windows are all one-liners.**

**Room check** `(30 sec)`

> **Ask:** "What does `nums[::-1]` return for `[1, 2, 3]`?"
>
> **Answer:** `[3, 2, 1]`, the list reversed (a copy, the original is unchanged).

**Student try** `(3 min)`

Write `rotate_right(lst, k)` that moves the last `k` items to the front, and test it on `[1, 2, 3, 4, 5]` with `k = 2`.

Success: It prints `[4, 5, 1, 2, 3]`.

---

## SEGMENT 2 — Loops with Accumulators, Counters, and Lookups `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 1 slices did the work. Now we need loops to remember things as they go, a running best, a count, or what we have already seen."

**Concept** `(4 min)`

Analogy: A cashier at a till keeps a running total and a tally of items. They do not recount the whole queue every time a new customer arrives. A loop with an accumulator works the same way.

**An accumulator is a variable you update on each pass through a loop, such as a running total, a best-so-far, a counter, or a dictionary of counts.**

Why it matters: Almost every summary of a dataset (totals, maximums, frequencies) is an accumulator.

**Implementation / Demonstration** `(8 min)`

```python
nums = [4, 8, 15, 16, 23, 42, 7, 9]


def max_and_index(lst):
    best, best_i = lst[0], 0
    for i, v in enumerate(lst):
        if v > best:
            best, best_i = v, i
    return best, best_i


print(max_and_index(nums))


def frequency(items):
    counts = {}
    for it in items:
        counts[it] = counts.get(it, 0) + 1
    return counts


freq = frequency("to be or not to be".split())
print(freq)
print(max(freq, key=freq.get))


def first_repeat(items):
    seen = set()
    for it in items:
        if it in seen:
            return it
        seen.add(it)
    return None


print(first_repeat([3, 1, 4, 1, 5, 9, 2, 6, 5]), first_repeat([1, 2, 3]))


def two_sum(lst, target):
    seen = {}
    for i, v in enumerate(lst):
        if target - v in seen:
            return seen[target - v], i
        seen[v] = i
    return None


print(two_sum([2, 7, 11, 15], 9))
```

Expected:
```
(42, 5)
{'to': 2, 'be': 2, 'or': 1, 'not': 1}
to
1 None
(0, 1)
```

Say: "`two_sum` asks for each number 'have I already seen the partner I need?'. A dictionary answers that in one step, so we only loop once instead of comparing every pair."

**Key point**

**When a problem says "have I seen this before?", reach for a set or a dictionary instead of a second loop.**

**Room check** `(30 sec)`

> **Ask:** "In `frequency`, why do we write `counts.get(it, 0) + 1` instead of `counts[it] + 1`?"
>
> **Answer:** The first time we see an item it is not in the dictionary, so `counts[it]` would raise `KeyError`; `.get(it, 0)` gives a starting value of 0.

**Student try** `(3 min)`

Write `count_vowels(s)` that returns a dictionary of how many times each vowel appears in `s`, and run it on `"education"`.

Success: Output has `a: 1, e: 1, u: 1, i: 1, o: 1` (as a dictionary, key order may vary with your approach).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break, we go from one list to a list of lists, which is how a table looks before we have Pandas."

---

## SEGMENT 3 — Nested Loops and 2D Lists `(18 min)`

**Hook-in** `(30 sec)`

"A table is just a list of rows. Row sums, column sums, and transposes are the same loops you already know, nested."

**Concept** `(4 min)`

Analogy: A cinema seating chart has rows and seats. To find your seat you give a row first, then a seat number. A 2D list is the chart; `grid[row][col]` is your ticket.

**A 2D list is a list whose items are lists, accessed as `grid[row][col]`, and processing every cell takes a loop over rows with a loop over columns inside it.**

Why it matters: Tables, images, and game boards are all grids, and this is the shape Pandas and NumPy will make easy.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["grid[0] = 1 2 3"] --> D["row index first"]
    B["grid[1] = 4 5 6"] --> D
    C["grid[2] = 7 8 9"] --> D
```

> **Say while pointing:** "Each box is one row. The first index picks the box, the second index picks the number inside it."

**Implementation / Demonstration** `(8 min)`

```python
grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]

print([sum(row) for row in grid])
print([sum(row[c] for row in grid) for c in range(3)])
print([grid[i][i] for i in range(3)])

transpose = [[grid[r][c] for r in range(3)] for c in range(3)]
print(transpose)

for row in grid:
    print(" ".join(str(x) for x in row))

best = (0, 0, grid[0][0])
for r in range(3):
    for c in range(3):
        if grid[r][c] > best[2]:
            best = (r, c, grid[r][c])
print(best)


def count_neighbours(g, r, c):
    n = 0
    for dr in (-1, 0, 1):
        for dc in (-1, 0, 1):
            if (dr, dc) == (0, 0):
                continue
            rr, cc = r + dr, c + dc
            if 0 <= rr < len(g) and 0 <= cc < len(g[0]):
                n += 1
    return n


print(count_neighbours(grid, 0, 0), count_neighbours(grid, 1, 1))
```

Expected:
```
[6, 15, 24]
[12, 15, 18]
[1, 5, 9]
[[1, 4, 7], [2, 5, 8], [3, 6, 9]]
1 2 3
4 5 6
7 8 9
(2, 2, 9)
3 8
```

Say: "The corner cell has 3 neighbours, the middle cell has 8. The bounds check `0 <= rr < len(g)` is what stops us stepping off the edge of the grid."

**Key point**

**For 2D lists, the first index is the row and the second is the column, and edge checks prevent index errors.**

**Room check** `(30 sec)`

> **Ask:** "For `grid` above, what is `grid[2][0]`?"
>
> **Answer:** `7`, row 2 (the third row), column 0 (its first item).

**Student try** `(3 min)`

Write code that prints the sum of the anti-diagonal of `grid` (top-right to bottom-left).

Success: It prints `15` (3 + 5 + 7).

---

## SEGMENT 4 — Strings and Lists: Dedupe, Flatten, Compress `(18 min)`

**Hook-in** `(30 sec)`

"Cleaning data often means removing duplicates, flattening nested lists, and squeezing repeated values. Three small functions that you will reuse constantly."

**Concept** `(4 min)`

Analogy: Packing for a trip, you remove the duplicate chargers, empty the smaller bags into one suitcase, and roll the clothes to save space. Those are dedupe, flatten, and compress.

**Dedupe keeps the first occurrence of each value, flatten turns a list of lists into one list, and run-length compression replaces repeated neighbours with a character and its count.**

Why it matters: These patterns reappear when you clean real data in Pandas, and writing them once by hand makes the library versions make sense.

**Implementation / Demonstration** `(8 min)`

```python
print(sorted("listen") == sorted("silent"))


def dedupe(items):
    seen = set()
    out = []
    for it in items:
        if it not in seen:
            seen.add(it)
            out.append(it)
    return out


print(dedupe([3, 1, 3, 2, 1, 5]))


def flatten(nested):
    return [x for sub in nested for x in sub]


print(flatten([[1, 2], [3], [4, 5, 6]]))


def compress(s):
    out = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(f"{s[i]}{j - i}")
        i = j
    return "".join(out)


print(compress("aaabccdddd"))


def fizz(n):
    return [
        "FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else i
        for i in range(1, n + 1)
    ]


print(fizz(15))
```

Expected:
```
True
[3, 1, 2, 5]
[1, 2, 3, 4, 5, 6]
a3b1c2d4
[1, 2, 'Fizz', 4, 'Buzz', 'Fizz', 7, 8, 'Fizz', 'Buzz', 11, 'Fizz', 13, 14, 'FizzBuzz']
```

Say: "`list(set(items))` also removes duplicates, but it loses the original order. Our `dedupe` keeps order by using the set only as a 'seen' check."

**Key point**

**A set remembers what you have seen; a list remembers the order; use both when you need both.**

**Room check** `(30 sec)`

> **Ask:** "What does `compress('aab')` return?"
>
> **Answer:** `'a2b1'`.

**Student try** `(3 min)`

Write `is_anagram(a, b)` that ignores case and returns `True` or `False`. Test with `"Listen"` and `"Silent"`.

Success: It prints `True`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, we use everything so far on data that looks like a real business problem."

---

## SEGMENT 5 — Data-Style Problems: Windows, Grouping, Top-K `(18 min)`

**Hook-in** `(30 sec)`

"Every pattern so far, slicing, accumulators, dictionaries, shows up when you summarise sales data by hand. Later, Pandas will do each of these in one line, and you will know what it is doing for you."

**Concept** `(4 min)`

Analogy: A shop owner at closing time looks at the week's takings, smooths out the daily noise by averaging neighbouring days, adds up sales per branch, and picks the best two branches. Three questions, three patterns.

**A moving average smooths a series by averaging each window of neighbours, grouping adds values under a shared key, and top-k sorts by value and keeps the first k.**

Why it matters: These three patterns are the core of reporting, and they are exactly what `rolling`, `groupby`, and `nlargest` do in Pandas.

**Implementation / Demonstration** `(8 min)`

```python
sales = [120, 135, 150, 90, 160, 170, 155]


def moving_average(vals, w):
    return [round(sum(vals[i:i + w]) / w, 1) for i in range(len(vals) - w + 1)]


print(moving_average(sales, 3))

orders = [
    {"city": "Pune", "amount": 450},
    {"city": "Delhi", "amount": 300},
    {"city": "Pune", "amount": 250},
    {"city": "Mumbai", "amount": 800},
    {"city": "Delhi", "amount": 500},
]
totals = {}
for o in orders:
    totals[o["city"]] = totals.get(o["city"], 0) + o["amount"]
print(totals)

top = sorted(totals.items(), key=lambda kv: kv[1], reverse=True)[:2]
print(top)

best_run = 0
run = 0
for a, b in zip(sales, sales[1:]):
    run = run + 1 if b > a else 0
    best_run = max(best_run, run)
print(best_run)


def second_largest(lst):
    return sorted(set(lst))[-2]


print(second_largest([5, 9, 9, 3, 7]))
```

Expected:
```
[135.0, 125.0, 133.3, 140.0, 161.7]
{'Pune': 700, 'Delhi': 800, 'Mumbai': 800}
[('Delhi', 800), ('Mumbai', 800)]
2
7
```

Say: "`zip(sales, sales[1:])` pairs each day with the next day, a neat way to compare neighbours. `second_largest` uses `set` first so the two 9s count as one, giving 7, not 9."

**Key point**

**Most data questions reduce to three moves: slide a window, group by a key, or sort and take the top.**

**Room check** `(30 sec)`

> **Ask:** "Why does `second_largest([5, 9, 9, 3, 7])` use `set` before sorting?"
>
> **Answer:** To remove the duplicate 9, otherwise the second-largest would wrongly be 9 again.

**Student try** `(3 min)`

Using `orders`, compute the average order amount per city and print the dictionary.

Success: It prints `{'Pune': 350.0, 'Delhi': 400.0, 'Mumbai': 800.0}`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Copying a 2D list with multiplication

**Wrong:**
```python
a = [[0] * 3] * 2
a[0][0] = 1
print(a)
```

**Right:**
```python
b = [[0] * 3 for _ in range(2)]
b[0][0] = 1
print(b)
```

**Why it matters:** The wrong version makes both rows the same list, so `[[1, 0, 0], [1, 0, 0]]` appears; the right version gives `[[1, 0, 0], [0, 0, 0]]`.

### Mistake 2: Removing items from a list while looping over it

**Wrong:**
```python
lst = [1, 2, 3, 4, 5, 6]
for x in lst:
    if x % 2 == 0:
        lst.remove(x)
```

**Right:**
```python
lst = [x for x in lst if x % 2 != 0]
```

**Why it matters:** Removing shifts the remaining items, so the loop skips elements and you get wrong results.

### Mistake 3: Off-by-one in ranges and slices

**Wrong:**
```python
for i in range(len(vals) - w):
    window = vals[i:i + w]
```

**Right:**
```python
for i in range(len(vals) - w + 1):
    window = vals[i:i + w]
```

**Why it matters:** The wrong version drops the final window; always test the last case by hand.

### Mistake 4: Not testing edge cases

**Wrong:**
```python
def max_value(lst):
    return lst[0] if lst[0] > lst[-1] else lst[-1]
```

**Right:**
```python
def max_value(lst):
    if not lst:
        return None
    best = lst[0]
    for v in lst:
        if v > best:
            best = v
    return best
```

**Why it matters:** Empty lists, one item, and ties are where most solutions break; test them before you call a problem solved.

### Mistake 5: Using a list when you need fast lookup

**Wrong:**
```python
seen = []
if x in seen:
    ...
```

**Right:**
```python
seen = set()
if x in seen:
    ...
```

**Why it matters:** Checking membership in a list scans every item, while a set answers in constant time, which matters when data grows.

**Live room check:**

> **Ask:** "What does `[[0] * 3] * 2` create, and why is it dangerous?"
>
> **Answer:** A list holding the same inner list twice, so changing one row changes both.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Advanced problems on list slicing and indexing | Slices like `[:k]`, `[-k:]`, `[::-1]`, and `[i:i+w]` solve rotation, reversal, and window problems in one line. |
| Advanced problems on loops | Loops with accumulators (best-so-far, counters, frequency dictionaries) summarise data as they go. |
| Logical problems with 2D lists and nested loops | `grid[row][col]` plus nested loops processes tables; always check edges. |
| Choosing the right structure for the problem | Sets and dictionaries answer "have I seen this?" and "how many?" quickly; lists keep order. |
| Foundations for handling large datasets | Windows, grouping, and top-k are the same ideas Pandas and NumPy automate later. |

Quick fire (2 min, cold-call): "What are the five steps of the routine? What do you use for 'seen before'? What is the first index of a 2D list?"

**Path forward:**
NumPy Foundations: Arrays and Vectorised Operations — Everything today was done one item at a time with loops. Next, NumPy shows how to do the same work across a whole array at once, which is what makes data analysis fast.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This session is deliberately light on new syntax. Spend the time on Segment 1's routine and make students say the "work a tiny example by hand" step out loud.
- Invite students to solve each Student try before you reveal the answer, and ask for two different solutions when possible.
- Some students will reach for `collections.Counter`. Praise it, but ask them to write the manual version first so they understand it.

### Materials Checklist

- [ ] Python 3.10+ and a notebook or editor
- [ ] No extra packages needed
- [ ] A shared notebook or Google Colab for students to type solutions

### Timing Contingencies

- Running short: Skip `fizz` and `count_neighbours`.
- Running ahead: Add "longest word in a sentence" and "merge two sorted lists" as bonus problems.

### Answer Key

- S1 Student try: `def rotate_right(lst, k): k = k % len(lst); return lst[-k:] + lst[:-k]` gives `[4, 5, 1, 2, 3]` (if `k` can be 0, guard with `if k == 0: return lst[:]`).
- S2 Student try: loop over `s`, `if ch in "aeiou": counts[ch] = counts.get(ch, 0) + 1`.
- S3 Student try: `print(sum(grid[i][2 - i] for i in range(3)))` prints `15`.
- S4 Student try: `def is_anagram(a, b): return sorted(a.lower()) == sorted(b.lower())`.
- S5 Student try: build totals and counts dictionaries, then `{c: totals[c] / counts[c] for c in totals}`.

### Glossary

- **Accumulator:** A variable updated on each loop pass to build a result.
- **Edge case:** An unusual input such as empty, one item, or ties.
- **Slice:** A piece of a list or string, written `[start:stop:step]`.
- **Window:** A fixed-size sliding slice of neighbours.
- **Frequency table:** A dictionary mapping each item to how many times it appears.
- **Off-by-one error:** A mistake where a loop or slice is one step too short or too long.
