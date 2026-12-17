# Instructor Reference: Session 7.1 — Filtering, Sorting, and Deriving Columns

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, NumPy | Prior: Selecting Data: loc and iloc | Next: Cleaning Data I: Missing Values and Duplicates | Visual load: Medium

**Goal:** Get students to answer business questions by filtering rows on several conditions, sorting, creating derived columns, and working with dates.

**Student profile:** Can select with `loc`, `iloc`, and a single boolean condition, but has not yet combined operations into a small analysis.

**Key outcome:** By the end, every student can turn a plain-English business question into a filter, a sort, and a derived column, and can extract month and weekday from a date column.

| Block | Minutes |
|---|---|
| Segment 1 — Filtering with one or more conditions | 18 |
| Segment 2 — Sorting by one or more columns | 18 |
| Break 1 | 5 |
| Segment 3 — Deriving new columns | 18 |
| Segment 4 — Answering a business question end to end | 18 |
| Break 2 | 5 |
| Segment 5 — Dates and times for time-aware analysis | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this table at the top of the notebook. Segment 5 introduces a second small table of orders.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.DataFrame({
    "name": ["Biryani House", "Pizza Point", "Dosa Corner", "Chai Stop",
             "Spice Route", "Burger Barn", "Idli Express", "Tandoor Tales"],
    "city": ["Pune", "Pune", "Chennai", "Delhi", "Mumbai", "Delhi", "Chennai", "Mumbai"],
    "rating": [4.2, 3.9, 4.5, 4.0, 3.8, 3.6, 4.4, 4.1],
    "votes": [820, 410, 1250, 95, 310, 230, 780, 1520],
    "cost_for_two": [600, 500, 300, 150, 900, 400, 250, 1200],
    "online_order": ["Yes", "Yes", "No", "Yes", "No", "Yes", "No", "Yes"],
})
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Filtering with One or More Conditions `(18 min)`

> Instructor note: Boolean masks and `loc` were taught in 6.2. Name them; today they are tools for combined questions.

**Hook-in** `(30 sec)`

"Last session you filtered with a single rule. A real question is rarely one rule: 'well-rated and affordable', 'in Pune or Delhi', 'not online'. Today we stack them."

**Concept** `(4 min)`

Analogy: Booking a hotel online, you tick several filters at once: under a price, at least four stars, with breakfast. Each filter is a condition and the site shows rows that pass all of them.

**Combining filters means joining boolean masks: `&` keeps rows passing both conditions, `|` keeps rows passing either, `~` flips a mask, and `isin`, `between`, and `str.contains` write common conditions more compactly.**

Why it matters: Most analysis questions are a filter, so fluent filtering is the biggest speed-up you will get in Pandas.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["all rows"] --> B["condition 1: rating >= 4.0"] --> C["condition 2: cost <= 500"] --> D["rows passing both"]
```

> **Say while pointing:** "Each box throws away rows. With `&` a row must survive every box; with `|` it only needs to survive one."

**Implementation / Demonstration** `(8 min)`

```python
print(df[df["rating"] >= 4.0][["name", "rating"]])
print(df[(df["city"] == "Pune") & (df["rating"] >= 4.0)]["name"].tolist())
print(df[(df["cost_for_two"] < 300) | (df["votes"] > 1000)]["name"].tolist())
print(df[~df["city"].isin(["Pune", "Delhi"])]["name"].tolist())
print(df.query("rating >= 4.0 and cost_for_two <= 500")[["name", "rating", "cost_for_two"]])
print(df[df["name"].str.contains("Pizza|Burger")]["name"].tolist())
print(df["rating"].between(4.0, 4.4).sum())
```

Expected:
```
            name  rating
0  Biryani House     4.2
2    Dosa Corner     4.5
3      Chai Stop     4.0
6   Idli Express     4.4
7  Tandoor Tales     4.1
['Biryani House']
['Dosa Corner', 'Chai Stop', 'Idli Express', 'Tandoor Tales']
['Dosa Corner', 'Spice Route', 'Idli Express', 'Tandoor Tales']
           name  rating  cost_for_two
