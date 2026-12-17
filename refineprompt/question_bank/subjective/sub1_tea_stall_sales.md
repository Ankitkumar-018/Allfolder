---
title: Tea Stall Weekly Sales
type: SUBJECTIVE
difficulty: Easy
topics: [numpy, 2d-arrays, axis, sum]
style: plain
---

## Context
Two tea stalls near a railway station in Pune write down how many cups of chai they sold on each day of one week. The numbers are kept in a NumPy array: each row is one stall and each column is one day. The owner wants to know how much each stall sold, and which day was the best for both stalls together.

## Description
Given the 2D NumPy array `sales`, find the total cups sold by each stall, and the day number with the highest combined sales of both stalls. Day numbers start at 0. Then write 2 short sentences to explain how you used `axis`.

## Key Terms
- **2D NumPy array**: a grid of numbers with rows and columns. Here each row is one stall and each column is one day.
- **axis**: the direction NumPy works in. `axis=0` goes down the rows and gives one result for each column. `axis=1` gives one for each row.
- **combined sales**: the cups sold by both stalls on the same day, added together.

## Sample Input and Output
**Input:**
```
[[120, 150, 180, 150, 120, 200, 210],
 [100, 130, 160, 140, 110, 190, 230]]
```
**Output:**
```
[1130 1060]
6
```
The first line is the total of each stall. The second line is the best day.

## Starter Code
```python
import numpy as np

sales = np.array([
    [120, 150, 180, 150, 120, 200, 210],
    [100, 130, 160, 140, 110, 190, 230],
])

# Task 1: total cups sold by each stall (one number for each row)
stall_totals = ...

# Task 2: day number with the highest combined sales (the first day is 0)
best_day = ...

print(stall_totals)
print(best_day)
```

## Answer Explanation
Complete answer:
```python
import numpy as np

sales = np.array([
    [120, 150, 180, 150, 120, 200, 210],
    [100, 130, 160, 140, 110, 190, 230],
])

stall_totals = sales.sum(axis=1)
best_day = int(sales.sum(axis=0).argmax())

print(stall_totals)
print(best_day)
```

**Step 1: Total of each stall.** Each row is one stall, so we add along the row. `sales.sum(axis=1)` gives one total for each row. Stall 1 sold 120 + 150 + 180 + 150 + 120 + 200 + 210 = 1130 cups. Stall 2 sold 1060 cups.

**Step 2: Combined sales of each day.** Each column is one day, so we add down the rows. `sales.sum(axis=0)` gives one number for each column: `[220 280 340 290 230 390 440]`. For day 0, 120 + 100 = 220.

**Step 3: Find the best day.** `.argmax()` gives the position of the largest number. The largest is 440, at position 6, so the best day is day 6.

**Sample written explanation (2 sentences):** "I used `axis=1` for the stall totals, because it adds across the days in each row. I used `axis=0` for the daily combined sales, because it adds the two stalls in each column."

**Common mistakes:**
- Swapping the axes. `axis=0` for the stall totals gives 7 numbers, not 2.
- Using `argmax()` on `sales` directly. It then gives the position of the biggest single number in the whole grid, which is not the best combined day.

## Submission Requirements
- Submit your completed code. Keep the variable names `stall_totals` and `best_day`.
- Submit the printed output of your code. For the sample, it must match the Sample Output exactly.
- Submit your written explanation: 2 short sentences about how you used `axis`.
- Use only NumPy. Do not use a `for` loop, and do not change the `sales` array.
