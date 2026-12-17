# Instructor Reference: Session 6.2 — Data Visualisation & Chart Storytelling

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, pandas, matplotlib, seaborn, `orders.csv`, `restaurants.csv` | Prior: pandas Merging, Grouping & SQL | Next: Masterclass: From Tables to Relationships (6.3) | Visual load: High

**Goal:** Get students to turn the grouped tables from pandas into charts that answer a question, and to title every chart with the takeaway.

**Student profile:** Can merge, group, and aggregate the orders in pandas and SQL, but presents results as tables of numbers that nobody reads.

**Key outcome:** By the end, every student can build a bar chart and a histogram with matplotlib, format a chart fully, build a seaborn plot from a long-format DataFrame, pick the chart type a question needs, and write a takeaway title.

| Block | Minutes |
|---|---|
| Segment 1 — Bar charts: comparing a metric across categories | 18 |
| Segment 2 — Histograms and the choice of bin width | 18 |
| Break 1 | 5 |
| Segment 3 — Formatting: titles, labels, units, and legends | 18 |
| Segment 4 — Seaborn from a tidy DataFrame | 18 |
| Break 2 | 5 |
| Segment 5 — Choosing the chart, and titles that tell the story | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Copy `orders.csv` and `restaurants.csv` into the working folder and install the libraries: `pip install pandas numpy matplotlib seaborn`. Outputs below are printed numbers that students can check, followed by a description of the chart that should appear. Outputs were produced with matplotlib 3.x, seaborn 0.13, and pandas 3.x.

```python
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns

orders = pd.read_csv("orders.csv")
rest = pd.read_csv("restaurants.csv")
orders["delivery_min"] = orders["delivery_min"].replace(999, np.nan)

m = orders.merge(rest, on="restaurant_id", how="left")
m["name"] = m["name"].fillna("Unknown")
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Bar Charts: Comparing a Metric Across Categories `(18 min)`

> Instructor note: The grouped tables come from 6.1 (pandas) and from the SQL sessions. Name them; today they become pictures.

**Hook-in** `(30 sec)`

"Last session's `groupby` table had six restaurants and a revenue number each. It is correct, but nobody reads a table of numbers in a meeting. A bar chart lets them see the winner in one second."

**Concept** `(4 min)`

Analogy: A bar chart is a row of cups filled to different heights. Your eye compares the heights instantly, which is much faster than comparing digits.

**A bar chart compares one numeric metric across categories by drawing one bar per category, with bar length proportional to the value and the baseline at zero.**

Why it matters: Bars are the most readable way to compare amounts, and a table is the data behind them.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["groupby table: name, revenue"] --> B["sort descending"] --> C["ax.bar: one bar per restaurant"]
```

> **Say while pointing:** "We start from the grouped table, sort it so the biggest bar comes first, and draw one bar for each restaurant."

**Implementation / Demonstration** `(8 min)`

```python
rev = m.groupby("name")["amount"].sum().sort_values(ascending=False)
print(rev.to_dict())

fig, ax = plt.subplots(figsize=(7, 4))
bars = ax.bar(rev.index, rev.values)
print(len(bars), [round(b.get_height()) for b in bars])
plt.show()

fig, ax = plt.subplots(figsize=(7, 4))
ax.barh(rev.index[::-1], rev.values[::-1])
print(type(fig).__name__, type(ax).__name__)
plt.show()

share = (rev / rev.sum() * 100).round(1)
print(share.to_dict())
```

Expected:
```
{'Biryani House': 4720, 'Tandoor Tales': 3430, 'Pizza Point': 2820, 'Dosa Corner': 1320, 'Unknown': 750, 'Chai Stop': 600}
6 [4720, 3430, 2820, 1320, 750, 600]
Figure Axes
{'Biryani House': 34.6, 'Tandoor Tales': 25.1, 'Pizza Point': 20.7, 'Dosa Corner': 9.7, 'Unknown': 5.5, 'Chai Stop': 4.4}
(first window: six vertical bars falling from Biryani House at 4720 to Chai Stop at 600; second window: six horizontal bars with the biggest at the top)
```

