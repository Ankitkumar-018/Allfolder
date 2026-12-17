# Instructor Reference: Session 3.1 — Python Files, JSON & Error Handling

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, `csv`, `json`, shared practice files from `_shared_data/make_data.py` | Prior: Python Functions & Reusable Code | Next: SQL: Querying & Aggregating | Visual load: Low

**Goal:** Get students to read text, CSV, and JSON files from disk with a `with` block, and to write loaders that survive a missing file, a malformed file, or one bad row.

**Student profile:** Has written variables, conditionals, loops, dictionaries, and functions on small in-memory food-delivery orders, but has never opened a file from Python.

**Key outcome:** By the end, every student can load `orders.csv` into dictionaries, load `orders.json` into nested dictionaries and lists, and wrap both in functions that return a stated fallback instead of crashing.

| Block | Minutes |
|---|---|
| Segment 1 — Reading text files with a with-block | 18 |
| Segment 2 — CSV files with DictReader | 18 |
| Break 1 | 5 |
| Segment 3 — JSON files into dictionaries and lists | 18 |
| Segment 4 — try/except: a missing file must not crash the script | 18 |
| Break 2 | 5 |
| Segment 5 — Malformed JSON and bad rows | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Run `python make_data.py` from `_shared_data/` once, then copy `orders.csv`, `restaurants.csv`, `orders.json`, and `orders_broken.json` into the notebook's folder. These are the same orders students will reuse for the rest of Module 1. `orders.csv` has 24 rows and is deliberately imperfect: some `delivery_min` values are `999` or blank, and some `rating` values are `NA` or blank.

---

## SEGMENT 1 — Reading Text Files with a with-Block `(18 min)`

> Instructor note: Functions were taught in 2.2. Name them; they get real data to work on today.

**Hook-in** `(30 sec)`

"In 2.2 you wrapped order-processing loops into functions, but those orders were typed into the notebook. Real orders live in files on disk, so today the functions get real data."

**Concept** `(4 min)`

Analogy: Opening a file is like borrowing a library book. You must return it when you finish, or nobody else can use it and the library loses track. A `with` block is a librarian who takes the book back for you the moment you walk away.

**A `with open(path) as f:` block opens a file, lets you read it inside the indented block, and closes it automatically when the block ends, even if an error occurs.**

Why it matters: Unclosed files can lose written data and lock the file, and `with` removes the need to remember.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["open the file"] --> B["indented block: read it"] --> C["block ends: file closes itself"]
```

> **Say while pointing:** "The file is open only while we are inside the indented block; the moment the indentation ends, Python closes it for us."

**Implementation / Demonstration** `(8 min)`

```python
f = open("orders.csv")
text = f.read()
print(f.closed)
f.close()
print(f.closed)

with open("orders.csv") as f:
    text = f.read()
print(f.closed)
print(type(text), len(text))
print(text[:60])

with open("orders.csv") as f:
    first = f.readline().strip()
print(first)

with open("orders.csv") as f:
    lines = f.readlines()
print(len(lines))
print(lines[1].strip())

with open("orders.csv") as f:
    for i, line in enumerate(f):
        if i == 3:
            break
        print(i, line.strip())

with open("notes.txt", "w") as f:
    f.write("Orders reviewed\n")
    f.write("Total: 24\n")
with open("notes.txt") as f:
    print(f.read())

with open("notes.txt", "a") as f:
    f.write("Checked by: Asha\n")
with open("notes.txt") as f:
    print(len(f.readlines()))
```

Expected:
```
False
True
True
<class 'str'> 1149
order_id,restaurant_id,customer_id,item_count,amount,deliver
order_id,restaurant_id,customer_id,item_count,amount,delivery_min,rating,order_date,status
25
1001,R1,C01,2,640,32,5,2026-09-01,delivered
0 order_id,restaurant_id,customer_id,item_count,amount,delivery_min,rating,order_date,status
1 1001,R1,C01,2,640,32,5,2026-09-01,delivered
2 1002,R2,C05,1,420,45,4,2026-09-01,delivered
Orders reviewed
Total: 24

