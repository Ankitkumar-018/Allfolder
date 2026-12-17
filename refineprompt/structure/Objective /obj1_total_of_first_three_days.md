---
title: Total of the First Three Days
type: MCQ
difficulty: Easy
topics: [python, lists, slicing]
style: plain
---

## Context
A tea stall owner in Kolkata keeps the cups of chai sold on each day in a Python list: `sales = [120, 150, 180, 150, 120]`. Day 0 is the first day. She wants to add up the cups sold on the first 3 days only.

## Description
Which code gives the total cups sold on the first 3 days, using a slice of `sales` with the index 0, 1 and 2?

## Key Terms
- **index**: the place number of a value in a list. It starts at 0, so `sales[0]` is the first day.
- **slice**: a part of a list. `sales[1:3]` takes the days from index 1 up to, but not including, index 3.

## Option A
`sum(sales[1:3])`

## Option B
`sum(sales[0:2])`

## Option C
`sum(sales[0:3])`

## Option D
`sum(sales[0:4])`

## Correct Answer
Option 3

## Options Explanation
- **Option A: Wrong.** `sales[1:3]` starts at index 1, so it skips day 0. It adds days 1 and 2 only: 150 + 180 = 330.
- **Option B: Wrong.** `sales[0:2]` stops before index 2, so it takes days 0 and 1 only. That is 2 days, not 3. The total is 120 + 150 = 270.
- **Option C: Correct.** `sales[0:3]` starts at index 0 and stops before index 3, so it takes days 0, 1 and 2. The total is 120 + 150 + 180 = 450.
- **Option D: Wrong.** `sales[0:4]` takes 4 days, because it stops before index 4. It adds day 3 as well: 120 + 150 + 180 + 150 = 600.
