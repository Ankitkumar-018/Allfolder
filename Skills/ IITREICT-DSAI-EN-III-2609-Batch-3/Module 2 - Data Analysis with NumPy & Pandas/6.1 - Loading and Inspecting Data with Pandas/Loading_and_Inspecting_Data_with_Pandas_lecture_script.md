# Instructor Reference: Session 6.1 — Loading and Inspecting Data with Pandas

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, Pandas, a Zomato-style restaurant CSV | Prior: From NumPy to Pandas: Series and DataFrames | Next: Selecting Data: loc and iloc | Visual load: Medium

**Goal:** Get students to load a CSV into a DataFrame, run a first-look inspection, and spot the obvious problems hiding in a real dataset.

**Student profile:** Can build a small DataFrame from a dictionary and run `head` and `info` on it, but has never opened a messy file.

**Key outcome:** By the end, every student can load a CSV, inspect it with `head`, `info`, `shape`, and `describe`, and list at least three issues they found.

| Block | Minutes |
|---|---|
| Segment 1 — Loading a CSV into a DataFrame | 18 |
| Segment 2 — First look: head, tail, sample, shape | 18 |
| Break 1 | 5 |
| Segment 3 — Reading info and column types | 18 |
| Segment 4 — Summarising with describe and value_counts | 18 |
| Break 2 | 5 |
| Segment 5 — Spotting obvious issues in a Zomato-style dataset | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (do before class):** Run this once to create the practice file. It is a small Zomato-style table that is deliberately a little messy: one rating says `NEW`, one cost is blank, and one restaurant appears twice. Then, if time allows, repeat the demo with a real Zomato export (for example the public Zomato Bangalore restaurants dataset).

```python
csv_text = """name,city,cuisines,rating,votes,cost_for_two,online_order
Biryani House,Pune,"Biryani, North Indian",4.2,820,600,Yes
Pizza Point,Pune,"Pizza, Fast Food",3.9,410,500,Yes
Dosa Corner,Chennai,South Indian,4.5,1250,300,No
Chai Stop,Delhi,"Cafe, Beverages",4.0,95,150,Yes
Spice Route,Mumbai,"Chinese, Thai",NEW,0,900,No
Burger Barn,Delhi,"Burger, Fast Food",3.6,230,400,Yes
Idli Express,Chennai,South Indian,4.4,780,,No
Tandoor Tales,Mumbai,"North Indian, Mughlai",4.1,1520,1200,Yes
Pizza Point,Pune,"Pizza, Fast Food",3.9,410,500,Yes
Green Bowl,Bengaluru,"Healthy Food, Salad",4.3,640,700,Yes
"""
with open("zomato_sample.csv", "w") as f:
    f.write(csv_text)
```

Expected:
```
(no output; a file named zomato_sample.csv now exists in the working folder)
```

---

## SEGMENT 1 — Loading a CSV into a DataFrame `(18 min)`

> Instructor note: Students built DataFrames from dictionaries last session, and read CSV with the `csv` module earlier in Module 1. Name both; today `read_csv` replaces the manual loop.

**Hook-in** `(30 sec)`

"Last session we typed our restaurant table by hand. Real data never arrives that way, it arrives as a file, and one line of Pandas replaces the CSV loop you wrote in Module 1."

**Concept** `(4 min)`

Analogy: Opening a CSV in Pandas is like importing a spreadsheet into a new workbook. Python reads each comma-separated line, treats the first line as headers, and builds a table.

**`pd.read_csv(path)` reads a comma-separated file and returns a DataFrame, using the first row as column names and guessing a data type for every column.**

Why it matters: Loading is the first step of every analysis, and a wrong separator or path produces silent mistakes.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["zomato_sample.csv on disk"] --> B["pd.read_csv"] --> C["DataFrame in memory"] --> D["head, info, describe"]
```

> **Say while pointing:** "The file stays on disk untouched; read_csv gives us a copy in memory, which we then inspect."

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("zomato_sample.csv")
print(type(df))
print(df.shape)
print(df.head(3))

semi = "name;rating\nA;4.1\nB;3.8\n"
with open("semi.csv", "w") as f:
    f.write(semi)
print(pd.read_csv("semi.csv"))
print(pd.read_csv("semi.csv", sep=";"))

print(pd.read_csv("zomato_sample.csv", usecols=["name", "rating"]).head(2))
print(pd.read_csv("zomato_sample.csv", nrows=2))
```

