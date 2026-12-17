# Instructor Reference: Session 6.3 — Masterclass: From Tables to Relationships - The Mathematics of Data Organisation

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (conceptual mathematics with short Python checks) | Tools: Python 3, `statistics`, NumPy, matplotlib | Prior: Data Visualisation & Chart Storytelling | Next: EDA Checklist in Practice | Visual load: High

**Goal:** Give students the geometry and statistics behind the charts and tables they already make: the Cartesian plane, the slope of a line, and the measures of centre and spread.

**Student profile:** Has built bar charts, histograms, and Seaborn plots from the orders data, and computed `mean()` and `describe()` without being told what each number hides.

**Key outcome:** By the end, every student can read a scatter plot as points on a plane, compute a slope as rise over run, compute the mean, median, mode, range, variance, and standard deviation by hand, choose between mean and median, and interpret a standard deviation in the variable's own units.

| Block | Minutes |
|---|---|
| Segment 1 — The Cartesian plane: what it means to plot data | 18 |
| Segment 2 — Slope and the equation of a line | 18 |
| Break 1 | 5 |
| Segment 3 — Measures of centre: mean, median, mode | 18 |
| Segment 4 — Skew: when the mean lies | 18 |
| Break 2 | 5 |
| Segment 5 — Measures of spread: range, variance, standard deviation | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap and 10-question quiz | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv` into the working folder and install `numpy` and `matplotlib` (`pip install numpy matplotlib`). Whiteboard or a shared canvas is useful for drawing the plane and the deviations. The statistics below use `delivery_min` with the 999 and blank values removed (21 values) and `rating` with the `NA` and blank values removed (20 values), as in 5.2. Paste this at the top of the notebook:

```python
import csv
import math
import statistics as st

import matplotlib.pyplot as plt
import numpy as np

with open("orders.csv", newline="") as f:
    orders = list(csv.DictReader(f))

amount = [int(o["amount"]) for o in orders]
items = [int(o["item_count"]) for o in orders]
deliv = [int(o["delivery_min"]) for o in orders if o["delivery_min"] not in ("", "999")]
rating = [int(o["rating"]) for o in orders if o["rating"] not in ("", "NA")]
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — The Cartesian Plane: What It Means to Plot Data `(18 min)`

> Instructor note: Students built bar charts, histograms, and Seaborn plots in 6.2. Name them; today we look at what a plot is mathematically.

**Hook-in** `(30 sec)`

"In 6.2 you drew charts without being asked what a chart actually is. Every point on a scatter plot is just two numbers, and today we see why that is the seed of machine learning."

**Concept** `(4 min)`

Analogy: A map. A street corner can be described by two numbers, how far east and how far north. The Cartesian plane works the same way: the horizontal axis (x) is one measurement, the vertical axis (y) is another, and each order is a dot where its two values meet.

**The Cartesian plane has a horizontal x-axis and a vertical y-axis crossing at the origin, and plotting data means turning each row into a point (x, y) by mapping one variable to the x-coordinate and another to the y-coordinate.**

Why it matters: A scatter plot shows at a glance whether two variables move together, which is the question behind every prediction model.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["row: items = 2, amount = 640"] --> B["point (2, 640)"] --> C["dot on the plane: x = 2, y = 640"]
```

> **Say while pointing:** "Each order row becomes one dot: the number of items decides how far right, and the amount decides how high."

**Implementation / Demonstration** `(8 min)`

```python
pts = list(zip(items, amount))
print(pts[:5])
print(min(items), max(items), min(amount), max(amount))

p, q = (1, 320), (3, 1250)
print(round(math.dist(p, q), 1), abs(q[0] - p[0]), abs(q[1] - p[1]))

by = {}
for i, a in pts:
    by.setdefault(i, []).append(a)
