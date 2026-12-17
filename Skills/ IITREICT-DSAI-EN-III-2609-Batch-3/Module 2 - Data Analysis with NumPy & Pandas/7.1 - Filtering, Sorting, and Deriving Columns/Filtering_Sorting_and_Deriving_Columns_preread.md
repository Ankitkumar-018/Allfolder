# Filtering, Sorting, and Deriving Columns

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Selecting Data: loc and iloc</b><br/><i>&#40;loc, iloc&#41;</i><br/>You learned to pick rows and columns by label, by position, and by a single condition."])
  end
  CS{{Current Session<br/><b>Filtering, Sorting, and Deriving Columns</b><br/><i>Combine filters, sorting, new columns, and dates to answer real business questions</i><br/>Filtering &middot; Sorting &middot; Derived Columns &middot; Dates}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Your Analysis Toolkit</b><br/>Cleaning, grouping, charting, and model features all rely on these three moves: keep the right rows, order them, and compute new columns."])
    RV(["Real-Life Value<br/><b>Managers Ask in Plain English</b><br/>Questions like 'best-value restaurants that take online orders' or 'orders placed on weekends' become a few lines of code."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Cleaning Data I: Missing Values and Duplicates</b><br/><i>&#40;Missing Values, Outliers&#41;</i><br/>Finds and fixes gaps, repeated rows, and extreme values."])
    F2(["Upcoming Session<br/><b>Cleaning Data II: Type Conversions and Tidying</b><br/><i>&#40;Types, Messy Text&#41;</i><br/>Converts columns to the right types and tidies inconsistent text."])
    F3(["Upcoming Module<br/><b>Module 3 Part A: SQL</b><br/><i>&#40;Databases, Queries&#41;</i><br/>Teaches you to pull and filter data directly from relational databases."])
  end
  P1 ==>|&nbsp;Ask Questions&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Fix Data&nbsp;| F1
  F1 ==>|&nbsp;Tidy Up&nbsp;| F2
  F2 ==>|&nbsp;Query Data&nbsp;| F3
  classDef previous fill:#eef4ff,stroke:#4f7ccf,color:#111827,stroke-width:2px;
  classDef current fill:#fff4d6,stroke:#d9a321,color:#111827,stroke-width:3px;
  classDef value fill:#eaf8ef,stroke:#3f9f63,color:#111827,stroke-width:2px;
  classDef future fill:#f4ecff,stroke:#8a61d1,color:#111827,stroke-width:2px;
  class P1 previous;
  class CS current;
  class CV,RV value;
  class F1,F2,F3 future;
  linkStyle default stroke-width:3px
```

---

## What You'll Learn

In this pre-read, you'll discover:

- How to stack several filters at once, the way you tick filters on a hotel-booking site
- How sorting works for "top three" questions, and the quiet trap of the default direction
- How to turn raw columns into the numbers a manager actually wants: ratios, flags, and categories
- A four-part recipe that turns any plain-English business question into code
- Why a date stored as text is useless, and what you can do once it becomes a real date

---

## Detailed Explanation

### Filtering with several conditions

Booking a hotel, you tick several filters at once: under a price, at least four stars, breakfast included. Each tick is a condition and you see only the rows that pass all of them. Pandas works the same way using boolean masks.

```python
df[(df["city"] == "Pune") & (df["rating"] >= 4.0)]      # BOTH must be true
df[(df["cost_for_two"] < 300) | (df["votes"] > 1000)]   # EITHER may be true
df[~df["city"].isin(["Pune", "Delhi"])]                 # NOT in this list
```

```
&   and     both conditions must be true
|   or      at least one must be true
~   not     flips True and False
```

Every condition goes in its own parentheses, and you must use these symbols, not the words `and` and `or`. A few helpers make conditions shorter:

```python
df["city"].isin(["Mumbai", "Chennai"])        # is the value in this list?
df["rating"].between(4.0, 4.4)                # inclusive on both ends
df["name"].str.contains("Pizza|Burger")       # text match (| means "or" here)
df.query("rating >= 4.0 and cost_for_two <= 500")   # condition written as text
```

> **Common misconception:** "`and` should work, it is just English." Python's `and` compares two single values; Pandas needs `&` to compare two whole columns row by row.

---

### Sorting by one or more columns

`sort_values` orders the rows. The default is smallest first.

```python
df.sort_values("rating", ascending=False)              # highest rating first
df.sort_values(["city", "rating"], ascending=[True, False])
```

The second line sorts cities A to Z, and inside each city puts the highest rating first. This is a **tie-break**, like a school leaderboard that sorts by marks and then by name.

"Top three" questions are sort plus `head`, or one call with `nlargest`:

```python
df.sort_values("votes", ascending=False).head(3)
df.nlargest(3, "votes")        # same idea in one step
df.nsmallest(3, "cost_for_two")
```

Two things to remember. Sorting returns a **new** table and leaves the original unchanged unless you write `df = df.sort_values(...)`. And the old row labels travel with their rows, so after sorting you may see labels like 5, 4, 1. Use `reset_index(drop=True)` if you want a fresh count.

> **Watch out:** `df.sort_values("rating").head(3)` gives the three *worst* ratings. For "best", you need `ascending=False`.

---

### Deriving new columns

Raw tables rarely contain the number a manager asks for. A **derived column** is a calculation saved as a new column, written by assigning to a new name.

```python
d = df.copy()                                       # keep the original safe
d["cost_per_person"] = d["cost_for_two"] / 2        # arithmetic
d["value_score"] = d["rating"] * d["votes"] / d["cost_for_two"]
d["popular"] = np.where(d["votes"] >= 700, "Popular", "Niche")    # two-way if-else
```

For three or more categories, use a small function with `apply`, or bin numbers into labelled ranges with `pd.cut`:

```python
d["budget"] = d["cost_for_two"].apply(
    lambda c: "Budget" if c < 400 else "Mid" if c < 900 else "Premium"
)
pd.cut(d["rating"], bins=[0, 3.9, 4.2, 5], labels=["Low", "Good", "Great"])
```

All of this is vectorised, like the NumPy work earlier: the calculation applies to every row at once, with no loop. Text columns have their own helpers through `.str`, such as `d["name"].str.upper()`.

> **Key mental model:** A derived column is a spreadsheet formula dragged down the whole column, written in one line.

---

### Turning a business question into code

Managers ask in plain English. Translate each question into four parts: which rows to keep, what to calculate, how to order, and what to show.

```
Question: "Among well-rated restaurants that take online orders,
           which give the best value?"

1. Rows to keep    rating >= 4.0 AND online_order == "Yes"
2. Metric          value_score = rating * votes / cost_for_two
3. Order           highest value_score first
4. Columns to show name, city, value_score
```

```python
d["value_score"] = (d["rating"] * d["votes"] / d["cost_for_two"]).round(2)

answer = (
    d[(d["rating"] >= 4.0) & (d["online_order"] == "Yes")]
    .sort_values("value_score", ascending=False)[["name", "city", "value_score"]]
)
```

The parentheses around the whole chain let you break it over several lines, which keeps each step readable.

Always say your filters out loud when you report an answer. A restaurant with the very best score may be missing because it fails a filter, which is exactly what a manager needs to know.

> **Habit worth building:** Write the four parts as comments before you write the code. If you cannot fill all four, the question is not clear yet.

---

### Dates and times: making time usable

A date stored as text, such as `"2026-02-14"`, is like a photograph of a calendar: you can read it, but you cannot do calendar maths. Convert it with `pd.to_datetime` and a whole family of questions opens up.

```python
o["order_date"] = pd.to_datetime(o["order_date"])

o["month"]      = o["order_date"].dt.month         # 2
o["month_name"] = o["order_date"].dt.month_name()  # "February"
o["weekday"]    = o["order_date"].dt.day_name()    # "Saturday"
o["year"]       = o["order_date"].dt.year
```

Once the column is a real date, comparisons and subtraction work:

```python
o[o["order_date"] >= "2026-02-01"]                       # orders from February on
(o["order_date"].max() - o["order_date"].min()).days     # span in days
o.groupby("month")["amount"].sum()                       # monthly totals (preview)
```

If the text is not year-month-day, tell Pandas the format, for example `pd.to_datetime("05/01/2026", format="%d/%m/%Y")` means 5 January. Times work the same way, with `.dt.hour` and `.dt.minute`.

```
Before conversion   dtype is text (str/object)   .dt does not work
After conversion    dtype is datetime64          .dt.month, .dt.day_name() work
```

> **Common misconception:** "A date that looks like a date is a date." Check `df.dtypes`. If it says text, it is only text.

---

### Bringing it together: a mini analysis workflow

```
1. Convert dates and check types      pd.to_datetime, df.dtypes
2. Filter to the rows that matter     (cond1) & (cond2)
3. Derive the metric                  df["metric"] = ...
4. Sort                               sort_values(..., ascending=False)
5. Show only what is needed           [["name", "metric"]]
6. State your filters in the answer   so the reader can trust it
```

Notice that nothing here is new in isolation. The skill is the order: filter, derive, sort, show.

> **Forward connection:** Real datasets are not this tidy. The next two sessions deal with gaps, repeated rows, extreme values, wrong types, and messy text, so that these filters and calculations rest on clean data.

---

## Practice Exercises

**1. Pattern Recognition — Which tool fits?**

Pick the best tool (`&`, `|`, `isin`, `between`, `nlargest`, `np.where`, `pd.cut`) for each:

- A. Restaurants in Pune, Delhi, or Chennai (three cities)
- B. Ratings from 4.0 to 4.5 inclusive
- C. Labelling each restaurant `Popular` or `Niche`
- D. The five restaurants with the most votes

---

**2. Spot The Error — The leaderboard that is upside down**

A student wants the three best-rated restaurants and writes:

```python
df.sort_values("rating").head(3)
```

What does this actually return, and what single change fixes it? Then explain why `df.sort_values("rating")` on its own line does not change `df`.

---

**3. Real-Life Application — A weekend-orders report**

An orders table has `order_id`, `order_date` (text like `2026-03-20`), and `amount`. Describe, step by step, how you would find the total amount of orders placed on a Saturday or Sunday. Mention the conversion step and which part of the date you extract.

---

**4. Concept Detective — The best restaurant that vanished**

Dosa Corner has the highest `value_score`, but your filtered answer for "well-rated restaurants that take online orders" does not include it. Why? Check the table: Dosa Corner has `online_order` equal to `No`. Explain how you would phrase your answer to the manager so nobody is misled.

---

**5. Planning Ahead — Translate the question**

Translate this request into the four-part recipe (rows to keep, metric, order, columns to show) and write out the pandas steps: "Which cheap restaurants (cost for two under 400) are most loved, measured by votes?"
