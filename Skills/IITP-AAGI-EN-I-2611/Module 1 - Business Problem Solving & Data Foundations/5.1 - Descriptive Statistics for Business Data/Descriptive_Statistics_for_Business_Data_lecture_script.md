# Instructor Reference: Session 5.1 — Descriptive Statistics for Business Data

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (spreadsheet + conceptual) | Tools: Google Sheets; ChatGPT, Claude, or Gemini (free plans) | Prior: What-If and Scenario Models | Next: Sampling and Confidence Intervals | Visual load: Medium | Room: virtual (screen share)

**Goal:** Get students to summarise a column of business numbers by its centre, shape, and spread, choose between mean and median on purpose, and express how unusual a single value is with a z-score.

**Student profile:** Working professionals with no coding. They are comfortable with `SUM` and `AVERAGE` from earlier spreadsheet sessions, and have only ever described a column with one average.

**Key outcome:** By the end, every student can take a column of order values in Google Sheets, produce its mean, median, mode, range, standard deviation, quartiles, and IQR, say whether it is skewed, justify which centre to report, and compute and read a z-score.

| Block | Minutes |
|---|---|
| Segment 1 — Mean, Median, and Mode | 18 |
| Segment 2 — Skew, Shape, and Choosing Mean or Median | 18 |
| Break 1 | 5 |
| Segment 3 — Range, Variance, and Standard Deviation | 18 |
| Segment 4 — Quartiles and the Interquartile Range | 18 |
| Break 2 | 5 |
| Segment 5 — Reading Standard Deviation, Z-Scores, and Asking an AI Tool | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** One dataset runs through the whole session: 15 order values (in ₹) from one evening at a Pune cloud kitchen. The last order, ₹2,400, was a bulk office-party order. Open a new Google Sheet, rename the tab `orders`, click cell A1, and paste this block (one value per line; Sheets splits it into rows). The values are already sorted to make quartiles easy to follow.

```
order_value
180
220
240
250
250
280
300
300
300
320
340
380
420
480
2400
```

Expected:
```
A1 holds the header order_value; A2:A16 hold the 15 numbers; the last number, 2400, is in A16.
```

Say: "Two ranges matter today. `A2:A16` is all 15 orders. `A2:A15` leaves out the ₹2,400 order. Type results in column C so the data stays clean."

---

## SEGMENT 1 — Mean, Median, and Mode `(18 min)`

> Instructor note: In 4.2 students typed an "average order value" into a scenario model as a given. Name that, and say today is about where such a number comes from and when it misleads.

**Hook-in** `(30 sec)`

"In 4.2 your scenario model had a cell called average order value, and we all just typed 400 into it. Today we ask the question we skipped: average of what, and is 'average' even the right word?"

**Concept** `(4 min)`

Analogy: Ten friends split a restaurant bill. If you say "the bill was ₹500 per head", that is one kind of centre. If you stand the ten friends in a line by how much they ordered and point to the person in the middle, that is another. If you ask "what did most people order?", that is a third. Same table, three different answers to "what is typical".

**The mean is the sum of the values divided by how many there are, the median is the middle value once the values are sorted, and the mode is the value that appears most often.**

Why it matters: Every dashboard, KPI, and scenario input starts with a "typical value", and choosing the wrong one quietly changes the decision.

**Implementation / Demonstration** `(8 min)`

Type these in column C of the `orders` tab, one per cell:

```
=SUM(A2:A16)
=COUNT(A2:A16)
=AVERAGE(A2:A16)
=MEDIAN(A2:A16)
=MODE(A2:A16)
=AVERAGE(A2:A15)
=MEDIAN(A2:A15)
=MODE(A2:A15)
```

Expected:
```
6660
15
444
300
300
304.2857143   (shows 304.29 if formatted to 2 decimals)
300
300
```

Say: "The mean is 6660 divided by 15, which is 444. The median is the 8th of 15 sorted values, which is 300. The mode is 300 because three orders were exactly ₹300. Now look at the last three lines. Remove one single order and the mean drops from 444 to 304 while the median and mode do not move at all. Hold that thought, because that is the whole of Segment 2."

Say: "Also worth knowing: `MODE` returns only one value, the smallest if there is a tie, and returns `#N/A` when nothing repeats. The mode is most useful for categories, such as the most ordered pizza size. For continuous values like exact rupees, it is the least used of the three."

**Key point**

**The mean uses every value, the median uses only the middle, and the mode uses only the most common, so they answer three different questions.**