3
```

Say: "Line one: after `read()` the manual file is still open, `closed` is `False`. After `close()`, `True`. With `with`, we never wrote `close()` and it is `True` anyway. `read()` returns one big string, `readline()` one line, and `readlines()` a list of lines: 25 because there is one header plus 24 orders. Looping over the file reads one line at a time, which is the memory-friendly way for large files. Mode `'w'` writes and erases anything already there; mode `'a'` appends to the end."

**Key point**

**Always open files with `with`, because Python closes the file for you.**

**Room check** `(30 sec)`

> **Ask:** "What happens to the file when the indented block under `with` ends?"
>
> **Answer:** Python closes it automatically, even if an error happened inside the block.

**Student try** `(3 min)`

Read `restaurants.csv` with a `with` block, print how many lines it has, and print its first line.

Success: Prints `7` and `restaurant_id,name,city,cuisine,avg_rating`.

---

## SEGMENT 2 — CSV Files with DictReader `(18 min)`

**Hook-in** `(30 sec)`

"Reading lines gave us strings like `1001,R1,C01,2,640,...`. Splitting by commas ourselves would break the day a restaurant name contains a comma. The `csv` module does it safely and gives each row names."

**Concept** `(4 min)`

Analogy: A plain row of values is like a form with no labels: you have to remember that the fifth box is the amount. `DictReader` writes the label above every box, so you ask for `row["amount"]` and not "the fifth thing".

**`csv.DictReader` reads a CSV file and turns every row into a dictionary whose keys are the column names from the header line.**

Why it matters: Dictionaries keyed by column name make code readable and survive column reordering.

**Implementation / Demonstration** `(8 min)`

```python
import csv

with open("orders.csv", newline="") as f:
    reader = csv.DictReader(f)
    print(reader.fieldnames)
    orders = list(reader)

print(len(orders))
print(orders[0])
print(orders[0]["amount"], type(orders[0]["amount"]))

total = sum(int(o["amount"]) for o in orders)
print(total)

r3 = [o for o in orders if o["restaurant_id"] == "R3"]
print(len(r3), sum(int(o["amount"]) for o in r3))
print([o["order_id"] for o in orders if o["status"] == "cancelled"])


def load_csv(path):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


rest = load_csv("restaurants.csv")
print(len(rest), rest[2]["name"])
lookup = {r["restaurant_id"]: r["name"] for r in rest}
print(lookup["R3"], lookup.get("R9"))

with open("orders.csv", newline="") as f:
    rows = list(csv.reader(f))
print(rows[0], rows[1])
```

Expected:
```
['order_id', 'restaurant_id', 'customer_id', 'item_count', 'amount', 'delivery_min', 'rating', 'order_date', 'status']
24
{'order_id': '1001', 'restaurant_id': 'R1', 'customer_id': 'C01', 'item_count': '2', 'amount': '640', 'delivery_min': '32', 'rating': '5', 'order_date': '2026-09-01', 'status': 'delivered'}
640 <class 'str'>
13640
5 1320
['1010', '1022']
6 Dosa Corner
Dosa Corner None
['order_id', 'restaurant_id', 'customer_id', 'item_count', 'amount', 'delivery_min', 'rating', 'order_date', 'status'] ['1001', 'R1', 'C01', '2', '640', '32', '5', '2026-09-01', 'delivered']
```

Say: "Every value arrives as a string, even `640`. That is why we wrote `int(o['amount'])`: CSV has no types. `list(reader)` has to happen inside the `with`, because the file closes at the end of the block. Our function `load_csv` is exactly the 2.2 idea, a repeated block turned into a named function. The lookup dictionary maps `R3` to `Dosa Corner`, and `.get('R9')` returns `None` for the restaurant that does not exist. Hold that thought, we will meet `R9` again. The plain `csv.reader` gives lists, and that is why `DictReader` is easier to read."

**Key point**

**`DictReader` gives you a list of dictionaries keyed by column name, and every value starts as a string.**

**Room check** `(30 sec)`

> **Ask:** "`orders[0]['amount'] + 1` raises `TypeError`. Why?"
>
> **Answer:** The value is the string `"640"`, so it must be converted with `int()` first.

**Student try** `(3 min)`

Using `orders`, compute the total `amount` of orders from `R1`.

Success: Prints `4720` (orders 1001, 1006, 1011, 1017, 1022: 640 + 320 + 700 + 2400 + 660).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: files that are not tables. JSON holds records inside records, and you already know the two Python structures that fit it."

---

## SEGMENT 3 — JSON Files into Dictionaries and Lists `(18 min)`

**Hook-in** `(30 sec)`

"A CSV row is flat. But an order has a customer, a restaurant, and a list of dishes. Nesting like that is what JSON is for, and it maps straight onto the dictionaries and lists from 2.1."

**Concept** `(4 min)`

Analogy: A CSV is a spreadsheet; JSON is a set of nested folders. An order folder contains a customer folder, a restaurant folder, and a list of dish cards. To reach the dish you open folders in order.

**JSON is a text format whose objects map to Python dictionaries and whose arrays map to lists, and `json.load` reads a JSON file into those Python structures.**

Why it matters: Web APIs, config files, and many exports use JSON, so reading it is a core skill.

**Implementation / Demonstration** `(8 min)`

```python
import json

