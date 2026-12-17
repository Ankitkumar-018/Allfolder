---
title: Reshape Readings Into Days
type: MCQ
difficulty: Easy
topics: [numpy, reshape, shape]
style: plain
---

## Context
A weather station in Bengaluru notes the temperature 3 times every day for 4 days. All 12 readings are kept in one NumPy array: `readings = np.array([27, 35, 31, 27, 31, 38, 32, 40, 35, 28, 26, 38])`. The station wants one row for each day.

## Description
Which code reshapes `readings` into 4 rows, one for each day, with 3 columns?

## Key Terms
- **reshape**: change the rows and columns of an array without changing its values. The total number of values must stay the same.

## Option 1
`readings.reshape(3, 4)`

## Option 2
`readings.reshape(4, 3)`

## Option 3
`readings.reshape(12, 3)`

## Option 4
`readings.reshape(3)`

## Correct Answer
Option 2

## Options Explanation
- **Option 1: Wrong.** `reshape(3, 4)` makes 3 rows and 4 columns. It uses all 12 values, but it is the wrong way round: we need 4 rows and 3 columns.
- **Option 2: Correct.** `reshape(4, 3)` makes 4 rows (one for each day) and 3 columns (the 3 readings of that day). 4 x 3 = 12, so all the values fit. The first row is `[27 35 31]`.
- **Option 3: Wrong.** `reshape(12, 3)` needs 12 x 3 = 36 values, but the array has only 12. Python gives a `ValueError`.
- **Option 4: Wrong.** `reshape(3)` needs only 3 values, but the array has 12. Python gives a `ValueError`.