2   Dosa Corner     4.5           300
3     Chai Stop     4.0           150
6  Idli Express     4.4           250
['Pizza Point', 'Burger Barn']
4
```

Say: "`df[mask]` works the same as `df.loc[mask]` for filtering. `query` lets you write the condition as a short string, so you can use `and` there without parentheses. `between` includes both ends, so 4.0 through 4.4 matched four restaurants."

**Key point**

**Use `&`, `|`, and `~` with parentheses to stack conditions, and `isin`, `between`, and `str.contains` to keep them short.**

**Room check** `(30 sec)`

> **Ask:** "Which operator means 'either condition may be true'?"
>
> **Answer:** `|` (with each condition in parentheses).

**Student try** `(3 min)`

Print the names of restaurants in Mumbai or Chennai with a rating of at least 4.1.

Success: Prints `Dosa Corner`, `Idli Express`, `Tandoor Tales`.

---

## SEGMENT 2 — Sorting by One or More Columns `(18 min)`

**Hook-in** `(30 sec)`

"Filtering decides which rows. Sorting decides in what order, and 'top three' questions are just sort plus head."

**Concept** `(4 min)`

Analogy: A school leaderboard sorts students by marks. If two students tie, the teacher breaks the tie with a second rule, such as alphabetical name. Sorting by two columns is that tie-break.

**`sort_values(by, ascending)` orders rows by one or more columns, a list of columns gives tie-breaks, and `nlargest` or `head` after sorting gives "top k".**

Why it matters: Ranking and "top N" answers drive most reports.

**Implementation / Demonstration** `(8 min)`

```python
print(df.sort_values("rating", ascending=False)[["name", "rating"]].head(3))
print(df.sort_values(["city", "rating"], ascending=[True, False])[["city", "name", "rating"]])
print(df.sort_values("cost_for_two").iloc[0]["name"])
print(df.nlargest(2, "votes")[["name", "votes"]])
print(df.sort_values("votes", ascending=False).reset_index(drop=True)[["name", "votes"]].head(3))
```

Expected:
```
            name  rating
2    Dosa Corner     4.5
6   Idli Express     4.4
0  Biryani House     4.2
      city           name  rating
2  Chennai    Dosa Corner     4.5
6  Chennai   Idli Express     4.4
3    Delhi      Chai Stop     4.0
5    Delhi    Burger Barn     3.6
7   Mumbai  Tandoor Tales     4.1
4   Mumbai    Spice Route     3.8
0     Pune  Biryani House     4.2
1     Pune    Pizza Point     3.9
Chai Stop
            name  votes
7  Tandoor Tales   1520
2    Dosa Corner   1250
            name  votes
0  Tandoor Tales   1520
1    Dosa Corner   1250
2  Biryani House    820
```

Say: "The default is ascending, smallest first, so for 'best' we need `ascending=False`. In the second example the list `[True, False]` says: city A to Z, and within each city, highest rating first. Sorting returns a new table and does not change `df`; notice the old row labels travel with their rows, which is why `reset_index(drop=True)` is handy."

**Key point**

**Sort with `sort_values`, remember `ascending=False` for "highest first", and pass lists for tie-breaks.**

**Room check** `(30 sec)`

> **Ask:** "How do I get the three cheapest restaurants?"
>
> **Answer:** `df.sort_values("cost_for_two").head(3)`, or `df.nsmallest(3, "cost_for_two")`.

**Student try** `(3 min)`

Sort restaurants by `online_order` (A to Z) then by `votes` (highest first) and print `name`, `online_order`, `votes`.

Success: The `No` rows come first (Dosa Corner 1250, Idli Express 780, Spice Route 310), then the `Yes` rows starting with Tandoor Tales 1520.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break, we create new columns from existing ones, which turns raw columns into the numbers a manager actually asks for."

---

## SEGMENT 3 — Deriving New Columns `(18 min)`

**Hook-in** `(30 sec)`

"The table has cost for two, but a diner thinks in cost per person. A derived column is a calculation saved as a column."

**Concept** `(4 min)`

Analogy: A spreadsheet user writes a formula in a cell and drags it down. In Pandas, one line applies the formula to the whole column at once.

**A derived column is created by assigning a calculation on existing columns to a new column name, using arithmetic, `np.where` for two-way choices, and `apply` or `pd.cut` for categories.**

Why it matters: Business metrics (ratios, flags, buckets) are almost never raw columns.

**Implementation / Demonstration** `(8 min)`

```python
d = df.copy()
d["cost_per_person"] = d["cost_for_two"] / 2
d["votes_k"] = (d["votes"] / 1000).round(2)
d["value_score"] = (d["rating"] * d["votes"] / d["cost_for_two"]).round(2)
d["budget"] = d["cost_for_two"].apply(
    lambda c: "Budget" if c < 400 else "Mid" if c < 900 else "Premium"
)
d["popular"] = np.where(d["votes"] >= 700, "Popular", "Niche")
d["name_upper"] = d["name"].str.upper()
print(d[["name", "cost_per_person", "votes_k", "value_score", "budget", "popular"]])
print(pd.cut(d["rating"], bins=[0, 3.9, 4.2, 5], labels=["Low", "Good", "Great"]).tolist())
```

Expected:
```
            name  cost_per_person  votes_k  value_score   budget  popular
