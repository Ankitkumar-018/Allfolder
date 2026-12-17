# Instructor Reference: Session 8.1 — Cleaning Data II: Type Conversions and Tidying

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas | Prior: Cleaning Data I: Missing Values and Duplicates | Next: Aggregating and Combining: groupby, merge, and reshape | Visual load: Medium

**Goal:** Get students to turn a messy real-style table (numbers stored as text, inconsistent labels, untidy column names) into a clean, correctly typed table ready for analysis.

**Student profile:** Can find and fix missing values, duplicates, and outliers, and has seen text-typed numeric columns during the first-look inspection in 6.1, but has not yet repaired them.

**Key outcome:** By the end, every student can convert columns to correct types, standardise text with `.str` methods, rename and reorganise columns, and finish with a table where `info()` shows the right type for every column.

| Block | Minutes |
|---|---|
| Segment 1 — Converting column types | 18 |
| Segment 2 — Fixing inconsistent text | 18 |
| Break 1 | 5 |
| Segment 3 — Numbers hiding inside text | 18 |
| Segment 4 — Renaming, reorganising, and parsing mixed dates | 18 |
| Break 2 | 5 |
| Segment 5 — Preparing a messy dataset end to end | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Paste this deliberately messy table at the top of the notebook. Every column is text; names have stray spaces and inconsistent case; costs carry a currency symbol and commas; ratings carry `/5` and one is `NEW`; one vote count has a typo comma; yes/no answers are written five different ways; and the dates come in two formats.

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

raw = pd.DataFrame({
    "Restaurant Name": ["  Biryani House", "pizza point ", "DOSA CORNER", "Chai Stop", "Spice Route", "Burger Barn"],
    "City ": ["pune", "Pune ", "CHENNAI", "delhi", "Mumbai", "Delhi"],
    "Rating (out of 5)": ["4.2/5", "3.9/5", "4.5/5", "NEW", "3.8/5", "3.6/5"],
    "Cost For Two (INR)": ["₹600", "₹500", "₹1,200", "₹150", "₹900", "₹400"],
    "Votes": ["820", "410", "1250", "95", "310", "2,30"],
    "Online Order": ["Yes", "yes", "N", "Y", "no", "YES"],
    "Opened": ["2019-03-15", "15/07/2020", "2018-11-02", "2021-01-20", "2017-06-30", "2022-09-05"],
})
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — Converting Column Types `(18 min)`

> Instructor note: Students saw `str` columns that should be numbers in 6.1 and dates in 7.1 (`to_datetime`). Name both; today we systematise it.

**Hook-in** `(30 sec)`

"In 6.1 one stray word, `NEW`, made a whole rating column text, and in 7.1 you converted a date column. Today we fix every wrong type in one table."

**Concept** `(4 min)`

Analogy: A number written on a label is just ink. Until you read it as a quantity you cannot add it to anything. Type conversion is telling Pandas "read this ink as a number".

**A data type decides what you can do with a column, `astype` converts when every value is valid, and `pd.to_numeric(..., errors="coerce")` converts what it can and turns the rest into `NaN`.**

Why it matters: Sums, averages, sorting, and comparisons on text give wrong answers, such as `"9" > "10"` being True.

**Implementation / Demonstration** `(8 min)`

```python
raw.info()

s = pd.Series(["10", "20", "x", "40"])
print(pd.to_numeric(s, errors="coerce").tolist())
try:
    pd.to_numeric(s)
except ValueError as e:
    print("ValueError:", e)

print(pd.Series(["1", "2", "3"]).astype(int).tolist(), pd.Series([1.0, 2.0]).astype(int).tolist())
print(pd.Series(["Yes", "No"]).astype("category").dtype)
print(pd.Series([1, 2, 3]).astype(str).tolist(), pd.Series(["1.5", "2.5"]).astype(float).sum())
print(pd.to_numeric(pd.Series(["4", "5"]), downcast="integer").dtype)
```

