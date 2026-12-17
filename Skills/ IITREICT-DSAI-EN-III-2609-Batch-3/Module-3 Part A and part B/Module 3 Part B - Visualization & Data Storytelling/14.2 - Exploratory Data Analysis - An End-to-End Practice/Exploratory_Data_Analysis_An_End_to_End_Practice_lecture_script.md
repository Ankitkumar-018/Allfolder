# Instructor Reference: Session 14.2 — Exploratory Data Analysis: An End-to-End Practice

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, NumPy, Matplotlib, Seaborn | Prior: Data Storytelling: Turning Charts into Business Insights | Next: Math Foundations for Data Science | Visual load: High

**Goal:** Get students to run one complete exploratory data analysis, from raw file to a short data story, cleaning, exploring, aggregating, and visualising in a single workflow.

**Student profile:** Has learned loading, cleaning, grouping, and charting as separate skills, but has never chained them on one messy dataset or decided what to do with the findings.

**Key outcome:** By the end, every student has a cleaned dataset, a summary table, four charts, a list of patterns and open questions, and a short data story they can say aloud.

| Block | Minutes |
|---|---|
| Segment 1 — Framing the Question and a First Look | 18 |
| Segment 2 — Cleaning: Duplicates, Outliers, and Missing Values | 18 |
| Break 1 | 5 |
| Segment 3 — Exploring and Aggregating | 18 |
| Segment 4 — Visualising the Patterns | 18 |
| Break 2 | 5 |
| Segment 5 — Patterns, Questions, and the Data Story | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Run this once at the top of the notebook. It generates a seeded restaurant dataset of 300 restaurants and saves it as `restaurants_eda.csv`. Planted on purpose: missing values, inconsistent city labels, one impossible cost, and six duplicate rows (306 rows in the file). Everyone gets identical data.

```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

rng = np.random.default_rng(42)
n = 300
cities = rng.choice(["Mumbai", "Delhi", "Pune", "Chennai"], size=n, p=[0.3, 0.3, 0.2, 0.2])
cuisines = rng.choice(["North Indian", "South Indian", "Chinese", "Fast Food", "Cafe"],
                      size=n, p=[0.3, 0.2, 0.2, 0.2, 0.1])
online = rng.choice(["Yes", "No"], size=n, p=[0.6, 0.4])
base_cost = {"Mumbai": 700, "Delhi": 550, "Pune": 450, "Chennai": 400}
cost = np.array([base_cost[c] for c in cities]) * rng.lognormal(0, 0.3, n)
cost = (np.round(cost / 50) * 50).astype(int)
rating = 3.6 + 0.35 * (online == "Yes") + 0.0003 * cost + rng.normal(0, 0.3, n)
rating = np.clip(np.round(rating, 1), 2.0, 5.0)
votes = (rng.lognormal(5, 0.9, n) * (rating - 2)).astype(int) + 10
delivery = np.where(cities == "Delhi", 42, 32) + rng.normal(0, 5, n)
delivery = np.round(delivery).astype(int)

df = pd.DataFrame({
    "restaurant_id": np.arange(1, n + 1),
    "city": cities,
    "cuisine": cuisines,
    "rating": rating,
    "votes": votes,
    "cost_for_two": cost,
    "online_order": online,
    "delivery_min": delivery,
})

# Planted problems: missing values, messy city labels, an outlier, duplicates
df.loc[rng.choice(n, 15, replace=False), "rating"] = np.nan
df.loc[rng.choice(n, 8, replace=False), "cost_for_two"] = np.nan
df.loc[rng.choice(n, 10, replace=False), "delivery_min"] = np.nan
df.loc[[11, 57, 130], "city"] = ["pune", "PUNE ", "mumbai"]
df.loc[200, "cost_for_two"] = 45000
df = pd.concat([df, df.iloc[[5, 40, 90, 150, 250, 280]]], ignore_index=True)
df.to_csv("restaurants_eda.csv", index=False)
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Framing the Question and a First Look `(18 min)`

> Instructor note: Students loaded and inspected data in 6.1 and told a story with charts in 14.1. Name both. Today they do the middle part themselves.

**Hook-in** `(30 sec)`

"Last session I handed you a clean table and you told a story from it. Real life gives you a messy file and no story. Today you do everything in between."

**Concept** `(4 min)`

Analogy: A detective arriving at a scene does not start with a theory. They walk around, note what is there, what is missing, and what looks odd, and only then decide what to investigate. EDA is that first walk-around.

**Exploratory Data Analysis (EDA) is the practice of looking at a dataset through summaries and charts to understand its shape, quality, and patterns before drawing conclusions, and it follows a repeatable workflow: frame, look, clean, explore, visualise, summarise.**

Why it matters: Every model and every dashboard later in this course depends on data you have checked, and EDA is how you check it.

**Implementation / Demonstration** `(8 min)`

We state the business question first, then take the first look: size, sample, types, summary statistics, missing values, duplicates, and category labels.

```python
df = pd.read_csv("restaurants_eda.csv")
print(df.shape)
print(df.head())
df.info()
print(df.describe().round(2))
print(df.isna().sum().to_dict())
print("duplicate rows:", df.duplicated().sum())
print(df["city"].value_counts().to_dict())
```

Expected:
```
(306, 8)
   restaurant_id     city       cuisine  rating  votes  cost_for_two online_order  delivery_min
