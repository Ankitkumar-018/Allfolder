# Instructor Reference: Session 5.2 — Sampling and Confidence Intervals

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (spreadsheet + conceptual) | Tools: Google Sheets; ChatGPT, Claude, or Gemini (free plans) | Prior: Descriptive Statistics for Business Data | Next: Relational Databases and SELECT Queries | Visual load: Medium | Room: virtual (screen share)

**Goal:** Get students to separate population, frame, and sample, use the normal distribution and the standard error, and build and correctly read a 95% confidence interval for an average.

**Student profile:** Working professionals with no coding who computed mean, standard deviation, and z-scores in 5.1 and now need to say how far a sample's average can be from the truth.

**Key outcome:** By the end, every student can take a sample of order values in Google Sheets, compute its standard error and 95% confidence interval, and explain in one sentence, in terms of repeated sampling, what that interval does and does not mean.

| Block | Minutes |
|---|---|
| Segment 1 — Population, Sampling Frame, and Sample | 18 |
| Segment 2 — The Normal Distribution | 18 |
| Break 1 | 5 |
| Segment 3 — Standard Error and the Central Limit Theorem | 18 |
| Segment 4 — A Confidence Interval for a Mean | 18 |
| Break 2 | 5 |
| Segment 5 — Reading a Confidence Interval and Asking an AI Tool | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** The business case: a food delivery app has about 12,000 customers who ordered in October, and the pricing team wants their average order value. Nobody can read 12,000 orders by hand, so we use a sample of 30 order values (in ₹). For teaching, the sample was drawn by simulation from a right-skewed population whose true mean we set at ₹400, so we can later check intervals against a known truth. Real analysts never know that truth. Open a new Google Sheet, rename the tab `sample`, click A1, and paste this block (one value per line):

```
order_value
430
320
470
390
270
610
310
310
520
300
550
510
260
570
640
480
420
300
260
110
120
300
240
110
410
390
140
330
250
330
```

Expected:
```
Header order_value in A1; 30 numbers in A2:A31.
```

Say: "Quick check from 5.1, type `=AVERAGE(A2:A31)` and `=STDEV.S(A2:A31)` in column C. You should get 355 and 145.3355."

---

## SEGMENT 1 — Population, Sampling Frame, and Sample `(18 min)`

> Instructor note: Students used `AVERAGE` and `STDEV.S` on a full column in 5.1. Name that: those were descriptions of data in hand. Today the data in hand is only a part of what we care about.

**Hook-in** `(30 sec)`

"Last session you summarised 15 orders. But the pricing team cares about all 12,000 customers, not 15 orders. Today is the bridge between what you hold and what you want to know."

**Concept** `(4 min)`

Analogy: A cook tastes one spoon of dal to judge the whole pot. The pot is everything you care about. The spoon is what you actually tasted. And the question is whether the pot was stirred. If the spoon came from the top where the salt has not mixed in, your judgement is wrong, however carefully you tasted.

**The population is the complete group you want to learn about, the sampling frame is the actual list from which you pick, and the sample is the part you actually measure.**

Why it matters: Any gap between the population and the frame, such as customers missing from the list, builds an error into the result that no calculation can fix.

**Implementation / Demonstration** `(8 min)`

Classify one study together. Say: "The app wants the average order value for October. Customers who checked out as guests have no profile, so they are not in the CRM list."

| Piece | In this study | Number |
|---|---|---|
| Population | All customers who ordered in October | 12,000 |
| Sampling frame | The CRM customer list (guests missing) | 11,400 |
| Sample | The customers whose orders we actually look at | 30 |

Say: "The 600 guest customers are in the population but not in the frame. If guests spend differently, our result is biased no matter how big the sample is. This is a coverage gap."

Now pick a sample in Sheets. In a new tab `frame`, type `customer_id` in A1 and in A2 type:

```
=SEQUENCE(20,1,1001)
```

In C2, pick every 4th customer from this frame of 20 (a systematic sample):

```
=FILTER(A2:A21,MOD(ROW(A2:A21)-1,4)=0)
```

Expected:
```
A2:A21 hold 1001 to 1020
C2:C6 hold 1004, 1008, 1012, 1016, 1020
```