Expected:
```
<class 'pandas.DataFrame'>
RangeIndex: 6 entries, 0 to 5
Data columns (total 7 columns):
 #   Column              Non-Null Count  Dtype
---  ------              --------------  -----
 0   Restaurant Name     6 non-null      str  
 1   City                6 non-null      str  
 2   Rating (out of 5)   6 non-null      str  
 3   Cost For Two (INR)  6 non-null      str  
 4   Votes               6 non-null      str  
 5   Online Order        6 non-null      str  
 6   Opened              6 non-null      str  
dtypes: str(7)
memory usage: 468.0 bytes
[10.0, 20.0, nan, 40.0]
ValueError: Unable to parse string "x" at position 2
[1, 2, 3] [1, 2]
category
['1', '2', '3'] 4.0
int8
```

Say: "Every column is `str`, so nothing numeric works yet. With `errors='coerce'` the bad value `x` became `NaN` instead of crashing; the plain call raised an error, which is sometimes what you want so you notice. `astype(int)` works only when every value is clean. And a `category` type suits a small set of repeated labels like Yes/No. On older Pandas the `str` shows as `object`."

**Key point**

**Pick the right type for each column, and use `coerce` when you want bad values turned into `NaN` instead of errors.**

**Room check** `(30 sec)`

> **Ask:** "What does `pd.to_numeric(pd.Series(['3', 'abc']), errors='coerce')` return?"
>
> **Answer:** `[3.0, NaN]`; the unparseable `abc` becomes `NaN`.

**Student try** `(3 min)`

Convert `pd.Series(["5", "12", "n/a", "7"])` to numbers with `coerce` and print the sum.

Success: Prints `24.0` (the `NaN` is skipped).

---

## SEGMENT 2 — Fixing Inconsistent Text `(18 min)`

**Hook-in** `(30 sec)`

"Look at the `City` column: `pune`, `Pune `, `CHENNAI`. A human reads two Punes; Pandas sees two different cities, and every group-by later would split them."

**Concept** `(4 min)`

Analogy: A contact list with "Rahul Sharma", "rahul sharma", and "Rahul Sharma " has three entries for one person. Standardising text is merging them into one agreed spelling.

**The `.str` accessor applies string methods to a whole column, and `strip`, `lower`, `title`, `replace`, and `map` are the core tools for making text consistent.**

Why it matters: Inconsistent labels split groups, break joins, and make `nunique()` wrong.

**Implementation / Demonstration** `(8 min)`

```python
t = pd.Series(["  Biryani House", "pizza point ", "DOSA CORNER"])
print(t.str.strip().tolist())
print(t.str.strip().str.title().tolist())
print(t.str.lower().str.strip().str.replace(" ", "_").tolist())
print(t.str.len().tolist())
print(t.str.strip().str.title().str.len().tolist())

print(raw["City "].str.strip().str.title().tolist())
print(raw["Online Order"].str.strip().str.lower().str[0].map({"y": "Yes", "n": "No"}).tolist())

print(pd.Series(["Pune", "pune"]).nunique(), pd.Series(["Pune", "pune"]).str.lower().nunique())
```

Expected:
```
['Biryani House', 'pizza point', 'DOSA CORNER']
['Biryani House', 'Pizza Point', 'Dosa Corner']
['biryani_house', 'pizza_point', 'dosa_corner']
[15, 12, 11]
[13, 11, 11]
['Pune', 'Pune', 'Chennai', 'Delhi', 'Mumbai', 'Delhi']
['Yes', 'Yes', 'No', 'Yes', 'No', 'Yes']
2 1
```

Say: "The length check proves the invisible spaces: 15 characters before and 13 after for the first name. For yes/no we took the lower-case first letter and mapped `y` to `Yes` and `n` to `No`, which handles `Y`, `yes`, and `YES` in one go. Last line: `Pune` and `pune` count as 2 cities until we lower-case them."

**Key point**

**Standardise text with `strip`, a consistent case, and a mapping before you group, count, or join on it.**

**Room check** `(30 sec)`

