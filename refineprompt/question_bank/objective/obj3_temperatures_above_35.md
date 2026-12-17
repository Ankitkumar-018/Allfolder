---
title: Temperatures Above 35
type: MCQ
difficulty: Easy
topics: [numpy, boolean-mask, filtering]
style: plain
---

## Context
A weather station in Chennai notes the highest temperature of each day in °C. The notes of 5 days are kept in a NumPy array: `temps = np.array([31, 36, 29, 40, 38])`. The station wants to see only the days that were hotter than 35 °C.

## Description
Which code gives an array with only the temperatures above 35, using a boolean mask?

## Key Terms
- **boolean mask**: an array of True and False, one for each value. Put inside `[ ]`, it keeps only the values where the mask is True.

## Option 1
`temps > 35`

## Option 2
`temps[temps < 35]`

## Option 3
`temps[35]`

## Option 4
`temps[temps > 35]`

## Correct Answer
Option 4

## Options Explanation
- **Option 1: Wrong.** `temps > 35` is only the boolean mask. It gives `[False True False True True]`, which shows which days are above 35 but does not give the temperatures.
- **Option 2: Wrong.** `temps < 35` keeps the temperatures below 35, which is the opposite. The result is `[31 29]`.
- **Option 3: Wrong.** `temps[35]` asks for the value at index 35. The array has only 5 values, so Python gives an `IndexError`.
- **Option 4: Correct.** `temps > 35` makes the boolean mask, and `temps[mask]` keeps only the values where the mask is True. The result is `[36 40 38]`.