with open("orders.json") as f:
    data = json.load(f)

print(type(data), len(data))
print(type(data[0]))
print(data[0]["customer"]["name"])
print(data[2]["items"][1]["dish"])
print(sum(o["total"] for o in data))
print([o["restaurant"]["name"] for o in data])

for o in data:
    n = sum(i["qty"] for i in o["items"])
    print(o["order_id"], n)

s = json.dumps(data[0]["items"])
print(s, type(s))
back = json.loads(s)
print(back[0]["dish"])

summary = {"orders": len(data), "revenue": sum(o["total"] for o in data)}
with open("summary.json", "w") as f:
    json.dump(summary, f, indent=2)
print(open("summary.json").read())
```

Expected:
```
<class 'list'> 3
<class 'dict'>
Asha
Filter Coffee
1420
['Biryani House', 'Pizza Point', 'Dosa Corner']
1001 2
1002 1
1003 5
[{"dish": "Chicken Biryani", "price": 320, "qty": 2}] <class 'str'>
Chicken Biryani
{
  "orders": 3,
  "revenue": 1420
}
```

Say: "`data` is a list of orders, each order is a dictionary, and `data[0]['customer']['name']` walks down two levels. `data[2]['items'][1]['dish']` goes dictionary, list, dictionary. Unlike CSV, JSON keeps numbers as numbers, so `o['total']` is already an int. `json.dumps` turns Python into a JSON string and `json.loads` turns it back, with the `s` for string. `json.dump` writes to a file. The natural shape of JSON is a dictionary, which is why dictionaries come up again and again in this course."

**Key point**

**`json.load` gives you plain dictionaries and lists, so you navigate with the keys and indexes you already know.**

**Room check** `(30 sec)`

> **Ask:** "How do I reach the price of the first dish of the first order?"
>
> **Answer:** `data[0]["items"][0]["price"]`.

**Student try** `(3 min)`

Print, for each order in `data`, the order id and the customer's name.

Success: Prints `1001 Asha`, `1002 Sana`, `1003 Meera`.

---

## SEGMENT 4 — try/except: A Missing File Must Not Crash the Script `(18 min)`

**Hook-in** `(30 sec)`

"Everything so far assumed the file exists and is clean. On Monday morning somebody renames `orders.csv`, and your whole script dies with a red traceback. Let us teach it to handle that."

**Concept** `(4 min)`

Analogy: A delivery rider whose customer is not home does not abandon the whole shift; they note "no answer" and move to the next order. `try/except` is that plan.

**`try` runs code that might fail, and `except SomeError` runs a fallback if that specific error occurs, so the program continues instead of stopping.**

Why it matters: One bad file or row should not crash a pipeline, but you must name the error you expect, never hide everything.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["try: open the file"] -->|"works"| B["use the data"]
    A -->|"FileNotFoundError"| C["except: return fallback"]
```

> **Say while pointing:** "Two paths from the same start: if opening works we go right to the data, and if the file is missing we drop into the fallback instead of crashing."

**Implementation / Demonstration** `(8 min)`

```python
import csv

try:
    with open("orders_2027.csv") as f:
        pass
except FileNotFoundError as e:
    print("FileNotFoundError:", e)


def load_orders(path):
    try:
        with open(path, newline="") as f:
            return list(csv.DictReader(f))
    except FileNotFoundError:
        print(f"File not found: {path}")
        return []


print(len(load_orders("orders.csv")), load_orders("missing.csv"))


def read_total(order):
    try:
        return int(order["amount"])
    except (ValueError, KeyError):
        return 0


print(read_total({"amount": "640"}), read_total({"amount": "abc"}), read_total({}))

try:
    print(10 / 0)
except ZeroDivisionError:
    print("cannot divide by zero")
finally:
    print("done")

try:
    int("NA")
except ValueError as e:
    print("ValueError:", e)
```

Expected:
```
FileNotFoundError: [Errno 2] No such file or directory: 'orders_2027.csv'
File not found: missing.csv
24 []
640 0 0
cannot divide by zero
done
ValueError: invalid literal for int() with base 10: 'NA'
```

Say: "`load_orders` returns an empty list as a stated fallback: the caller can check `if not orders` instead of crashing. We catch `FileNotFoundError` by name, not a bare `except`, because a bare one would also hide typos and real bugs. A tuple like `(ValueError, KeyError)` catches either. `finally` runs whether or not there was an error. And the last line shows the error our own `rating` column will cause: `'NA'` is not a number."

