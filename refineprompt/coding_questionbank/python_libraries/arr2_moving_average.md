---
title: Moving Average
type: PYTHON_LIB
libraries: [numpy==2.5]
difficulty: Medium
topics: [numpy, arrays]
style: plain
---

## Context
A tea stall owner in Kolkata writes down how many cups of chai were sold each day. A single day can be very good or very bad, so she wants to see the trend. For this, she wants the average sales of every few days in a row, moving forward one day at a time.

## Description
Given a 1D NumPy array `values` and a whole number `window`, return the average sales of every `window` days in a row. Each number in `values` is the cups of chai sold on one day. The first average uses the first `window` days, and each next average moves forward by one day. Round each average to 2 decimal places.

## Key Terms
- **NumPy array**: a fixed-size list of numbers that supports fast maths on all values at once.
- **window**: how many days in a row are averaged together. With `window = 3`, days 0, 1 and 2 form the first window.
- **average**: add all the values and divide by how many there are. The average of 2, 4 and 9 is 5.
- **trend**: the general direction of the numbers over time, going up or going down.



## Input Description
- Line 1: `values`, a list of whole numbers. Each number is the cups of chai sold on one day, from the first day to the last. Your function receives it as a NumPy array.
- Line 2: `window`, a whole number. It is how many days in a row are averaged together.

## Output Description
- Return type: `np.ndarray` of floats.
- The result has `len(values) - window + 1` numbers, one for each group of `window` days in a row, from the first group to the last.
- Each number is rounded to 2 decimal places.



**Input1 :**
```
[120, 150, 180, 150, 120]
3
```
**Output1:**
```
[150. 160. 150.]
```
**Explanation:** The first 3 days are 120, 150, 180. Their average is 450 / 3 = 150. Moving forward one day, the next 3 days are 150, 180, 150, with average 160. The last 3 days are 180, 150, 120, with average 150. There are 5 days, so there are 3 groups of 3 days.


**Input2:**
```
[100, 101, 101, 110]
3
```
**Output2:**
```
[100.67 104.  ]
```
**Explanation:** The first 3 days are 100, 101, 101, with average 302 / 3 = 100.666..., which rounds to 100.67. The next 3 days are 101, 101, 110, with average 312 / 3 = 104.

## Constraints
- 1 <= window <= len(values) <= 100000
- 0 <= values[k] <= 10000

## Solution
```python
import numpy as np

def moving_average(values: np.ndarray, window: int) -> np.ndarray:
    result = []
    for start in range(len(values) - window + 1):
        group = values[start:start + window]
        result.append(round(float(group.mean()), 2))
    return np.array(result)
```

## Solution Explanation
**Step 1: Set up the variables.** `result = []` is an empty list. It will collect one average for each group of days.

**Step 2: Run a for loop over the start days.** `for start in range(len(values) - window + 1)` gives every day on which a group can begin. There are `len(values) - window + 1` groups. For each `start`:
1. `group = values[start:start + window]` takes `window` days in a row, beginning at `start`.
2. `group.mean()` is the average of those days. `round(..., 2)` keeps 2 decimal places.
3. `result.append(...)` adds the average to the list.

**Step 3: Return the answer.** `np.array(result)` turns the list into a NumPy array.

**Dry run with Example 1:** `values = [120, 150, 180, 150, 120]` and `window = 3`. There are 5 - 3 + 1 = 3 groups, so `start` is 0, 1 and 2.

| start | group | average | result |
|---|---|---|---|
| 0 | [120, 150, 180] | 450 / 3 = 150.0 | [150.0] |
| 1 | [150, 180, 150] | 480 / 3 = 160.0 | [150.0, 160.0] |
| 2 | [180, 150, 120] | 450 / 3 = 150.0 | [150.0, 160.0, 150.0] |

The loop ends and the function returns `[150. 160. 150.]`.