0              1     Pune     Fast Food     3.9     88         400.0          Yes          27.0
1              2    Delhi  North Indian     3.7     61         550.0           No          56.0
2              3  Chennai       Chinese     3.4    239         450.0           No          30.0
3              4     Pune       Chinese     3.1    459         350.0           No          32.0
4              5   Mumbai     Fast Food     3.8    273         850.0           No          26.0
<class 'pandas.DataFrame'>
RangeIndex: 306 entries, 0 to 305
Data columns (total 8 columns):
 #   Column         Non-Null Count  Dtype  
---  ------         --------------  -----  
 0   restaurant_id  306 non-null    int64  
 1   city           306 non-null    str    
 2   cuisine        306 non-null    str    
 3   rating         291 non-null    float64
 4   votes          306 non-null    int64  
 5   cost_for_two   298 non-null    float64
 6   online_order   306 non-null    str    
 7   delivery_min   296 non-null    float64
dtypes: float64(3), int64(2), str(3)
memory usage: 19.3 KB
       restaurant_id  rating    votes  cost_for_two  delivery_min
count         306.00  291.00   306.00        298.00        296.00
mean          150.23    3.98   402.15        729.70         34.39
std            87.09    0.37   453.17       2582.49          6.87
min             1.00    3.10    33.00        200.00         17.00
25%            75.25    3.70   150.00        400.00         30.00
50%           150.50    4.00   266.50        550.00         33.50
75%           225.75    4.20   466.50        700.00         38.25
max           300.00    5.00  3485.00      45000.00         56.00
{'restaurant_id': 0, 'city': 0, 'cuisine': 0, 'rating': 15, 'votes': 0, 'cost_for_two': 8, 'online_order': 0, 'delivery_min': 10}
duplicate rows: 6
{'Mumbai': 98, 'Delhi': 88, 'Pune': 59, 'Chennai': 58, 'pune': 1, 'PUNE ': 1, 'mumbai': 1}
```

Say: "Four problems are visible already. The file has 306 rows but restaurant IDs stop at 300, so 6 rows are duplicates. Three columns have missing values: rating 15, cost 8, delivery 10. The `cost_for_two` mean is 729 but the median is 550 and the max is 45,000, which is not a real price for two people. And the city list has Pune, pune, and 'PUNE ' as separate labels. In your own notebook the type column may say `object` instead of `str`; that is just a Pandas version difference. Write the business question before cleaning: Which restaurant features go with higher ratings, and where are customers waiting longest?"

**Key point**

**Before you clean or chart anything, ask the question, then check shape, types, missing values, duplicates, and labels.**

**Room check** `(30 sec)`

> **Ask:** "The file has 306 rows but restaurant IDs go only to 300. What does that tell us?"
>
> **Answer:** About 6 rows are repeated, so duplicates are likely and must be checked.

**Student try** `(3 min)`

Using the raw file, calculate what percentage of `rating` values are missing, rounded to one decimal.

Success: Prints `4.9` (15 missing out of 306).

---

## SEGMENT 2 — Cleaning: Duplicates, Outliers, and Missing Values `(18 min)`

**Hook-in** `(30 sec)`

"The first look gave us four problems. We fix them in the order that keeps the data honest: labels, duplicates, outliers, then missing values."

**Concept** `(4 min)`

Analogy: Cleaning a kitchen before cooking: you throw out spoiled items first, then wipe the counter, then measure ingredients. If you measure first and clean later, the measurements are wrong.

**Cleaning means fixing labels, removing duplicates, deciding what to do with outliers, and filling or removing missing values, in an order that does not distort the statistics, and keeping a log of every change.**

Why it matters: Every number later in the analysis inherits the cleaning decisions, so the decisions must be deliberate and written down.

**Implementation / Demonstration** `(8 min)`

We use tools from Module 2 and add the IQR rule for outliers. The IQR rule flags values above Q3 plus 1.5 times the IQR; we then use judgment, not just the rule.

```python
log = {}
df["city"] = df["city"].str.strip().str.title()
log["city labels fixed"] = 3
print(df["city"].value_counts().to_dict())

