# Instructor Reference: Session 13.2 — Visualising Data II: Seaborn for Relationships and Categories

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, Matplotlib, Seaborn | Prior: Visualising Data I: Matplotlib and Distributions | Next: Data Storytelling: Turning Charts into Business Insights | Visual load: High

**Goal:** Get students to use Seaborn to draw relationship plots (scatter, regression, pair plots, heatmaps) and category plots (count, bar, box), and to choose the chart that fits a question.

**Student profile:** Can draw and label line, bar, scatter, histogram, and box plots with Matplotlib, and can read a chart to state a conclusion with a number.

**Key outcome:** By the end, every student can take a question about a DataFrame, pick a Seaborn chart that fits it, draw it in one or two lines, and say what it shows.

| Block | Minutes |
|---|---|
| Segment 1 — Seaborn basics and relationship plots | 18 |
| Segment 2 — Correlation with scatter plots | 18 |
| Break 1 | 5 |
| Segment 3 — Pair plots and correlation heatmaps | 18 |
| Segment 4 — Comparing categories: count, bar, and box plots | 18 |
| Break 2 | 5 |
| Segment 5 — Choosing a chart that fits the question | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this at the top of a notebook. It is the same seeded 200-row restaurant table as 13.1 with two extra columns, `cuisine` and `delivery_time` (minutes), so numbers and charts match for every student. Needs Seaborn 0.13 or newer (`pip install seaborn`).

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