Say: "A frame of 20, a sample of 5. For a random sample, put `=RAND()` beside each ID, sort by that column, and take the top 5. Those values change on every recalculation, so I will not promise numbers. What matters is that every customer in the frame had a chance of being picked; that is what makes a sample representative. A sample of volunteers, say people who answered a survey pop-up, is not random, because the willing differ from the rest."

**Key point**

**A sample can only speak for the frame it was drawn from, so check how well the frame covers the population.**

**Room check** `(30 sec)`

> **Ask:** "A kirana chain has 85 stores. Its franchise register lists 80 (five are new). The manager picks 10 stores from the register at random. Name the population, frame, and sample."
>
> **Answer:** Population: all 85 stores. Frame: the 80 registered stores. Sample: the 10 stores chosen.

**Student try** `(3 min)`

A SaaS company wants the average monthly usage of all 3,500 paying accounts. Support emails a survey link to every account and 140 reply. Classify the population, the frame, and the sample, and say one risk.

Success: Population 3,500 paying accounts; frame the mailing list (all of them); sample the 140 who replied; risk is self-selection, because responders may use the product more or less than non-responders.

---

## SEGMENT 2 — The Normal Distribution `(18 min)`

**Hook-in** `(30 sec)`

"In the last segment we picked 30 customers out of 12,000. To say how wrong that sample's average might be, we need a model for how averages scatter. That model is the bell curve."

**Concept** `(4 min)`

Analogy: Think of how long it takes you to reach your office each morning. Most days it is close to 32 minutes. Some days a bit faster, some a bit slower, and very fast or very slow days are rare. Plot those many mornings and you get a bell: tall in the middle, thinner and thinner at the edges, the same on both sides.

**The normal distribution is a symmetric bell-shaped curve whose centre is its mean (which equals its median and mode) and whose spread is its standard deviation.**

Why it matters: Once data is roughly normal, the mean and standard deviation alone tell you what share of values fall in any range, which is what makes confidence intervals possible.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["mean minus 2 SD"] --> B["mean minus 1 SD"] --> C["mean (centre)"] --> D["mean plus 1 SD"] --> E["mean plus 2 SD"]
    B -.->|"about 68% between these two"| D
    A -.->|"about 95% between these two"| E