> **Ask:** "Why can `nunique()` say 5 cities when there are really 4?"
>
> **Answer:** Spelling, case, or spaces differ (`Pune` versus `pune `), so identical places count as different values.

**Student try** `(3 min)`

Clean `pd.Series([" mumbai", "MUMBAI ", "Mumbai"])` so all three become `Mumbai`, and print `nunique()`.

Success: Prints `1`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the numbers that are stuck inside text, like `₹1,200` and `4.2/5`."

---

## SEGMENT 3 — Numbers Hiding Inside Text `(18 min)`

**Hook-in** `(30 sec)`

"`Cost` says `₹1,200` and `Rating` says `4.2/5`. These are numbers wearing costumes. We strip the costume off, then convert."

**Concept** `(4 min)`

Analogy: Peeling an orange: first remove the peel (symbols, commas, units), then you can count the segments (the number). Clean the text first, convert second.

**To convert messy numeric text: remove the extra characters with `str.replace` or pull the number out with `str.extract` and a pattern, then apply `pd.to_numeric`.**

Why it matters: Real exports almost always carry currency symbols, thousand separators, and units.

**Implementation / Demonstration** `(8 min)`

```python
c = raw["Cost For Two (INR)"].str.replace("₹", "", regex=False).str.replace(",", "", regex=False)
print(c.tolist())
print(raw["Rating (out of 5)"].str.replace("/5", "", regex=False).tolist())
print(raw["Rating (out of 5)"].str.extract(r"([\d.]+)")[0].tolist())

print(raw["Votes"].tolist())
v = raw["Votes"].str.replace(",", "", regex=False)
print(v.tolist())
print(pd.to_numeric(v).tolist())

rating = pd.to_numeric(raw["Rating (out of 5)"].str.extract(r"([\d.]+)")[0])
print(rating.tolist())
```

Expected:
```
['600', '500', '1200', '150', '900', '400']
['4.2', '3.9', '4.5', 'NEW', '3.8', '3.6']
['4.2', '3.9', '4.5', nan, '3.8', '3.6']
['820', '410', '1250', '95', '310', '2,30']
['820', '410', '1250', '95', '310', '230']
[820, 410, 1250, 95, 310, 230]
[4.2, 3.9, 4.5, nan, 3.8, 3.6]
```

Say: "`str.replace('/5', '')` left `NEW` as text, which would crash a plain conversion. `str.extract(r'([\d.]+)')` pulls out the digits-and-dot pattern and returns `NaN` where there is none, so `NEW` becomes a real missing value in one step. Careful with the last vote: `2,30` was probably a typo for `230`, and removing the comma gave 230. A cleaning rule can hide a data-entry problem, so note it in your report and ask the data owner when it matters."

**Key point**

**Strip symbols and separators (or `extract` the number), then convert, and let non-numbers become `NaN`.**

**Room check** `(30 sec)`

> **Ask:** "How would I turn `'Rs. 1,250'` into the number 1250?"
>
> **Answer:** Remove `Rs.`, spaces, and the comma with `str.replace`, or extract with a pattern such as `r"([\d]+)"` after removing commas, then use `pd.to_numeric`.

**Student try** `(3 min)`

Convert `pd.Series(["₹1,500", "₹250", "₹12,000"])` to numbers and print their sum.

Success: Prints `13750`.

---

## SEGMENT 4 — Renaming, Reorganising, and Parsing Mixed Dates `(18 min)`

**Hook-in** `(30 sec)`

"Our column names are `Cost For Two (INR)` and `City ` with a trailing space. Nobody wants to type those, and the trailing space is a trap."

**Concept** `(4 min)`

Analogy: Column names are the labels on filing-cabinet drawers. Short, consistent, lower-case labels make it faster to find things and impossible to mistype.

**Tidy column names are lower-case, free of spaces and units, and descriptive, you can clean all of them at once through `df.columns.str`, rename a few with `rename`, and reorder or drop columns by selecting a list.**

