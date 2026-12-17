---
title: Day With the Most Unusual Readings
type: PYTHON_LIB
libraries: [numpy==2.5]
difficulty: Hard
topics: [numpy, reshape, axis, broadcasting, argmax]
style: plain
---

## Context
A weather station in Chennai notes the temperature in °C three times every day: in the morning, in the afternoon and in the evening. The notes of all days are kept in one list, day after day. The station wants to find the day with the most unusual temperatures, that is, temperatures far from what is normal for that time of the day.

## Description
Given a 1D NumPy array `readings`, split it into days: every `per_day` readings in a row form one day. For each position in a day, find its average over all days. A reading is unusual when it is more than `limit` away from that average. Return the number of the day, starting at 0, with the most unusual readings. If two days have the same count, return the earlier day.

## Key Terms
- **NumPy array**: a fixed-size list of numbers that supports fast maths on all values at once.
- **reading**: one temperature noted by the station. Every number in `readings` is one reading.
- **position**: the place of a reading inside a day. Position 0 is the first reading of every day, such as the morning one.
- **average**: add all the values and divide by how many there are. The average of 2, 4 and 9 is 5.
- **unusual**: far from the average. Here it means more than `limit` away.



## Input Description
- Line 1: `readings`, a list of whole numbers. Days follow one after another: the first `per_day` numbers are day 0, the next `per_day` numbers are day 1, and so on.
- Line 2: `per_day`, a whole number. It is how many readings are noted every day (3 in the Chennai station: morning, afternoon, evening).
- Line 3: `limit`, a whole number. A reading is unusual only when it is more than `limit` away from the average of its position. Your function receives `readings` as a NumPy array.

## Output Description
- One whole number: the number of the day with the most unusual readings. The first day is 0.
- If two or more days have the same highest count, give the smallest day number.
- Use the exact averages. Do not round them.
- A reading exactly `limit` away from the average is not unusual.

## Examples
### Example 1
**Input:**
```
[27, 35, 31, 27, 31, 38, 32, 40, 35, 28, 26, 38]
3
3
```
**Output:**
```
2
```
**Explanation:** Every 3 readings in a row make one day. Day 0 is [27, 35, 31]. Day 1 is [27, 31, 38]. Day 2 is [32, 40, 35]. Day 3 is [28, 26, 38]. The averages of the 3 positions are 28.5, 33, 35.5. With `limit = 3`, a reading is unusual when it is more than 3 away from its average. The number of unusual readings: day 0 has 1, day 1 has 0, day 2 has 2, day 3 has 1. Day 2 has the most, so the answer is 2.

### Example 2
**Input:**
```
[30, 34, 38, 34, 38, 39, 35, 41, 41, 35, 25, 30]
3
3
```
**Output:**
```
2
```
**Explanation:** Every 3 readings in a row make one day. Day 0 is [30, 34, 38]. Day 1 is [34, 38, 39]. Day 2 is [35, 41, 41]. Day 3 is [35, 25, 30]. The averages of the 3 positions are 33.5, 34.5, 37. With `limit = 3`, a reading is unusual when it is more than 3 away from its average. The number of unusual readings: day 0 has 1, day 1 has 1, day 2 has 2, day 3 has 2. Days 2 and 3 both have 2, so the earlier day, day 2, is the answer.

## Constraints
- 1 <= per_day <= len(readings) <= 100000
- `len(readings)` is a multiple of `per_day`.
- 0 <= limit <= 100
- 0 <= readings[k] <= 100

## Solution
```python
import numpy as np

def most_unusual_day(readings: np.ndarray, per_day: int, limit: int) -> int:
    days = readings.reshape(-1, per_day)
    averages = days.mean(axis=0)
    best_day = 0
    best_count = 0
    for day in range(len(days)):
        count = int((np.abs(days[day] - averages) > limit).sum())
        if count > best_count:
            best_count = count
            best_day = day
    return best_day
```

## Solution Explanation
**Step 1: Set up the variables.**
- `days = readings.reshape(-1, per_day)` cuts the long list into days. Each row of `days` is one day with `per_day` readings.
- `averages = days.mean(axis=0)` is the average of each position over all days.
- `best_day = 0` and `best_count = 0` keep the day with the most unusual readings so far, and how many it has.

**Step 2: Run a for loop over the days.** `for day in range(len(days))` visits every day. For each `day`:
1. `np.abs(days[day] - averages)` is how far each reading is from its average, ignoring plus or minus.
2. `> limit` gives True for the unusual readings. `.sum()` counts them.
3. `if count > best_count` keeps this day only when it has more unusual readings than the best day so far. A tie does not replace it, so the earlier day wins.

**Step 3: Return the answer.** `best_day` is the day with the most unusual readings.

**Dry run with Example 1:** the days are [27, 35, 31], [27, 31, 38], [32, 40, 35] and [28, 26, 38]. The averages are [28.5, 33, 35.5] and `limit = 3`.

| day | distance from averages | unusual (> 3) | count | best_day | best_count |
|---|---|---|---|---|---|
| 0 | [1.5, 2, 4.5] | 1 | 1 | 0 | 1 |
| 1 | [1.5, 2, 2.5] | 0 | 0 | 0 | 1 |
| 2 | [3.5, 7, 0.5] | 2 | 2 | 2 | 2 |
| 3 | [0.5, 7, 2.5] | 1 | 1 | 2 | 2 |

The loop ends and the function returns `best_day = 2`.
