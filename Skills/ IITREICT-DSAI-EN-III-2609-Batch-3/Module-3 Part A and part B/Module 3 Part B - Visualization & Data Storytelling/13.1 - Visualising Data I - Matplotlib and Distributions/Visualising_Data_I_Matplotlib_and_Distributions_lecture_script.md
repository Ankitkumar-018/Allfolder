# Instructor Reference: Session 13.1 — Visualising Data I: Matplotlib and Distributions

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, Matplotlib | Prior: Window Functions | Next: Visualising Data II: Seaborn for Relationships and Categories | Visual load: High

**Goal:** Get students to draw line, bar, scatter, histogram, and box plots with Matplotlib, label them clearly, and read each chart to state a conclusion.

**Student profile:** Can load, clean, filter, and summarise tables with Pandas and query data with SQL, but has only ever looked at data as rows and printed numbers.

**Key outcome:** By the end, every student can take one column of a DataFrame, choose a histogram or boxplot to show its distribution, give the chart a title and axis labels, and write one sentence that says what the chart shows.

| Block | Minutes |
|---|---|
| Segment 1 — Chart anatomy and the first plot | 18 |
| Segment 2 — Core plots: line, bar, and scatter | 18 |
| Break 1 | 5 |
| Segment 3 — Distributions with histograms | 18 |
| Segment 4 — Distributions with boxplots | 18 |
| Break 2 | 5 |
| Segment 5 — Labelling a chart and reading it | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of the notebook. It builds a 200-row restaurant table with a seeded generator, so every student gets the same numbers and the same charts. In a notebook, charts appear under the cell when you call `plt.show()`. Needs Matplotlib 3.9 or newer.

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