before = len(df)
df = df.drop_duplicates().reset_index(drop=True)
log["duplicates dropped"] = before - len(df)
print(before, len(df))

q1, q3 = df["cost_for_two"].quantile([0.25, 0.75])
upper = q3 + 1.5 * (q3 - q1)
print(q1, q3, upper)
flagged = df[df["cost_for_two"] > upper]
print(flagged[["restaurant_id", "city", "cost_for_two"]].sort_values("cost_for_two", ascending=False))

df.loc[df["cost_for_two"] > 5000, "cost_for_two"] = np.nan
log["impossible cost set to missing"] = 1

print(df.isna().sum()[lambda s: s > 0].to_dict())
df["cost_for_two"] = df["cost_for_two"].fillna(df.groupby("city")["cost_for_two"].transform("median"))
df["delivery_min"] = df["delivery_min"].fillna(df.groupby("city")["delivery_min"].transform("median"))
df["rating"] = df["rating"].fillna(df["rating"].median())
log["missing values filled"] = 34
print(df.isna().sum().sum(), df.shape)
print(df.describe().round(2))
print(log)
```

Expected:
```
{'Mumbai': 99, 'Delhi': 88, 'Pune': 61, 'Chennai': 58}
306 300
400.0 700.0 1150.0
     restaurant_id    city  cost_for_two
200            201    Pune       45000.0
209            210   Delhi        1300.0
124            125  Mumbai        1200.0
258            259  Mumbai        1200.0
{'rating': 15, 'cost_for_two': 9, 'delivery_min': 10}
0 (300, 8)
       restaurant_id  rating    votes  cost_for_two  delivery_min
count         300.00  300.00   300.00        300.00        300.00
mean          150.50    3.98   396.20        578.83         34.34
std            86.75    0.36   444.66        218.37          6.84
min             1.00    3.10    33.00        200.00         17.00
25%            75.75    3.70   148.75        400.00         30.00
50%           150.50    4.00   264.00        550.00         33.00
75%           225.25    4.20   459.75        700.00         38.00
max           300.00    5.00  3485.00       1300.00         56.00
{'city labels fixed': 3, 'duplicates dropped': 6, 'impossible cost set to missing': 1, 'missing values filled': 34}
```

Say: "Four rows are flagged by the rule, but only one is wrong. The 1,300 for Delhi and the 1,200s in Mumbai are expensive restaurants and are real, so we keep them. The 45,000 in Pune is impossible for dinner for two, so we set it to missing instead of deleting the row. We then fill missing costs and delivery times with the median of the same city, which respects city differences, and ratings with the overall median. Medians resist extreme values. After cleaning, the cost mean falls from 729 to 579 and the max to 1,300. The log dictionary records every decision, so a colleague can audit it."

**Key point**

**Clean in a safe order, use judgment on outliers instead of deleting by rule, and log every change.**

**Room check** `(30 sec)`

> **Ask:** "The IQR rule flagged four costs. Why did we change only one?"
>
> **Answer:** Only the 45,000 is impossible. The other three are high but plausible for expensive restaurants, so removing them would hide real data.

**Student try** `(3 min)`

On the cleaned `df`, apply the IQR rule to `delivery_min` and print the upper limit and how many rows exceed it.

Success: Prints an upper limit of `50.0` and `4` rows above it.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the data is clean, so now we can ask it questions. Which numbers will you trust, and which groups differ?"

---

## SEGMENT 3 — Exploring and Aggregating `(18 min)`

**Hook-in** `(30 sec)`

"Clean data is not an answer, it is a starting line. Now we use groupby and pivot from 8.2 to hunt for differences between groups."

**Concept** `(4 min)`

Analogy: Think of cricket scorecards. The team total tells you who won, but the story lives in the splits: opener against middle order, spin against pace. EDA splits the data by categories to find where the story lives.

**Exploring means describing each column on its own (centre and spread), then comparing groups with aggregates and checking which numeric columns move together with a correlation table.**

Why it matters: Differences between groups are what stakeholders act on, and a correlation table tells us where not to waste time.

**Implementation / Demonstration** `(8 min)`

```python
print(df["rating"].median(), round(df["votes"].mean(), 1), df["votes"].median(), round(df["votes"].skew(), 2))
print(df["online_order"].value_counts(normalize=True).round(2).to_dict())