print({k: sorted(v) for k, v in sorted(by.items())})
print({k: round(sum(v) / len(v), 1) for k, v in sorted(by.items())})

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(items, amount)
ax.set_xlabel("Items in order")
ax.set_ylabel("Amount (Rs)")
ax.set_title("More items, bigger bills")
plt.show()
```

Expected:
```
[(2, 640), (1, 420), (3, 360), (2, 180), (4, 1250)]
1 5 90 2400
930.0 2 930
{1: [90, 120, 150, 220, 300, 320, 400, 420], 2: [180, 210, 280, 310, 450, 540, 640, 660, 700, 760, 800], 3: [360, 980, 1100], 4: [1250], 5: [2400]}
{1: 252.5, 2: 502.7, 3: 813.3, 4: 1250.0, 5: 2400.0}
(a scatter plot of 24 dots: x from 1 to 5 items, y from 90 to 2400 rupees, rising from the lower left to the upper right)
```

Say: "Each order is a pair `(items, amount)`, so the first order is the point (2, 640). The x values span 1 to 5 and the y values 90 to 2400, which sets the range of the axes. The distance between points (1, 320) and (3, 1250) is 930 by the Pythagorean formula (square root of 2 squared plus 930 squared); mostly it is the vertical gap, which tells you the amount scale dominates. Grouping by items shows the pattern in numbers: one-item orders average about 253, two-item orders about 503, three-item orders about 813, and so on: the dots climb as you move right. That climb is exactly what the picture shows. Notice also how little information a single dot has, and how much a cloud of 24 dots gives."

**Key point**

**Plotting maps each row to a point (x, y), and the shape of the cloud shows how the two variables relate.**

**Room check** `(30 sec)`

> **Ask:** "An order has 3 items and costs 360. What are its coordinates, and which axis is which?"
>
> **Answer:** (3, 360): items on the x-axis (horizontal), amount on the y-axis (vertical).

**Student try** `(3 min)`

Print the point for the last order in the file and say which quadrant it lies in (all values are positive).

Success: Prints `(2, 310)` and the first quadrant (x and y both positive).

---

## SEGMENT 2 — Slope and the Equation of a Line `(18 min)`

**Hook-in** `(30 sec)`

"The dots in Segment 1 climb to the right. How steep is the climb? That one number is called the slope, and it is the seed of every prediction in machine learning."

**Concept** `(4 min)`

Analogy: A staircase. The slope of a staircase is how much you rise for every step you run forward: rise over run. A steep staircase has a big rise per step; a flat floor has zero.

**The slope of a line through two points is the rise over the run, (y2 - y1) divided by (x2 - x1), and a straight line has the equation y = mx + c, where m is the slope and c is the value of y when x is 0.**

Why it matters: A model that predicts amount from items is just a line with a slope and an intercept learned from the data.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["point 1: (1, 300)"] -->|"run = 2 items"| B["point 2: (3, 1000)"]
    A -->|"rise = 700 rupees"| B
```

> **Say while pointing:** "Between the two points we move 2 items to the right, that is the run, and 700 rupees up, that is the rise. Slope is 700 divided by 2, which is 350 rupees per item."

**Implementation / Demonstration** `(8 min)`

```python
x1, y1, x2, y2 = 1, 300, 3, 1000
print((y2 - y1) / (x2 - x1))

slope = lambda a, b: (b[1] - a[1]) / (b[0] - a[0])
print(slope((1, 300), (2, 700)), slope((2, 700), (1, 300)), slope((0, 5), (4, 5)))

line = lambda m, c, x: m * x + c
print(line(2, 1, 0), line(2, 1, 3), line(-1, 10, 4))

m, c = np.polyfit(items, amount, 1)
print(round(m, 1), round(c, 1))
print([round(m * x + c) for x in (1, 2, 3)])
print(round(np.corrcoef(items, amount)[0, 1], 2))

m2, c2 = np.polyfit([1, 2, 3, 4], [100, 200, 300, 400], 1)
print(round(m2, 2), round(c2, 2))
print(slope((1, 100), (3, 100)))

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(items, amount)
xs = np.array([1, 5])
ax.plot(xs, m * xs + c, color="red")
ax.set_xlabel("Items in order")
ax.set_ylabel("Amount (Rs)")
ax.set_title("Each extra item adds about Rs 420")
plt.show()
```

Expected:
```
350.0
400.0 400.0 0.0
1 7 6
421.7 -275.0
[147, 568, 990]
0.86
100.0 0.0
0.0
(the scatter plot again, with a straight red line rising from about (1, 147) to about (5, 1833))
```