0  Biryani House            300.0     0.82         5.74      Mid  Popular
1    Pizza Point            250.0     0.41         3.20      Mid    Niche
2    Dosa Corner            150.0     1.25        18.75   Budget  Popular
3      Chai Stop             75.0     0.10         2.53   Budget    Niche
4    Spice Route            450.0     0.31         1.31  Premium    Niche
5    Burger Barn            200.0     0.23         2.07      Mid    Niche
6   Idli Express            125.0     0.78        13.73   Budget  Popular
7  Tandoor Tales            600.0     1.52         5.19  Premium  Popular
['Good', 'Low', 'Great', 'Good', 'Low', 'Low', 'Great', 'Good']
```

Say: "I used `df.copy()` so we do not change the original. Arithmetic on columns is vectorised, just like NumPy. `np.where(condition, a, b)` is a two-way if-else; `apply` with a function handles three-way rules; `pd.cut` turns numbers into labelled bins, where `(0, 3.9]` is Low, `(3.9, 4.2]` is Good, and above is Great. Our `value_score` is rating times votes divided by cost, an invented measure just to show a ratio column."

**Key point**

**A new column is just `df["new"] = calculation on old columns`, and it applies to every row at once.**

**Room check** `(30 sec)`

> **Ask:** "What does `np.where(df['votes'] >= 700, 'Popular', 'Niche')` return?"
>
> **Answer:** An array with `Popular` where votes are 700 or more and `Niche` elsewhere.

**Student try** `(3 min)`

Add a column `cost_tag` that says `"Cheap"` if `cost_for_two` is under 400 and `"Pricey"` otherwise, then print `name` and `cost_tag`.

Success: Dosa Corner, Chai Stop, and Idli Express are `Cheap`; the others are `Pricey`.

---

## SEGMENT 4 — Answering a Business Question End to End `(18 min)`

**Hook-in** `(30 sec)`

"Filter, sort, derive: each alone is a tool; together they answer a manager's question. We will take a question in plain English and translate it."

**Concept** `(4 min)`

Analogy: Cooking from a recipe, you wash, chop, then cook in order. A Pandas answer has the same order: filter the rows, derive the metric, sort, and take the top.

**A business question becomes code by naming four things: which rows to keep, what to calculate, how to order, and what to show.**

Why it matters: Translating words into steps is the real skill; the syntax is the easy part.

**Implementation / Demonstration** `(8 min)`

Question: "Among well-rated restaurants that take online orders, which give the best value, and where does the best one sit?"

```python
d = df.copy()
d["value_score"] = (d["rating"] * d["votes"] / d["cost_for_two"]).round(2)

q = (
    d[(d["rating"] >= 4.0) & (d["online_order"] == "Yes")]
    .sort_values("value_score", ascending=False)[["name", "city", "value_score"]]
)
print(q)

print(d.loc[d["city"] == "Mumbai", "votes"].sum())

best = d.sort_values("value_score", ascending=False).iloc[0]
print(best["name"], best["value_score"])
print(d["value_score"].describe().round(2)["mean"])
```

Expected:
```
            name    city  value_score