by_city = df.groupby("city").agg(
    restaurants=("restaurant_id", "count"),
    avg_rating=("rating", "mean"),
    median_cost=("cost_for_two", "median"),
    avg_delivery=("delivery_min", "mean"),
).round(2)
print(by_city)

print(df.groupby("online_order")["rating"].agg(["count", "mean"]).round(2))
print(df.pivot_table(index="city", columns="online_order", values="rating", aggfunc="mean").round(2))
print(df.groupby("cuisine")["rating"].mean().round(2).sort_values(ascending=False))

df["cost_band"] = pd.cut(df["cost_for_two"], bins=[0, 400, 700, 2000], labels=["Low", "Mid", "High"])
print(df.groupby("cost_band", observed=True)["rating"].mean().round(2))
print(df[["rating", "votes", "cost_for_two", "delivery_min"]].corr().round(2))
```

Expected:
```
4.0 396.2 264.0 3.26
{'Yes': 0.6, 'No': 0.4}
         restaurants  avg_rating  median_cost  avg_delivery
city                                                       
Chennai           56        4.03        400.0         31.88
Delhi             87        3.98        550.0         41.60
Mumbai            97        3.99        750.0         30.58
Pune              60        3.89        450.0         32.18
              count  mean
online_order             
No              120  3.76
Yes             180  4.12
online_order    No   Yes
city                    
Chennai       3.82  4.19
Delhi         3.78  4.11
Mumbai        3.75  4.15
Pune          3.68  4.04
cuisine
Cafe            4.01
South Indian    4.00
Chinese         3.99
Fast Food       3.98
North Indian    3.93
Name: rating, dtype: float64
cost_band
Low     3.95
Mid     3.96
High    4.05
Name: rating, dtype: float64
              rating  votes  cost_for_two  delivery_min
rating          1.00   0.17          0.13          0.02
votes           0.17   1.00          0.09          0.03
cost_for_two    0.13   0.09          1.00         -0.06
delivery_min    0.02   0.03         -0.06          1.00
```

Say: "Read the output as a detective. Votes: the mean is 396 but the median is 264 and the skew is 3.26, so a few restaurants have huge vote counts; report the median. City: ratings look similar everywhere, but Delhi's average delivery is 41.6 minutes against about 31 elsewhere. Cuisine: nothing, all averages sit between 3.93 and 4.01. Online ordering: restaurants that take online orders average 4.12 against 3.76, and the pivot shows the same gap in every city, which makes it a consistent pattern rather than a one-city fluke. Cost band: a small step up for high-cost restaurants. The correlation table says the numeric columns hardly move together, so the main pattern is in a category, not a number."

**Key point**

**Describe each column, compare groups with aggregates, and trust patterns that repeat across subgroups.**

**Room check** `(30 sec)`

> **Ask:** "Why do we report the median votes instead of the mean?"
>
> **Answer:** Votes are strongly right-skewed. A few popular restaurants pull the mean up to 396, while the typical restaurant has 264.

**Student try** `(3 min)`

Print the median `votes` for restaurants with `online_order` equal to `Yes` and `No`.

Success: Prints `No 251.0` and `Yes 289.0`.

---

## SEGMENT 4 — Visualising the Patterns `(18 min)`

**Hook-in** `(30 sec)`

"The tables suggested three patterns. Now we draw them, because charts catch things tables hide, such as the shape of a distribution."

**Concept** `(4 min)`

Analogy: A medical scan complements a blood test. The numbers say something is off, and the image shows where. Charts in EDA do the same job as summary tables.

**In EDA each chart answers one question: a histogram shows the shape of one numeric column, a box plot compares a numeric column across groups, a bar plot compares group averages, and a heatmap shows all pairwise correlations at once.**

Why it matters: A chart that matches the question lets you confirm a pattern and spot problems in seconds, with no extra code beyond what you learned in 13.1 and 13.2.

**Implementation / Demonstration** `(8 min)`

```python
fig, axes = plt.subplots(2, 2, figsize=(11, 8))
order = ["Chennai", "Delhi", "Mumbai", "Pune"]