Say: "Slope between (1, 300) and (3, 1000) is 700 over 2, which is 350. The slope is the same whichever point you call first, because the signs cancel. A flat line has slope 0, like the points (0, 5) and (4, 5). The line `y = mx + c` is a recipe: slope 2 and intercept 1 gives `y = 1` at `x = 0` and `y = 7` at `x = 3`. Now the big idea: `np.polyfit(items, amount, 1)` finds the best straight line through all 24 dots: a slope of about 421.7 and an intercept of about -275. It reads, 'each extra item adds roughly 422 rupees', and predicts 568 rupees for a 2-item order. The correlation of 0.86 says the dots hug the line closely. A perfect line, `[100, 200, 300, 400]`, has slope exactly 100 and intercept 0. The intercept of -275 is the line's value at zero items, which is not a real order, so do not read meaning into it: that is the line's maths, not a business fact. This is linear regression in embryo, and we will return to it in the model-building module."

**Key point**

**Slope is rise over run, a line is `y = mx + c`, and fitting a model to data means finding the m and c that sit closest to the dots.**

**Room check** `(30 sec)`

> **Ask:** "A line goes through (0, 100) and (4, 500). What is its slope and its equation?"
>
> **Answer:** Slope = (500 - 100) / (4 - 0) = 100; equation `y = 100x + 100`.

**Student try** `(3 min)`

Compute the slope of the line through (2, 700) and (5, 2400), and use `y = mx + c` with `c = 0` to say what it predicts at x = 3.

Success: Slope is `1700 / 3 = 566.7`, and the prediction at x = 3 with `c = 0` is `1700` (approximately).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: from lines to single numbers. How do we summarise a whole column with one value, and which one is honest?"

---

## SEGMENT 3 — Measures of Centre: Mean, Median, Mode `(18 min)`

**Hook-in** `(30 sec)`

"`describe()` gave you a mean and a median. They answer the same question, 'what is typical?', and sometimes give different answers. Today we compute them by hand."

**Concept** `(4 min)`

Analogy: Ten people stand in a queue by height. The mean is what you get if you level everybody out to the same height. The median is the person standing exactly in the middle. The mode is the most common height.

**The mean is the sum divided by the count, the median is the middle value of the sorted data (the average of the two middle values when the count is even), and the mode is the most frequent value.**

Why it matters: Each measure answers "what is typical?" differently, and choosing the wrong one misleads.

**Implementation / Demonstration** `(8 min)`

```python
print(sum(amount) / len(amount), st.mean(amount), st.median(amount), sorted(amount)[11:13])
print(st.mode(rating), st.multimode(rating), st.mean(rating), st.median(rating))
print(st.mode([o["status"] for o in orders]), st.multimode([o["restaurant_id"] for o in orders]))
print(st.mean(items), st.median(items), st.multimode(items))
print(st.mean(deliv), st.median(deliv), len(deliv))
print(sorted(amount))
print(st.median([1, 2, 3, 4]), st.median([1, 2, 3]))
v = [2, 4, 4, 4, 5, 5, 7, 9]
print(st.mean(v), st.median(v), st.mode(v))
```

Expected:
```
568.3333333333334 568.3333333333334 410.0 [400, 420]
4 [4] 4.05 4.0
delivered ['R1', 'R3']
2 2.0 [2]
38 35 21
[90, 120, 150, 180, 210, 220, 280, 300, 310, 320, 360, 400, 420, 450, 540, 640, 660, 700, 760, 800, 980, 1100, 1250, 2400]
2.5 2
5 4.5 4
```

Say: "The mean of the amounts is 13,640 divided by 24, which is 568.33. For the median, sort the 24 values and, since the count is even, average the two middle ones, the 12th and 13th, which are 400 and 420: the median is 410. A big gap: the mean is 158 higher than the median. The mode works for categories too: the most common status is `delivered`, and `R1` and `R3` tie as the most common restaurant, which is why `multimode` returns both. Ratings: mode 4, mean 4.05, median 4.0, close together. For the little list `v`, the mean is 5, the median 4.5, the mode 4."

**Key point**

**Mean is the balance point, median is the middle after sorting, and mode is the most common value.**

**Room check** `(30 sec)`

> **Ask:** "What is the median of `[3, 5, 9, 12]`?"
>
> **Answer:** 7, the average of the two middle values 5 and 9.

**Student try** `(3 min)`

Compute the mean, median, and mode of `item_count` for all 24 orders.

Success: Mean `2`, median `2.0`, mode `2`.

---

## SEGMENT 4 — Skew: When the Mean Lies `(18 min)`