Why it matters: Clean names make code shorter and prevent `KeyError`s from hidden spaces.

**Implementation / Demonstration** `(8 min)`

```python
print(raw.columns.tolist())

cols = (raw.columns.str.strip().str.lower()
        .str.replace(r"\(.*\)", "", regex=True)
        .str.strip().str.replace(" ", "_"))
print(cols.tolist())

d = raw.copy()
d.columns = cols
d = d.rename(columns={"restaurant_name": "name", "cost_for_two": "cost"})
print(d.columns.tolist())

d2 = d[["name", "city", "cost"]]
print(d2.columns.tolist())
d3 = d.drop(columns=["opened"])
print(d3.shape)

print(pd.to_datetime(raw["Opened"], errors="coerce").tolist())
print(pd.to_datetime(raw["Opened"], format="mixed").tolist())
```

Expected:
```
['Restaurant Name', 'City ', 'Rating (out of 5)', 'Cost For Two (INR)', 'Votes', 'Online Order', 'Opened']
['restaurant_name', 'city', 'rating', 'cost_for_two', 'votes', 'online_order', 'opened']
['name', 'city', 'rating', 'cost', 'votes', 'online_order', 'opened']
['name', 'city', 'cost']
(6, 6)
[Timestamp('2019-03-15 00:00:00'), NaT, Timestamp('2018-11-02 00:00:00'), Timestamp('2021-01-20 00:00:00'), Timestamp('2017-06-30 00:00:00'), Timestamp('2022-09-05 00:00:00')]
[Timestamp('2019-03-15 00:00:00'), Timestamp('2020-07-15 00:00:00'), Timestamp('2018-11-02 00:00:00'), Timestamp('2021-01-20 00:00:00'), Timestamp('2017-06-30 00:00:00'), Timestamp('2022-09-05 00:00:00')]
```

Say: "Four steps on the names: strip spaces, lower-case, drop the bracketed units, and swap spaces for underscores. `rename` handles the few that need a better name. With mixed date formats, plain `to_datetime` with `coerce` lost `15/07/2020` as `NaT` (the date version of `NaN`). `format='mixed'` reads each value on its own. Be careful: if a column could contain `03/04/2026`, mixed parsing has to guess day or month, so prefer fixing the source or choosing one format with `format=`."

**Key point**

**Make column names lower-case with underscores, rename the awkward ones, and tell Pandas how your dates are written.**

**Room check** `(30 sec)`

> **Ask:** "A `KeyError: 'city'` appears even though the column looks like `city`. What is the likely cause?"
>
> **Answer:** A hidden trailing space or different case in the real name (`'City '`); print `df.columns.tolist()` to see it.

**Student try** `(3 min)`

Rename the columns of `pd.DataFrame({" Total Sales ": [1], "Order ID": [2]})` to `total_sales` and `order_id` using `df.columns.str`.

Success: Prints `['total_sales', 'order_id']`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break, every tool goes into one recipe, and we finish with a table where every column has the right type."

---

## SEGMENT 5 — Preparing a Messy Dataset End to End `(18 min)`

**Hook-in** `(30 sec)`

"One table, six problems: names, text case, symbols, typos, yes/no variants, dates. We clean it top to bottom and prove it worked with `info()`."

**Concept** `(4 min)`

Analogy: A kitchen prep checklist: wash, peel, chop, then cook. A cleaning script is the prep checklist, and running it again on tomorrow's file gives the same clean result.

**A reproducible cleaning script fixes names first, then text, then numbers, then dates, and ends with `info()` and a quick calculation to prove the types are right.**

Why it matters: A script can be rerun on new data, while manual edits cannot.

**Implementation / Demonstration** `(8 min)`