0  Biryani House    Pune         5.74
7  Tandoor Tales  Mumbai         5.19
3      Chai Stop   Delhi         2.53
1830
Dosa Corner 18.75
6.56
```

Say: "Four steps: rows are rating at least 4.0 and online `Yes`; metric is `value_score`; order is highest first; show is name, city, score. The wrapping parentheses let us write the chain across lines. Notice Dosa Corner is the best overall but is excluded from the first answer because it does not take online orders. The filter changes the answer, so always state your filters."

**Key point**

**Translate every business question into rows to keep, a metric to compute, an ordering, and columns to show.**

**Room check** `(30 sec)`

> **Ask:** "In the answer above, why is Dosa Corner missing even though its score is highest?"
>
> **Answer:** It fails the filter `online_order == "Yes"`.

**Student try** `(3 min)`

Question: "Which three restaurants with at least 500 votes have the lowest cost for two?" Print `name`, `votes`, `cost_for_two`.

Success: Idli Express (780, 250), Dosa Corner (1250, 300), Biryani House (820, 600).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: dates. Business data is full of them, and a date stored as text is the first thing you must fix."

---

## SEGMENT 5 — Dates and Times for Time-Aware Analysis `(18 min)`

**Hook-in** `(30 sec)`

"Every real dataset has a date: an order date, a signup date. If it is stored as text you cannot ask 'how many orders in February' or 'which weekday is busiest'. Convert it, and a whole family of questions opens."

**Concept** `(4 min)`

Analogy: A date written as text is like a photograph of a calendar; you can look at it but not add days to it. A real datetime is the live calendar: you can ask for the month, the weekday, or the gap between two dates.

**`pd.to_datetime` converts text to real dates, after which the `.dt` accessor gives parts such as `year`, `month`, and `day_name()`, and dates can be compared, filtered, and subtracted.**

Why it matters: Trends, seasonality, and "days since" metrics all depend on proper dates.

**Implementation / Demonstration** `(8 min)`

```python
o = pd.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106],
    "order_date": ["2026-01-05", "2026-01-18", "2026-02-02",
                   "2026-02-14", "2026-03-01", "2026-03-20"],
    "amount": [450, 300, 820, 150, 600, 980],
})
print(o.dtypes)

o["order_date"] = pd.to_datetime(o["order_date"])
print(o.dtypes)

o["month"] = o["order_date"].dt.month
o["month_name"] = o["order_date"].dt.month_name()
o["weekday"] = o["order_date"].dt.day_name()
o["year"] = o["order_date"].dt.year
print(o)

print(o[o["order_date"] >= "2026-02-01"]["order_id"].tolist())
print(o[(o["order_date"] >= "2026-02-01") & (o["order_date"] < "2026-03-01")]["amount"].sum())
print((o["order_date"].max() - o["order_date"].min()).days)
o["days_since_first"] = (o["order_date"] - o["order_date"].min()).dt.days
print(o["days_since_first"].tolist())
print(pd.to_datetime("05/01/2026", format="%d/%m/%Y"))
print(o.groupby("month")["amount"].sum().to_dict())
```

Expected:
```
order_id      int64
order_date      str
amount        int64
dtype: object
order_id               int64
order_date    datetime64[us]
amount                 int64
dtype: object
   order_id order_date  amount  month month_name   weekday  year