Say: "`plt.subplots` returns a `fig` (the whole canvas) and an `ax` (the plotting area): we draw on `ax`. The data is sorted before plotting, so the bars fall from left to right, which makes the ranking obvious. Horizontal bars with `barh` are better when category names are long. The last print gives each restaurant's share of revenue: Biryani House alone is 34.6%. Note the `Unknown` bar: those are the two R9 orders from the left merge, and we show it instead of hiding it. Two rules: always start the bars at zero, because cutting the axis exaggerates differences, and sort the bars unless the categories have a natural order such as days of the week."

**Key point**

**A bar chart compares categories: sort the bars, start at zero, and keep the table behind it.**

**Room check** `(30 sec)`

> **Ask:** "Why should a bar chart's axis start at zero?"
>
> **Answer:** Bar length represents the value, so cutting the axis makes small differences look huge.

**Student try** `(3 min)`

Group the merged data by `name`, compute the average `amount`, sort it from highest to lowest, and draw a bar chart.

Success: Six bars: Biryani House 944, Tandoor Tales 858, Pizza Point 705, Unknown 375, Dosa Corner 264, Chai Stop 150.

---

## SEGMENT 2 — Histograms and the Choice of Bin Width `(18 min)`

**Hook-in** `(30 sec)`

"A bar chart compares categories. A histogram answers a different question: how are the values of one number spread out? Orders are not categories, they are amounts."

**Concept** `(4 min)`

Analogy: Sorting coins into jars by size. Each jar is a range, such as 0 to 500 rupees, and the height of the stack is how many coins landed in that range. The width of each jar is the bin width, and a bad width makes the pile look like something it is not.

**A histogram groups a continuous variable into equal-width bins and draws the number of values in each bin as a bar; the bin width is a choice, and too wide hides the shape while too narrow shows noise.**

Why it matters: A histogram shows the shape of the data, which a mean alone cannot.

**Implementation / Demonstration** `(8 min)`

```python
fig, ax = plt.subplots()
n, bins, _ = ax.hist(m["amount"], bins=5)
print(n.tolist(), bins.round(0).tolist())

n, bins, _ = ax.hist(m["amount"], bins=[0, 500, 1000, 1500, 2000, 2500])
print(n.tolist(), bins.tolist())

n, bins, _ = ax.hist(m["amount"], bins=range(0, 2600, 250))
print(n.tolist())

n, bins, _ = ax.hist(m["amount"], bins=24)
print(n.tolist()[:6], sum(n))

n, bins, _ = ax.hist(m["delivery_min"].dropna(), bins=[15, 25, 35, 45, 55, 65, 75])
print(n.tolist())

print(np.histogram(m["amount"], bins=[0, 300, 600, 900, 1200, 2500])[0].tolist())
plt.close()

fig, axes = plt.subplots(1, 3, figsize=(12, 3.5))
for ax, b in zip(axes, [2, 5, 12]):
    ax.hist(m["amount"], bins=b)
    ax.set_title(f"{b} bins")
plt.tight_layout()
plt.show()
```

Expected:
```
[15.0, 6.0, 2.0, 0.0, 1.0] [90.0, 552.0, 1014.0, 1476.0, 1938.0, 2400.0]
[14.0, 7.0, 2.0, 0.0, 1.0] [0.0, 500.0, 1000.0, 1500.0, 2000.0, 2500.0]
[6.0, 8.0, 4.0, 3.0, 1.0, 1.0, 0.0, 0.0, 0.0, 1.0]
[4.0, 3.0, 4.0, 3.0, 1.0, 2.0] 24.0
[3.0, 7.0, 4.0, 4.0, 2.0, 1.0]
[7, 8, 5, 2, 2]
(three histograms of amount: with 2 bins, a single tall bar and a short one; with 5 bins, a falling staircase; with 12 bins, a jagged shape with a lone bar far on the right)
```