**Room check** `(30 sec)`

> **Ask:** "For the list 3, 5, 5, 7, 10, what are the mean, median, and mode?"
>
> **Answer:** Mean 6 (30 divided by 5), median 5, mode 5.

**Student try** `(3 min)`

Delivery times in minutes for five orders are 28, 30, 30, 35, 42. Type them in a new column and compute the mean, median, and mode.

Success: Mean 33, median 30, mode 30.

---

## SEGMENT 2 — Skew, Shape, and Choosing Mean or Median `(18 min)`

**Hook-in** `(30 sec)`

"In the last segment, one order moved the mean from 304 to 444 and the median did not blink. Today we name that behaviour: skew, and the unusually extreme value behind it, the outlier."

**Concept** `(4 min)`

Analogy: Imagine a seesaw with 14 children sitting close together near the middle and one adult sitting far out on the right end. The balance point, which is the mean, shifts toward the adult. The child in the middle of the queue, the median, has not moved.

**Skew describes which way the long tail of a distribution points: right-skewed means a long tail of high values, left-skewed means a long tail of low values, and symmetric means both sides mirror each other; an outlier is an unusually extreme value that often causes the skew.**

Why it matters: In a right-skewed column the mean is pulled above what a typical row looks like, so reporting it as "typical" overstates reality.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["mean greater than median"] --> B["right-skewed: long tail of high values"]
    C["mean about equal to median"] --> D["roughly symmetric"]
    E["mean less than median"] --> F["left-skewed: long tail of low values"]
```

> **Say while pointing:** "Compare the mean to the median. Mean above median on the top row means a right tail; roughly equal in the middle row means symmetric; mean below median on the bottom row means a left tail."

**Implementation / Demonstration** `(8 min)`

Part A, the order values. Type in column C:

```
=SKEW(A2:A16)
=SKEW(A2:A15)
=COUNTIF(A2:A16,"<"&AVERAGE(A2:A16))
```

Expected:
```
3.740185571
0.739925827
13
```

Say: "`SKEW` above zero means right-skewed. With the party order it is 3.74, which is strongly right-skewed. Without it, 0.74, still mildly right-skewed, because even normal orders have a few bigger ones. The third formula counts how many orders sit below the mean: 13 of 15. A 'typical' value that 13 of 15 customers fall below is not typical."

Part B, a left-skewed column. Type these 15 customer satisfaction scores (out of 100) in column E and compute:

```
62, 70, 74, 78, 80, 82, 84, 85, 86, 88, 88, 90, 92, 95, 98
=AVERAGE(E1:E15)
=MEDIAN(E1:E15)
=SKEW(E1:E15)
```

Expected:
```
83.46666667
85
-0.719246...   (shows -0.72)
```

Say: "Here the mean is below the median and `SKEW` is negative: left-skewed. Most customers are happy, a few very unhappy ones drag the mean down."

Part C, the decision. Say: "So which centre do I report? A simple rule. If the column is roughly symmetric, the mean is fine. If it is skewed or has an outlier, report the median as the typical value, and keep the mean for jobs where totals matter. Our mean of 444 times 15 orders gives the true revenue of ₹6,660, which the median could never give. So: median for 'what does a typical order look like', mean for 'how much money in total'. And the outlier itself is not automatically an error: first ask whether it is real. A ₹2,400 party order is real revenue, so we keep it but report it separately."

**Key point**

**If mean and median disagree, the data is skewed: use the median for typical, the mean for totals.**

**Room check** `(30 sec)`

> **Ask:** "A startup's seven salaries are ₹28k, 30k, 32k, 35k, 36k, 40k, and the founder's 300k. Which centre would you quote to a new hire, and why?"
>
> **Answer:** The median, ₹35k. The mean is about ₹71.6k because of the one extreme value, which describes nobody on the team.

**Student try** `(3 min)`

Compute the mean and median of those seven salaries (in ₹ thousand) and say what `SKEW` sign you expect.

Success: Mean 71.57, median 35, and a positive skew (right-skewed).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we have the centre. But two kitchens can have the same centre of ₹300 and feel completely different to run. We now measure how spread out the orders are."

---

## SEGMENT 3 — Range, Variance, and Standard Deviation `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the mean told us where the orders sit. It said nothing about whether orders are all near ₹300 or scattered from ₹100 to ₹2,000. That is the job of spread."

**Concept** `(4 min)`

Analogy: Two bus routes both average 30 minutes per trip. Route A is always 28 to 32 minutes. Route B ranges from 10 to 60. Same average, but you can only plan your morning around Route A.