```python
d = raw.copy()
d.columns = (raw.columns.str.strip().str.lower()
             .str.replace(r"\(.*\)", "", regex=True)
             .str.strip().str.replace(" ", "_"))
d = d.rename(columns={"restaurant_name": "name", "cost_for_two": "cost"})

d["name"] = d["name"].str.strip().str.title()
d["city"] = d["city"].str.strip().str.title()
d["rating"] = pd.to_numeric(d["rating"].str.replace("/5", "", regex=False), errors="coerce")
d["cost"] = pd.to_numeric(d["cost"].str.replace("[₹,]", "", regex=True))
d["votes"] = pd.to_numeric(d["votes"].str.replace(",", "", regex=False))
d["online_order"] = d["online_order"].str.strip().str.lower().str[0].map({"y": "Yes", "n": "No"})
d["opened"] = pd.to_datetime(d["opened"], format="mixed")

print(d)
d.info()
print(d["rating"].mean().round(2), d["cost"].mean(), d["votes"].sum())
print(d.groupby("city")["cost"].mean().round(0).to_dict())
print(d["opened"].dt.year.tolist())
```

Expected:
```
            name     city  rating  cost  votes online_order     opened
0  Biryani House     Pune     4.2   600    820          Yes 2019-03-15
1    Pizza Point     Pune     3.9   500    410          Yes 2020-07-15
2    Dosa Corner  Chennai     4.5  1200   1250           No 2018-11-02
3      Chai Stop    Delhi     NaN   150     95          Yes 2021-01-20
4    Spice Route   Mumbai     3.8   900    310           No 2017-06-30
5    Burger Barn    Delhi     3.6   400    230          Yes 2022-09-05
<class 'pandas.DataFrame'>
RangeIndex: 6 entries, 0 to 5
Data columns (total 7 columns):
 #   Column        Non-Null Count  Dtype         
---  ------        --------------  -----         
 0   name          6 non-null      str           
 1   city          6 non-null      str           
 2   rating        5 non-null      float64       
 3   cost          6 non-null      int64         
 4   votes         6 non-null      int64         
 5   online_order  6 non-null      str           
 6   opened        6 non-null      datetime64[us]
dtypes: datetime64[us](1), float64(1), int64(2), str(3)
memory usage: 468.0 bytes
4.0 625.0 3115
{'Chennai': 1200.0, 'Delhi': 275.0, 'Mumbai': 900.0, 'Pune': 550.0}
[2019, 2020, 2018, 2021, 2017, 2022]
```

Say: "Compare with the `info()` at the start: the seven text columns are now `str` only where text belongs (name, city, online_order), `float64` for rating, `int64` for cost and votes, and `datetime64` for the date. The only remaining gap is Chai Stop's rating, honestly `NaN` because it was `NEW`; that is where session 7.2's fill or drop decision comes in. And now the calculations work: average rating 4.0, total votes 3115, and cost by city, which only works because 'Delhi' is spelled the same way in both rows."

**Key point**

**A clean dataset is proved by `info()`: every column holds the type it should, and every label is spelled one way.**

**Room check** `(30 sec)`

> **Ask:** "Why did `groupby('city')` give 4 groups instead of 6?"
>
> **Answer:** We standardised the city text first, so `pune`, `Pune `, and so on became one `Pune`, and likewise for Delhi.

**Student try** `(3 min)`

Run the script and print the restaurants opened after 2020, with their `name` and `opened` year.

Success: Prints `Chai Stop` (2021) and `Burger Barn` (2022).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Converting before cleaning

**Wrong:**
```python
raw["Cost For Two (INR)"].astype(int)
```

**Right:**
```python
raw["Cost For Two (INR)"].str.replace("[₹,]", "", regex=True).astype(int)
```

**Why it matters:** The wrong version raises `ValueError: invalid literal for int() with base 10: '₹600'`.

### Mistake 2: Forgetting `.str` before a string method

**Wrong:**
```python
raw["City "].strip()
```

**Right:**
```python
raw["City "].str.strip()
```

**Why it matters:** A Series has no `strip` method; the `.str` accessor applies it to each value.

### Mistake 3: Not assigning the cleaned result

**Wrong:**
```python
d["city"].str.strip().str.title()
```

**Right:**
```python
d["city"] = d["city"].str.strip().str.title()
```