Say: "`bins=5` lets matplotlib choose five equal bins between 90 and 2400, each about 462 wide: 15 orders in the first. Setting the edges by hand, 0, 500, 1000, and so on, gives round numbers that are easier to explain: 14 orders under 500 rupees. With a width of 250 the shape is more detailed: the peak is the second bin (250 to 500) and the tail stretches out to the lone order near 2400. With 24 bins, one per order, nearly every bar has 1 to 4 values and the shape is noise. The fourth line shows the count always adds up to the 24 orders. Delivery times, in bins of 10 minutes, peak in the 25 to 35 range. Be careful with the last example: bins of unequal width, such as `[0, 300, 600, 900, 1200, 2500]`, make the last bar look much bigger than it is, because it covers a much wider range. The three-panel figure makes the point: pick a width that shows the shape, and check it against a second width."

**Key point**

**A histogram shows how one numeric variable is distributed; use equal-width bins, and test more than one width.**

**Room check** `(30 sec)`

> **Ask:** "A histogram with one bar per order (24 bins) looks jagged. What is wrong?"
>
> **Answer:** The bins are too narrow, so it shows noise instead of the overall shape.

**Student try** `(3 min)`

Draw a histogram of `amount` with a bin width of 250 (`bins=range(0, 2600, 250)`) and print the counts.

Success: Counts `[6, 8, 4, 3, 1, 1, 0, 0, 0, 1]`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: a chart without a title, labels, and units is a puzzle. We make the same bar chart readable by a stranger."

---

## SEGMENT 3 — Formatting: Titles, Labels, Units, and Legends `(18 min)`

**Hook-in** `(30 sec)`

"The Segment 1 bar chart is correct but a stranger cannot read it: What is the number? Rupees or thousands? What do the colours mean? Formatting answers those questions."

**Concept** `(4 min)`

Analogy: A road sign. A sign with an arrow and no place name is useless; a sign needs a destination (title), a distance with units (axis labels), and, if there are several routes, a key (legend).

**A readable chart has a title, labelled axes that include units, readable category labels, and a legend whenever more than one series or colour is shown.**

Why it matters: A chart that needs a speaker to explain it is not finished.

**Implementation / Demonstration** `(8 min)`

```python
pivot = m.pivot_table(index="name", columns="status", values="amount", aggfunc="sum", fill_value=0)
print(pivot)

fig, ax = plt.subplots(figsize=(8, 4.5))
x = np.arange(len(pivot))
w = 0.4
ax.bar(x - w / 2, pivot["delivered"], width=w, label="Delivered")
ax.bar(x + w / 2, pivot["cancelled"], width=w, label="Cancelled")
ax.set_xticks(x)
ax.set_xticklabels(pivot.index, rotation=30, ha="right")
ax.set_title("Biryani House earns the most; Tandoor Tales loses the most to cancellations")
ax.set_xlabel("Restaurant")
ax.set_ylabel("Revenue (Rs)")
ax.legend(title="Order status")
plt.tight_layout()

print(ax.get_xlabel(), "|", ax.get_ylabel(), "|", [t.get_text() for t in ax.get_legend().get_texts()])
print(pivot.sum().to_dict())
plt.show()
```

Expected:
```
status         cancelled  delivered
name                               
Biryani House        660       4060
Chai Stop              0        600
Dosa Corner            0       1320
Pizza Point            0       2820
Tandoor Tales        980       2450
Unknown                0        750
Restaurant | Revenue (Rs) | ['Delivered', 'Cancelled']
{'cancelled': 1640, 'delivered': 12000}
(grouped bars: each restaurant has a blue Delivered bar and an orange Cancelled bar; the labels are slanted; the legend is titled "Order status")
```