**The range is the maximum minus the minimum, the variance is the average squared distance of values from the mean, and the standard deviation is the square root of the variance, which brings the spread back to the original units.**

Why it matters: The centre tells you what to expect; the spread tells you how much to trust it and how much buffer to plan for.

**Implementation / Demonstration** `(8 min)`

First, by hand on five small values. Take 200, 250, 300, 350, 400.

| Value | Distance from mean (300) | Squared distance |
|---|---|---|
| 200 | -100 | 10,000 |
| 250 | -50 | 2,500 |
| 300 | 0 | 0 |
| 350 | 50 | 2,500 |
| 400 | 100 | 10,000 |
| **Total** | 0 | **25,000** |

Say: "Distances add up to zero, so we square them to stop plus and minus cancelling. For a sample we divide the total 25,000 by n minus 1, which is 4, and get a variance of 6,250. The square root is the standard deviation, about 79.06. Variance is in rupees squared, which means nothing to a manager, so we always speak in standard deviation."

Now in Sheets on the real orders. Type in column C:

```
=MAX(A2:A16)-MIN(A2:A16)
=VAR.S(A2:A16)
=STDEV.S(A2:A16)
=MAX(A2:A15)-MIN(A2:A15)
=VAR.S(A2:A15)
=STDEV.S(A2:A15)
=STDEV.P(A2:A16)
```

Expected:
```
2220
298854.2857
546.6756678
300
6518.681319
80.73835090
528.1388706
```

Say: "The party order inflates the range from 300 to 2,220 and the standard deviation from ₹80.74 to ₹546.68, nearly seven times bigger from one order. Standard deviation is sensitive to outliers, just like the mean. Also notice the last line: `STDEV.P` gives 528.14. The `.S` version divides by n minus 1 and is for a sample, which is what you almost always have. The `.P` version divides by n and is only for when you hold every single member of the population."

**Key point**

**Standard deviation is the typical distance of values from the mean, in the same units as the data, and use `STDEV.S` for a sample.**

**Room check** `(30 sec)`

> **Ask:** "My order values are in rupees. In what units are the variance and the standard deviation?"
>
> **Answer:** Variance is in rupees squared; the standard deviation is in rupees.

**Student try** `(3 min)`

Compute the range and `STDEV.S` for the delivery times 12, 15, 18, 20, 22, 25, 30 minutes.

Success: Range 18; `STDEV.S` about 6.07.

---

## SEGMENT 4 — Quartiles and the Interquartile Range `(18 min)`

**Hook-in** `(30 sec)`

"Standard deviation jumped nearly sevenfold because of one order. We need a spread measure that shrugs off outliers the way the median does. Quartiles give us that."

**Concept** `(4 min)`

Analogy: Line up all 15 orders by size and cut the line into four equal groups, the way you cut a cake. The three cut points are the quartiles. The middle cut is the median. The distance between the first and third cuts covers the middle half of the line and ignores the extreme ends.

**Quartiles are the three values that split sorted data into four equal parts (Q1 at 25%, Q2 at 50% which is the median, Q3 at 75%), and the interquartile range, IQR, is Q3 minus Q1, the spread of the middle half of the data.**

Why it matters: IQR is not moved by a few extreme values, and it gives a standard test for what counts as an outlier.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["sorted values"] --> B["Q1: 25% of values below"] --> C["Q2 (median): 50% below"] --> D["Q3: 75% below"]
    B -.->|"IQR = Q3 - Q1"| D
