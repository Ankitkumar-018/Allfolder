---
title: Students Passing Each Subject
type: PYTHON_LIB
libraries: [numpy==2.5]
difficulty: Medium
topics: [numpy, 2d-arrays, filtering, axis]
style: plain
---

## Context
A teacher in a school in Jaipur has the marks of her students in a few subjects. The marks are kept in a table: each row is one student and each column is one subject. Before the result day, she wants to know how many students passed in each subject.

## Description
Given a 2D NumPy array `marks` and a whole number `pass_mark`, return a 1D array. Each row of `marks` is one student, and each column is one subject. For each subject, the result shows how many students scored at least the pass mark `pass_mark`.

## Key Terms
- **2D NumPy array**: a grid of numbers with rows and columns. The marks table is one, with one row for each student.
- **pass mark**: the lowest mark that still counts as passing. If the pass mark is 35, a mark of 35 passes and 34 does not.




## Input Description
- Line 1: `marks`, a list of lists of whole numbers. Each inner list is one row, which is one student. Each position in a row is one subject. Your function receives it as a 2D NumPy array.
- Line 2: `pass_mark`, a whole number. A mark is passing when it is `pass_mark` or more.

## Output Description
- Return type: 1D `np.ndarray` of whole numbers.
- It has one number for each column of `marks`, in order from left to right.
- Each number is how many students passed that subject.

## Examples
### Example 1
**Input:**
```
[[40, 75, 60], [55, 30, 90], [35, 80, 45]]
50
```
**Output:**
```
[1 2 2]
```
**Explanation:** Subject 1 (first column) has marks 40, 55, 35. Only 55 is at least 50, so the count is 1. Subject 2 has 75, 30, 80. Two marks are at least 50, so the count is 2. Subject 3 has 60, 90, 45. Two marks are at least 50, so the count is 2.

### Example 2
**Input:**
```
[[50, 50]]
50
```
**Output:**
```
[1 1]
```
**Explanation:** There is one student with two subjects. A mark equal to the pass mark counts as passing, so both subjects have a count of 1.

## Constraints
- 1 <= number of rows <= 1000
- 1 <= number of columns <= 1000
- 0 <= marks[r][c] <= 100
- 0 <= pass_mark <= 100
- Every row has the same number of subjects.

## Solution
```python
import numpy as np

def passing_counts(marks: np.ndarray, pass_mark: int) -> np.ndarray:
    counts = []
    for col in range(marks.shape[1]):
        column = marks[:, col]
        counts.append(int((column >= pass_mark).sum()))
    return np.array(counts)
```

## Solution Explanation
**Step 1: Set up the variables.** `counts = []` is an empty list. It will collect one count for each subject.

**Step 2: Run a for loop over the columns.** `marks.shape[1]` is the number of columns, so `for col in range(marks.shape[1])` visits every subject. For each `col`:
1. `column = marks[:, col]` takes the marks of all students in that subject.
2. `column >= pass_mark` gives True for each passing mark and False for the others.
3. `.sum()` counts the True values, because True counts as 1. `counts.append(...)` adds the count to the list.

**Step 3: Return the answer.** `np.array(counts)` turns the list into a NumPy array.

**Dry run with Example 1:** `pass_mark = 50`. The table has 3 columns, so `col` is 0, 1 and 2.

| col | column | column >= 50 | count | counts |
|---|---|---|---|---|
| 0 | [40, 55, 35] | [False, True, False] | 1 | [1] |
| 1 | [75, 30, 80] | [True, False, True] | 2 | [1, 2] |
| 2 | [60, 90, 45] | [True, True, False] | 2 | [1, 2, 2] |

The loop ends and the function returns `[1 2 2]`.