Say: "Look at the checklist on the screen. Title: it states a finding, not a topic. X label: Restaurant. Y label: Revenue (Rs), the unit is in the label so nobody asks 'thousands?'. Rotated category labels so they do not overlap. A legend with a title, because the chart has two series. The pivot table is the data behind the chart: two bars per restaurant, 660 and 4060 for Biryani House, and zero cancelled for four restaurants. `tight_layout()` stops labels being cut off. Compare with the Segment 1 chart: same data, but now a stranger can read it without you."

Put this on a slide as a checklist:

- [ ] Title that states the finding
- [ ] X and Y axis labels
- [ ] Units in the labels (Rs, minutes, count)
- [ ] Readable category labels
- [ ] Legend with a title if more than one series
- [ ] Bars start at zero

**Key point**

**Every chart needs a title, axis labels with units, and a legend whenever it shows more than one series.**

**Room check** `(30 sec)`

> **Ask:** "The y-axis of a chart says only 'amount'. What is missing?"
>
> **Answer:** The unit (for example 'Revenue (Rs)'), so readers know what the numbers mean.

**Student try** `(3 min)`

Draw a bar chart of orders per `status` (`[22, 2]`), with a title, x and y labels including the unit "count of orders".

Success: Two bars (delivered 22, cancelled 2), with a title and both axis labels.

---

## SEGMENT 4 — Seaborn from a Tidy DataFrame `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 3 we built the grouped bars by hand: positions, widths, offsets. Seaborn does it in one line, if the table is in the right shape."

**Concept** `(4 min)`

Analogy: Matplotlib is cooking from raw ingredients; seaborn is a meal kit. The kit works only if the ingredients arrive in the expected packaging, and for seaborn the packaging is a long-format table: one row per observation, one column per variable.

**Seaborn draws statistical charts straight from a long-format DataFrame by mapping its columns to chart roles: `x`, `y`, and `hue` (the colour grouping).**

Why it matters: The same table can be re-plotted by changing which column maps to which role, with no manual positioning.

**Implementation / Demonstration** `(8 min)`

```python
wide = pivot.reset_index()
print(wide.shape, wide.columns.tolist())

long_ = wide.melt(id_vars="name", var_name="status", value_name="revenue")
print(long_.shape)
print(long_.head(4).values.tolist())

fig, ax = plt.subplots(figsize=(8, 4.5))
sns.barplot(data=long_, x="name", y="revenue", hue="status", ax=ax)
ax.set_title("Cancelled revenue is concentrated in two restaurants")
ax.set_xlabel("Restaurant")
ax.set_ylabel("Revenue (Rs)")
plt.xticks(rotation=30, ha="right")
plt.tight_layout()
plt.show()

fig, ax = plt.subplots()
sns.scatterplot(data=m, x="item_count", y="amount", hue="status", ax=ax)
print(len(ax.collections))
plt.show()

fig, ax = plt.subplots()
sns.countplot(data=m, x="status", ax=ax)
print([int(p.get_height()) for p in ax.patches])
plt.show()

fig, ax = plt.subplots()
sns.barplot(data=m, x="name", y="amount", estimator="sum", errorbar=None, ax=ax)
print([round(p.get_height()) for p in ax.patches])
plt.show()

fig, ax = plt.subplots()
sns.barplot(data=m, x="name", y="amount", ax=ax)
print([round(p.get_height()) for p in ax.patches][:3])
plt.show()

fig, ax = plt.subplots()
sns.boxplot(data=m, x="name", y="amount", ax=ax)
plt.show()
```

Expected:
```
(6, 3) ['name', 'cancelled', 'delivered']
(12, 3)
[['Biryani House', 'cancelled', 660], ['Chai Stop', 'cancelled', 0], ['Dosa Corner', 'cancelled', 0], ['Pizza Point', 'cancelled', 0]]
1
[22, 2]
[4720, 2820, 1320, 600, 3430, 750]
[944, 705, 264]
(grouped bar chart, then a scatter plot with orange and blue dots, a count bar chart, a sum bar chart, a mean bar chart, and a box plot per restaurant)
```