```

> **Say while pointing:** "The three boxes are the cut points; the dotted line from Q1 to Q3 is the IQR, the middle half of all orders."

**Implementation / Demonstration** `(8 min)`

Type in column C:

```
=QUARTILE(A2:A16,1)
=QUARTILE(A2:A16,2)
=QUARTILE(A2:A16,3)
=QUARTILE(A2:A16,3)-QUARTILE(A2:A16,1)
=QUARTILE(A2:A15,1)
=QUARTILE(A2:A15,3)
=QUARTILE(A2:A15,3)-QUARTILE(A2:A15,1)
```

Expected:
```
250
300
360
110
250
335
85
```

Say: "With the party order, the middle half of orders spans ₹110. Without it, ₹85. Compare that to the standard deviation, which moved from 80 to 547. The IQR barely moved, so it is the robust spread. By the way, Sheets' `QUARTILE` is the same as `QUARTILE.INC`; other tools may use a slightly different method and give slightly different quartiles on small data."

Now the outlier test. Say: "A common rule: anything below Q1 minus 1.5 times IQR, or above Q3 plus 1.5 times IQR, is flagged as an outlier."

| Dataset | Q1 | Q3 | IQR | Lower fence | Upper fence |
|---|---|---|---|---|---|
| All 15 orders | 250 | 360 | 110 | 250 − 165 = 85 | 360 + 165 = 525 |
| 14 orders (no party) | 250 | 335 | 85 | 250 − 127.5 = 122.5 | 335 + 127.5 = 462.5 |

Say: "In the first row, 2400 is far above the upper fence of 525, so it is flagged. In the second row, the fences tighten and ₹480 now sits above 462.5, so it gets flagged as a mild outlier. Removing an outlier can reveal the next one, so always ask what the order really was, rather than deleting until the data looks neat."

**Key point**

**The IQR measures the spread of the middle half and ignores extremes, and 1.5 times IQR beyond the quartiles is the standard outlier fence.**

**Room check** `(30 sec)`

> **Ask:** "If Q1 is 250 and Q3 is 360, what is the IQR and the upper outlier fence?"
>
> **Answer:** IQR is 110; the upper fence is 360 plus 1.5 × 110, which is 525.

**Student try** `(3 min)`

For delivery times 12, 15, 18, 20, 22, 25, 30, compute Q1, median, Q3, and IQR.

Success: Q1 16.5, median 20, Q3 23.5, IQR 7.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: we turn all these numbers into plain words, give any single value a score for how unusual it is, and then ask an AI tool to explain a statistic and check its answer."

---

## SEGMENT 5 — Reading Standard Deviation, Z-Scores, and Asking an AI Tool `(18 min)`

**Hook-in** `(30 sec)`

"You can now compute a standard deviation of 80.74. The real skill is saying out loud what that means to the kitchen owner, and deciding whether an order of ₹480 is ordinary or strange."

**Concept** `(4 min)`

Analogy: A school says a student scored 72. Is that good? It depends on the class. If the class average is 60 with most students within 5 marks of it, 72 is exceptional. If the average is 65 and marks swing by 20, it is ordinary. A z-score is that comparison with the class, turned into one number.

**A z-score is the number of standard deviations a value sits above (positive) or below (negative) the mean, calculated as (value − mean) ÷ standard deviation.**

Why it matters: A z-score is unit-free, so you can compare an unusual order value with an unusual delivery time on one scale, and flag values with a z-score beyond about 2 or 3 for review.

**Implementation / Demonstration** `(8 min)`

Use the 14 normal orders, `A2:A15`, mean ₹304.29 and standard deviation ₹80.74.

Reading it first. Say: "In rupees and in context: a typical order is ₹304 and individual orders sit about ₹81 away from it, on either side. For roughly bell-shaped data, about two thirds of values fall within one standard deviation of the mean: here ₹223.55 to ₹385.02. Count them: 10 of 14 orders, 71 percent, so the rule of thumb works. Spread relative to the centre: 80.74 divided by 304.29 is 26.5 percent."

Two kitchens with the same average of 30 minutes: Kitchen A has a standard deviation of 3 minutes, Kitchen B 9 minutes. If delivery times are roughly bell-shaped, about 95 percent of A's orders land within two standard deviations, which is 24 to 36 minutes. For B it is 12 to 48 minutes. Same average, very different customer experience.

Now z-scores. Type in column C:

```
=STANDARDIZE(480,AVERAGE($A$2:$A$15),STDEV.S($A$2:$A$15))
=STANDARDIZE(180,AVERAGE($A$2:$A$15),STDEV.S($A$2:$A$15))
=STANDARDIZE(300,AVERAGE($A$2:$A$15),STDEV.S($A$2:$A$15))
=STANDARDIZE(2400,AVERAGE($A$2:$A$16),STDEV.S($A$2:$A$16))
```

Expected:
```
2.176342
-1.539364
-0.053082
3.577990
```

Say: "₹480 is 2.18 standard deviations above average: unusual, worth a look but not alarming. ₹180 is 1.54 below. ₹300 is almost exactly average, at -0.05. The last line is the party order: z of 3.58 even though it is eight times a normal order. Why not much bigger? Because the outlier itself inflated the standard deviation we divided by. A rule of thumb: beyond 2, notice; beyond 3, investigate."

Asking an AI tool to explain a statistic. Open ChatGPT, Claude, or Gemini (any free plan) and paste this prompt:

```
I run a cloud kitchen. Over one evening, 14 normal orders had a mean of ₹304.29 and a sample standard deviation of ₹80.74. One more order of ₹2,400 pushed the standard deviation to ₹546.68. Explain in plain words, in under 120 words and with no jargon, what a standard deviation of ₹80.74 tells me, and why one order changed it so much. End with one question I can use to check I understood.
```

Say: "LLM output varies every run, so I cannot show you the exact answer; I will not pretend to. Here is what to check in whatever comes back. One: does it say the standard deviation is in rupees and describes a typical distance from the average? Two: does it explain that squaring the distances gives big values much more weight? Three: did it keep my numbers unchanged? Models sometimes alter or invent figures. Four: is it free of a wrong claim like 'standard deviation is the average of all values'. If anything fails, reply to the AI with the problem and ask it to fix it. Use the AI to explain, and use Sheets to calculate."

(Instructor note: do not display a pre-written model answer; paste the prompt live and judge the response against the four checks.)

**Key point**

**Always say a standard deviation in rupees and in context, and use a z-score to say how many standard deviations a value is from the mean.**

**Room check** `(30 sec)`

> **Ask:** "An order has a z-score of -0.05. Is it unusual?"
>
> **Answer:** No. It sits almost exactly at the mean; a z-score near 0 is ordinary.

**Student try** `(3 min)`

Using the 14 normal orders, compute the z-score of a ₹420 order, then write one plain-English sentence about it.

Success: z is about 1.43; the sentence says it is roughly 1.4 standard deviations (about ₹116) above the average order, which is a little high but not unusual.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Reporting the mean of a skewed column as "typical"

**Wrong:**
```
"The typical order is ₹444."   (13 of 15 orders are below this)
```

**Right:**
```
"The typical order is ₹300 (median); the mean is ₹444 because of one ₹2,400 party order."
```

**Why it matters:** A mean pulled by an outlier misprices menus, targets, and staffing plans.

**Live room check:**

> **Ask:** "A manager says 'average salary here is ₹71,600'. The median is ₹35,000. What question do you ask?"
>
> **Answer:** "Is the data skewed by a few high salaries?" The mean and median disagree by a lot, which signals skew.

### Mistake 2: Using `STDEV.P` on a sample

**Wrong:**
```
=STDEV.P(A2:A15)   gives 77.80
```

**Right:**
```
=STDEV.S(A2:A15)   gives 80.74
```

**Why it matters:** A sample hides some of the true variation, so dividing by n instead of n − 1 understates the spread.

### Mistake 3: Quoting a standard deviation without units or meaning

**Wrong:**
```
"The standard deviation is 80.74."
```

**Right:**
```
"Orders typically differ from the ₹304 average by about ₹81."
```

**Why it matters:** A number without units and context cannot be used by the person who has to make the decision.

### Mistake 4: Deleting an outlier because it looks odd

**Wrong:**
```
Delete the ₹2,400 row so the average looks clean.
```

**Right:**
```
Check what it was (a bulk order, a typo, a test order). Keep real values, fix errors, and report with and without it.
```

**Why it matters:** Silent deletion hides real revenue or real risk, and the 1.5 × IQR fence can flag a new "outlier" after the first is gone.

### Mistake 5: Trusting numbers written by an AI tool

**Wrong:**
```
Ask the chatbot to "calculate the standard deviation" of 14 values and paste the result into the report.
```

**Right:**
```
Calculate in Sheets with =STDEV.S(...). Ask the AI only to explain what the figure means.
```

**Why it matters:** Language models can produce plausible but wrong arithmetic, and the error looks confident.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Compute the mean, median and mode of a numeric dataset | `AVERAGE`, `MEDIAN`, `MODE`: for the 15 orders they are 444, 300, and 300. |
| Describe the shape of a distribution as symmetric, right-skewed or left-skewed | Mean above median means right-skewed; roughly equal means symmetric; below means left-skewed; confirm with `SKEW`. |
| Select between the mean and the median as the centre measure, justifying by skew and outliers | Skewed data or an outlier: median for typical, mean for totals. |
| Compute the range, variance and standard deviation of a dataset | `MAX-MIN`, `VAR.S`, `STDEV.S`; use the `.S` versions for samples. |
| Compute the quartiles and interquartile range of a dataset | `QUARTILE(range,1)` and `(range,3)`; IQR is Q3 minus Q1, and 1.5 × IQR beyond the quartiles flags outliers. |
| Interpret a standard deviation in the units and context of the variable | Say it in rupees: orders differ from the ₹304 average by about ₹81. |
| Compute a z-score expressing how far a value sits from the mean | `STANDARDIZE(value, mean, stdev)`; beyond 2 notice, beyond 3 investigate. |

Quiz (3 min, cold-call five of the ten; the rest are a self-check after class; answers are in the appendix):

1. For 3, 5, 5, 7, 10, give the mean, median, and mode.
2. A column has mean 90 and median 60. What is the shape?
3. Which centre would you quote for house prices in a city with a few luxury bungalows?
4. What is the range of 12, 18, 25, 40?
5. Order values are in ₹. In what units is the standard deviation?
6. Which function do you use for the variance of a sample, `VAR.S` or `VAR.P`?
7. Q1 is 250 and Q3 is 360. What are the IQR and the upper outlier fence?
8. Mean 300, standard deviation 60, value 480. What is the z-score?
9. In what units is the variance of order values in rupees?
10. Name two checks you do on a statistic explained by an AI tool.

**Path forward:**
Sampling and Confidence Intervals — Today we described a full column of numbers we already had. Next we ask what happens when we only see a small part of the customers, how far a sample's average can be from the truth, and how to put an honest range around it using the standard deviation you learnt today.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- All values were computed with Python and match Google Sheets' definitions: sample variance and standard deviation use n − 1, `QUARTILE` is the inclusive method, and `SKEW` uses the sample formula.
- Do not paste a model answer for the AI prompt. LLM output varies; judge the live reply against the four checks given in Segment 5.
- Students often confuse "outlier" with "mistake". Keep returning to "is it real?"
- Virtual tip: ask students to type results in column C and paste a screenshot of the row into chat for the success criterion.
- If the mean is reported as 304.2857143, tell students to format to two decimals with the toolbar, not retype.

### Materials Checklist

- [ ] Google account and a new Google Sheet per student
- [ ] The 15 order values pasted into `orders!A1:A16`
- [ ] Satisfaction scores ready to type in column E (Segment 2, Part B)
- [ ] One free AI chat tool open (ChatGPT, Claude, or Gemini)
- [ ] The Segment 5 prompt saved in a text file for quick pasting
- [ ] Screen share and chat open for the Student try screenshots

### Timing Contingencies

- Running short: Skip the satisfaction-score left-skew example in Segment 2 and mention it in one sentence; drop the two-kitchens example in Segment 5.
- Running ahead: Show `QUARTILE.EXC` against `QUARTILE.INC`, calculate the coefficient of variation (80.74 ÷ 304.29 = 26.5 percent) for a second column, or ask students to build a five-number summary (min, Q1, median, Q3, max = 180, 250, 300, 360, 2400).

### Answer Key

- S1 Student try: `=AVERAGE(...)` gives 33, `=MEDIAN(...)` gives 30, `=MODE(...)` gives 30.
- S2 Student try: `=AVERAGE` 71.57, `=MEDIAN` 35, `=SKEW` is positive (about 2.6).
- S3 Student try: `=MAX(x)-MIN(x)` is 18, `=STDEV.S(x)` is 6.07.
- S4 Student try: `=QUARTILE(x,1)` 16.5, `=QUARTILE(x,2)` 20, `=QUARTILE(x,3)` 23.5, IQR 7.
- S5 Student try: `=STANDARDIZE(420,AVERAGE($A$2:$A$15),STDEV.S($A$2:$A$15))` gives 1.43.
- Quiz: 1. Mean 6, median 5, mode 5. 2. Right-skewed. 3. The median. 4. 28. 5. Rupees. 6. `VAR.S`. 7. IQR 110, upper fence 525. 8. (480 − 300) ÷ 60 = 3. 9. Rupees squared. 10. Any two of: are the units and meaning right, did it keep my numbers unchanged, did it avoid wrong claims, did I recompute the figure in Sheets.

### Glossary

- **Mean:** Sum of values divided by their count.
- **Median:** Middle value of sorted data.
- **Mode:** Most frequent value.
- **Skew:** Direction of the long tail of a distribution.
- **Outlier:** An unusually extreme value.
- **Range:** Maximum minus minimum.
- **Variance:** Average squared distance from the mean (divided by n − 1 for a sample).
- **Standard deviation:** Square root of the variance, in the data's units.
- **Quartile:** One of three cut points that split sorted data into four equal parts.
- **IQR:** Interquartile range, Q3 minus Q1.
- **Z-score:** Number of standard deviations a value is from the mean.