0       101 2026-01-05     450      1    January    Monday  2026
1       102 2026-01-18     300      1    January    Sunday  2026
2       103 2026-02-02     820      2   February    Monday  2026
3       104 2026-02-14     150      2   February  Saturday  2026
4       105 2026-03-01     600      3      March    Sunday  2026
5       106 2026-03-20     980      3      March    Friday  2026
[103, 104, 105, 106]
970
74
[0, 13, 28, 40, 55, 74]
2026-01-05 00:00:00
{1: 750, 2: 970, 3: 1580}
```

Say: "Before conversion the column is `str`; after it is `datetime64`, and on older Pandas versions you may see `datetime64[ns]` instead of `[us]`, which means the same thing. Once it is a datetime we filter with plain comparisons, subtract two dates to get a gap in days, and group by month to get monthly totals. When the text format is not year-month-day, tell Pandas with `format=`: `05/01/2026` with `%d/%m/%Y` is 5 January."

Also worth knowing: Times work the same way: `.dt.hour` and `.dt.minute` read them, and `pd.to_datetime` handles text such as `2026-01-05 19:30:00`.

**Key point**

**Convert date text with `pd.to_datetime` first, then use `.dt` to extract parts and subtract to get durations.**

**Room check** `(30 sec)`

> **Ask:** "`o['order_date'].dt.month` raises an error. What is the most likely reason?"
>
> **Answer:** The column is still text, so you must run `pd.to_datetime` first.

**Student try** `(3 min)`

Using `o`, print the total `amount` of orders placed on a Sunday.

Success: Prints `900` (orders 102 and 105: 300 + 600).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using `and` instead of `&`

**Wrong:**
```python
df[df["rating"] > 4 and df["votes"] > 500]
```

**Right:**
```python
df[(df["rating"] > 4) & (df["votes"] > 500)]
```

**Why it matters:** `and` raises `ValueError: The truth value of a Series is ambiguous`.

### Mistake 2: Sorting and expecting the original to change

**Wrong:**
```python
df.sort_values("rating")
print(df.index.tolist()[:3])  # still [0, 1, 2]
```

**Right:**
```python
df = df.sort_values("rating")
```

**Why it matters:** `sort_values` returns a new table; the original is unchanged unless you assign the result.

### Mistake 3: Sorting ascending when you want the top

**Wrong:**
```python
df.sort_values("rating").head(3)   # the three WORST
```

**Right:**
```python
df.sort_values("rating", ascending=False).head(3)
```

**Why it matters:** The default order is smallest first, so "top" questions silently return the bottom.

### Mistake 4: Extracting date parts from text

**Wrong:**
```python
o["order_date"].dt.month   # column still text
```

**Right:**
```python
o["order_date"] = pd.to_datetime(o["order_date"])
o["order_date"].dt.month
```

**Why it matters:** The wrong version raises `AttributeError: Can only use .dt accessor with datetimelike values`.

### Mistake 5: Guessing the day/month order of a date

**Wrong:**
```python
pd.to_datetime("03/04/2026").month       # 3 (March)
```

**Right:**
```python
pd.to_datetime("03/04/2026", dayfirst=True).month   # 4 (April)
```

**Why it matters:** `03/04/2026` is 4 March or 3 April depending on the country, and a silent wrong guess ruins monthly totals; say the format explicitly.

**Live room check:**

> **Ask:** "A column holds `15/08/2026`. Why must I pass `format='%d/%m/%Y'` or `dayfirst=True`?"
>
> **Answer:** Because Pandas assumes month first by default, so dates like `15/08/2026` can misparse or be read as the wrong month.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Filter rows with one or more conditions | Join masks with `&`, `|`, `~` inside parentheses; use `isin`, `between`, `str.contains`, and `query` for compact conditions. |
| Sort a DataFrame by one or more columns | `sort_values` with a list of columns for tie-breaks and `ascending=False` for highest first; assign the result to keep it. |
| Create derived columns from existing ones | Assign `df["new"] = calculation`; use `np.where`, `apply`, and `pd.cut` for flags and categories. |
| Answer a business question by combining these operations | Name the rows to keep, the metric, the order, and the columns to show, then chain filter, derive, and sort. |
| Parse dates and times and derive date-based columns | `pd.to_datetime` converts text, `.dt` extracts year, month, and weekday, and subtracting dates gives durations. |

Quick fire (2 min, cold-call): "Which symbol means 'or'? What is the default sort direction? What gives you the month from a date? What does `np.where` do?"

**Path forward:**
Cleaning Data I: Missing Values and Duplicates — You can now ask questions of a clean table. Next, we face the real world: tables with gaps, repeated rows, and extreme values, and learn defensible rules for fixing them before analysis.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Segment 2: after sorting, point out that the left-hand row labels travel with their rows; this sets up the `reset_index` idea.
- Ask students to write the four-part translation (rows, metric, order, columns) on paper before typing in Segment 4.
- Output was generated with Pandas 3.x; older versions show `object` for text and `datetime64[ns]`.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] The setup DataFrame pasted at the top of the notebook
- [ ] The `o` orders table ready for Segment 5

### Timing Contingencies

- Running short: Skip `query`, `str.contains`, and `pd.cut`.
- Running ahead: Add `df.groupby("city")["rating"].mean()` as a preview of session 8.2.

### Answer Key

- S1 Student try: `df[df["city"].isin(["Mumbai", "Chennai"]) & (df["rating"] >= 4.1)]["name"]`.
- S2 Student try: `df.sort_values(["online_order", "votes"], ascending=[True, False])[["name", "online_order", "votes"]]`.
- S3 Student try: `df["cost_tag"] = np.where(df["cost_for_two"] < 400, "Cheap", "Pricey")`.
- S4 Student try: `df[df["votes"] >= 500].nsmallest(3, "cost_for_two")[["name", "votes", "cost_for_two"]]`.
- S5 Student try: `o[o["order_date"].dt.day_name() == "Sunday"]["amount"].sum()` gives `900`.

### Glossary

- **Derived column:** A column calculated from other columns.
- **Boolean mask:** A True/False Series used to filter rows.
- **sort_values:** Orders the rows by one or more columns.
- **np.where:** A vectorised if-else.
- **datetime:** A real date/time type that supports calendar maths.
- **.dt accessor:** Gives access to date parts on a datetime column.
- **Binning:** Turning numbers into labelled ranges with `pd.cut`.