Say: "The pivot table in Segment 3 is wide: one column per status. Seaborn wants long: `melt` turns the two status columns into rows, so 6 restaurants times 2 statuses is 12 rows, each with a name, a status, and a revenue. Now the mapping is the entire chart specification: `x` is the restaurant, `y` is the revenue, `hue` is the status, and seaborn draws the grouped bars and the legend. The scatter plot maps `item_count` to x, `amount` to y, and `status` to colour: a quick way to see the cancelled orders sit at the high-amount end. `countplot` counts rows per category: 22 delivered, 2 cancelled. And a trap: `barplot` on the raw rows does not sum by default; it shows the mean, with an error bar. So, with `estimator='sum'` the bars are revenue (4720, 2820, and so on), but without it they are the average order amount (944, 705, 264). Same code shape, different meaning. The box plot is the picture of the IQR rule from the EDA session: the box is the middle half of the data, and dots beyond the whiskers are outliers."

**Key point**

**Seaborn maps DataFrame columns to roles (`x`, `y`, `hue`): keep the table long, and check what the default summary is.**

**Room check** `(30 sec)`

> **Ask:** "`sns.barplot(data=m, x='name', y='amount')` shows 944 for Biryani House. Is that the revenue or the average, and how do you get the sum?"
>
> **Answer:** It is the average order amount; use `estimator="sum"` for the revenue.

**Student try** `(3 min)`

Use seaborn to draw a bar plot of the mean `delivery_min` per restaurant `name`, with a title and axis labels (units in minutes).

Success: Chai Stop 20, Dosa Corner 28, Unknown 40, Biryani House about 42, Pizza Point 44, Tandoor Tales about 53.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the hardest part of charting is not code, it is choosing the right chart and saying what it shows."

---

## SEGMENT 5 — Choosing the Chart, and Titles That Tell the Story `(18 min)`

**Hook-in** `(30 sec)`

"We have bars, histograms, scatters, and box plots. Which one for which question? And once you have the chart, what should the title say?"

**Concept** `(4 min)`

Analogy: Choosing a tool from a toolbox. A hammer is not wrong for a screw, but it does the job badly. The question you are asking and the type of each variable decide which chart does the job well.

**Choose the chart from the comparison asked and the measurement type of each variable: category versus number gets a bar chart, one number's spread gets a histogram, two numbers get a scatter plot, a number over time gets a line chart, and a number across groups' spread gets a box plot.**

Why it matters: The wrong chart hides the answer, and a takeaway title tells the reader what to see before they look.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart TB
    A["What is the question?"] --> B["Compare categories"] --> B1["bar chart"]
    A --> C["Spread of one number"] --> C1["histogram"]
    A --> D["Two numbers related?"] --> D1["scatter plot"]
    A --> E["Change over time"] --> E1["line chart"]
```

> **Say while pointing:** "Start at the top with the question, then follow the arrow to the chart: categories get bars, spread gets a histogram, relationships get a scatter, time gets a line."

**Implementation / Demonstration** `(8 min)`

Use this decision table on screen:

| Question | Variables | Chart |
|---|---|---|
| Which restaurant earns the most? | category and number | Bar chart |
| How are order amounts spread out? | one number | Histogram |
| Do bigger baskets cost more? | number and number | Scatter plot |
| Which day had the most revenue? | date and number | Line chart |
| Do restaurants differ in order size spread? | category and number (spread) | Box plot |
| What share is cancelled? | two categories of a whole | Bar chart (avoid pie unless two or three slices) |

Then run the supporting numbers and one line chart:

```python
daily = m.groupby("order_date")["amount"].sum()
print(daily.round(0).to_dict())
print(daily.idxmax(), daily.max())

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(daily.index, daily.values, marker="o")
ax.set_title("Revenue peaked on 9 September, driven by one Rs 2,400 order")
ax.set_xlabel("Order date")
ax.set_ylabel("Revenue (Rs)")
plt.xticks(rotation=45, ha="right")
plt.tight_layout()
plt.show()