Expected:
```
<class 'pandas.DataFrame'>
(10, 7)
            name     city               cuisines rating  votes  cost_for_two online_order
0  Biryani House     Pune  Biryani, North Indian    4.2    820         600.0          Yes
1    Pizza Point     Pune       Pizza, Fast Food    3.9    410         500.0          Yes
2    Dosa Corner  Chennai           South Indian    4.5   1250         300.0           No
  name;rating
0       A;4.1
1       B;3.8
  name rating
0    A     4.1
1    B     3.8
            name rating
0  Biryani House    4.2
1    Pizza Point    3.9
            name  city               cuisines  rating  votes  cost_for_two online_order
0  Biryani House  Pune  Biryani, North Indian     4.2    820           600          Yes
1    Pizza Point  Pune       Pizza, Fast Food     3.9    410           500          Yes
```

Say: "Look at the semicolon file. With the default comma separator Pandas found one big column. Passing `sep=';'` fixes it. `usecols` loads only the columns you need and `nrows` loads only the first few rows, which is handy for huge files. And notice `cost_for_two` shows `600.0` with a decimal. Keep that in mind, we will come back to why."

Also worth knowing: `pd.read_csv` also accepts a web URL, and `pd.read_excel` and `pd.read_json` follow the same pattern.

**Key point**

**`read_csv` gives you a DataFrame in one line, and `sep`, `usecols`, and `nrows` handle files that are not plain.**

**Room check** `(30 sec)`

> **Ask:** "A file separates fields with semicolons. What do you add to `read_csv`?"
>
> **Answer:** `sep=";"`.

**Student try** `(3 min)`

Load `zomato_sample.csv` into `df`, then print its shape and the first 4 rows.

Success: Prints `(10, 7)` and a four-row table.

---

## SEGMENT 2 — First Look: head, tail, sample, shape `(18 min)`

**Hook-in** `(30 sec)`

"The file loaded without an error, but loading without an error does not mean the data is right. We start with the quickest looks: how big is it, and what do the first and last rows say?"

**Concept** `(4 min)`

Analogy: When you move into a new flat you walk through it first: the front door, the last room, and a couple of random cupboards. `head`, `tail`, and `sample` are that walk-through for a table.

**`head(n)` shows the first n rows, `tail(n)` the last n, `sample(n)` n random rows, and `shape` and `columns` describe the table's size and column names.**

Why it matters: The first rows can look perfect while the last rows are broken, so you always check more than one end of the table.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("zomato_sample.csv")

print(df.head())
print(df.tail(2))
print(df.sample(3, random_state=1))
print(df.shape, df.columns.tolist())
```

Expected:
```
            name     city               cuisines rating  votes  cost_for_two online_order
0  Biryani House     Pune  Biryani, North Indian    4.2    820         600.0          Yes
1    Pizza Point     Pune       Pizza, Fast Food    3.9    410         500.0          Yes
2    Dosa Corner  Chennai           South Indian    4.5   1250         300.0           No
3      Chai Stop    Delhi        Cafe, Beverages    4.0     95         150.0          Yes
4    Spice Route   Mumbai          Chinese, Thai    NEW      0         900.0           No
          name       city             cuisines rating  votes  cost_for_two online_order
8  Pizza Point       Pune     Pizza, Fast Food    3.9    410         500.0          Yes
9   Green Bowl  Bengaluru  Healthy Food, Salad    4.3    640         700.0          Yes
           name       city             cuisines rating  votes  cost_for_two online_order
