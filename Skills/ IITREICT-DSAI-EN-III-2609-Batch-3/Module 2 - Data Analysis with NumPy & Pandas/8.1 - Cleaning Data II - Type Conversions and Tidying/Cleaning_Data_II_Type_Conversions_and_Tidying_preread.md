# Cleaning Data II: Type Conversions and Tidying

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 45, "rankSpacing": 65, "diagramPadding": 20}} }%%
flowchart TB
  subgraph Foundation["Where You're Starting From"]
    P1(["Previous Session<br/><b>Cleaning Data I: Missing Values and Duplicates</b><br/><i>&#40;Missing Values, Outliers&#41;</i><br/>You learned to find and fix gaps, repeated rows, and extreme values with rules you can defend."])
  end
  CS{{Current Session<br/><b>Cleaning Data II: Type Conversions and Tidying</b><br/><i>Repair wrong data types, messy text, and untidy column names so a raw file becomes analysis-ready</i><br/>Type Conversions &middot; Tidy Data &middot; Messy Text Fields &middot; Column Names}}
  subgraph Value["Why This Matters"]
    CV(["Course Value<br/><b>Clean Input for Everything Ahead</b><br/>Grouping, joining tables, SQL comparisons, and model features all break on text-typed numbers and inconsistent labels."])
    RV(["Real-Life Value<br/><b>Data Rarely Arrives Clean</b><br/>Exports from apps and spreadsheets are full of currency symbols, stray spaces, and mixed date formats, and analysts spend much of their time fixing them."])
  end
  subgraph Future["Where This Leads Next"]
    F1(["Upcoming Session<br/><b>Aggregating and Combining: groupby, merge, and reshape</b><br/><i>&#40;groupby, merge&#41;</i><br/>Summarises clean data by category and combines tables."])
    F2(["Upcoming Session<br/><b>Databases and the SQL Landscape: SELECT Basics</b><br/><i>&#40;SQL, Tables&#41;</i><br/>Starts querying relational databases with SELECT."])
    F3(["Upcoming Module<br/><b>Module 3 Part B: Visualization and Data Storytelling</b><br/><i>&#40;Charts, Insights&#41;</i><br/>Turns clean data into charts and business stories."])
  end
  P1 ==>|&nbsp;Fix Values&nbsp;| CS
  CS ==>|&nbsp;Course Path&nbsp;| CV
  CS ==>|&nbsp;Real-Life Use&nbsp;| RV
  CS ==>|&nbsp;Summarise&nbsp;| F1
  F1 ==>|&nbsp;New Language&nbsp;| F2
  F2 ==>|&nbsp;Show Insights&nbsp;| F3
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

- Why a column of numbers can secretly be text, and the small conversion tools that fix it
- How invisible spaces and mixed capitalisation quietly split one city into several
- How to peel currency symbols, commas, and units off numbers so they become real numbers
- How to give columns short, clean names that you will not mistype
- A complete recipe that turns a messy table into a clean one, proved by a single `info()` call

---

## Detailed Explanation

### Data types: why "600" is not 600

A number written as text, like `"600"`, is just ink. You can print it, but you cannot add it, average it, or sort it correctly. Even comparisons go wrong: as text, `"9"` is greater than `"10"` because the characters are compared one by one.

`df.info()` is where you catch this. A column that should be numeric but shows `str` (or `object` in older Pandas) needs converting.

```python
pd.Series(["1", "2", "3"]).astype(int)                  # works: every value is clean
pd.to_numeric(pd.Series(["10", "20", "x"]))             # ValueError: cannot parse "x"
pd.to_numeric(pd.Series(["10", "20", "x"]), errors="coerce")   # [10.0, 20.0, NaN]
pd.Series(["Yes", "No", "Yes"]).astype("category")      # a small set of repeated labels
```

`astype` is strict and works only when every value is valid. **`errors="coerce"`** is forgiving: whatever cannot be converted becomes `NaN` (or `NaT` for dates). The strict version is useful when you want to be told about problems; the forgiving one is useful when you have decided what to do about them.

> **Key mental model:** Converting a type is a question to the data: "Can every value be read as this?" If not, decide whether to stop, or to turn the failures into `NaN`.

---

### Fixing inconsistent text

Humans read `pune`, `Pune `, and `CHENNAI` as places. Pandas sees three different strings, and after a `groupby` you would get separate groups for what is really one city.

```
"pune"      "Pune "      "PUNE"        <- Pandas: 3 different cities
        .str.strip().str.title()
"Pune"      "Pune"       "Pune"        <- 1 city
```

The `.str` accessor applies a string method to every value of a column:

```python
s.str.strip()               # remove spaces at the start and end
s.str.lower()               # all lower case   (.str.upper(), .str.title() too)
s.str.replace(" ", "_")     # swap text
s.str.len()                 # length: reveals invisible spaces
```

Inconsistent yes/no answers (`Yes`, `yes`, `Y`, `YES`, `N`, `no`) are fixed with a small mapping. Take the lower-case first letter and translate it:

```python
d["online_order"].str.strip().str.lower().str[0].map({"y": "Yes", "n": "No"})
```

You can prove the problem with `nunique()`: `pd.Series(["Pune", "pune"]).nunique()` is 2, and after `.str.lower()` it is 1.

> **Common misconception:** "Extra spaces are harmless." They are invisible to you but not to Pandas, and they cause missing groups, failed joins, and confusing `KeyError`s.

---

### Numbers hiding inside text