**Hook-in** `(30 sec)`

"Look at the amount column: mean 568, median 410. The mean is 38% higher than the median. Which one should we quote, and why does the mean lie here?"

**Concept** `(4 min)`

Analogy: A seesaw. The mean is the balance point. If a heavy person sits far out at one end, the balance point shifts towards them, even though most of the group sits near the middle. The median does not care how heavy that person is, only where they stand in the line.

**A skewed distribution has a long tail on one side that drags the mean towards the tail, so for skewed data or data with extreme values, the median describes a typical value better.**

Why it matters: Reporting the mean of skewed money or time data overstates what a typical case looks like.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["most orders near 400"] --> B["median 410"]
    C["one order at 2400 pulls the mean"] --> D["mean 568"]
```

> **Say while pointing:** "Most orders sit near the median on the left, but the lone 2400 order is a long tail on the right, and it tugs the mean away from the typical order."

**Implementation / Demonstration** `(8 min)`

```python
a2 = [a for a in amount if a < 2000]
print(round(st.mean(amount), 1), st.median(amount), round(st.mean(a2), 1), st.median(a2))
print(round(st.mean(deliv), 1), st.median(deliv))

d999 = [int(o["delivery_min"]) for o in orders if o["delivery_min"] != ""]
print(round(st.mean(d999), 1), st.median(d999))

inc = [20000, 22000, 25000, 24000, 23000, 500000]
print(st.mean(inc), st.median(inc))

print(len([a for a in amount if a > st.mean(amount)]), len(amount))
```

Expected:
```
568.3 410.0 488.7 400
38 35
121.6 38
102333.33333333333 23500.0
9 24
```

Say: "Remove the single 2400 order and the mean drops from 568.3 to 488.7, a change of 80 rupees from one order, while the median barely moves, 410 to 400. The income example is the classic: five salaries around 20,000 to 25,000 and one of 500,000, the mean is 102,333, a number that describes nobody, while the median of 23,500 describes the group. The delivery times with the two 999 placeholders left in: mean 121.6 but median 38, the mean is nonsense, the median still sensible. Only 9 of 24 orders are above the mean: a mean that most values sit below is a sign of skew. The rule: if the mean and median differ by a lot, the data is skewed or has outliers, and you should report the median, and say why. When the two agree, as for `delivery_min` after cleaning (38 versus 35) or ratings (4.05 versus 4.0), the mean is fine."

**Key point**

**If the mean and median differ a lot, the data is skewed: report the median and look for the outliers pulling the mean.**

**Room check** `(30 sec)`

> **Ask:** "Five delivery times are 20, 25, 30, 35, and 400. Which is the better 'typical' time, the mean or the median?"
>
> **Answer:** The median (30), because the 400 drags the mean up to 102.

**Student try** `(3 min)`

For `amount`, count how many orders are above the mean and how many are above the median, and say what the difference implies.

Success: 9 orders above the mean, 12 above the median: the mean sits high because of a few large orders.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: two groups can have the same average and still be completely different. The missing piece is the spread."

---

## SEGMENT 5 — Measures of Spread: Range, Variance, Standard Deviation `(18 min)`

**Hook-in** `(30 sec)`

"A restaurant averaging 50 minutes could deliver every order in 48 to 52, or anywhere from 10 to 90. The centre alone cannot tell them apart. The spread can."

**Concept** `(4 min)`

Analogy: Two archers whose arrows land around the same bullseye, but one archer's arrows are tightly bunched and the other's are scattered across the board. The average position is the same; the scatter is not.

**The range is the maximum minus the minimum, the variance is the average of the squared distances from the mean, and the standard deviation is the square root of the variance, which puts the spread back into the variable's own units.**

Why it matters: The standard deviation tells you how far a typical value sits from the mean, in minutes, rupees, or stars.

**Implementation / Demonstration** `(8 min)`

```python
print(max(amount) - min(amount), max(deliv) - min(deliv), max(rating) - min(rating))

v = [2, 4, 4, 4, 5, 5, 7, 9]
dev = [x - st.mean(v) for x in v]
print(dev, sum(dev))
print(st.pvariance(v), st.pstdev(v), st.variance(v), round(st.stdev(v), 3))
print(round(np.var(v), 2), round(np.var(v, ddof=1), 3), round(np.std(v), 2))