**Why it matters:** String methods return a new Series; without assignment the column is unchanged.

### Mistake 4: Letting `coerce` hide problems

**Wrong:**
```python
d["votes"] = pd.to_numeric(d["votes"], errors="coerce")   # '2,30' silently becomes NaN
```

**Right:**
```python
bad = d[pd.to_numeric(d["votes"], errors="coerce").isna()]   # inspect first
print(bad)
```

**Why it matters:** `coerce` turns every failure into `NaN`, so you must check how many values were lost and why.

### Mistake 5: Cleaning order, with duplicates exposed too late

**Wrong:**
```python
d = d.drop_duplicates()   # before standardising text
d["name"] = d["name"].str.strip().str.title()
```

**Right:**
```python
d["name"] = d["name"].str.strip().str.title()
d = d.drop_duplicates()
```

**Why it matters:** `pizza point ` and `Pizza Point` look different until the text is standardised, so the duplicate is missed.

**Live room check:**

> **Ask:** "After cleaning, how many rows became `NaN` in `rating`, and why is that the correct result?"
>
> **Answer:** One, Chai Stop, whose rating was the word `NEW`; it is genuinely unknown, so `NaN` is honest.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Convert columns to the correct data types | Use `astype` for clean values and `pd.to_numeric(errors="coerce")` or `pd.to_datetime` when some values may fail; confirm with `info()`. |
| Fix inconsistent formatting and text issues | Use `.str.strip()`, a consistent case, `.str.replace`, `.str.extract`, and `map` to make text uniform and pull numbers out of text. |
| Rename and reorganise columns for clarity | Clean all names with `df.columns.str...`, use `rename` for a few, and select or `drop` to reorder and remove columns. |
| Prepare a messy real dataset for analysis | Clean in order (names, text, numbers, dates), prove with `info()`, and keep it as a reusable script. |

Quick fire (2 min, cold-call): "What does `coerce` do? Why `.str`? How do you remove a currency symbol? What shows you the final types?"

**Path forward:**
Aggregating and Combining: groupby, merge, and reshape — Your table is now clean and correctly typed. Next, you summarise it by category with `groupby`, combine tables with `merge`, a pattern you will meet again as joins in SQL, and reshape data with `pivot_table` and `melt`.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Print `info()` before and after in the same cell so students see the transformation.
- The `2,30` vote typo is on purpose. Use it to teach that cleaning rules can hide data-entry problems.
- Outputs were generated with Pandas 3.x. In Pandas 2.x text shows as `object`, `datetime64[ns]` replaces `[us]`, and `format="mixed"` requires Pandas 2.0 or newer.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install numpy pandas`
- [ ] The setup DataFrame `raw` pasted at the top of the notebook (it contains the `₹` symbol, so use UTF-8)

### Timing Contingencies

- Running short: Skip `astype("category")`, `downcast`, and the length check.
- Running ahead: Add `df["city"].astype("category")` and compare memory use with `df.memory_usage(deep=True)`.

### Answer Key

- S1 Student try: `pd.to_numeric(pd.Series(["5", "12", "n/a", "7"]), errors="coerce").sum()` gives `24.0`.
- S2 Student try: `s.str.strip().str.title()` then `.nunique()` gives `1`.
- S3 Student try: `pd.to_numeric(s.str.replace("[₹,]", "", regex=True)).sum()` gives `13750`.
- S4 Student try: `df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")`.
- S5 Student try: `d[d["opened"].dt.year > 2020][["name", "opened"]]`.

### Glossary

- **dtype:** The data type of a column.
- **astype:** Converts a column to a given type.
- **coerce:** Turns values that cannot be converted into `NaN` (or `NaT` for dates).
- **`.str` accessor:** Applies string methods to every value of a text column.
- **Regex:** A pattern for matching text, such as `[\d.]+` for digits and dots.
- **Tidy data:** Each column is one variable with one type, each row one record, consistent labels.
- **NaT:** "Not a Time", the missing marker for dates.