rng = np.random.default_rng(42)
n = 200
city = rng.choice(["Pune", "Delhi", "Mumbai", "Chennai"], size=n, p=[0.3, 0.3, 0.25, 0.15])
cost = np.clip(rng.lognormal(mean=6.2, sigma=0.55, size=n) // 50 * 50, 100, 3000).astype(int)
rating = np.clip(rng.normal(3.5, 0.5, size=n) + (cost - 500) / 3000, 2.0, 5.0).round(1)
votes = rng.lognormal(mean=5.5, sigma=1.0, size=n).astype(int) + 10
online = rng.choice(["Yes", "No"], size=n, p=[0.6, 0.4])

df = pd.DataFrame({
    "name": [f"Restaurant {i:03d}" for i in range(1, n + 1)],
    "city": city,
    "rating": rating,
    "votes": votes,
    "cost_for_two": cost,
    "online_order": online,
})

print(df.shape)
print(df.head(3))
print(df[["rating", "votes", "cost_for_two"]].describe().round(1))
```

Expected:
```
(200, 6)
             name     city  rating  votes  cost_for_two online_order
0  Restaurant 001   Mumbai     3.9    155           700          Yes
1  Restaurant 002    Delhi     3.6    561           350          Yes
2  Restaurant 003  Chennai     3.7    321           450           No
       rating   votes  cost_for_two
count   200.0   200.0         200.0
mean      3.5   387.1         558.5
std       0.5   435.3         348.9
min       2.0    28.0         100.0
25%       3.1   118.5         300.0
50%       3.5   251.0         500.0
75%       3.8   468.0         662.5
max       4.8  3141.0        2400.0
```

---

## SEGMENT 1 — Chart Anatomy and the First Plot `(18 min)`

> Instructor note: Students used Pandas `describe()` in Module 2 and ranked rows in SQL in 12.2. Both gave numbers. Today the same data becomes a picture. One line of acknowledgement, then draw.

**Hook-in** `(30 sec)`

"Look at the `describe()` output above. Mean cost 558, max 2400. Can anyone see from those numbers how the costs are spread? No. A chart answers that in one second."

**Concept** `(4 min)`

Analogy: Think of a framed photo on a wall. The frame is the canvas, the photo is the drawing area, and the caption underneath tells you what you are looking at. Without the caption, the photo is just a picture.

**A Matplotlib chart is a Figure (the canvas) holding one or more Axes (the drawing areas), and each Axes has a title, axis labels, tick marks, and the plotted marks themselves.**

Why it matters: Every Matplotlib chart, however fancy, is built by calling methods on an `ax` object, so once you know the anatomy you can fix any chart.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TD
    F["Figure: the canvas"] --> A["Axes: the drawing area"]
    A --> T["title"]
    A --> X["x label and y label"]
    A --> M["marks: line, bars, dots"]
    A --> L["legend and grid"]
```

> **Say while pointing:** "The Figure at the top holds the Axes, and everything you will ever customise, the title, the labels, and the marks, hangs off the Axes."

**Implementation / Demonstration** `(8 min)`

```python
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
orders = [1200, 1350, 1280, 1500, 1720, 1650]

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(months, orders, marker="o")
ax.set_title("Monthly Orders, Jan to Jun")
ax.set_xlabel("Month")
ax.set_ylabel("Orders")
plt.show()

print(type(fig).__name__, type(ax).__name__)
print(ax.get_title(), "|", ax.get_xlabel(), "|", ax.get_ylabel())
print(fig.get_size_inches())
print(max(orders), months[orders.index(max(orders))])
```

Expected:
```
Chart: a single line chart (6 x 4 inches), titled 'Monthly Orders, Jan to Jun', x axis 'Month' (Jan to Jun), y axis 'Orders'. Circle markers at 1200, 1350, 1280, 1500, 1720, 1650: the line rises, dips in Mar, peaks in May, and dips slightly in Jun.
Figure Axes
Monthly Orders, Jan to Jun | Month | Orders
[6. 4.]
1720 May
```

Say: "`plt.subplots()` gives you the two objects: `fig` and `ax`. We draw on `ax` and describe it with `set_title`, `set_xlabel`, and `set_ylabel`. `marker='o'` puts a dot on each real data point, so the reader sees that there are six values, not a smooth curve. `figsize` is width and height in inches. Notice the chart already tells a story: orders climb, dip in March, and peak in May."

Now two axes on one figure.

```python
fig, axes = plt.subplots(1, 2, figsize=(10, 4))
axes[0].plot(months, orders, color="tab:blue", marker="o")
axes[0].set_title("Orders")
axes[1].plot(months, np.cumsum(orders), color="tab:orange", linestyle="--")
axes[1].set_title("Running total of orders")
fig.tight_layout()
plt.show()
print(axes.shape, np.cumsum(orders)[-1])
```

Expected:
```
Chart: one figure with two panels. Left: the blue line chart 'Orders' with circle markers, same shape as before. Right: an orange dashed line titled 'Running total of orders' that only rises, from 1200 in Jan to 8700 in Jun.
(2,) 8700
```

Say: "With `plt.subplots(1, 2)` you get one row and two columns, and `axes` is an array you index like a list. `fig.tight_layout()` stops titles from overlapping. The right panel is a running total, so it can only go up, which is a good reminder that different charts of the same data answer different questions."

**Key point**

**Every chart is a Figure holding Axes: create them with `plt.subplots()`, draw on `ax`, and describe with title and labels.**

**Room check** `(30 sec)`

> **Ask:** "In `fig, axes = plt.subplots(1, 2)`, how do I draw on the right-hand panel?"
>
> **Answer:** `axes[1].plot(...)`, because `axes` is an array and the right panel is index 1.

**Student try** `(3 min)`

Draw a line chart of `orders` against `months` with a `"s"` (square) marker and `color="green"`. Give it the title `Orders` and the y label `Orders`.

Success: A green line with square markers appears, with the title and y label showing.

---

## SEGMENT 2 — Core Plots: Line, Bar, and Scatter `(18 min)`

**Hook-in** `(30 sec)`

"Segment 1 plotted six hand-typed numbers. Now we plot our restaurant table: which plot answers which question?"

**Concept** `(4 min)`

Analogy: A kitchen has different knives. A bread knife, a paring knife, and a chef's knife all cut, but each is right for one job. Charts are the same.

**A line chart shows change over an ordered sequence such as time, a bar chart compares one number across categories, and a scatter plot shows how two numeric columns move together.**

Why it matters: Picking the wrong plot hides the answer, while the right plot makes it obvious.

**Implementation / Demonstration** `(8 min)`

```python
by_city = df.groupby("city")["rating"].mean().round(2).sort_values(ascending=False)
print(by_city)

fig, axes = plt.subplots(1, 2, figsize=(11, 4))
axes[0].bar(by_city.index, by_city.values, color="tab:green")
axes[0].set_title("Average Rating by City")
axes[0].set_xlabel("City")
axes[0].set_ylabel("Average rating")

axes[1].scatter(df["cost_for_two"], df["rating"], alpha=0.6)
axes[1].set_title("Cost for Two vs Rating")
axes[1].set_xlabel("Cost for two (Rs)")
axes[1].set_ylabel("Rating")
fig.tight_layout()
plt.show()

print(round(df["cost_for_two"].corr(df["rating"]), 2))
```

Expected:
```
Chart: one figure with two panels. Left: a green bar chart 'Average Rating by City' with four bars in the order Mumbai (3.55), Delhi (3.54), Chennai (3.47), Pune (3.39), nearly equal in height. Right: a scatter 'Cost for Two vs Rating' with 200 see-through blue dots, x 'Cost for two (Rs)' from 100 to 2400, y 'Rating' from 2.0 to 4.8; the cloud drifts upward to the right but is loose.
city
Mumbai     3.55
Delhi      3.54
Chennai    3.47
Pune       3.39
Name: rating, dtype: float64
0.29
```

Say: "Left: the average rating per city, computed with the `groupby` from Module 2 and then drawn with `ax.bar`. Right: one dot per restaurant, cost on x and rating on y. `alpha=0.6` makes the dots see-through so overlapping dots show as darker. The printed 0.29 is the correlation: a weak upward link. The cloud drifts upward but is very loose."

**Key point**

**Line for change over time, bar for categories, scatter for two numbers: choose the plot from the question.**

**Room check** `(30 sec)`

> **Ask:** "I want to see whether higher cost goes with higher rating across 200 restaurants. Which plot?"
>
> **Answer:** A scatter plot, because both columns are numeric and I want to see how they move together.

**Student try** `(3 min)`

Draw a bar chart of the average `cost_for_two` per `online_order` value, with a title and a y label.

Success: Two bars labelled `No` and `Yes`, heights about 573 (No) and 549 (Yes), with a title and y label.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: a different question. Not 'what is the average cost?' but 'what does the whole spread of costs look like?' That is a distribution."

---

## SEGMENT 3 — Distributions with Histograms `(18 min)`

**Hook-in** `(30 sec)`

"Before the break the bar chart said the average rating in Pune is 3.39. One number per city. Today we look at all 200 values at once."

**Concept** `(4 min)`

Analogy: Imagine sorting 200 shirts into size boxes: small, medium, large. The height of each stack tells you which size is most common. A histogram is those stacks for numbers.

**A histogram cuts the range of a numeric column into equal-width bins and draws a bar whose height is the number of values in each bin, so the shape of the distribution becomes visible.**

Why it matters: Two columns can have the same average and look completely different, and only the distribution shows you the difference, such as skew and outliers.

**Implementation / Demonstration** `(8 min)`

```python
cost = df["cost_for_two"]
print(len(cost), cost.min(), cost.max())
print("mean", round(cost.mean(), 1), "median", cost.median())

fig, ax = plt.subplots(figsize=(7, 4))
ax.hist(cost, bins=20, color="tab:blue", edgecolor="white")
ax.axvline(cost.mean(), color="red", linestyle="--", label="mean")
ax.axvline(cost.median(), color="black", linestyle="-", label="median")
ax.set_title("Distribution of Cost for Two")
ax.set_xlabel("Cost for two (Rs)")
ax.set_ylabel("Number of restaurants")
ax.legend()
plt.show()

counts, edges = np.histogram(cost, bins=20)
print(counts)
print(edges[:3].round(0), "...", edges[-1])
print("tallest bin starts at", edges[counts.argmax()].round(0), "with", counts.max(), "restaurants")
```

Expected:
```
Chart: a blue histogram with 20 bars, titled 'Distribution of Cost for Two', x 'Cost for two (Rs)', y 'Number of restaurants'. It rises to a peak at about 445 to 560 (50 restaurants), then falls with a long thin tail to the right, up to 2400. A red dashed line (mean) at 558.5 sits just right of a solid black line (median) at 500, with a legend.
200 100 2400
mean 558.5 median 500.0
[22 30 29 50 19 14 11  5  5  3  7  0  2  0  1  0  1  0  0  1]
[100. 215. 330.] ... 2400.0
tallest bin starts at 445.0 with 50 restaurants
```

Say: "Read the picture the way a doctor reads an X-ray: where is the peak, how wide is it, which way does the tail go? The tallest bin starts at 445 with 50 restaurants. The tail stretches right out to 2400. When the tail goes right we say the data is right-skewed. The red dashed mean at 558 sits right of the black median at 500, because the few expensive restaurants pull the mean up. That gap is a skew detector."

Now see what the number of bins does.

```python
fig, axes = plt.subplots(1, 3, figsize=(13, 3.5), sharey=False)
for ax, b in zip(axes, [3, 20, 80]):
    ax.hist(cost, bins=b, color="tab:blue", edgecolor="white")
    ax.set_title(f"bins = {b}")
    ax.set_xlabel("Cost for two (Rs)")
axes[0].set_ylabel("Number of restaurants")
fig.tight_layout()
plt.show()
for b in [3, 20, 80]:
    print(b, "bins, tallest bar =", np.histogram(cost, bins=b)[0].max())
print("skew", round(cost.skew(), 2), "| rating skew", round(df["rating"].skew(), 2))
```

Expected:
```
Chart: three histograms in a row: 'bins = 3' (three huge bars, the tallest 171), 'bins = 20' (the clear right-skewed shape, tallest 50), 'bins = 80' (many thin, jagged bars, tallest 19).
3 bins, tallest bar = 171
20 bins, tallest bar = 50
80 bins, tallest bar = 19
skew 1.82 | rating skew -0.0
```

Say: "Three bins is too coarse: one bar swallows 171 restaurants and the shape is gone. Eighty bins is too fine: the bars jump around and show noise. Twenty bins shows the peak and the tail. There is no perfect number, so always try two or three. The skew value 1.82 confirms what your eyes saw, while ratings, at about 0, are symmetric."

**Key point**

**A histogram shows the shape of one numeric column; if the mean sits away from the median, the distribution is skewed.**

**Room check** `(30 sec)`

> **Ask:** "The mean is 558 and the median is 500. Which way is the tail, and why?"
>
> **Answer:** The tail points right, towards high values, because a few very expensive restaurants pull the mean above the median.

**Student try** `(3 min)`

Draw a histogram of `df["rating"]` with 15 bins, a title, and axis labels. Print the median rating.

Success: A bell-shaped, roughly symmetric histogram centred near 3.5, and the printed median is `3.5`.

---

## SEGMENT 4 — Distributions with Boxplots `(18 min)`

**Hook-in** `(30 sec)`

"The histogram gave us the full shape, but it takes a lot of room. If I want to compare four cities, I would need four histograms. A boxplot squeezes the same story into one small box."

**Concept** `(4 min)`

Analogy: A box of chocolates with a note on the lid: "Half of the chocolates weigh between these two numbers, the middle one weighs this much, and these few are unusually big." The boxplot is that note.

**A boxplot draws a box from the first quartile (Q1) to the third quartile (Q3) with a line at the median, whiskers that reach the furthest points within 1.5 times the IQR of the box, and separate dots for outliers beyond that.**

Why it matters: Boxplots show the median, the spread, and the outliers at a glance, and they sit side by side, so comparing groups is easy.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["whisker: lowest normal value"] --> B["Q1: 25% below"] --> C["median: middle line"] --> D["Q3: 75% below"] --> E["whisker: highest normal value"] --> F["dots: outliers"]
```

> **Say while pointing:** "Left to right: the whisker, then the box starts at Q1, the line inside is the median, the box ends at Q3, and any dots past the right whisker are outliers."

**Implementation / Demonstration** `(8 min)`

```python
q1, med, q3 = cost.quantile([0.25, 0.5, 0.75])
iqr = q3 - q1
upper = q3 + 1.5 * iqr
print("Q1", q1, "median", med, "Q3", q3, "IQR", iqr)
print("upper fence", upper, "| points above fence:", int((cost > upper).sum()))
print("upper whisker ends at", cost[cost <= upper].max())

fig, axes = plt.subplots(1, 2, figsize=(11, 4))
axes[0].boxplot(cost, vert=False)
axes[0].set_title("Boxplot of Cost for Two")
axes[0].set_xlabel("Cost for two (Rs)")
axes[1].hist(cost, bins=20, color="tab:blue", edgecolor="white")
axes[1].set_title("Same data as a histogram")
axes[1].set_xlabel("Cost for two (Rs)")
fig.tight_layout()
plt.show()
```

Expected:
```
Chart: two panels. Left: a horizontal boxplot 'Boxplot of Cost for Two': box from 300 to 662.5, median line at 500, left whisker to 100, right whisker to 1150, and 12 circles beyond 1206.25 up to 2400. Right: the cost histogram (20 bars, right-skewed) titled 'Same data as a histogram'.
Q1 300.0 median 500.0 Q3 662.5 IQR 362.5
upper fence 1206.25 | points above fence: 12
upper whisker ends at 1150
```

Say: "Do the arithmetic once by hand. Q1 is 300, Q3 is 662.5, so the IQR, the box width, is 362.5. The fence is Q3 plus 1.5 times the IQR, which is 1206.25. Twelve restaurants cost more than that, and they are the 12 dots. The whisker stops at 1150, the largest normal value. On the right is the same data as a histogram: the box sits where the tall bars are and the dots sit in the thin tail."

Now compare groups.

```python
cities = ["Chennai", "Delhi", "Mumbai", "Pune"]
groups = [df.loc[df["city"] == c, "cost_for_two"] for c in cities]
print(df.groupby("city")["cost_for_two"].median())

fig, ax = plt.subplots(figsize=(7, 4))
ax.boxplot(groups, tick_labels=cities)
ax.set_title("Cost for Two by City")
ax.set_xlabel("City")
ax.set_ylabel("Cost for two (Rs)")
plt.show()
print(df.groupby("city")["cost_for_two"].agg(lambda s: int((s > s.quantile(0.75) + 1.5 * (s.quantile(0.75) - s.quantile(0.25))).sum())).to_dict())
```

Expected:
```
Chart: four vertical boxes, 'Cost for Two by City', x 'City', y 'Cost for two (Rs)'. Medians: Chennai 550, Delhi 450, Mumbai 500, Pune 450. All four boxes have similar height, and each has some dots above it (Mumbai the most).
city
Chennai    550.0
Delhi      450.0
Mumbai     500.0
Pune       450.0
Name: cost_for_two, dtype: float64
{'Chennai': 3, 'Delhi': 0, 'Mumbai': 5, 'Pune': 2}
```

Say: "Four boxes in one chart. The medians are close, 450 to 550, so no city is clearly more expensive in the middle. Mumbai has the most dots, 5, meaning it has the most unusually expensive places. This is where boxplots beat histograms: one glance, four groups. Note that the `tick_labels` argument names each box."

**Key point**

**A boxplot summarises a distribution with its median, quartiles, and outliers, and it is the best way to compare the spread of several groups side by side.**

**Room check** `(30 sec)`

> **Ask:** "What does the line inside the box represent: the mean or the median?"
>
> **Answer:** The median. The mean is not drawn by default.

**Student try** `(3 min)`

Draw a horizontal boxplot of `df["votes"]` with a title and x label, and print its median.

Success: A box near the left with many dots stretching far to the right (up to 3141), and the printed median is `251.0`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: a chart that is right but unlabelled is still a bad chart. We fix that, and then practise the skill that matters most at work: reading a chart and saying what it means."

---

## SEGMENT 5 — Labelling a Chart and Reading It `(18 min)`

**Hook-in** `(30 sec)`

"Every chart so far had a title and labels, because I added them. Today we make that a habit, and then use the chart to answer a real question: do restaurants that take online orders get better ratings?"

**Concept** `(4 min)`

Analogy: A road sign without words is just a shape. A good sign tells you what, where, and how far. A good chart title and labels do the same: they tell you what is plotted, in which unit, and what to notice.

**Labelling a chart means giving it a title that says what to notice, axis labels with units, and a legend when there is more than one group; reading a chart means stating what is plotted, describing the shape or the difference, and then writing the conclusion with a number.**

Why it matters: Your reader may see only the chart, so the chart must carry its own message.

**Implementation / Demonstration** `(8 min)`

```python
yes = df.loc[df["online_order"] == "Yes", "rating"]
no = df.loc[df["online_order"] == "No", "rating"]
print("Yes:", len(yes), "median", yes.median(), "mean", round(yes.mean(), 2))
print("No: ", len(no), "median", no.median(), "mean", round(no.mean(), 2))

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.hist(yes, bins=12, alpha=0.6, density=True, label="Online order: Yes", color="tab:blue")
ax.hist(no, bins=12, alpha=0.6, density=True, label="Online order: No", color="tab:orange")
ax.axvline(yes.median(), color="tab:blue", linestyle="--")
ax.axvline(no.median(), color="tab:orange", linestyle="--")
ax.set_title("Online and Offline Restaurants Have Almost the Same Average Rating")
ax.set_xlabel("Rating (out of 5)")
ax.set_ylabel("Share of restaurants (density)")
ax.legend()
ax.grid(axis="y", alpha=0.3)
fig.tight_layout()
plt.savefig("rating_by_online_order.png", dpi=100)
plt.show()

import os
print(os.path.exists("rating_by_online_order.png"))
```

Expected:
```
Chart: two overlapping, see-through histograms with 12 bins each: blue 'Online order: Yes' and orange 'Online order: No', both bell-shaped and centred near 3.5, overlapping heavily. Dashed vertical lines at the medians (blue at 3.6, orange at 3.4). Title 'Online and Offline Restaurants Have Almost the Same Average Rating', x 'Rating (out of 5)', y 'Share of restaurants (density)', a legend, and light horizontal grid lines. The file rating_by_online_order.png is also saved.
Yes: 120 median 3.6 mean 3.49
No:  80 median 3.4 mean 3.48
True
```

Say: "Read it in three steps. One, what is plotted: ratings of two groups. Two, what do you see: two humps that overlap almost completely, centred around 3.5. Three, so what: the means are 3.49 and 3.48, so online ordering does not separate good restaurants from bad ones. Be careful with words: the medians differ by 0.2, but ratings only come in steps of 0.1, so I would call that noise, not a finding. `density=True` makes each hump's area equal to 1, so the groups of 120 and 80 restaurants can be compared fairly. `savefig` writes the image to a file you can put in a report."

Now practise reading on a new chart.

```python
fig, ax = plt.subplots(figsize=(7, 4))
ax.scatter(df["votes"], df["rating"], alpha=0.5)
ax.set_title("Votes vs Rating")
ax.set_xlabel("Votes")
ax.set_ylabel("Rating")
plt.show()
print("corr", round(df["votes"].corr(df["rating"]), 2), "| max votes", df["votes"].max(), "| median votes", df["votes"].median())
print("rating of the most-voted restaurant:", df.loc[df["votes"].idxmax(), "rating"])
```

Expected:
```
Chart: a scatter 'Votes vs Rating', x 'Votes', y 'Rating'. 200 see-through dots: most sit below 1,000 votes, a few stretch far right up to 3141, and there is no clear slope.
corr 0.1 | max votes 3141 | median votes 251.0
rating of the most-voted restaurant: 3.7
```

Say: "Same three steps. What: votes against rating. See: most dots sit at fewer than 1,000 votes and a handful go far right, up to 3141, with no clear slope. So what: the correlation is 0.10, near zero, so more votes does not mean a better rating. The most-voted place has 3.7, which is above average but not the top. Our conclusion is a statement with a number, not just 'looks random'."

**Key point**

**A good chart has a title that states the point, axis labels with units, and a legend, and a good reading says what is plotted, what you see, and what it means, with a number.**

**Room check** `(30 sec)`

> **Ask:** "Why did we use `density=True` when overlaying the Yes and No histograms?"
>
> **Answer:** The groups have different sizes (120 and 80), so raw counts would make the bigger group look taller; density compares shapes fairly.

**Student try** `(3 min)`

Draw the histogram of `cost_for_two` for restaurants in Mumbai only, with a title that states a finding, axis labels, and print the median cost for Mumbai. Then write one sentence reading the chart.

Success: A right-skewed histogram, the printed median is `500.0`, and your sentence mentions the skew and a number.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: A chart with no title or labels

**Wrong:**
```python
fig, ax = plt.subplots()
ax.hist(df["cost_for_two"], bins=20)
plt.show()
```

**Right:**
```python
fig, ax = plt.subplots()
ax.hist(df["cost_for_two"], bins=20)
ax.set_title("Distribution of Cost for Two")
ax.set_xlabel("Cost for two (Rs)")
ax.set_ylabel("Number of restaurants")
plt.show()
```

**Why it matters:** A reader cannot tell what the numbers are or what unit they are in, so the chart cannot be trusted.

### Mistake 2: Accepting the first bin count

**Wrong:**
```python
ax.hist(df["cost_for_two"], bins=3)   # one bar holds 171 restaurants
```

**Right:**
```python
ax.hist(df["cost_for_two"], bins=20)  # try 2 or 3 values and compare
```

**Why it matters:** Too few bins hide the shape and too many show noise, so the same data can tell the wrong story.

### Mistake 3: Setting the title after `plt.show()`

**Wrong:**
```python
fig, ax = plt.subplots()
ax.hist(df["cost_for_two"], bins=20)
plt.show()
ax.set_title("Title added after show")
print(repr(ax.get_title()))
```

**Right:**
```python
fig, ax = plt.subplots()
ax.hist(df["cost_for_two"], bins=20)
ax.set_title("Title added before show")
plt.show()
```

Expected (for the wrong version):
```
Chart: a histogram appears with no title.
'Title added after show'
```

**Why it matters:** The title is stored on the object, but the picture was already shown, so the chart your reader sees has no title.

### Mistake 4: Reading the boxplot line as the mean

**Wrong:**
```python
# "The line in the box is 500, so the average cost is 500."
```

**Right:**
```python
print(df["cost_for_two"].median(), round(df["cost_for_two"].mean(), 1))
```

Expected:
```
500.0 558.5
```

**Why it matters:** The line is the median. In skewed data the mean is higher (558.5), so quoting the line as the average understates the cost.

### Mistake 5: Overlaying groups of different sizes by counts

**Wrong:**
```python
ax.hist(yes, bins=12)   # 120 restaurants
ax.hist(no, bins=12)    # 80 restaurants: looks smaller only because there are fewer
```

**Right:**
```python
ax.hist(yes, bins=12, density=True, alpha=0.6)
ax.hist(no, bins=12, density=True, alpha=0.6)
```

**Why it matters:** With raw counts the bigger group always looks taller, even when the shapes are the same.

**Live room check:**

> **Ask:** "Your chart shows a line at 500 inside a box. A colleague says 'so the average is 500'. What do you reply?"
>
> **Answer:** The line is the median, not the mean; the mean here is 558.5 because the data is right-skewed.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Create core plots with Matplotlib | `fig, ax = plt.subplots()`, then `ax.plot` for change over time, `ax.bar` for categories, `ax.scatter` for two numeric columns. |
| Visualise a distribution with histograms and boxplots | `ax.hist` shows the shape and skew of one column; `ax.boxplot` shows median, quartiles, and outliers and compares groups side by side. |
| Label and title a chart for clarity | Use `set_title`, `set_xlabel`, `set_ylabel`, and a legend, and set them before `plt.show()`. |
| Read a chart to draw a conclusion | Say what is plotted, what you see, and what it means, with a number. |

Quick fire (2 min, cold-call): "Which plot for time? Which for two numeric columns? If mean is bigger than median, which way is the tail? What is the line in a box? Name three things every chart needs."

**Path forward:**
Visualising Data II: Seaborn for Relationships and Categories — You can now draw and read single-column charts and basic comparisons with Matplotlib. Next, Seaborn builds on the same Figure and Axes to make relationship plots, pair plots, and category plots in one line each, straight from a DataFrame.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Draw the Figure and Axes picture in Segment 1 and keep pointing back to it whenever a student asks "where do I put the title?".
- Insist on titles and labels from the very first chart. It is much easier to build the habit now than to correct it in 14.1.
- Outputs were generated with Python 3.14, Pandas 3.1, NumPy 2.5, and Matplotlib 3.11. Printed numbers come from the seeded generator and will match for every student; the look of the charts (fonts, colours) may differ slightly by version.
- Common question: "Why `ax.set_title` and not `plt.title`?" Both work. `plt.title` acts on the current Axes, which is fine for one chart and confusing with two panels, so we teach the `ax` form.
- Common question: "Why does my chart not appear?" Missing `plt.show()`, or the notebook backend is not inline.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas matplotlib` (Matplotlib 3.9 or newer)
- [ ] The setup block pasted at the top of the notebook and run once
- [ ] Screen share ready with the notebook zoomed in so chart text is readable
- [ ] Students know how to restart and run all cells if a variable name is overwritten

### Timing Contingencies

- Running short: Skip the 3-panel bins comparison and the second chart in Segment 5.
- Running ahead: Show `ax.barh` for horizontal bars, `ax.hist(..., cumulative=True)`, `ax.annotate` on the tallest bin, and `ax.set_xlim` to zoom in.

### Answer Key

- S1 Room check: `axes[1].plot(...)`.
- S1 Student try: `fig, ax = plt.subplots(); ax.plot(months, orders, marker="s", color="green"); ax.set_title("Orders"); ax.set_ylabel("Orders"); plt.show()`.
- S2 Student try: `m = df.groupby("online_order")["cost_for_two"].mean()` (No 573.12, Yes 548.75), then `ax.bar(m.index, m.values)` with `set_title` and `set_ylabel`.
- S3 Student try: `ax.hist(df["rating"], bins=15)`; `print(df["rating"].median())` gives `3.5`.
- S4 Student try: `ax.boxplot(df["votes"], vert=False)`; `print(df["votes"].median())` gives `251.0`.
- S5 Student try: `mum = df.loc[df["city"] == "Mumbai", "cost_for_two"]; ax.hist(mum, bins=15)`; `print(mum.median())` gives `500.0`. Sample sentence: "Most Mumbai restaurants cost between about 390 and 760 for two, but five go past 1,500, so the median (500) is a better summary than the mean."
- Common Mistakes live check: the line is the median (500.0); the mean is 558.5.

### Glossary

- **Figure:** The whole canvas that holds one or more charts.
- **Axes:** One chart area, with its own title, labels, and marks.
- **Bin:** A range of values counted together in a histogram.
- **Distribution:** The pattern of how often each value occurs in a column.
- **Skew:** A distribution with a long tail on one side; right-skewed means a tail towards high values.
- **Quartile:** Q1 and Q3 are the values below which 25% and 75% of the data fall.
- **IQR:** Q3 minus Q1, the width of the box.
- **Outlier:** A point far beyond the whiskers, drawn as a dot.
- **Density:** A histogram scaled so its area is 1, used to compare groups of different sizes.