```

> **Say while pointing:** "The middle node is the centre; the inner dotted arrow spans about 68 percent of values, and the outer dotted arrow spans about 95 percent."

**Implementation / Demonstration** `(8 min)`

Delivery times of this app are roughly normal with a mean of 32 minutes and a standard deviation of 6 minutes. Describe it: centre 32, spread 6, shape symmetric. A larger mean slides the whole curve right; a larger standard deviation makes it wider and flatter without moving the centre.

Type in column C of a new tab `normal`:

```
=NORM.DIST(38,32,6,TRUE)
=NORM.DIST(26,32,6,TRUE)
=NORM.DIST(38,32,6,TRUE)-NORM.DIST(26,32,6,TRUE)
=NORM.DIST(44,32,6,TRUE)-NORM.DIST(20,32,6,TRUE)
=1-NORM.DIST(45,32,6,TRUE)
=NORM.INV(0.9,32,6)
=NORM.S.INV(0.975)
```

Expected:
```
0.8413447
0.1586553
0.6826895
0.9544997
0.0151301
39.68931
1.959964
```

Say: "Line 1: 84 percent of deliveries take 38 minutes or less. Line 3: between 26 and 38 minutes, one standard deviation either side, is 68 percent. Line 4: two standard deviations either side, 20 to 44 minutes, is 95 percent. So the rules are about 68, 95, and 99.7 percent for one, two, and three standard deviations. Line 5: only 1.5 percent of deliveries take more than 45 minutes. Line 6: the 90th percentile is 39.7 minutes, so promise 40 minutes and 9 in 10 orders make it. Line 7 is the one to remember: 1.96 is the exact number of standard deviations that captures the middle 95 percent. We round it to 2."

Say: "Also worth knowing: the standard normal has mean 0 and standard deviation 1, which is exactly what a z-score from 5.1 gives you. A 45-minute delivery has z = (45 − 32) ÷ 6 = 2.17."

**Key point**

**For a normal curve, the mean sets the centre, the standard deviation sets the spread, and about 95 percent of values lie within two standard deviations of the mean.**

**Room check** `(30 sec)`

> **Ask:** "Delivery times are normal, mean 32, SD 6. Roughly what share of deliveries take between 20 and 44 minutes?"
>
> **Answer:** About 95 percent, since 20 and 44 are two standard deviations either side of 32.

**Student try** `(3 min)`

Using the same curve, compute the share of deliveries that take 26 minutes or less, and the share between 14 and 50 minutes (three SD either side).

Success: `=NORM.DIST(26,32,6,TRUE)` gives 0.1587; `=NORM.DIST(50,32,6,TRUE)-NORM.DIST(14,32,6,TRUE)` gives 0.9973.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we use the bell curve on the thing we actually care about, not individual orders but the average of a sample. We measure how much that average itself wobbles."

---

## SEGMENT 3 — Standard Error and the Central Limit Theorem `(18 min)`

**Hook-in** `(30 sec)`

"Our sample of 30 gave an average of ₹355. If the team drew a different 30, they would get a different average. How different? That wobble has a name, and a theorem tells us its shape."

**Concept** `(4 min)`

Analogy: One cricketer's single innings is a noisy guide to ability, a score of 0 or 130 on a given day. The average over 30 innings is far steadier. The more innings you average, the less one fluke matters. A sample mean behaves the same way.

**The standard error of a sample mean is the standard deviation divided by the square root of the sample size, and it measures how much sample means vary from sample to sample; the central limit theorem says that means of large enough random samples are approximately normally distributed around the population mean, whatever the shape of the data.**

Why it matters: It lets us use the bell curve from Segment 2 even when order values themselves are far from bell-shaped.

**Implementation / Demonstration** `(8 min)`

Part A, compute the standard error. On the `sample` tab, in column C:

```
=COUNT(A2:A31)
=AVERAGE(A2:A31)
=STDEV.S(A2:A31)
=STDEV.S(A2:A31)/SQRT(COUNT(A2:A31))
```

Expected:
```
30
355
145.3355
26.53451
```

Say: "Standard deviation says orders differ from each other by about ₹145. Standard error says our average of 30 orders is uncertain by about ₹27. Standard deviation describes the spread of orders; standard error describes the spread of averages. How does sample size change it? Using the same SD of 145.34:"

| Sample size n | Standard error = 145.34 ÷ √n |
|---|---|
| 30 | 26.53 |
| 120 | 13.27 |
| 480 | 6.63 |

Say: "Four times the sample, half the error. It is the square root, so doubling the effort buys much less than double the accuracy."

Part B, the repeated-sampling idea. Open a tab `means` and paste these 15 averages. Each is the mean of a different random sample of 30 orders, drawn from a population whose true mean is ₹400 and standard deviation ₹200:

```
sample_mean
385.7
333.7
390.7
373.3
362.7
429.3
376.7
427.3
449.7
346.3
367.7
405.3
346.0
414.3
436.7
```

Type in column C: `=AVERAGE(A2:A16)` and `=STDEV.S(A2:A16)`.

Expected:
```
389.6933
36.09180
```

Say: "The standard deviation of these 15 sample means is 36.09. The theory says 200 divided by √30, which is 36.51. Almost the same. That is what the standard error is: the standard deviation of sample means over repeated sampling."

Part C, the theorem. Say: "Our order values are right-skewed, not bell-shaped. Yet look at what a simulation of 20,000 repeats shows (instructor: these are simulation results, so someone rerunning will see small differences in the second decimal):"

| Sample size n | SD of the sample means | Skew of the sample means |
|---|---|---|
| 1 (single orders) | 199.8 | 0.98 |
| 5 | 89.1 | 0.43 |
| 30 | 36.4 | 0.18 |
| 100 | 20.1 | 0.10 |

Say: "As n grows, the means cluster tighter and their skew fades towards zero: they become bell-shaped. The conditions for this to hold: the sample must be random, the observations independent (and if you sample without replacement, the sample should be less than about 10 percent of the population), and n large enough. About 30 is the usual guide for moderately skewed data; very skewed data such as a few huge orders needs more; if the data is already near-normal, a small n works. With a handful of observations and a heavily skewed column, do not lean on the theorem."

**Key point**

**The standard error shrinks with the square root of the sample size, and the central limit theorem says sample means are approximately normal if the sample is random, independent, and large enough.**

**Room check** `(30 sec)`

> **Ask:** "My SD is 200 and n is 100. What is the standard error? What if I want half of that?"
>
> **Answer:** 200 ÷ 10 = 20. For half (10), I need four times the sample, so n = 400.

**Student try** `(3 min)`

Delivery times have SD 12 minutes. Compute the standard error for n = 36 and for n = 144.

Success: 12 ÷ 6 = 2.0 and 12 ÷ 12 = 1.0.

---

## SEGMENT 4 — A Confidence Interval for a Mean `(18 min)`

**Hook-in** `(30 sec)`

"A moment ago the standard error said our average of ₹355 is uncertain by about ₹27. The pricing team will not accept 'about 27'. They want a range, from here to here."

**Concept** `(4 min)`

Analogy: A cricket commentator does not say "the team will score exactly 287." They say "somewhere between 270 and 300." The width of that range tells you how sure they are. A confidence interval is that range, built with a known procedure rather than a hunch.

**A 95 percent confidence interval for a population mean is the sample mean plus or minus about two standard errors (exactly, a t-value near 2 times the standard error), giving a range of plausible values for the population mean.**

Why it matters: A single average looks precise but is not; an interval gives the decision-maker a range to plan with.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["sample: n, mean, SD"] --> B["standard error = SD / sqrt(n)"] --> C["margin = about 2 x SE"] --> D["interval = mean +/- margin"]
```