**Key point**

**Catch the specific error you expect and return a stated fallback; never use a bare `except`.**

**Room check** `(30 sec)`

> **Ask:** "Why is `except:` with no error name a bad idea?"
>
> **Answer:** It hides every error, including typos and real bugs, so you never learn what went wrong.

**Student try** `(3 min)`

Write `safe_load(path)` that loads a CSV with `DictReader` and returns `None` if the file is missing, then call it on `restaurants.csv` and `nothing.csv`.

Success: The first call returns 6 dictionaries; the second prints or returns `None` with no traceback.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the two kinds of damage that are not a missing file, a broken JSON file and a single bad row in an otherwise good CSV."

---

## SEGMENT 5 — Malformed JSON and Bad Rows `(18 min)`

**Hook-in** `(30 sec)`

"A missing file is easy to spot. Worse is a file that exists but is cut off halfway, or a CSV where one cell says `NA` instead of a number."

**Concept** `(4 min)`

Analogy: A parcel arrives, but the box is crushed and half the contents are missing. You cannot treat it like a normal parcel, and you do not throw away the whole shipment because of one crushed box.

**A malformed JSON file raises `json.JSONDecodeError` when parsed, and a bad value in a CSV raises `ValueError` when converted, so each can be caught separately and the bad piece skipped or reported.**

Why it matters: Real data is never perfectly clean, and good pipelines keep the good rows and report the bad ones.

**Implementation / Demonstration** `(8 min)`

```python
import csv
import json

try:
    with open("orders_broken.json") as f:
        json.load(f)
except json.JSONDecodeError as e:
    print("JSONDecodeError:", e.msg)


def load_json(path, fallback=None):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        print("missing file:", path)
        return fallback
    except json.JSONDecodeError:
        print("malformed JSON:", path)
        return fallback


print(load_json("orders.json")[0]["order_id"], load_json("nope.json", []), load_json("orders_broken.json", []))

with open("orders.csv", newline="") as f:
    orders = list(csv.DictReader(f))

good, bad = [], []
for o in orders:
    try:
        o["rating"] = int(o["rating"])
        good.append(o)
    except ValueError:
        bad.append(o["order_id"])
print(len(good), bad)

good2, bad2 = [], []
for o in orders:
    try:
        good2.append({"id": int(o["order_id"]), "amount": float(o["amount"]), "mins": int(o["delivery_min"])})
    except ValueError:
        bad2.append(o["order_id"])
print(len(good2), bad2)
print(round(sum(g["amount"] for g in good2) / len(good2), 2))
```

Expected:
```
JSONDecodeError: Expecting value
missing file: nope.json
malformed JSON: orders_broken.json
1001 [] []
20 ['1007', '1009', '1016', '1023']
23 ['1015']
583.91
```

Say: "`orders_broken.json` stops mid-way, so parsing fails with `JSONDecodeError`, and our loader reports it and returns the fallback. In the CSV, four orders have a rating of `NA` or blank, so `int('')` and `int('NA')` raise `ValueError`; we keep 20 good rows and report the four bad ones instead of crashing, and that report is the first hint that the data has gaps, which we deal with properly in the pandas cleaning session. The second loop shows a different bad row: order 1015 has a blank `delivery_min`. Notice we did not silently drop those: we counted them. One more thing: `999` converts fine as a number, so it passed. A value can be valid Python and still be nonsense, and a try/except cannot catch that."

**Key point**

**Skip and report bad rows instead of crashing, and remember that a value that parses can still be wrong.**

**Room check** `(30 sec)`

> **Ask:** "`int('999')` works, so does that mean order 1006's delivery time of 999 minutes is fine?"
>
> **Answer:** No. It converts, but 999 is almost certainly a placeholder for 'unknown'; try/except cannot catch that, so you must check the values.

**Student try** `(3 min)`

Write a loop that keeps orders whose `delivery_min` converts to an int and is below 999, and print how many you kept.

Success: Prints `21` (24 orders minus the blank in 1015 and the two `999` values in 1006 and 1018).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Using the file after the with-block

**Wrong:**
```python
with open("orders.csv", newline="") as f:
    reader = csv.DictReader(f)
rows = list(reader)
```

**Right:**
```python
with open("orders.csv", newline="") as f:
    rows = list(csv.DictReader(f))
```

**Why it matters:** The file is closed when the block ends, so the wrong version raises `ValueError: I/O operation on closed file`.

### Mistake 2: Forgetting that CSV values are strings