sns.histplot(df["votes"], bins=30, ax=axes[0, 0])
axes[0, 0].set_title("Votes are right-skewed")

sns.boxplot(data=df, x="city", y="cost_for_two", order=order, ax=axes[0, 1])
axes[0, 1].set_title("Cost for two by city")

sns.barplot(data=df, x="online_order", y="rating", errorbar=None, ax=axes[1, 0])
axes[1, 0].set_ylim(0, 5)
axes[1, 0].set_title("Average rating by online ordering")

sns.boxplot(data=df, x="city", y="delivery_min", order=order, ax=axes[1, 1])
axes[1, 1].set_title("Delivery time by city (minutes)")

fig.tight_layout()
plt.show()

print(df.groupby("online_order")["rating"].mean().round(2).to_dict())
print(df.groupby("city")["delivery_min"].median().to_dict())
print(df.groupby("city")["cost_for_two"].median().to_dict())

plt.figure(figsize=(5, 4))
sns.heatmap(df[["rating", "votes", "cost_for_two", "delivery_min"]].corr(), annot=True, fmt=".2f", cmap="Blues")
plt.title("Correlation of numeric columns")
plt.show()
```

Expected:
```
{'No': 3.76, 'Yes': 4.12}
{'Chennai': 32.0, 'Delhi': 42.0, 'Mumbai': 31.0, 'Pune': 33.0}
{'Chennai': 400.0, 'Delhi': 550.0, 'Mumbai': 750.0, 'Pune': 450.0}
```

The first figure is a 2 by 2 grid. Top left: a histogram of `votes` with a tall pile of bars below about 500 and a long tail stretching to 3,485, titled "Votes are right-skewed". Top right: four box plots of cost by city with Mumbai's box highest (median 750) and Chennai's lowest (400). Bottom left: two bars on a 0 to 5 axis, No at 3.76 and Yes at 4.12, with the zero baseline keeping the gap honest. Bottom right: four box plots of delivery time with the Delhi box centred at 42 minutes against about 31 to 33 for the others. The second figure is a 4 by 4 blue heatmap with 1.00 on the diagonal and pale off-diagonal cells, the strongest being 0.17 between rating and votes.

Say: "Each panel confirms a table finding and adds something. The histogram shows the long tail behind the skew. The cost box plot shows Mumbai is the expensive city, with a few high dots that we deliberately kept. The bar chart uses an axis from zero, as we agreed in 14.1. The delivery box plot makes the Delhi delay visible: the whole box sits higher, not just a few late orders. The heatmap is mostly pale, which confirms that no pair of numeric columns drives another strongly."

**Key point**

**Match each chart to one question, and use charts to confirm the table findings and reveal the shape of the data.**

**Room check** `(30 sec)`

> **Ask:** "Which chart would you use to compare delivery time across four cities, and why?"
>
> **Answer:** A box plot per city, because it shows the median, spread, and unusual values for each group side by side.

**Student try** `(3 min)`

Draw a box plot of `rating` by `cuisine` and print the median rating for each cuisine.

Success: A five-box plot appears and the printed medians are all `4.0`, showing that cuisine does not separate ratings.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the last move, the one that makes EDA useful. We turn patterns into a story with open questions, and we save our work."

---

## SEGMENT 5 — Patterns, Questions, and the Data Story `(18 min)`

**Hook-in** `(30 sec)`

"We have tables and charts. A manager does not want either. The manager wants three patterns, two honest questions, and one next step. This is where the storytelling from 14.1 meets your EDA."

**Concept** `(4 min)`

Analogy: At the end of a trip you do not show all 500 photos. You pick the five best, put them in order, and say what happened. A data story is that photo selection.

**A data story summarises an analysis as a headline, a few evidence-backed patterns, the open questions the data cannot answer, and a next step.**

Why it matters: Surfacing the key patterns and questions makes your analysis reusable, and open questions are how one analysis leads to the next.

**Implementation / Demonstration** `(8 min)`

We compute every number from the data so the story and the analysis cannot disagree, then save the cleaned file.

```python
gap = df.groupby("online_order")["rating"].mean()
gap_city = df.pivot_table(index="city", columns="online_order", values="rating", aggfunc="mean")
gap_city["gap"] = gap_city["Yes"] - gap_city["No"]
slow = df.groupby("city")["delivery_min"].mean().round(1)
slow_share = (df["delivery_min"] > 45).groupby(df["city"]).mean().round(2)