> **Say while pointing:** "Read left to right: the sample gives three numbers, we turn the spread into a standard error, double it to get the margin, then add and subtract it from the mean."

**Implementation / Demonstration** `(8 min)`

First the quick rule of two. On the `sample` tab, in column C, with the mean in C3 (355) and the SE in C5 (26.53451):

```
=C3-2*C5
=C3+2*C5
```

Expected:
```
301.9310
408.0690
```

Say: "Rule of two: ₹302 to ₹408. Now the exact version, which uses the t-value because we estimated the SD from only 30 values."

```
=T.INV.2T(0.05,29)
=CONFIDENCE.T(0.05,STDEV.S(A2:A31),COUNT(A2:A31))
=AVERAGE(A2:A31)-CONFIDENCE.T(0.05,STDEV.S(A2:A31),COUNT(A2:A31))
=AVERAGE(A2:A31)+CONFIDENCE.T(0.05,STDEV.S(A2:A31),COUNT(A2:A31))
```

Expected:
```
2.045230
54.26919
300.7308
409.2692
```

Say: "The t-value is 2.045, a hair above 2, so the margin is ₹54.27 and the 95 percent interval is ₹300.73 to ₹409.27. We report it as ₹301 to ₹409. The 0.05 in the formula is 1 minus the confidence level."

Now three things move the width. Say: "More confidence means a wider interval: at 99 percent the t-value is 2.756, the margin is ₹73.14, and the interval is ₹281.86 to ₹428.14. Larger SD means wider. Larger n means narrower: with 120 orders instead of 30, the standard error halves to 13.27, and the rule-of-two margin falls to about ₹26.5."

**Key point**

**A 95 percent confidence interval for a mean is the sample mean plus or minus about two standard errors, and it narrows as the sample grows.**

**Room check** `(30 sec)`

> **Ask:** "Why does a 99 percent interval come out wider than a 95 percent one on the same data?"
>
> **Answer:** To be more sure of capturing the true mean, the net has to be wider; certainty costs precision.

**Student try** `(3 min)`

From a sample of 36 deliveries the mean is 40 minutes and the SD is 12. Use the rule of two to compute the 95 percent interval, then check with `=CONFIDENCE.T(0.05,12,36)`.