2   Dosa Corner    Chennai         South Indian    4.5   1250         300.0           No
9   Green Bowl  Bengaluru  Healthy Food, Salad    4.3    640         700.0          Yes
6  Idli Express    Chennai         South Indian    4.4    780           NaN           No
(10, 7) ['name', 'city', 'cuisines', 'rating', 'votes', 'cost_for_two', 'online_order']
```

Say: "Row 4 already shows something odd: the rating says `NEW`. And `Idli Express` has `NaN` for cost. Two issues from just looking. `random_state=1` makes the random sample repeatable so we all see the same rows."

**Key point**

**Look at the head, the tail, and a random sample, because problems hide in the middle and end.**

**Room check** `(30 sec)`

> **Ask:** "Why use `sample` as well as `head`?"
>
> **Answer:** `head` shows only the top, and files are often sorted, so the top may not represent the rest.

**Student try** `(3 min)`

Print the column names as a list, how many rows and columns there are, and the last 3 rows.

Success: Prints the seven column names, `(10, 7)`, and three rows ending with Green Bowl.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the single command that tells you what type Pandas thinks each column is, and how to catch it when Pandas is wrong."

---

## SEGMENT 3 — Reading `info` and Column Types `(18 min)`

**Hook-in** `(30 sec)`

"In Segment 2 you saw `NEW` in the rating column and a `NaN` in the cost column. `info()` puts both clues into one view."

**Concept** `(4 min)`

Analogy: `info()` is the label on a food packet: ingredients (columns), what each is made of (types), and whether anything is missing from the pack (non-null counts).

**`info()` lists each column's name, non-null count, and dtype, and `dtypes` and `isna().sum()` give the same facts separately, so you can check that every column has the type and completeness you expect.**

Why it matters: A number stored as text cannot be averaged, so reading dtypes correctly saves hours.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

df = pd.read_csv("zomato_sample.csv")

df.info()
print(df.dtypes)
print(df.isna().sum())
```

Expected:
```
<class 'pandas.DataFrame'>
RangeIndex: 10 entries, 0 to 9
Data columns (total 7 columns):
 #   Column        Non-Null Count  Dtype  
---  ------        --------------  -----  
 0   name          10 non-null     str    
 1   city          10 non-null     str    
 2   cuisines      10 non-null     str    
 3   rating        10 non-null     str    
 4   votes         10 non-null     int64  
 5   cost_for_two  9 non-null      float64
 6   online_order  10 non-null     str    
dtypes: float64(1), int64(1), str(5)
memory usage: 692.0 bytes
name            0
city            0
cuisines        0
rating          0
votes           0
cost_for_two    1
online_order    0
dtype: int64
```

Say: "Two red flags. `rating` is `str`, but ratings are numbers, so that single `NEW` made Pandas read the whole column as text. And `cost_for_two` has 9 of 10 values and is `float64`, because a missing value is a decimal-style `NaN`, which also turned the whole column into decimals. If your Pandas is older than 3.0 you will see `object` instead of `str`; it means the same."

**Key point**

**Read dtypes with suspicion: a numeric column showing as text, or fewer non-null values than rows, is a problem to fix.**

**Room check** `(30 sec)`

> **Ask:** "A `price` column shows dtype `str`. What does that probably mean?"
>
> **Answer:** At least one value is not a clean number (like `NEW` or `₹500`), so Pandas read the whole column as text.

**Student try** `(3 min)`

Print the number of missing values per column, then print which single column has any.

Success: Prints the counts with `cost_for_two 1`, and identifies `cost_for_two`.

---

## SEGMENT 4 — Summarising with `describe` and `value_counts` `(18 min)`

**Hook-in** `(30 sec)`

"`info` told us about types and gaps. Now we ask about the values: how spread out are the costs, and which cities dominate?"

**Concept** `(4 min)`

Analogy: `describe` is like a school report summary for a class: average, lowest, highest, and the middle student. `value_counts` is the attendance sheet for categories.

**`describe()` summarises numeric columns with count, mean, std, min, quartiles, and max, and `value_counts()` counts how often each category appears, while `nunique()` and `unique()` tell you how many and which categories exist.**

Why it matters: Impossible minimums, extreme maximums, and surprising category counts show up here first.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("zomato_sample.csv")

print(df.describe())
print(df["city"].value_counts())
print(df["city"].nunique())
print(df["online_order"].unique())
print(df.describe(include="all"))
```

Expected:
```
             votes  cost_for_two
count    10.000000      9.000000
mean    615.500000    583.333333
std     491.372511    318.198052
min       0.000000    150.000000
25%     275.000000    400.000000
50%     525.000000    500.000000
75%     810.000000    700.000000
max    1520.000000   1200.000000
city
Pune         3
Chennai      2
Delhi        2
Mumbai       2
Bengaluru    1
Name: count, dtype: int64
5
<StringArray>
['Yes', 'No']
Length: 2, dtype: str
               name  city          cuisines rating        votes  cost_for_two online_order