print(round(st.variance(rating), 3), round(st.stdev(rating), 3))
print(round(st.stdev(deliv), 2), round(st.stdev(amount), 1), round(st.pstdev(amount), 1))

m, s = st.mean(deliv), st.stdev(deliv)
print(round(m - s, 1), round(m + s, 1))
print(len([d for d in deliv if abs(d - m) <= s]), len(deliv))

A = [48, 50, 52, 50, 50]
B = [10, 90, 50, 30, 70]
print(st.mean(A), st.mean(B), round(st.stdev(A), 2), round(st.stdev(B), 1))
print(round(st.stdev(amount) / st.mean(amount), 2), round(st.stdev(deliv) / st.mean(deliv), 2))
```

Expected:
```
2310 52 3
[-3, -1, -1, -1, 0, 0, 2, 4] 0
4.0 2.0 4.571428571428571 2.138
4.0 4.571 2.0
0.682 0.826
13.94 501.8 491.2
24.1 51.9
14 21
50 50 1.41 31.6
0.88 0.37
```

Say: "Range is the simplest spread but depends on only two values: 2310 for amount, and 52 minutes for delivery. For the variance, take each value's distance from the mean (the deviations: negative below, positive above), notice they add to 0 by definition, so we square them before averaging. For `v` the average squared distance is 4.0 and its square root, the standard deviation, is 2.0. Dividing by n gives the population version (`pvariance`, `pstdev`); dividing by n minus 1 gives the sample version (`variance`, `stdev`), 4.571 and 2.138, which is what pandas and `describe()` use, because we usually have a sample. Interpreting: the delivery time has mean 38 and standard deviation 13.9 minutes, so a typical order is within roughly 24 to 52 minutes (mean plus or minus one SD), and 14 of the 21 values fall inside that band. The standard deviation of ratings is 0.83 stars. Amount has an SD of about 502 rupees on a mean of 568: the spread is almost as big as the average, which is another symptom of the skew. And group A and group B both average 50, but A has a standard deviation of 1.41 and B has 31.6: the same centre, entirely different behaviour. The last line, the SD divided by the mean, lets you compare spread across variables with different units: amounts vary 88% of their mean, delivery times only 37%."

**Key point**

**The standard deviation is the typical distance from the mean, in the variable's own units: always say it with its units.**

**Room check** `(30 sec)`

> **Ask:** "Delivery time has a mean of 38 minutes and a standard deviation of 13.9 minutes. Describe a typical delivery."
>
> **Answer:** About 38 minutes, usually between roughly 24 and 52 minutes.

**Student try** `(3 min)`

Compute the range, sample variance, and sample standard deviation of `item_count`.

Success: Range `4`; variance and standard deviation come from `st.variance(items)` and `st.stdev(items)`, about `1.043` and `1.022`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Reporting the mean of a skewed column

**Wrong:**
```python
print(st.mean(amount))   # 568.3, "a typical order"
```

**Right:**
```python
print(st.median(amount))   # 410, a typical order
```

**Why it matters:** The mean is pulled up by a few large orders and describes almost nobody.

### Mistake 2: Forgetting to sort before taking the median by hand

**Wrong:**
```python
amount[len(amount) // 2]
```

**Right:**
```python
sorted(amount)[11:13]   # average these two for an even count
```

**Why it matters:** The middle of an unsorted list is not the median.

### Mistake 3: Dividing by the wrong count in the variance

**Wrong:**
```python
sum((x - 3) ** 2 for x in [1, 3, 5]) / 3   # population, when you have a sample
```

**Right:**
```python
st.variance([1, 3, 5])   # sample variance: divide by n - 1
```

**Why it matters:** The two differ (2.67 versus 4.0), and pandas uses the sample version by default.

### Mistake 4: Reading a standard deviation without units

**Wrong:**
```python
print("spread is", st.stdev(deliv))
```

**Right:**
```python
print("typical deviation:", round(st.stdev(deliv), 1), "minutes")
```

**Why it matters:** A bare 13.9 means nothing; 13.9 minutes tells the reader how far a delivery typically strays.

### Mistake 5: Assuming a mode is unique

**Wrong:**
```python
st.mode([1, 1, 2, 2])   # returns 1 and hides the tie
```

**Right:**
```python
st.multimode([1, 1, 2, 2])   # [1, 2]
```

**Why it matters:** Ties are common with whole numbers and categories, and a single mode hides them.

**Live room check:**

> **Ask:** "The mean of `[1, 2, 3, 4, 100]` is 22 and the median is 3. Which one describes a typical value, and why?"
>
> **Answer:** The median (3), because the extreme value 100 pulls the mean up to 22.

---

## SEGMENT 7 — Session Recap and 10-Question Quiz `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Compute the mean, median and mode of a numeric dataset | Mean is sum over count, median is the middle of the sorted data, mode is the most frequent value. |
| Select between the mean and the median as the centre measure, justifying by skew and outliers | If mean and median differ a lot, the data is skewed or has outliers: report the median. |
| Compute the range, variance and standard deviation of a dataset | Range is max minus min; variance is the average squared distance from the mean (divide by n minus 1 for a sample); the standard deviation is its square root. |
| Interpret a standard deviation in the units and context of the variable | A typical value sits about one standard deviation from the mean, in the variable's own units. |

**Quiz (cold-call, about 20 seconds each; answers in the Answer Key):**

1. What are the coordinates of an order with 4 items and an amount of 1250?
2. What is the slope of the line through (1, 100) and (3, 500)?
3. What is `y` in `y = 2x + 5` when `x = 4`?
4. What is the median of `[7, 1, 5, 3]`?
5. Name a situation where the median is a better centre than the mean.
6. What is the mode of `[2, 3, 3, 4, 4, 4]`?
7. What is the range of `[10, 14, 12, 30]`?
8. Why are deviations squared before averaging in the variance?
9. What is the standard deviation of a variance of 9?
10. A delivery time has mean 40 and standard deviation 5 minutes. About where do most deliveries fall?

**Path forward:**
EDA Checklist in Practice — Charts made one at a time miss things. Next, we apply a repeatable checklist to the orders data, using these measures of centre and spread, and checking for outliers and correlations, to profile a dataset in a consistent way.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- This is a Professor-led master class. Keep the pace conceptual and use Python as a "check the maths" step.
- The coordinate-geometry half and the statistics half are linked by one idea: the line `y = mx + c` that fits a cloud of dots, and the numbers (mean, spread) that describe each axis.
- Slopes and intercepts from `np.polyfit` come from all 24 orders; they will change if students change the data, which is a good moment to show how one outlier tilts the line.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install numpy matplotlib`
- [ ] `orders.csv` in the working folder
- [ ] Whiteboard or shared canvas

### Timing Contingencies

- Running short: Skip the Euclidean distance example, the `multimode` discussion, and the coefficient-of-variation line.
- Running ahead: Add the 1.5 x IQR rule on `amount` as a preview of 7.1, or show how deleting the 2400 order changes the fitted slope.

### Answer Key

- S1 Student try: `(items[-1], amount[-1])` gives `(2, 310)`; both values are positive, so the first quadrant.
- S2 Student try: slope = (2400 - 700) / (5 - 2) = 566.7; prediction at x = 3 with `y = 566.7x` is 1700.
- S3 Student try: `st.mean(items)` is `2`, `st.median(items)` is `2.0`, `st.mode(items)` is `2`.
- S4 Student try: `sum(a > st.mean(amount) for a in amount)` is `9`; `sum(a > st.median(amount) for a in amount)` is `12`.
- S5 Student try: range `max(items) - min(items)` is `4`; `st.variance(items)` is about `1.043`; `st.stdev(items)` is about `1.022`.
- Quiz: 1) (4, 1250). 2) 200. 3) 13. 4) 4 (average of 3 and 5). 5) Skewed data or data with outliers, such as incomes or order amounts. 6) 4. 7) 20. 8) Deviations above and below the mean cancel to zero, so squaring makes them positive and weights large deviations more. 9) 3. 10) Between about 35 and 45 minutes.

### Glossary

- **Cartesian plane:** A plane with a horizontal x-axis and a vertical y-axis crossing at the origin.
- **Coordinates:** The pair (x, y) locating a point on the plane.
- **Slope:** Rise over run; how much y changes per unit of x.
- **Mean / median / mode:** The average, the middle value, and the most frequent value.
- **Skew:** A long tail on one side of a distribution that pulls the mean.
- **Range:** Maximum minus minimum.
- **Variance / standard deviation:** The average squared distance from the mean, and its square root in the original units.