Success: SE is 2, so the interval is 36 to 44 minutes by the rule of two; `CONFIDENCE.T` returns 4.06, giving 35.94 to 44.06.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the interval is easy to compute and easy to misread. We check what 95 percent actually means and ask an AI tool to explain it."

---

## SEGMENT 5 — Reading a Confidence Interval and Asking an AI Tool `(18 min)`

**Hook-in** `(30 sec)`

"Our interval is ₹301 to ₹409. A colleague says 'so there is a 95 percent chance the true average is in there'. That sentence is common, and it is not quite right. Let us see why."

**Concept** `(4 min)`

Analogy: A fisherman has a net that, over many casts, catches the fish 95 times out of 100. On one cast, once the net has landed, the fish is either in it or not. The 95 percent describes the net's habit over many casts. A confidence interval works the same way: the true mean is a fixed number, and the interval is the net that moves from sample to sample.

**A 95 percent confidence interval means that if we repeated the sampling and the interval-building many times, about 95 percent of the intervals would contain the true population mean; the 95 percent describes the long-run share of intervals, not the chance for one interval.**

Why it matters: Reading it wrongly leads to overconfident decisions, such as treating the interval as the range in which individual orders fall.

**Implementation / Demonstration** `(8 min)`

Use the simulation to see it. Open a tab `repeat` and paste this table. Each row is a new random sample of 30 orders from the population whose true mean is ₹400 (we know it only because we built the simulation); the interval uses the t-value of 2.045. Columns: sample, sample mean, lower, upper.

```
sample	mean	lower	upper
1	319.3	248.8	389.9
2	342.0	270.8	413.2
3	409.7	335.9	483.4
4	419.0	321.2	516.8
5	387.0	312.4	461.6
6	404.3	345.0	463.7
7	406.3	328.7	483.9
8	413.3	327.1	499.6
9	399.0	346.2	451.8
10	415.7	345.5	485.8
11	428.0	332.7	523.3
12	419.7	333.5	505.8
13	352.7	304.8	400.6
14	342.0	279.5	404.5
15	380.3	312.4	448.2
16	425.3	355.5	495.2
17	407.3	334.8	479.9
18	470.7	372.2	569.1
19	418.3	349.6	487.1
20	383.0	286.6	479.4
```

In F1, count how many intervals contain 400:

```
=COUNTIFS(C2:C21,"<=400",D2:D21,">=400")
=COUNTIFS(C2:C21,"<=400",D2:D21,">=400")/20
```

Expected:
```
19
0.95
```

Say: "Nineteen of twenty intervals caught 400. Sample 1, ₹248.8 to ₹389.9, missed. That is the 95 percent in action: it describes the method over many samples. Hitting exactly 19 of 20 is a tidy coincidence; another run of 20 could give 18 or 20. And in real life we have only one interval and never know whether ours is the one that missed."

Say: "Now read our own interval, ₹301 to ₹409. Correct reading: if we repeated this survey many times, about 95 percent of intervals built this way would contain the true average order value. Plausible values for the true mean run from about ₹301 to ₹409, so ₹400 is plausible and ₹450 is not supported. Two wrong readings to avoid: it is not the range containing 95 percent of orders (that range is roughly 355 ± 2 × 145, which is ₹64 to ₹646), and it is not a probability for this one interval."

Ask an AI tool to explain it. Open ChatGPT, Claude, or Gemini (any free plan) and paste:

```
A food delivery app sampled 30 orders and got a mean order value of ₹355 with a 95% confidence interval of ₹301 to ₹409. Explain to a non-technical pricing manager what the 95% means, using the idea of repeating the sampling many times. Also tell me two common wrong ways people read it. Keep it under 150 words.
```

Say: "As always, the answer varies from run to run, and I will not show a prepared one. Check four things: it speaks of repeated samples and long-run frequency; it does not say there is a 95 percent probability that the true mean is in this particular interval; it does not say 95 percent of orders lie inside; and it keeps ₹355, ₹301, and ₹409 exactly as I gave them. If it slips, paste the slip back and ask it to correct itself."

(Instructor note: do not present any pre-written model output; evaluate the live answer against the four checks.)

**Key point**