story = [
    f"Headline: Online ordering goes with higher ratings ({gap['Yes']:.2f} vs {gap['No']:.2f}).",
    f"Pattern 1: The gap appears in all 4 cities, from {gap_city['gap'].min():.2f} to {gap_city['gap'].max():.2f} rating points.",
    f"Pattern 2: Delhi is slow, {slow['Delhi']} min on average against {slow.drop('Delhi').max()} or less elsewhere; {slow_share['Delhi']:.0%} of Delhi restaurants take over 45 min.",
    f"Pattern 3: Votes are skewed (mean {df['votes'].mean():.0f}, median {df['votes'].median():.0f}), so report the median.",
    "Question 1: Does online ordering cause better ratings, or do better restaurants join online?",
    "Question 2: Why is Delhi slower: traffic, kitchen speed, or delivery partner supply?",
    "Next step: Compare the same restaurants before and after they start online ordering.",
]
for line in story:
    print(line)

df.to_csv("restaurants_clean.csv", index=False)
print(pd.read_csv("restaurants_clean.csv").shape)
```

Expected:
```
Headline: Online ordering goes with higher ratings (4.12 vs 3.76).
Pattern 1: The gap appears in all 4 cities, from 0.33 to 0.40 rating points.
Pattern 2: Delhi is slow, 41.6 min on average against 32.2 or less elsewhere; 20% of Delhi restaurants take over 45 min.
Pattern 3: Votes are skewed (mean 396, median 264), so report the median.
Question 1: Does online ordering cause better ratings, or do better restaurants join online?
Question 2: Why is Delhi slower: traffic, kitchen speed, or delivery partner supply?
Next step: Compare the same restaurants before and after they start online ordering.
(300, 9)
```

Say: "This is the output of the whole session in seven lines. Patterns are facts with numbers. Questions are what we honestly cannot answer yet; Question 1 is the classic trap, because the data shows online restaurants rate higher but cannot tell us whether online ordering caused it. The next step turns the question into a plan. The saved file has 300 rows and 9 columns, the 8 originals plus `cost_band`. Practise saying the headline and two patterns aloud in under 30 seconds."

**Key point**

**A data story is a headline, evidence-backed patterns, honest open questions, and a next step, all computed from the data.**

**Room check** `(30 sec)`

> **Ask:** "Why is 'online ordering causes higher ratings' not in the patterns list?"
>
> **Answer:** The data shows two things go together, not that one causes the other. It belongs in the questions list.

**Student try** `(3 min)`

Add one more line to the story: the share of restaurants with online ordering in each city, using `(df["online_order"] == "Yes").groupby(df["city"]).mean().round(2)`, and write a pattern or question from it.

Success: Prints shares of `0.57` Chennai, `0.61` Delhi, `0.61` Mumbai, and `0.6` Pune, and your line says online adoption is similar in all four cities.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Cleaning before looking

**Wrong:**
```python
df = df.dropna()
```

**Right:**
```python
print(df.isna().sum())
df["rating"] = df["rating"].fillna(df["rating"].median())
```

**Why it matters:** Dropping every row with a gap throws away good data from the other columns and can bias the sample without anyone noticing.

### Mistake 2: Deleting outliers by rule

**Wrong:**
```python
df = df[df["cost_for_two"] <= upper]
```

**Right:**
```python
df.loc[df["cost_for_two"] > 5000, "cost_for_two"] = np.nan
```

**Why it matters:** The rule also removes real expensive restaurants, while a judgment-based fix touches only the row that is wrong.

### Mistake 3: Reporting the mean of a skewed column

**Wrong:**
```python
print(df["votes"].mean())
```

**Right:**
```python
print(df["votes"].median())
```

**Why it matters:** The mean (396) overstates the typical restaurant (264) because a few popular ones pull it up.

### Mistake 4: Forgetting to reset the index after dropping duplicates

**Wrong:**
```python
df = df.drop_duplicates()
```

**Right:**
```python
df = df.drop_duplicates().reset_index(drop=True)
```

**Why it matters:** The old row numbers remain with gaps, which breaks later positional code and confuses merges.

### Mistake 5: Calling a correlation a cause

**Wrong:**
```python
print("Online ordering raises ratings by 0.36.")
```

**Right:**
```python
print("Restaurants with online ordering rate 0.36 higher on average; the cause is not established.")
```

**Why it matters:** The data is observational, so a causal claim can send the business to invest in the wrong thing.

**Live room check:**

> **Ask:** "A teammate used `df.dropna()` and the row count fell from 300 to 270. Is this a problem?"
>
> **Answer:** Yes. They lost 10% of the restaurants. Check which columns have gaps and fill or handle them by column, then log the decision.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Run an end-to-end exploratory data analysis on a real dataset | Follow the workflow: frame the question, take a first look, clean, explore, visualise, then summarise. |
| Clean, explore, aggregate, and visualise in one workflow | Fix labels, duplicates, outliers, and gaps with a log; use groupby and pivot to compare groups; pick one chart per question. |
| Surface the key patterns and questions in the data | A pattern is a number that repeats across subgroups; a question is what the data cannot answer, such as cause. |
| Summarise the analysis as a short data story | Headline, evidence-backed patterns, open questions, and a next step, computed from the data. |

Quick fire (2 min, cold-call): "What are the six steps of the workflow? What does the IQR rule flag? Why use the median for votes? Which chart compares a number across groups?"

**Path forward:**
Math Foundations for Data Science — You can now explore and explain data that is already in tables. Next, we look at the maths underneath: transformations such as scaling and logs, and vectors as points in space, which is how machine learning turns rows like your restaurants into numbers it can compare.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The dataset is seeded, so every student sees the same numbers. If someone's numbers differ, check that they pasted the full setup block and have NumPy 1.17 or later.
- Segment 2 is the judgment moment. Let students argue about the three expensive restaurants before you reveal which row is actually wrong.
- Outputs were generated with Pandas 3.x, so `df.info()` shows `str`; older Pandas shows `object`. The describe table may differ in the last decimal across versions.
- Segment 5 is the bridge back to 14.1. Ask a student to deliver the headline and one pattern aloud as if to a manager.
- Keep `restaurants_clean.csv` on the notebook machine; it is a handy dataset for the practice problems and for later sessions.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas matplotlib seaborn`
- [ ] The setup block run once, creating `restaurants_eda.csv`
- [ ] Screen share ready with the notebook at a large font size
- [ ] A shared place (chat or document) for students to paste their data story