print(rev.iloc[0], round(rev.iloc[0] / rev.sum() * 100, 1))
print(round(rev.head(2).sum() / rev.sum() * 100, 1))
print(round(m[m["status"] == "cancelled"]["amount"].sum() / m["amount"].sum() * 100, 1))
print(m.groupby("name")["rating"].mean().round(2).to_dict())
print(m[["delivery_min", "rating"]].corr().round(2).iloc[0, 1])
```

Expected:
```
{'2026-09-01': 1060, '2026-09-02': 540, '2026-09-03': 1570, '2026-09-04': 1040, '2026-09-05': 1070, '2026-09-06': 1000, '2026-09-07': 1250, '2026-09-08': 1010, '2026-09-09': 2850, '2026-09-10': 760, '2026-09-11': 780, '2026-09-12': 710}
2026-09-09 2850
(a line chart with a spike on 9 September)
4720 34.6
59.8
12.0
{'Biryani House': 4.0, 'Chai Stop': 4.33, 'Dosa Corner': 4.8, 'Pizza Point': 3.33, 'Tandoor Tales': 3.0, 'Unknown': 4.0}
-0.81
```

Say: "Four different questions about the same orders table gave four chart types. For time, a line connects points in order, so the eye reads the trend, and the one spike on 9 September, 2850 rupees, is the 2400 order from the EDA session. Now titles. Compare two titles for the same chart. Subject title: 'Revenue by day'. Takeaway title: 'Revenue peaked on 9 September, driven by one Rs 2,400 order'. The second states what the viewer should see, with the number that proves it, so the reader gets the message even if they glance for two seconds. Draft takeaway titles from the numbers in the output: 'Two restaurants bring in 60% of revenue' (59.8%), 'Cancelled orders cost 12% of revenue', 'Slower deliveries get lower ratings (correlation -0.81)', 'Dosa Corner has the highest average rating (4.8), Tandoor Tales the lowest (3.0)'. A good takeaway title uses a verb, includes a number or comparison, and is true. A chart without an honest title is decoration."

**Key point**

**Pick the chart from the question and the variable types, and title it with the takeaway, not the topic.**

**Room check** `(30 sec)`

> **Ask:** "You want to show how revenue changed day by day. Which chart type?"
>
> **Answer:** A line chart, because the x-axis is ordered time.

**Student try** `(3 min)`

Name the chart type for each question, then write a takeaway title for the first one using a number from today's output: (a) share of revenue by restaurant, (b) distribution of delivery times, (c) item count versus amount.

Success: (a) bar chart, with a title such as "Biryani House alone brings in 35% of revenue"; (b) histogram; (c) scatter plot.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: A bar chart with an axis that does not start at zero

**Wrong:**
```python
ax.bar(rev.index, rev.values)
ax.set_ylim(500, 5000)
```

**Right:**
```python
ax.bar(rev.index, rev.values)   # baseline at zero
```

**Why it matters:** Cutting the axis makes Chai Stop's 600 look like nothing next to 4720.

### Mistake 2: A histogram with unequal bin widths

**Wrong:**
```python
ax.hist(m["amount"], bins=[0, 300, 600, 900, 1200, 2500])   # last bin is 1300 wide
```

**Right:**
```python
ax.hist(m["amount"], bins=range(0, 2600, 250))
```

**Why it matters:** The wide last bin collects orders from a much bigger range and looks misleadingly large.

### Mistake 3: A chart with no title, labels, or units

**Wrong:**
```python
ax.bar(rev.index, rev.values)
plt.show()
```

**Right:**
```python
ax.set_title("Biryani House brings in 35% of revenue")
ax.set_xlabel("Restaurant")
ax.set_ylabel("Revenue (Rs)")
```

**Why it matters:** A reader cannot tell what the bars measure or in which units.

### Mistake 4: Assuming seaborn's barplot sums

**Wrong:**
```python
sns.barplot(data=m, x="name", y="amount")   # shows the MEAN
```

**Right:**
```python
sns.barplot(data=m, x="name", y="amount", estimator="sum", errorbar=None)
```

**Why it matters:** The wrong chart shows 944 for Biryani House (the average) when the reader expects the revenue 4720.

### Mistake 5: A subject title instead of a takeaway

**Wrong:**
```python
ax.set_title("Revenue by day")
```

**Right:**
```python
ax.set_title("Revenue peaked on 9 September, driven by one Rs 2,400 order")
```

**Why it matters:** The subject title makes the reader find the message themselves, and many will not.

**Live room check:**

> **Ask:** "Your seaborn bar chart shows 944 for Biryani House, but your SQL total is 4720. Which parameter explains the gap?"
>
> **Answer:** `estimator`: seaborn's default is the mean, so you need `estimator="sum"` for totals.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Build a bar chart comparing a metric across categories | Group, sort, and draw one bar per category with `ax.bar`, starting at zero. |
| Build a histogram of a continuous variable, choosing a bin width | `ax.hist(values, bins=...)` with equal-width bins, checked against a second width. |
| Format a chart with a title, axis labels, units and a legend | `set_title`, `set_xlabel`, `set_ylabel` with units, and `legend` for several series. |
| Build a Seaborn plot from a long-format DataFrame, mapping columns to x, y and hue | `sns.barplot(data=long_df, x=..., y=..., hue=...)`, using `melt` to get long format. |
| Select a chart type for a stated question, justifying by the comparison asked for and each variable's measurement type | Category vs number is a bar; spread is a histogram; two numbers a scatter; time a line. |
| Write a chart title that states the takeaway rather than the chart's subject | A verb, a number or comparison, and a true statement. |

Quick fire (2 min, cold-call): "Which chart for a number over time? What does `hue` do? What is wrong with a title like 'Revenue by day'? What is seaborn barplot's default summary?"

**Path forward:**
Masterclass: From Tables to Relationships - The Mathematics of Data Organisation — You can now draw the data. The next master class explains what a plot really is, points on a plane, and the numbers behind it: slope, mean, median, and standard deviation.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Charts open in a separate window in some editors; in notebooks they appear inline. Tell students to use `plt.show()` at the end of each chart cell so figures do not pile up.
- The two takeaway titles are the heart of this session; ask students to draft one from each printed number before you reveal yours.
- Outputs describe figures in words, since they are images; the printed numbers above each description are what students should match.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `pip install pandas numpy matplotlib seaborn`
- [ ] `orders.csv` and `restaurants.csv` in the working folder

### Timing Contingencies

- Running short: Skip the horizontal bar chart, the box plot, and the 24-bin histogram.
- Running ahead: Add `sns.pairplot` of `item_count`, `amount`, and `delivery_min` as a preview of 7.1.

### Answer Key

- S1 Student try: `m.groupby("name")["amount"].mean().sort_values(ascending=False)` then `plt.bar(...)`.
- S2 Student try: `plt.hist(m["amount"], bins=range(0, 2600, 250))`; the counts are `[6, 8, 4, 3, 1, 1, 0, 0, 0, 1]`.
- S3 Student try: `counts = m["status"].value_counts(); plt.bar(counts.index, counts.values); plt.title("Only 2 of 24 orders were cancelled"); plt.xlabel("Order status"); plt.ylabel("Orders (count)")`.
- S4 Student try: `sns.barplot(data=m, x="name", y="delivery_min", errorbar=None)` with a title and labels (minutes).
- S5 Student try: (a) bar chart ("Biryani House alone brings in 35% of revenue"); (b) histogram; (c) scatter plot.

### Glossary

- **Figure / Axes:** The whole canvas and the plotting area inside it.
- **Bar chart:** One bar per category, length showing a value.
- **Histogram:** Counts of values per equal-width bin of a number.
- **Bin width:** The size of each histogram interval.
- **Long format:** A table with one row per observation and one column per variable.
- **hue:** The seaborn argument that colours points or bars by a column.
- **Takeaway title:** A title that states the finding the chart shows.