**A 95 percent confidence interval is a statement about the method over repeated samples: about 95 in 100 such intervals capture the true mean.**

**Room check** `(30 sec)`

> **Ask:** "In the table, 19 of 20 intervals contained 400. If we built 1,000 intervals this way, roughly how many would contain it?"
>
> **Answer:** About 950.

**Student try** `(3 min)`

Write one sentence interpreting "95% confidence interval for average delivery time: 36 to 44 minutes" for the operations head, without using the word "probability".

Success: The sentence mentions repeating the sampling many times, says about 95 percent of such intervals would contain the true average, and does not claim that 95 percent of deliveries fall between 36 and 44.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Reading the interval as "95 percent chance the true mean is in here"

**Wrong:**
```
"There is a 95% probability that the true average order value is between ₹301 and ₹409."
```

**Right:**
```
"If we repeated this sampling many times, about 95% of intervals built this way would contain the true average."
```

**Why it matters:** The true mean is fixed, and the 95 percent describes the method, so the wrong phrase promises certainty the data does not give.

**Live room check:**

> **Ask:** "A manager says 'this interval covers 95% of our orders'. Right or wrong?"
>
> **Answer:** Wrong. The interval is about the average; individual orders spread much more widely (roughly ₹64 to ₹646).

### Mistake 2: Mixing up standard deviation and standard error

**Wrong:**
```
Margin = 2 × 145.34 (the SD), giving ±₹290.
```

**Right:**
```
Margin = 2 × 26.53 (the SE), giving about ±₹53.
```

**Why it matters:** The SD describes single orders; the interval is about the mean, which is far steadier.

### Mistake 3: Trusting a big sample from a poor frame

**Wrong:**
```
"We sampled 5,000 CRM customers, so guests are fine."
```

**Right:**
```
Check who is missing from the frame first, since a large sample from the wrong list is still wrong.
```

**Why it matters:** The interval's width reflects random error only; coverage bias is not shown in the maths.

### Mistake 4: Applying the central limit theorem to a tiny sample

**Wrong:**
```
Build a normal-based interval from 6 orders that include one ₹2,400 party order.
```

**Right:**
```
Collect more data (30 or more), or report the median and the raw values.
```

**Why it matters:** The theorem needs enough observations; with a few and a heavy tail, the interval is unreliable.

### Mistake 5: Using a non-random or self-selected sample

**Wrong:**
```
Analyse the 140 customers who answered a pop-up survey as if they were a random 140.
```

**Right:**
```
Pick customers from the frame at random, then follow up with non-responders.
```

**Why it matters:** The standard error formula assumes random selection; without it, the interval can be precisely wrong.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Classify the population, sampling frame and sample for a stated study | Population is who you care about (12,000), frame is the list you pick from (11,400), sample is who you measure (30). |
| Describe the shape, centre and spread of a normal distribution | Symmetric bell; mean sets the centre, standard deviation sets the spread; about 68, 95, and 99.7 percent within 1, 2, and 3 SD. |
| Compute the standard error of a sample mean | `=STDEV.S(range)/SQRT(COUNT(range))`, which gave ₹26.53 for our 30 orders. |
| Describe the central limit theorem and the conditions under which it holds | Means of large, random, independent samples are approximately normal, even from skewed data; about 30 is the usual guide, more for very skewed data. |
| Compute a confidence interval for a population mean | Mean ± about 2 × SE, or exactly with `CONFIDENCE.T`: ₹301 to ₹409. |
| Interpret a confidence interval in terms of repeated sampling | About 95 of 100 intervals built this way would contain the true mean; it is not the chance for one interval, and not the range of individual orders. |

Quiz (3 min, cold-call five of the ten; the rest are a self-check after class; answers are in the appendix):

1. In a study of all 12,000 October customers using the CRM list of 11,400, what is the sampling frame?
2. Name one reason a sample of volunteers may be biased.
3. In a normal distribution, what share of values lies within 2 SD of the mean?
4. What does the mean of a normal curve control, and what does the SD control?
5. SD is 80 and n is 64. What is the standard error?
6. Why does a larger sample give a smaller standard error?
7. What does the central limit theorem say about sample means?
8. Name two conditions needed for it to hold.
9. A sample has mean 50, SE 3. Give the rule-of-two 95% interval.
10. Complete the sentence: "If we repeated this sampling many times, about 95% of such intervals would ..."