count            10    10                10     10    10.000000      9.000000           10
unique            9     5                 8      9          NaN           NaN            2
top     Pizza Point  Pune  Pizza, Fast Food    3.9          NaN           NaN          Yes
freq              2     3                 2      2          NaN           NaN            7
mean            NaN   NaN               NaN    NaN   615.500000    583.333333          NaN
std             NaN   NaN               NaN    NaN   491.372511    318.198052          NaN
min             NaN   NaN               NaN    NaN     0.000000    150.000000          NaN
25%             NaN   NaN               NaN    NaN   275.000000    400.000000          NaN
50%             NaN   NaN               NaN    NaN   525.000000    500.000000          NaN
75%             NaN   NaN               NaN    NaN   810.000000    700.000000          NaN
max             NaN   NaN               NaN    NaN   1520.000000   1200.000000          NaN
```

Say: "Notice `rating` is missing from the default `describe()` table, because it is text. That absence is a clue by itself. The `count` for cost is 9, not 10, matching what `info` told us. And `name` shows 10 values but only 9 unique, so one restaurant name repeats."

**Key point**

**`describe` only summarises numeric columns, so a missing column in its output means the type is wrong.**

**Room check** `(30 sec)`

> **Ask:** "`name` has count 10 but unique 9 in `describe(include='all')`. What does that suggest?"
>
> **Answer:** One name appears twice, which could be a duplicate row.

**Student try** `(3 min)`

Print `value_counts()` of `online_order` and the mean `votes`.

Success: `Yes 7`, `No 3`, and a mean of `615.5`.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: we use everything so far like a detective on one file, and write down every issue we find."

---

## SEGMENT 5 — Spotting Obvious Issues in a Zomato-Style Dataset `(18 min)`

**Hook-in** `(30 sec)`

"We have already seen `NEW`, a blank cost, and a repeated name. Now we confirm each one with a targeted check, so we can fix them properly in the cleaning sessions."

**Concept** `(4 min)`

Analogy: A building inspector does not repair the house on the first visit; they walk through, note every crack and leak, and hand over a list. Our job today is the inspection report.

**An inspection report lists each problem with evidence: what the problem is, which column it is in, and how many rows it affects.**

Why it matters: Cleaning without a list leads to missed problems, and the list becomes your plan for the next two sessions.

**Implementation / Demonstration** `(8 min)`

```python
import pandas as pd

pd.set_option("display.max_columns", None)
pd.set_option("display.width", 200)

df = pd.read_csv("zomato_sample.csv")

print(df["rating"].unique())
print(df[df["rating"] == "NEW"])
print(df.duplicated().sum())
print(df[df.duplicated(keep=False)])
print(df["cost_for_two"].min(), df["cost_for_two"].max())
print((df["votes"] == 0).sum())

try:
    print(df["rating"].mean())
except TypeError as e:
    print("TypeError:", e)
```

Expected:
```
<StringArray>
['4.2', '3.9', '4.5', '4.0', 'NEW', '3.6', '4.4', '4.1', '4.3']
Length: 9, dtype: str
          name    city       cuisines rating  votes  cost_for_two online_order
4  Spice Route  Mumbai  Chinese, Thai    NEW      0         900.0           No
1
          name  city          cuisines rating  votes  cost_for_two online_order