**Wrong:**
```python
sum(o["amount"] for o in orders)
```

**Right:**
```python
sum(int(o["amount"]) for o in orders)
```

**Why it matters:** The wrong version raises `TypeError` because `sum` cannot add strings to an integer start value.

### Mistake 3: A bare except

**Wrong:**
```python
try:
    data = json.load(open(path))
except:
    data = []
```

**Right:**
```python
try:
    with open(path) as f:
        data = json.load(f)
except (FileNotFoundError, json.JSONDecodeError):
    data = []
```

**Why it matters:** A bare except hides every error, so a typo in the file name looks like "no data".

### Mistake 4: Parsing a CSV as JSON, or the other way round

**Wrong:**
```python
json.load(open("orders.csv"))
```

**Right:**
```python
load_csv("orders.csv")
```

**Why it matters:** This raises `JSONDecodeError: Expecting value`; match the reader to the file format.

### Mistake 5: Silent fallbacks that nobody notices

**Wrong:**
```python
except FileNotFoundError:
    return []
```

**Right:**
```python
except FileNotFoundError:
    print(f"File not found: {path}")
    return []
```

**Why it matters:** Returning an empty list quietly turns a missing file into a report of "zero orders", which looks like real data.

**Live room check:**

> **Ask:** "Your `load_orders` returns `[]` for a missing file, and your report says 'total revenue 0'. What is the danger?"
>
> **Answer:** A reader will believe revenue was really zero; the fallback should be reported (print or log it) so the failure is visible.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a script that reads a text file into a string using a with-block | `with open(path) as f: text = f.read()`; the file closes itself when the block ends. |
| Parse a CSV into dictionaries keyed by column name using DictReader | `list(csv.DictReader(f))` gives one dictionary per row, with every value a string. |
| Parse a JSON file from disk into Python dictionaries and lists | `json.load(f)` returns dictionaries and lists you navigate with keys and indexes. |
| Catch FileNotFoundError and return a stated fallback instead of crashing | Wrap the open in `try/except FileNotFoundError`, report the problem, and return a defined fallback such as `[]`. |
| Catch a JSON decoding error raised by a malformed file | `except json.JSONDecodeError` handles a broken file; bad CSV values raise `ValueError` and can be skipped and counted. |

Quick fire (2 min, cold-call): "What does `with` guarantee? What type is `row['amount']` from `DictReader`? Which error does a cut-off JSON file raise? Why not a bare `except`?"

**Path forward:**
SQL: Querying & Aggregating — Reading the orders file row by row answers one question slowly, with a loop for each one. Next, we load the same orders and restaurants into a SQLite database and ask the database instead, using SELECT, WHERE, ORDER BY, and GROUP BY.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The `R9` restaurant and the `999` delivery times are planted on purpose and are used again in 4.1 (joins), 5.2 (missing values), and 7.1 (outliers). Do not fix them in this session.
- Remind students that Windows may need `encoding="utf-8"` in `open(...)` if names contain non-English characters.

### Materials Checklist

- [ ] Python 3.10+ and a notebook or VS Code
- [ ] `make_data.py` run once; `orders.csv`, `restaurants.csv`, `orders.json`, `orders_broken.json` in the working folder
- [ ] No third-party packages needed

### Timing Contingencies

- Running short: Skip `readlines`, the append mode demo, and the `finally` example.
- Running ahead: Write `orders_clean.csv` with `csv.DictWriter` from the good rows.

### Answer Key

- S1 Student try: `with open("restaurants.csv") as f: lines = f.readlines()`; `print(len(lines), lines[0].strip())` gives `7` and the header.
- S2 Student try: `sum(int(o["amount"]) for o in orders if o["restaurant_id"] == "R1")` gives `4720`.
- S3 Student try: `for o in data: print(o["order_id"], o["customer"]["name"])`.
- S4 Student try: a function with `try: with open(path, newline="") as f: return list(csv.DictReader(f))` and `except FileNotFoundError: return None`.
- S5 Student try: use `try: m = int(o["delivery_min"]) except ValueError: continue` then `if m < 999: kept.append(o)`; the result is `21`.

### Glossary

- **with-block:** Opens a resource and closes it automatically at the end of the block.
- **DictReader:** Reads CSV rows as dictionaries keyed by header names.
- **JSON:** A text format of nested objects and arrays.
- **Serialise / parse:** Convert Python to text (`dumps`) or text to Python (`loads`).
- **Exception:** An error raised at run time, such as `FileNotFoundError`.
- **Fallback:** The value returned when the normal path fails.
- **Sentinel:** A placeholder value such as 999 that stands for "unknown".