### Timing Contingencies

- Running short: Skip the heatmap and the `cost_band` step in Segment 3.
- Running ahead: Ask students to add a scatter plot of `cost_for_two` against `rating` coloured by `online_order`, or to test a different fill strategy for missing ratings and compare the result.

### Answer Key

- S1 Room check: the ID range stops at 300 while rows are 306, so duplicates are likely.
- S1 Student try: `round(pd.read_csv("restaurants_eda.csv")["rating"].isna().mean() * 100, 1)` gives `4.9`.
- S2 Student try: `q1, q3 = df["delivery_min"].quantile([0.25, 0.75]); up = q3 + 1.5 * (q3 - q1); print(up, (df["delivery_min"] > up).sum())` gives `50.0 4`.
- S3 Student try: `df.groupby("online_order")["votes"].median()` gives No 251.0 and Yes 289.0.
- S4 Student try: `sns.boxplot(data=df, x="cuisine", y="rating")` and `df.groupby("cuisine")["rating"].median()`, which gives 4.0 for all five cuisines.
- S5 Student try: `(df["online_order"] == "Yes").groupby(df["city"]).mean().round(2)` gives Chennai 0.57, Delhi 0.61, Mumbai 0.61, Pune 0.6.
- S6 live room check: 30 of 300 rows lost (10%). The rating, cost, and delivery gaps sit in different rows, so `dropna` removes any row with a gap in any column.

### Glossary

- **EDA:** Exploring a dataset with summaries and charts to understand it before drawing conclusions.
- **Duplicate row:** A row repeated exactly, often from a data entry or merge error.
- **Outlier:** A value far from the rest, either a mistake or a genuine extreme.
- **IQR rule:** Flags values above Q3 + 1.5 × IQR or below Q1 − 1.5 × IQR.
- **Imputation:** Filling a missing value with an estimate such as a median.
- **Skew:** A lopsided distribution; right-skewed means a long tail of large values.
- **Correlation:** A number from -1 to 1 showing how two numeric columns move together.
- **Data story:** A short summary with a headline, patterns, questions, and a next step.