1  Pizza Point  Pune  Pizza, Fast Food    3.9    410         500.0          Yes
8  Pizza Point  Pune  Pizza, Fast Food    3.9    410         500.0          Yes
150.0 1200.0
1
TypeError: Cannot perform reduction 'mean' with string dtype
```

Say: "Our report so far: one, `rating` is text because of `NEW`; two, `cost_for_two` has one missing value; three, one row is an exact duplicate; four, one restaurant has zero votes, which explains why it is `NEW`. We will fix them in the next sessions: duplicates and missing values first, then type conversions. If you see `object` in your version, the message will say `Could not convert` instead; it is the same problem."

Also worth knowing: `df.isna().mean()` shows the share of missing values per column.

**Key point**

**Inspect first, write down every issue with evidence, and clean in a later step.**

**Room check** `(30 sec)`

> **Ask:** "Why can't I compute the average rating yet?"
>
> **Answer:** The column is stored as text because of the `NEW` value, so it must be converted to numbers first.

**Student try** `(3 min)`

Write a three-line inspection report for this dataset (what is wrong, in which column, how many rows).

Success: Mentions the `NEW` rating (1 row), the missing cost (1 row), and the duplicate row (1 extra row).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Wrong file path

**Wrong:**
```python
pd.read_csv("zomato_sampel.csv")
```

**Right:**
```python
pd.read_csv("zomato_sample.csv")
```

**Why it matters:** A typo or wrong folder raises `FileNotFoundError`; check the current folder with `import os; os.getcwd()`.

### Mistake 2: Wrong separator

**Wrong:**
```python
pd.read_csv("semi.csv")
```

**Right:**
```python
pd.read_csv("semi.csv", sep=";")
```

**Why it matters:** The wrong separator silently loads one giant column instead of raising an error.

### Mistake 3: Trusting the load because there was no error

**Wrong:**
```python
df = pd.read_csv("zomato_sample.csv")
print(df["rating"].mean())
```

**Right:**
```python
df.info()
print(df.dtypes)
```

**Why it matters:** The wrong version crashes with a `TypeError` because ratings are text; always check dtypes first.

### Mistake 4: Looking only at `head()`

**Wrong:**
```python
df.head()
```

**Right:**
```python
df.head(); df.tail(); df.sample(5)
```

**Why it matters:** Problems often sit in the last rows or the middle, not the first five.

### Mistake 5: Confusing `shape` and `size`

**Wrong:**
```python
print(df.size)  # 70, not 10
```

**Right:**
```python
print(df.shape)  # (10, 7)
```

**Why it matters:** `size` multiplies rows by columns; `shape` gives each separately, which is what you want for counting rows.

**Live room check:**

> **Ask:** "A teammate says 'it loaded with no error, so it is clean.' What is one command you would run to challenge that?"
>
> **Answer:** `df.info()` or `df.isna().sum()`, which reveal wrong types and missing values that loading never flags.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Load tabular data from a CSV into a DataFrame | `pd.read_csv(path)` returns a DataFrame, and `sep`, `usecols`, and `nrows` handle unusual or large files. |
| Inspect data with head, info, shape, and describe | `head`, `tail`, `sample` show rows; `shape` shows size; `info` shows types and gaps; `describe` summarises numbers. |
| Read column types and spot obvious issues | A numeric column showing as text, missing counts, repeated names, and zero values are warning signs. |
| Take a first look at a real dataset such as Zomato restaurant data | Write an inspection report listing each issue, its column, and how many rows it affects, before cleaning anything. |

Quick fire (2 min, cold-call): "Which function loads a CSV? What does `info` show? Why does one `NEW` break a numeric column? What does `shape` return?"

**Path forward:**
Selecting Data: loc and iloc — You can load and inspect a table. Next, you learn to pull out exactly the rows and columns you want, by label with `loc` and by position with `iloc`, which builds on the indexing you already know from lists.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The sample CSV is intentionally flawed. Do not fix the issues in this session; they are the starting point for sessions 7.2 and 8.1.
- Students sometimes save the CSV in a different folder than their notebook. Show `os.getcwd()` and `os.listdir()` early.
- Outputs were generated with Pandas 3.x. In Pandas 2.x, text shows as `object`, the `unique()` result prints as a plain NumPy array, and the `TypeError` message differs.

### Materials Checklist

- [ ] Python 3.10+ and a notebook (Jupyter or Colab)
- [ ] `pip install pandas`
- [ ] `zomato_sample.csv` created with the setup code (or a real Zomato export)
- [ ] `pd.set_option("display.max_columns", None)` so wide tables do not truncate

### Timing Contingencies

- Running short: Skip `usecols` and `nrows`, and skip the `describe(include="all")` print.
- Running ahead: Load a larger real Zomato file and repeat Segments 2 to 5 on it.

### Answer Key

- S1 Student try: `df = pd.read_csv("zomato_sample.csv"); print(df.shape); print(df.head(4))`.
- S2 Student try: `print(df.columns.tolist(), df.shape); print(df.tail(3))`.
- S3 Student try: `print(df.isna().sum())`; only `cost_for_two` has 1.
- S4 Student try: `print(df["online_order"].value_counts()); print(df["votes"].mean())` gives Yes 7, No 3, and 615.5.
- S5 Student try: Issues: rating stored as text because of `NEW` (1 row), `cost_for_two` missing (1 row), duplicate Pizza Point row (1 extra row).

### Glossary

- **CSV:** Comma-separated values, a plain-text table format.
- **read_csv:** The Pandas function that loads a CSV into a DataFrame.
- **dtype:** The data type of a column.
- **NaN:** The marker for a missing value.
- **Non-null count:** How many values in a column are present.
- **Quartile:** A value that splits sorted data into four equal parts (25%, 50%, 75%).
- **Duplicate row:** A row identical to another row in every column.