rng = np.random.default_rng(42)
n = 200
city = rng.choice(["Pune", "Delhi", "Mumbai", "Chennai"], size=n, p=[0.3, 0.3, 0.25, 0.15])
cost = np.clip(rng.lognormal(mean=6.2, sigma=0.55, size=n) // 50 * 50, 100, 3000).astype(int)
rating = np.clip(rng.normal(3.5, 0.5, size=n) + (cost - 500) / 3000, 2.0, 5.0).round(1)
votes = rng.lognormal(mean=5.5, sigma=1.0, size=n).astype(int) + 10
online = rng.choice(["Yes", "No"], size=n, p=[0.6, 0.4])
cuisine = rng.choice(["North Indian", "South Indian", "Chinese", "Fast Food"], size=n, p=[0.35, 0.25, 0.2, 0.2])
delivery = np.clip(rng.normal(35, 8, size=n) - (rating - 3.5) * 6, 15, 60).round(0).astype(int)

df = pd.DataFrame({
    "name": [f"Restaurant {i:03d}" for i in range(1, n + 1)],
    "city": city,
    "cuisine": cuisine,
    "rating": rating,
    "votes": votes,
    "cost_for_two": cost,
    "delivery_time": delivery,
    "online_order": online,
})

sns.set_theme(style="whitegrid")
pd.set_option("display.width", 200)
pd.set_option("display.max_columns", None)
print(df.shape)
print(df.head(3))
print(df[["rating", "votes", "cost_for_two", "delivery_time"]].describe().round(1))
```

Expected:
```
(200, 8)
             name     city       cuisine  rating  votes  cost_for_two  delivery_time online_order
0  Restaurant 001   Mumbai     Fast Food     3.9    155           700             45          Yes
1  Restaurant 002    Delhi  South Indian     3.6    561           350             42          Yes
2  Restaurant 003  Chennai       Chinese     3.7    321           450             32           No
       rating   votes  cost_for_two  delivery_time
count   200.0   200.0         200.0          200.0
mean      3.5   387.1         558.5           35.0
std       0.5   435.3         348.9            8.9
min       2.0    28.0         100.0           15.0
25%       3.1   118.5         300.0           29.0
50%       3.5   251.0         500.0           35.0
75%       3.8   468.0         662.5           41.0
max       4.8  3141.0        2400.0           56.0
```

---

## SEGMENT 1 — Seaborn Basics and Relationship Plots `(18 min)`

> Instructor note: Students drew scatter, bar, and box plots with Matplotlib in 13.1. Seaborn is built on Matplotlib, so the Figure and Axes ideas still hold. One line, no reteaching.

**Hook-in** `(30 sec)`

"In 13.1 a scatter plot of cost against rating took a handful of lines, and colouring the dots by city would take a loop. Today it is one argument."

**Concept** `(4 min)`

Analogy: Matplotlib is cooking from raw ingredients, where you chop, season, and plate each step. Seaborn is a meal kit: the pieces are prepared, and you say which dish you want and which columns go where.

**Seaborn is a plotting library built on Matplotlib that draws a statistical chart straight from a DataFrame: you pass `data=`, name the columns for `x`, `y`, and optional `hue` (colour) or `size`, and it handles grouping, colours, and legends.**

Why it matters: You describe the question in column names, and the chart code stays short and readable.

**Implementation / Demonstration** `(8 min)`

```python
ax = sns.scatterplot(data=df, x="cost_for_two", y="rating")
ax.set_title("Cost for Two vs Rating")
plt.show()
print(type(ax).__name__)
print(ax.get_xlabel(), "|", ax.get_ylabel())
print(len(ax.collections[0].get_offsets()))
```

Expected:
```
Chart: a scatter plot titled 'Cost for Two vs Rating' on a light grid background, x 'cost_for_two', y 'rating', 200 blue dots spread from 100 to 2400 on x and 2.0 to 4.8 on y, drifting loosely upward.
Axes
cost_for_two | rating
200
```

Say: "Three things to notice. `data=df` plus column names as text, no `df['col']` repeated. Axis labels are filled in for us from the column names. And what comes back is a normal Matplotlib `Axes`, so everything from 13.1, `set_title`, `set_xlabel`, works as before. `set_theme` gave the light grid background."

Now add colour and size as extra columns.

```python
fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
sns.scatterplot(data=df, x="cost_for_two", y="rating", hue="online_order", ax=axes[0])
axes[0].set_title("Colour shows online ordering")
sns.scatterplot(data=df, x="cost_for_two", y="rating", hue="city", size="votes", alpha=0.7, ax=axes[1])
axes[1].set_title("Colour = city, size = votes")
fig.tight_layout()
plt.show()
print(df.groupby("online_order")[["cost_for_two", "rating"]].mean().round(2))
```

Expected:
```
Chart: two panels. Left 'Colour shows online ordering': the same cloud with blue (No) and orange (Yes) dots thoroughly mixed, plus a legend. Right 'Colour = city, size = votes': dots in four colours (Chennai, Delhi, Mumbai, Pune) with bigger and smaller sizes, and a busy legend.
              cost_for_two  rating
online_order                      
No                  573.12    3.48
Yes                 548.75    3.49
```

Say: "`hue` colours the dots by a column, `size` scales them by a number. Left: the two colours are mixed together, and the means below confirm it: 3.48 and 3.49, online ordering does not change the rating. Right: four cities and the votes in one chart, but it is getting busy. That is the limit: two extra columns is usually enough."

Relationships over an ordered x, such as time, use `lineplot`.

```python
monthly = pd.DataFrame({
    "month": list(range(1, 7)) * 2,
    "channel": ["App"] * 6 + ["Web"] * 6,
    "orders": [800, 880, 910, 1020, 1190, 1150, 400, 470, 370, 480, 530, 500],
})
ax = sns.lineplot(data=monthly, x="month", y="orders", hue="channel", marker="o")
ax.set_title("Monthly Orders by Channel")
plt.show()
print(monthly.groupby("channel")["orders"].sum().to_dict())
```

Expected:
```
Chart: a line chart 'Monthly Orders by Channel', x 'month' (1 to 6), y 'orders', circle markers, two lines with a legend. App (blue) goes 800, 880, 910, 1020, 1190, 1150; Web (orange) goes 400, 470, 370, 480, 530, 500.
{'App': 5950, 'Web': 2750}
```

Say: "`lineplot` with `hue` draws one line per channel. The App line climbs from 800 to a peak of 1190 in month 5; the Web line stays between 370 and 530. Totals are 5950 and 2750."

**Key point**

**Seaborn turns a question about columns into a chart: `data=`, `x=`, `y=`, and `hue=` for a third column.**

**Room check** `(30 sec)`

> **Ask:** "What does `hue='city'` do in `sns.scatterplot`?"
>
> **Answer:** It colours the dots by city and adds a legend, with no loop needed.

**Student try** `(3 min)`

Draw a scatter plot of `votes` (x) against `rating` (y), coloured by `city`, with a title.

Success: 200 dots in four colours, with a legend and a title; the dots cluster below about 1,000 votes.

---

## SEGMENT 2 — Correlation with Scatter Plots `(18 min)`

**Hook-in** `(30 sec)`

"Last segment's scatter showed a loose upward drift. 'Loose' is a feeling. Today we put a number on it and draw the trend line."

**Concept** `(4 min)`

Analogy: Two friends walking together: when one speeds up, the other tends to as well. The correlation is how closely they move together, from perfectly in step to completely unrelated.

**Correlation is a number between -1 and 1 that measures how closely two numeric columns move together in a straight line: near 1 means they rise together, near -1 means one rises as the other falls, and near 0 means no straight-line link.**

Why it matters: A scatter plot shows a relationship, and the correlation measures its strength, so you can stop arguing about whether the cloud "looks" related.

**Implementation / Demonstration** `(8 min)`

```python
corr_cr = df["cost_for_two"].corr(df["rating"])
print("cost vs rating:", round(corr_cr, 2))
print("votes vs rating:", round(df["votes"].corr(df["rating"]), 2))
print("delivery vs rating:", round(df["delivery_time"].corr(df["rating"]), 2))

fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
sns.regplot(data=df, x="cost_for_two", y="rating", scatter_kws={"alpha": 0.5}, line_kws={"color": "red"}, ax=axes[0])
axes[0].set_title(f"Cost vs Rating (r = {corr_cr:.2f})")
sns.regplot(data=df, x="delivery_time", y="rating", scatter_kws={"alpha": 0.5}, line_kws={"color": "red"}, ax=axes[1])
axes[1].set_title(f"Delivery Time vs Rating (r = {df['delivery_time'].corr(df['rating']):.2f})")
fig.tight_layout()
plt.show()
```

Expected:
```
Chart: two panels with scatter dots, a red fitted line, and a pale shaded band. Left 'Cost vs Rating (r = 0.29)': the line slopes gently up. Right 'Delivery Time vs Rating (r = -0.30)': the line slopes gently down (delivery_time 15 to 56 minutes on x).
cost vs rating: 0.29
votes vs rating: 0.1
delivery vs rating: -0.3
```

Say: "`regplot` is a scatter plus a fitted straight line, with a shaded band showing uncertainty. Left: cost and rating, r = 0.29, an upward line: pricier places rate slightly higher. Right: delivery time and rating, r = -0.30, a downward line: slower delivery goes with lower ratings. The two are about equally strong, in opposite directions. Both are weak, since the dots are scattered widely around the line. As a rough guide: under 0.3 weak, 0.3 to 0.7 moderate, above 0.7 strong."

```python
slope, intercept = np.polyfit(df["cost_for_two"], df["rating"], 1)
print("slope per Rs 100:", round(slope * 100, 3))
print("cost_for_two skew:", round(df["cost_for_two"].skew(), 2))
log_cost = np.log10(df["cost_for_two"])
print("corr with log cost:", round(log_cost.corr(df["rating"]), 2))
ax = sns.scatterplot(data=df, x="votes", y="rating", alpha=0.6)
ax.set_xscale("log")
ax.set_title("Votes (log scale) vs Rating")
plt.show()
print("votes vs rating, log votes:", round(np.log10(df["votes"]).corr(df["rating"]), 2))
```

Expected:
```
Chart: a scatter titled 'Votes (log scale) vs Rating': x axis log scale from about 10^1 to 10^3.5, 200 see-through dots forming a loose horizontal band around rating 3.5, with no visible slope.
slope per Rs 100: 0.044
cost_for_two skew: 1.82
corr with log cost: 0.24
votes vs rating, log votes: 0.08
```

Say: "The slope says each Rs 100 extra goes with about 0.044 more rating, so Rs 1,000 more is about 0.44. Cost is right-skewed (1.82), so we also try log cost: its correlation with rating is 0.24, similar to 0.29, which shows the link is not driven only by a few expensive places. `set_xscale('log')` on votes spreads the crowded dots out, and the correlation stays low, 0.08. Correlation says two columns move together. It never says one causes the other."

**Key point**

**A scatter plot shows a relationship and the correlation `r` measures it, but a link between two columns is not proof that one causes the other.**

**Room check** `(30 sec)`

> **Ask:** "Delivery time and rating have r = -0.30. In plain words, what does the minus sign mean?"
>
> **Answer:** As delivery time goes up, rating tends to go down.

**Student try** `(3 min)`

Print the correlation between `votes` and `delivery_time`, then draw a `regplot` of them.

Success: The printed value is `0.04` and the fitted line is almost flat.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: we have compared two columns at a time. What if we want every pair of columns in one go? That is the pair plot and the heatmap."

---

## SEGMENT 3 — Pair Plots and Correlation Heatmaps `(18 min)`

**Hook-in** `(30 sec)`

"Four numeric columns means six pairs. Before the break we plotted two pairs by hand. Nobody wants to write six chart cells."

**Concept** `(4 min)`

Analogy: A school gives each parent a full progress sheet: every subject against every other, in a single grid. A pair plot and a heatmap are that grid for your columns: one shows the dots, the other shows only the numbers as colours.

**A pair plot draws a scatter plot for every pair of numeric columns in a grid, with a histogram of each column on the diagonal, and a correlation heatmap colours the table of correlations so strong links stand out.**

Why it matters: Before modelling or reporting, you want to find which columns relate, and these two charts do that in one call.

**Implementation / Demonstration** `(8 min)`

```python
num_cols = ["cost_for_two", "rating", "votes", "delivery_time"]
corr = df[num_cols].corr().round(2)
print(corr)

ax = sns.heatmap(corr, annot=True, cmap="coolwarm", vmin=-1, vmax=1)
ax.set_title("Correlation Between Numeric Columns")
plt.show()
```

Expected:
```
Chart: a 4 by 4 annotated heatmap titled 'Correlation Between Numeric Columns', colour bar from -1 (blue) to 1 (red). The diagonal is dark red (1.00); the two visible off-diagonal tints are rating with cost_for_two (pale red, 0.29) and rating with delivery_time (pale blue, -0.30); everything else is almost white.
               cost_for_two  rating  votes  delivery_time
cost_for_two           1.00    0.29  -0.05          -0.02
rating                 0.29    1.00   0.10          -0.30
votes                 -0.05    0.10   1.00           0.04
delivery_time         -0.02   -0.30   0.04           1.00
```

Say: "The table is symmetric, and the diagonal is always 1, a column with itself. Scan the off-diagonals for the biggest numbers: rating with cost is 0.29 and rating with delivery time is -0.30. Everything else is near zero. In the heatmap, red means positive, blue means negative, white is zero. `vmin=-1, vmax=1` fixes the colour scale so a pale colour really means weak."

```python
g = sns.pairplot(df[num_cols])
g.figure.suptitle("Pair Plot of Numeric Columns", y=1.02)
plt.show()
print(type(g).__name__, g.axes.shape)
```

Expected:
```
Chart: a 4 by 4 grid titled 'Pair Plot of Numeric Columns' (cost_for_two, rating, votes, delivery_time). Diagonal: histograms of each column (cost and votes right-skewed, rating and delivery time bell-shaped). Off-diagonal: scatter panels, with a slight tilt only in the rating panels.
PairGrid (4, 4)
```

Say: "The grid is 4 by 4: 16 panels. Each off-diagonal panel is a scatter, and the diagonal panels show each column's histogram, which gives us the 13.1 distribution view again, for free. Cost and votes both have long right tails. Look for the two panels that show a visible tilt: rating against cost and rating against delivery time."

Add a category with `hue`, and drop the duplicate half with `corner=True`.

```python
g = sns.pairplot(df[num_cols + ["online_order"]], hue="online_order", corner=True)
plt.show()
print(g.axes.shape, g.axes[0, 0] is not None, g.axes[0, 1] is None)
```

Expected:
```
Chart: a 4 by 4 pair plot showing only the lower triangle plus the diagonal; dots and diagonal curves coloured by online_order (two colours, overlapping heavily); a legend for 'online_order'.
(4, 4) True True
```

Say: "`hue` colours every panel by online order, and the diagonal changes to overlaid curves. `corner=True` keeps only the lower triangle because the top triangle repeats the same information. The two colours overlap everywhere, which matches the fact that online ordering does not change ratings. Pair plots get slow with many columns, so choose four to six."

**Key point**

**Use a heatmap to scan correlation numbers and a pair plot to see the shapes behind them; use both before choosing which relationship to look at closely.**

**Room check** `(30 sec)`

> **Ask:** "Why is the diagonal of the correlation table always 1.00?"
>
> **Answer:** Each column is perfectly correlated with itself.

**Student try** `(3 min)`

Draw a pair plot of just `rating` and `delivery_time`, coloured by `city`.

Success: A 2 by 2 grid with two histogram or curve panels on the diagonal, two scatter panels, and four colours.

---

## SEGMENT 4 — Comparing Categories: Count, Bar, and Box Plots `(18 min)`

**Hook-in** `(30 sec)`

"So far both axes were numbers. Now the question changes: how many restaurants per cuisine? Is the rating different by cuisine?"

**Concept** `(4 min)`

Analogy: A shop owner has two questions about the shelves. One: how many items are on each shelf? That is a count. Two: how much does an average item on each shelf cost? That is a summary per shelf.

**A count plot counts the rows in each category, a bar plot shows a summary such as the mean of a number for each category, and a box plot shows the full spread of a number for each category.**

Why it matters: Business questions compare groups: which cuisine, which city, which channel. These three plots cover most of them.

**Implementation / Demonstration** `(8 min)`

```python
print(df["cuisine"].value_counts())
ax = sns.countplot(data=df, x="cuisine", order=df["cuisine"].value_counts().index)
ax.set_title("Restaurants per Cuisine")
ax.set_ylabel("Number of restaurants")
plt.show()
print(df["city"].value_counts().to_dict())
```

Expected:
```
Chart: a bar chart titled 'Restaurants per Cuisine', y 'Number of restaurants', bars in the order North Indian (68), South Indian (46), Chinese (44), Fast Food (42).
cuisine
North Indian    68
South Indian    46
Chinese         44
Fast Food       42
Name: count, dtype: int64
{'Delhi': 63, 'Pune': 60, 'Mumbai': 52, 'Chennai': 25}
```

Say: "`countplot` needs only `x`: Seaborn does the counting. `order=` sorts the bars by size so the chart reads from biggest to smallest. North Indian leads with 68 restaurants."

```python
print(df.groupby("cuisine")["rating"].mean().round(2).sort_values(ascending=False))
fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
sns.barplot(data=df, x="cuisine", y="rating", order=df.groupby("cuisine")["rating"].mean().sort_values(ascending=False).index, errorbar="sd", ax=axes[0])
axes[0].set_title("Average Rating by Cuisine (bars = mean, lines = 1 SD)")
sns.barplot(data=df, x="city", y="cost_for_two", hue="online_order", estimator="median", errorbar=None, ax=axes[1])
axes[1].set_title("Median Cost for Two by City and Online Order")
fig.tight_layout()
plt.show()
print(df.groupby(["city", "online_order"])["cost_for_two"].median().unstack())
```

Expected:
```
Chart: two panels. Left 'Average Rating by Cuisine (bars = mean, lines = 1 SD)': bars in the order Fast Food (3.57), South Indian (3.49), North Indian (3.47), Chinese (3.42), each with a black line about 0.5 above and below. Right 'Median Cost for Two by City and Online Order': for each of Chennai, Delhi, Mumbai, Pune a pair of bars (No, Yes) with heights from the table.
cuisine
Fast Food       3.57
South Indian    3.49
North Indian    3.47
Chinese         3.42
Name: rating, dtype: float64
online_order     No    Yes
city                      
Chennai       550.0  550.0
Delhi         500.0  450.0
Mumbai        550.0  450.0
Pune          400.0  500.0
```

Say: "`barplot` takes a numeric `y` and by default plots the mean per category. Left: means run from 3.57 for Fast Food down to 3.42 for Chinese. The thin black lines are one standard deviation, about 0.5, and they overlap everywhere. So the cuisines do not clearly differ. Right: `estimator='median'` and `hue` give grouped bars for city and online order. Pune is the only city where online restaurants cost more in the middle (500 against 400). Always check the spread before claiming a difference."

```python
fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
sns.boxplot(data=df, x="cuisine", y="cost_for_two", ax=axes[0])
axes[0].set_title("Cost for Two by Cuisine")
sns.violinplot(data=df, x="online_order", y="rating", ax=axes[1])
axes[1].set_title("Rating by Online Order")
fig.tight_layout()
plt.show()
print(df.groupby("cuisine")["cost_for_two"].median())
```

Expected:
```
Chart: two panels. Left 'Cost for Two by Cuisine': four boxes with medians near 425 to 525 and several dots above each. Right 'Rating by Online Order': two similar violins, both widest near 3.5.
cuisine
Chinese         500.0
Fast Food       525.0
North Indian    500.0
South Indian    425.0
Name: cost_for_two, dtype: float64
```

Say: "The boxplot shows what the bar hides: the spread and the outliers. The South Indian median, 425, is the lowest, and the costs have a long right tail of expensive places. The violin on the right is a smoothed histogram turned on its side: both violins are wide near 3.5 and look alike, so again no real difference by online order."

**Key point**

**Count plot for how many, bar plot for a summary per category, box plot for the spread per category: and always look at the spread before claiming that categories differ.**

**Room check** `(30 sec)`

> **Ask:** "What is the difference between `countplot(x='city')` and `barplot(x='city', y='rating')`?"
>
> **Answer:** `countplot` counts restaurants per city; `barplot` plots the mean rating per city.

**Student try** `(3 min)`

Draw a `countplot` of `city` ordered from most to fewest restaurants, with the title `Restaurants per City`, and print the counts.

Success: Bars in the order Delhi (63), Pune (60), Mumbai (52), Chennai (25).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: you now have about ten chart types. The real skill is picking the right one before you type anything."

---

## SEGMENT 5 — Choosing a Chart That Fits the Question `(18 min)`

**Hook-in** `(30 sec)`

"Every plot this session started with a question in plain words. That was deliberate. Chart choice starts with the question, not with the library."

**Concept** `(4 min)`

Analogy: Choosing a vehicle: a bicycle for a short trip, a bus for many people, a truck for goods. Each is fine for its job and silly for another.

**To choose a chart, name the question type first (count, comparison, distribution, relationship, or trend over time), then match it to the plot: count plot, bar plot, histogram or box plot, scatter or heatmap, or line plot.**

Why it matters: The wrong chart can hide the answer or mislead the reader, and picking the right one is faster than trying them all.

**Implementation / Demonstration** `(8 min)`

```python
questions = pd.DataFrame({
    "Question": [
        "How many restaurants per cuisine?",
        "Do pricier restaurants rate higher?",
        "How is cost spread out?",
        "Which columns move together?",
        "Is mean rating different by city?",
        "Does the monthly trend go up?",
    ],
    "Chart": ["countplot", "scatterplot", "histplot or boxplot", "heatmap or pairplot", "barplot", "lineplot"],
})
print(questions.to_string(index=False))
```

Expected:
```
                           Question               Chart
  How many restaurants per cuisine?           countplot
Do pricier restaurants rate higher?         scatterplot
            How is cost spread out? histplot or boxplot
       Which columns move together? heatmap or pairplot
  Is mean rating different by city?             barplot
      Does the monthly trend go up?            lineplot
```

Say: "Keep this table beside you. Notice that each question names the chart. For two numeric columns it is a scatter, for one numeric column it is a histogram or box, for a number split by category it is a bar or box, and for time it is a line. When you are unsure, ask: how many columns, and are they numbers or categories?"

Now apply it: three questions, three charts, one figure.

```python
fig, axes = plt.subplots(1, 3, figsize=(15, 4))
sns.histplot(data=df, x="cost_for_two", bins=20, ax=axes[0])
axes[0].set_title("How is cost spread out?")
sns.scatterplot(data=df, x="cost_for_two", y="rating", ax=axes[1])
axes[1].set_title("Do pricier places rate higher?")
sns.barplot(data=df, x="city", y="rating", errorbar=None, ax=axes[2])
axes[2].set_title("Mean rating by city")
fig.tight_layout()
plt.show()
print(df.groupby("city")["rating"].mean().round(2).to_dict())
print(round(df["cost_for_two"].corr(df["rating"]), 2), df["cost_for_two"].median())
```

Expected:
```
Chart: three panels. Left 'How is cost spread out?': a right-skewed histogram of cost_for_two. Middle 'Do pricier places rate higher?': a scatter with a loose upward drift. Right 'Mean rating by city': four nearly equal bars (Chennai 3.47, Delhi 3.54, Mumbai 3.55, Pune 3.39).
{'Chennai': 3.47, 'Delhi': 3.54, 'Mumbai': 3.55, 'Pune': 3.39}
0.29 500.0
```

Say: "Left: the cost histogram answers the spread question: right-skewed, with the median at 500. Middle: the scatter answers the relationship question, r = 0.29. Right: the bar plot answers the comparison question, and the city means, 3.39 to 3.55, are close. Three questions, three different charts. The same data, drawn as the wrong chart, would have hidden each answer."

**Key point**

**Pick the chart from the question: how many columns, numbers or categories, and are you counting, comparing, spreading, relating, or tracking over time.**

**Room check** `(30 sec)`

> **Ask:** "A manager asks: has the daily order count gone up over the last 30 days? Which chart?"
>
> **Answer:** A line plot, because it is a number over ordered time.

**Student try** `(3 min)`

Choose and draw a chart for each question, one line of code each: (a) how is `delivery_time` distributed? (b) is median `cost_for_two` different by `cuisine`?

Success: (a) a histogram or box plot of `delivery_time`, centred near 35; (b) a box plot (or a bar plot with `estimator="median"`) with four cuisines.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Reading a bar plot of means as proof of difference

**Wrong:**
```python
# "Fast Food averages 3.57 and Chinese 3.42, so Fast Food is clearly better."
```

**Right:**
```python
g = df.groupby("cuisine")["rating"].agg(["mean", "std"]).round(2)
print(g)
print("gap between best and worst mean:", round(g["mean"].max() - g["mean"].min(), 2))
```

Expected:
```
              mean   std
cuisine                 
Chinese       3.42  0.54
Fast Food     3.57  0.58
North Indian  3.47  0.50
South Indian  3.49  0.53
gap between best and worst mean: 0.15
```

**Why it matters:** A gap of 0.15 with spreads of about 0.5 is too small to call a difference; the bar hides the spread.

### Mistake 2: Using `countplot` on a continuous number

**Wrong:**
```python
sns.countplot(data=df, x="rating")   # one bar per distinct value
```

**Right:**
```python
print(df["rating"].nunique())
sns.histplot(data=df, x="rating", bins=10)
```

Expected:
```
28
```

**Why it matters:** `countplot` makes one bar for each of the 28 distinct ratings, a cluttered chart; a histogram groups the values into bins and shows the shape.

### Mistake 3: A column name typo

**Wrong:**
```python
sns.scatterplot(data=df, x="cost", y="rating")
```

**Right:**
```python
sns.scatterplot(data=df, x="cost_for_two", y="rating")
```

Expected (for the wrong version):
```
ValueError - Could not interpret value `cost` for `x`. An entry with this name does not appear in `data`.
```

**Why it matters:** With `data=`, names are text; print `df.columns` to copy the exact name.

### Mistake 4: Correlating or plotting text columns

**Wrong:**
```python
df.corr()
```

**Right:**
```python
print(df[["rating", "cost_for_two"]].corr().round(2))
```

Expected (for the wrong version, the error; then the right output):
```
ValueError - could not convert string to float: 'Restaurant 001'
              rating  cost_for_two
rating          1.00          0.29
cost_for_two    0.29          1.00
```

**Why it matters:** Correlation needs numbers; pick the numeric columns first, the same habit as with `groupby` in Module 2.

### Mistake 5: Treating correlation as cause

**Wrong:**
```python
# "Cost and rating have r = 0.29, so raising our prices will raise our ratings."
```

**Right:**
```python
# "Pricier restaurants tend to be rated a little higher (r = 0.29), but this alone does not show that price causes it."
```

**Why it matters:** A link can come from a hidden third factor, such as restaurant quality, so acting on it as a cause can waste money.

**Live room check:**

> **Ask:** "Delivery time and rating have r = -0.30. A manager says: 'Let's cut delivery time to 20 minutes and ratings will go up.' What do you say?"
>
> **Answer:** The data shows a weak link, not a cause; test the change on a small group before promising a rating rise.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Use Seaborn for relationship and category plots | Pass `data=`, `x=`, `y=`, and `hue=`; `scatterplot` and `lineplot` for relationships, `countplot`, `barplot`, and `boxplot` for categories. |
| Plot correlations with scatter and pair plots | `regplot` adds a trend line, `df.corr()` gives the number, `pairplot` draws every pair, and `heatmap` colours the correlation table. |
| Compare categories with bar and count plots | `countplot` counts rows per category; `barplot` shows a mean or median per category; add a box plot to see the spread. |
| Choose a chart that fits the question | Name the question type first (count, comparison, spread, relationship, trend), then match the chart. |

Quick fire (2 min, cold-call): "What does `hue` do? What does r = -0.30 mean? Which plot counts rows per category? Which chart for a trend over time? Does correlation prove cause?"

**Path forward:**
Data Storytelling: Turning Charts into Business Insights — You can now draw the right chart for a question and read what it shows. Next, you turn a chart into a clear insight for a stakeholder: structure a short visual story, avoid misleading or cluttered visuals, and finish with a recommendation.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Keep the question first, chart second rhythm all session: say the question aloud before typing any plot code.
- Stress that Seaborn returns Matplotlib objects, so `ax.set_title` and `plt.show()` from 13.1 still apply.
- The correlation thresholds (0.3 and 0.7) are rules of thumb, not laws; say so.
- Outputs were generated with Python 3.14, Pandas 3.1, NumPy 2.5, Matplotlib 3.11, and Seaborn 0.13. Printed numbers match for every student; chart colours and spacing may differ slightly by version.
- Common question: "`plt.scatter` or `sns.scatterplot`?" Both work. Seaborn is shorter when you need colours by a column.
- Common question: "Why is the pair plot slow?" Each panel is a separate plot. Use fewer columns.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas matplotlib seaborn` (Seaborn 0.13 or newer)
- [ ] The setup block pasted at the top of the notebook and run once
- [ ] Screen share ready with the notebook zoomed in so chart text is readable
- [ ] Students reminded that `errorbar=` replaces the older `ci=` argument

### Timing Contingencies

- Running short: Skip `lineplot`, the log-scale scatter, and the violin plot.
- Running ahead: Show `sns.jointplot(data=df, x="cost_for_two", y="rating")`, `sns.relplot` with `col="city"`, and `sns.stripplot` over a box plot.

### Answer Key

- S1 Room check: colours dots by city and adds a legend.
- S1 Student try: `sns.scatterplot(data=df, x="votes", y="rating", hue="city")` then `plt.title(...)` or `ax.set_title(...)`.
- S2 Student try: `print(round(df["votes"].corr(df["delivery_time"]), 2))` gives `0.04`; `sns.regplot(data=df, x="votes", y="delivery_time")`.
- S3 Student try: `sns.pairplot(df[["rating", "delivery_time", "city"]], hue="city")`.
- S4 Student try: `sns.countplot(data=df, x="city", order=df["city"].value_counts().index)`; `print(df["city"].value_counts().to_dict())` gives `{'Delhi': 63, 'Pune': 60, 'Mumbai': 52, 'Chennai': 25}`.
- S5 Student try: (a) `sns.histplot(data=df, x="delivery_time")`; (b) `sns.boxplot(data=df, x="cuisine", y="cost_for_two")`. The medians are Chinese 500, Fast Food 525, North Indian 500, South Indian 425.
- Common Mistakes live check: the data shows a weak link (r = -0.30), not a cause; run a small trial first.

### Glossary

- **Seaborn:** A plotting library built on Matplotlib for statistical charts from DataFrames.
- **hue:** An argument that colours marks by a column.
- **Correlation (r):** A number from -1 to 1 for how closely two numeric columns move together in a straight line.
- **Regression line:** A fitted straight line showing the trend in a scatter plot.
- **Pair plot:** A grid of scatter plots for every pair of numeric columns.
- **Heatmap:** A table drawn as colours.
- **Count plot:** Bars showing the number of rows per category.
- **Bar plot:** Bars showing a summary (mean by default) of a number per category.
- **Violin plot:** A smoothed, mirrored histogram per category.
- **Standard deviation (SD):** A measure of how spread out the values are around the mean.