**Path forward:**
Relational Databases and SELECT Queries — Module 1 gave you the business-problem and data-foundations toolkit: framing, spreadsheets, pivots, scenarios, and now statistics. In the next module the data no longer fits one sheet. You will learn how relational databases organise tables and how a SELECT query pulls out exactly the rows and columns you need.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- All Expected values were computed in Python (the t-values used are 2.04523 for 95% and 2.75639 for 99% with 29 degrees of freedom) and match `T.INV.2T`, `CONFIDENCE.T`, and `NORM.DIST` in Google Sheets.
- The 30-order sample and the 20-interval table come from a simulated right-skewed population (true mean ₹400, SD ₹200). Tell students it is simulated so the truth is known. The 19-of-20 result is what the simulation produced; do not present it as a guarantee.
- The simulation table in Segment 3 is a 20,000-repeat summary. A rerun with another seed will differ slightly in the second decimal.
- The word "probability" is the trap word. Whenever a student says "95% chance", redirect to the net and the many casts.
- Do not paste a model answer for the AI prompt. LLM output varies; judge it against the four checks in Segment 5.
- Virtual tip: ask students to paste a screenshot of their `C` column into chat for each success criterion.

### Materials Checklist

- [ ] Google account and a new Google Sheet per student
- [ ] The 30 order values pasted into `sample!A1:A31`
- [ ] The 15 sample means ready for the `means` tab
- [ ] The 20-row interval table ready for the `repeat` tab
- [ ] One free AI chat tool open (ChatGPT, Claude, or Gemini)
- [ ] The Segment 5 prompt saved in a text file for quick pasting
- [ ] Screen share and chat open for the Student try screenshots

### Timing Contingencies

- Running short: In Segment 3, skip Part B (15 sample means) and use only the n = 1, 5, 30, 100 table; in Segment 4, skip the 99 percent paragraph.
- Running ahead: Ask students how large a sample is needed for a margin of ±₹25 (about (2 × 145.34 ÷ 25)², which is 135 orders), or have them compute `=CONFIDENCE.NORM(0.05,STDEV.S(A2:A31),30)` (52.01) and compare it to the t-based 54.27.

### Answer Key

- S1 Student try: Population 3,500 paying accounts; frame the mailing list; sample the 140 responders; risk is self-selection.
- S2 Student try: 0.1587 and 0.9973.
- S3 Student try: 12 ÷ √36 = 2.0 and 12 ÷ √144 = 1.0.
- S4 Student try: 40 ± 2 × 2 = 36 to 44; `=CONFIDENCE.T(0.05,12,36)` gives 4.06, so 35.94 to 44.06.
- S5 Student try: "If we sampled deliveries again and again and built the interval each time, about 95% of those intervals would contain the true average delivery time; our interval of 36 to 44 minutes is one such interval."
- Quiz: 1. The CRM list of 11,400. 2. Volunteers differ from the rest (self-selection). 3. About 95 percent. 4. Mean sets the centre; SD sets the spread. 5. 80 ÷ 8 = 10. 6. The sample mean averages out flukes, and SE falls with √n. 7. Means of large random samples are approximately normal around the population mean. 8. Random sample, independent observations, large enough n. 9. 44 to 56. 10. ...contain the true population mean.

### Glossary

- **Population:** The complete group you want to learn about.
- **Sampling frame:** The list from which the sample is picked.
- **Sample:** The part of the population actually measured.
- **Normal distribution:** A symmetric bell-shaped curve defined by its mean and SD.
- **Standard error:** The SD of a sample statistic across repeated samples (SD ÷ √n for a mean).
- **Central limit theorem:** Means of large random samples are approximately normal.
- **Confidence interval:** A range built from a sample to capture the population value.
- **Margin of error:** The amount added and subtracted from the sample mean.
- **t-value:** The multiplier (about 2.05 for n = 30 at 95 percent) used when the SD is estimated from the sample.
