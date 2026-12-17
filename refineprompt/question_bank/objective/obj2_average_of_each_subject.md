---
title: Average Mark of Each Subject
type: MCQ
difficulty: Easy
topics: [numpy, 2d-arrays, axis]
style: plain
---

## Context
A teacher in a school in Jaipur keeps the marks of 2 students in 3 subjects in a NumPy array: `marks = np.array([[40, 75, 60], [55, 30, 95]])`. Each row is one student and each column is one subject. She wants the average mark of each subject.

## Description
Which code gives the average mark of each subject, that is, one average for each column of `marks`?

## Key Terms
- **average**: add all the values and divide by how many there are. The average of 2, 4 and 9 is 5.
- **axis**: the direction NumPy works in. `axis=0` goes down the rows and gives one result for each column. `axis=1` gives one for each row.

## Option 1
`marks.mean(axis=0)`

## Option 2
`marks.mean(axis=1)`

## Option 3
`marks.mean()`

## Option 4
`marks.sum(axis=0)`

## Correct Answer
Option 1

## Options Explanation
- **Option 1: Correct.** `axis=0` works down the rows, so it gives one average for each column, which is one for each subject. The result is `[47.5 52.5 77.5]`. For the first subject, (40 + 55) / 2 = 47.5.
- **Option 2: Wrong.** `axis=1` works along each row, so it gives one average for each student, not for each subject. The result is `[58.33 60.]`.
- **Option 3: Wrong.** With no `axis`, NumPy takes the average of all 6 marks together. It gives one number, 59.17, not one for each subject.
- **Option 4: Wrong.** `sum(axis=0)` does give one number for each subject, but it adds the marks and does not divide. The result is `[ 95 105 155]`, which are totals, not averages.
