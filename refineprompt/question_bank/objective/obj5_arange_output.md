---
title: Output of arange
type: MCQ
difficulty: Easy
topics: [numpy, arange]
style: plain
---

## Context
A school in Pune gives locker numbers to its new students. The first locker is number 2, and every next locker number is 3 more than the one before. The numbers must stay below 10. A teacher makes the list with `np.arange(2, 10, 3)`.

## Description
What is the output of `np.arange(2, 10, 3)`, where 2 is the start, 10 is the stop and 3 is the step?

## Key Terms
- **stop**: the number where `np.arange` ends. The stop itself is not included. With a stop of 10, the numbers stay below 10.
- **step**: the gap between one number and the next. With a step of 3, the numbers go 2, 5, 8.

## Option 1
`[2 5 8 11]`

## Option 2
`[3 6 9]`

## Option 3
`[2 5 8]`

## Option 4
`[2 5 8 10]`

## Correct Answer
Option 3

## Options Explanation
- **Option 1: Wrong.** 11 is more than the stop of 10. `np.arange` never goes past the stop.
- **Option 2: Wrong.** The list starts at the start value, 2, not at 3. The step of 3 is only the gap between numbers.
- **Option 3: Correct.** It starts at 2 and adds 3 each time: 2, 5, 8. The next number would be 11, which is past the stop of 10, so the list ends at 8.
- **Option 4: Wrong.** 10 is not in the list, because the numbers go up in steps of 3 (2, 5, 8, 11). Also the stop value itself is never included.