Real exports often write numbers with decoration: `₹1,200`, `4.2/5`, `12 km`. The recipe is: **peel first, convert second.**

```
"₹1,200"  -> remove "₹" and "," -> "1200"  -> pd.to_numeric -> 1200
"4.2/5"   -> remove "/5"        -> "4.2"   -> pd.to_numeric -> 4.2
```

```python
cost = df["cost"].str.replace("[₹,]", "", regex=True)       # remove symbol and commas
rating = df["rating"].str.extract(r"([\d.]+)")[0]            # pull out the number
rating = pd.to_numeric(rating)                               # then convert
```

`str.extract` with a pattern like `([\d.]+)` means "find the digits and dots". If a value has none, such as the word `NEW`, it becomes `NaN` automatically, which is exactly the honest answer: the rating is unknown.

A warning about rules that are too helpful: a value like `"2,30"` becomes 230 once the comma is removed, but it may have been a typo for something else. A cleaning rule can hide a data-entry problem, so note such cases in your report.

> **Habit worth building:** After converting with `coerce`, count the new `NaN`s. If more became missing than you expected, something in the text is still unhandled.

---

### Tidy column names

Column names are the labels on your filing-cabinet drawers. Names like `Cost For Two (INR)` and `City ` (with a trailing space) are slow to type and easy to get wrong.

```
Before                   After
Restaurant Name          name
City                     city          <- note the old name had a trailing space
Rating (out of 5)        rating
Cost For Two (INR)       cost
Online Order             online_order
```

You can clean every name at once through `df.columns.str`, then rename a few by hand:

```python
df.columns = (df.columns.str.strip().str.lower()
              .str.replace(r"\(.*\)", "", regex=True)    # drop the (units) part
              .str.strip().str.replace(" ", "_"))
df = df.rename(columns={"restaurant_name": "name", "cost_for_two": "cost"})
```

To reorder or remove columns, select a list or use `drop`:

```python
df[["name", "city", "cost"]]       # keep only these, in this order
df.drop(columns=["opened"])        # remove one
```

The goal of **tidy data** is simple: each column is one kind of fact with one type, each row is one record, and each label is spelled one way.

> **Rule of thumb:** If you would have to look up how to type a column name, rename it.

---

### Dates that arrive in different formats

Dates are the messiest type. A column may hold `2019-03-15` in some rows and `15/07/2020` in others.

```python
pd.to_datetime(s, errors="coerce")        # unreadable ones become NaT
pd.to_datetime(s, format="mixed")         # read each value on its own
pd.to_datetime("05/01/2026", format="%d/%m/%Y")    # tell Pandas the order
```

`NaT` ("Not a Time") is the date version of `NaN`. Plain conversion with `coerce` loses the odd-format dates, while `format="mixed"` rescues them. But mixed parsing has to guess whether `03/04/2026` means 4 March or 3 April, so whenever you can, state the format yourself or fix the source.

> **Watch out:** A date that parses is not necessarily a date that parsed *correctly*. Spot-check a few against the original text.

---

### Bringing it together: a reusable cleaning script

The order matters, like a kitchen prep list: wash, peel, chop, then cook.

```
1. Clean column names      strip, lower, remove units, underscores
2. Standardise text        strip + title/lower, map yes/no variants
3. Peel numbers            replace symbols, extract, then to_numeric
4. Convert dates           to_datetime with a stated format
5. Prove it                df.info() and one real calculation
```

After cleaning, the proof is that `info()` shows `float64` or `int64` for numbers, `datetime64` for dates, and `str` only where text belongs. Then calculations work: an average rating, total votes, a cost average per city that gives four cities instead of six spellings.

Because it is a script, you can rerun it tomorrow on a fresh file. A hand edit in a spreadsheet cannot be repeated or checked.

> **Forward connection:** With clean types and consistent labels you can now summarise by category with `groupby` and combine tables with `merge`, both of which depend on labels matching exactly.

---

## Practice Exercises

**1. Pattern Recognition — Which tool fixes it?**

Match each problem to the best tool (`astype`, `to_numeric(errors="coerce")`, `str.strip`, `str.extract`, `rename`, `to_datetime`):

- A. A `city` column where some values end with a space
- B. A `price` column with values like `"150"`, `"200"`, and `"n/a"`
- C. A rating written as `"4.2/5"`
- D. A column named `Total Sales (INR)` that you want to call `total_sales`

---

**2. Spot The Error — The cleaning step that does nothing**

```python
df["city"].str.strip().str.title()
print(df["city"].tolist())    # still shows ' pune' and 'Pune '
```

The cleaning line ran without an error, but the column is unchanged. What is missing, and why?

---

**3. Real-Life Application — A food-delivery export**

You receive an order file where `amount` looks like `"₹1,250"`, `status` has values `Delivered`, `delivered`, and `DELIVERED `, and `order_time` mixes `2026-03-05` and `05/03/2026`. List the exact cleaning steps, in order, for each of the three columns.

---

**4. Concept Detective — Six cities or four?**

A table holds `Pune`, `pune`, `Pune ` (trailing space), `Delhi`, `delhi`, and `Mumbai`. `nunique()` returns 6, yet the business only operates in 3 cities. Explain why, and show the single chain of `.str` methods that gives the right count.

---

**5. Planning Ahead — Proving it is clean**

After cleaning a 5,000-row restaurant file, you need to convince your manager it is ready. Make a checklist of at least four checks you would run (for example `info()` types, `nunique()` on label columns, counting new `NaN`s after `coerce`) and say what a passing result looks like for each.
