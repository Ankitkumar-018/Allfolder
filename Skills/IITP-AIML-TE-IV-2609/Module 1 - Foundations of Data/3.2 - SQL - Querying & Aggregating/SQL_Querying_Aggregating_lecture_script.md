# Instructor Reference: Session 3.2 — SQL: Querying & Aggregating

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, `sqlite3` (built in), SQLite database `food.db` built from the shared orders data | Prior: Python Files, JSON & Error Handling | Next: SQL Joins in Depth (4.1) | Visual load: Medium

**Goal:** Get students to ask a relational database questions with SELECT, WHERE, ORDER BY, and GROUP BY instead of looping over a file row by row.

**Student profile:** Can read `orders.csv` into dictionaries and answer one question at a time with a loop, and has just felt how slow and repetitive that is.

**Key outcome:** By the end, every student can describe how a database stores tables, rows, and a schema, and can write queries that select, filter, sort, and aggregate the orders table.

| Block | Minutes |
|---|---|
| Segment 1 — What a relational database stores: tables, rows, schema | 18 |
| Segment 2 — SELECT with named columns | 18 |
| Break 1 | 5 |
| Segment 3 — WHERE with comparison operators | 18 |
| Segment 4 — ORDER BY with ASC, DESC, and a tie-break | 18 |
| Break 2 | 5 |
| Segment 5 — GROUP BY with COUNT, SUM, and AVG | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup (before class):** Copy `orders.csv` and `restaurants.csv` from `_shared_data/` into the working folder. Students need no SQL software: Python's built-in `sqlite3` module is enough. Paste the helper below at the top of the notebook; it prints query results as simple tables.

```python
import csv
import sqlite3

conn = sqlite3.connect("food.db")
cur = conn.cursor()


def run(sql):
    cur.execute(sql)
    cols = [d[0] for d in cur.description]
    rows = cur.fetchall()
    print(" | ".join(cols))
    for row in rows:
        print(" | ".join("NULL" if v is None else str(v) for v in row))
    print(f"({len(rows)} rows)")
```

Expected:
```
(no output)
```

---

## SEGMENT 1 — What a Relational Database Stores: Tables, Rows, Schema `(18 min)`

> Instructor note: 3.1 read the orders file row by row. Name that; today the database does the looking for us.

**Hook-in** `(30 sec)`

"In 3.1 you loaded 24 orders and answered 'what is the total?' with a loop. For 'orders per restaurant', you would write another loop, and another for each new question. Today we load the same data into a database and just ask."

**Concept** `(4 min)`

Analogy: A database is a well-run filing office. Each cabinet is a table (orders, restaurants), each folder in it is a row, and the label rules on the cabinet, which say what fields every folder must have and what type each field is, are the schema.

**A relational database stores data in tables made of rows, where a schema defines each table's columns, their data types, and which column uniquely identifies a row.**

Why it matters: A schema makes every row follow the same rules, so queries can rely on the data's shape.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["orders table: order_id, restaurant_id, amount, ..."] --- B["restaurants table: restaurant_id, name, city, ..."]
```

> **Say while pointing:** "Two tables, each with its own columns. They share `restaurant_id`, and next week that shared column is how we connect them."

**Implementation / Demonstration** `(8 min)`

```python
cur.execute("DROP TABLE IF EXISTS restaurants")
cur.execute("DROP TABLE IF EXISTS orders")
cur.execute("""CREATE TABLE restaurants (
    restaurant_id TEXT PRIMARY KEY, name TEXT, city TEXT, cuisine TEXT, avg_rating REAL)""")
cur.execute("""CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY, restaurant_id TEXT, customer_id TEXT, item_count INTEGER,
    amount INTEGER, delivery_min INTEGER, rating INTEGER, order_date TEXT, status TEXT)""")


def clean(v):
    return None if v in ("", "NA") else v


with open("restaurants.csv", newline="") as f:
    r = [tuple(row.values()) for row in csv.DictReader(f)]
cur.executemany("INSERT INTO restaurants VALUES (?,?,?,?,?)", r)

with open("orders.csv", newline="") as f:
    o = [tuple(clean(v) for v in row.values()) for row in csv.DictReader(f)]
cur.executemany("INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?)", o)
conn.commit()

run("SELECT name FROM sqlite_master WHERE type='table'")
for row in cur.execute("PRAGMA table_info(orders)"):
    print(row[1], row[2])
run("SELECT COUNT(*) AS n FROM orders")
run("SELECT * FROM restaurants")
```

Expected:
```
name
restaurants
orders
(2 rows)
order_id INTEGER
restaurant_id TEXT
customer_id TEXT
item_count INTEGER
amount INTEGER
delivery_min INTEGER
rating INTEGER
order_date TEXT
status TEXT
n
24
(1 rows)
restaurant_id | name | city | cuisine | avg_rating
R1 | Biryani House | Pune | Biryani | 4.2
R2 | Pizza Point | Pune | Pizza | 3.9
R3 | Dosa Corner | Chennai | South Indian | 4.5
R4 | Chai Stop | Delhi | Cafe | 4.0
R5 | Tandoor Tales | Mumbai | North Indian | 4.1
R6 | Green Bowl | Bengaluru | Healthy | 4.3
(6 rows)
```

Say: "`CREATE TABLE` is the schema: each column has a name and a type, and `PRIMARY KEY` marks the column whose value is unique per row, so no two orders share an `order_id`. Loading the file turns the blank and `NA` cells into `NULL`, the database's word for 'unknown', which is different from zero or an empty string. We kept `999` as it was: SQL will not know it means 'unknown' unless we say so. `SELECT * FROM restaurants` means 'show every column of every row'. And that `clean` function is the same try-and-fix thinking from 3.1."

**Key point**

**A table is rows under a schema, and the schema fixes each column's name and type.**

**Room check** `(30 sec)`

> **Ask:** "What does `PRIMARY KEY` on `order_id` guarantee?"
>
> **Answer:** Every row has a unique `order_id`, so no two orders can share one and each row can be identified.

**Student try** `(3 min)`

Run `run("SELECT COUNT(*) AS n FROM restaurants")` and `run("SELECT * FROM orders LIMIT 3")`.

Success: The first prints `6`; the second prints the first three orders (1001, 1002, 1003).

---

## SEGMENT 2 — SELECT with Named Columns `(18 min)`

**Hook-in** `(30 sec)`

"`SELECT *` returned everything. You rarely want everything: a report needs two or three columns. Naming them is the first real SQL skill."

**Concept** `(4 min)`

Analogy: Ordering from a menu, you do not ask the kitchen for "everything". You name the dishes you want. `SELECT` names the columns you want, and `FROM` says which table.

**`SELECT column1, column2 FROM table` returns only the named columns, `DISTINCT` removes repeated rows, `AS` renames a column in the output, and `LIMIT n` caps the number of rows.**

Why it matters: Asking for only what you need makes queries faster, results readable, and intent clear.

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT order_id, amount, status FROM orders LIMIT 5")
run("SELECT DISTINCT status FROM orders")
run("SELECT DISTINCT restaurant_id FROM orders")
run("SELECT order_id, amount, amount * 0.05 AS tip_est FROM orders LIMIT 3")
run("SELECT name AS restaurant, city FROM restaurants")
```

Expected:
```
order_id | amount | status
1001 | 640 | delivered
1002 | 420 | delivered
1003 | 360 | delivered
1004 | 180 | delivered
1005 | 1250 | delivered
(5 rows)
status
delivered
cancelled
(2 rows)
restaurant_id
R1
R2
R3
R4
R5
R9
(6 rows)
order_id | amount | tip_est
1001 | 640 | 32.0
1002 | 420 | 21.0
1003 | 360 | 18.0
(3 rows)
restaurant | city
Biryani House | Pune
Pizza Point | Pune
Dosa Corner | Chennai
Chai Stop | Delhi
Tandoor Tales | Mumbai
Green Bowl | Bengaluru
(6 rows)
```

Say: "Keywords like SELECT are not case-sensitive, but we capitalise them so the structure stands out. `DISTINCT restaurant_id` shows six values, and one of them, `R9`, is not in the restaurants table. Remember that; we will find it with a join in 4.1. A calculation such as `amount * 0.05` can be given a name with `AS`."

**Key point**

**Name the columns you need after SELECT, and use DISTINCT and LIMIT to see what is in a column.**

**Room check** `(30 sec)`

> **Ask:** "What is the difference between `SELECT status FROM orders` and `SELECT DISTINCT status FROM orders`?"
>
> **Answer:** The first returns all 24 values, repeated; the second returns each different value once.

**Student try** `(3 min)`

Select `order_id` and `delivery_min` for the first 4 orders, and list the distinct `customer_id` values.

Success: Four rows, then seven distinct customers (C01 to C07).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: how to ask for only some of the rows, the SQL version of the `if` inside your 3.1 loops."

---

## SEGMENT 3 — WHERE with Comparison Operators `(18 min)`

**Hook-in** `(30 sec)`

"In 3.1 you wrote `[o for o in orders if o['status'] == 'cancelled']`. In SQL the same filter is one clause."

**Concept** `(4 min)`

Analogy: A bouncer at a club checks each person against a rule: over 18, on the list. `WHERE` checks every row against a rule, and only rows that pass are returned.

**`WHERE` keeps only the rows where a condition is true, using comparison operators (`=`, `<>`, `<`, `<=`, `>`, `>=`) combined with `AND`, `OR`, and parentheses, and `IS NULL` to test for unknown values.**

Why it matters: Filtering in the database means only the needed rows travel back to your program.

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT order_id, amount FROM orders WHERE amount > 1000")
run("SELECT order_id, restaurant_id, amount FROM orders WHERE status = 'cancelled'")
run("SELECT order_id, amount FROM orders WHERE amount >= 300 AND amount <= 450")
run("SELECT order_id, rating FROM orders WHERE rating IS NULL")
run("SELECT COUNT(*) AS n FROM orders WHERE rating = NULL")
run("SELECT order_id FROM orders WHERE status = 'cancelled' OR restaurant_id = 'R1' AND amount > 1000")
run("SELECT order_id FROM orders WHERE (status = 'cancelled' OR restaurant_id = 'R1') AND amount > 1000")
run("SELECT name FROM restaurants WHERE city <> 'Pune'")
```

Expected:
```
order_id | amount
1005 | 1250
1013 | 1100
1017 | 2400
(3 rows)
order_id | restaurant_id | amount
1010 | R5 | 980
1022 | R1 | 660
(2 rows)
order_id | amount
1002 | 420
1003 | 360
1006 | 320
1012 | 300
1018 | 450
1023 | 400
1024 | 310
(7 rows)
order_id | rating
1007 | NULL
1009 | NULL
1016 | NULL
1023 | NULL
(4 rows)
n
0
(1 rows)
order_id
1010
1017
1022
(3 rows)
order_id
1017
(1 rows)
name
Dosa Corner
Chai Stop
Tandoor Tales
Green Bowl
(4 rows)
```

Say: "Text values need single quotes, numbers do not. In SQL a single `=` means equal, unlike Python's `==`. For unknown values you must write `IS NULL`: `= NULL` matched zero rows even though four ratings are missing, because NULL is never equal to anything. And `AND` binds tighter than `OR`: the first query returned three rows, because it reads as 'cancelled, or (R1 and over 1000)'. The version with parentheses returned only one. When you mix AND and OR, always add parentheses."

Also worth knowing: `BETWEEN 300 AND 450`, `IN ('R1', 'R2')`, and `LIKE 'B%'` are shorthand filters, which come up in later practice.

**Key point**

**`WHERE` filters rows; use `IS NULL` for unknowns and parentheses whenever AND and OR meet.**

**Room check** `(30 sec)`

> **Ask:** "Four ratings are missing. Why does `WHERE rating = NULL` return nothing?"
>
> **Answer:** NULL means unknown, so it is never equal to anything, not even itself; the correct test is `IS NULL`.

**Student try** `(3 min)`

Write a query for the `order_id` and `delivery_min` of orders delivered in under 25 minutes.

Success: Returns three rows: 1004 (22), 1009 (18), and 1021 (20). The NULL in 1015 and the 25-minute order 1014 are not under 25.

---

## SEGMENT 4 — ORDER BY with ASC, DESC, and a Tie-Break `(18 min)`

**Hook-in** `(30 sec)`

"We can now pick rows. But 'top three orders' needs them in a stated order, and when two orders tie we must say how to break the tie."

**Concept** `(4 min)`

Analogy: A school leaderboard ranks students by marks, highest first. If two students have the same marks, the teacher falls back on a second rule, such as the earlier submission. `ORDER BY` accepts a first rule and a tie-break rule.

**`ORDER BY column ASC|DESC, column2 ASC|DESC` sorts the rows by the first column, and uses the later columns only to order rows that tie on the earlier ones.**

Why it matters: Without `ORDER BY`, SQL promises no order at all, so rankings and "top N" answers need it.

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT order_id, amount FROM orders ORDER BY amount DESC LIMIT 3")
run("""SELECT order_id, restaurant_id, amount FROM orders
       WHERE restaurant_id IN ('R1','R2')
       ORDER BY restaurant_id ASC, amount DESC LIMIT 6""")
run("SELECT order_id, order_date, amount FROM orders ORDER BY order_date DESC, amount DESC LIMIT 4")
run("SELECT order_id, rating FROM orders ORDER BY rating DESC LIMIT 4")
run("SELECT order_id, delivery_min FROM orders ORDER BY delivery_min LIMIT 3")
```

Expected:
```
order_id | amount
1017 | 2400
1005 | 1250
1013 | 1100
(3 rows)
order_id | restaurant_id | amount
1017 | R1 | 2400
1011 | R1 | 700
1022 | R1 | 660
1001 | R1 | 640
1006 | R1 | 320
1013 | R2 | 1100
(6 rows)
order_id | order_date | amount
1023 | 2026-09-12 | 400
1024 | 2026-09-12 | 310
1022 | 2026-09-11 | 660
1021 | 2026-09-11 | 120
(4 rows)
order_id | rating
1001 | 5
1003 | 5
1008 | 5
1014 | 5
(4 rows)
order_id | delivery_min
1015 | NULL
1009 | 18
1021 | 20
(3 rows)
```

Say: "The default is ascending; `DESC` flips it. In the second query the restaurant is the main sort, and within each restaurant the amount breaks the tie, highest first, so it is mixed ASC and DESC. In the third, two orders on 12 September tie on date, and the amount decides. Look at the last query: in SQLite, `NULL` sorts first in ascending order, so the missing delivery time 1015 appears as the 'fastest' delivery. That is a trap, and a reason to filter out NULLs. And in the fourth query, several ratings tie at 5: a tie-break would make the order reliable."

**Key point**

**Use `ORDER BY` with a tie-break column for any ranking, and remember where NULLs land.**

**Room check** `(30 sec)`

> **Ask:** "Two orders have the same amount. How do I make sure the output order is always the same?"
>
> **Answer:** Add a second sort column, such as `order_id`, as a tie-break.

**Student try** `(3 min)`

List the `order_id`, `order_date`, and `amount` of the 5 most expensive orders, with `order_id` ascending as the tie-break.

Success: 1017 (2400), 1005 (1250), 1013 (1100), 1010 (980), 1016 (800).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the part that replaces the most loops, summaries per group."

---

## SEGMENT 5 — GROUP BY with COUNT, SUM, and AVG `(18 min)`

**Hook-in** `(30 sec)`

"In 3.1 'revenue per restaurant' needed a dictionary and a loop. In SQL it is one extra clause: `GROUP BY`."

**Concept** `(4 min)`

Analogy: A teacher sorts exam papers into one pile per class and then writes down each pile's count and average. `GROUP BY` makes one pile per value; `COUNT`, `SUM`, and `AVG` summarise each pile.

**`GROUP BY column` collapses all rows that share a value into one row per group, and aggregate functions such as `COUNT`, `SUM`, `AVG`, `MIN`, and `MAX` compute one summary value for each group.**

Why it matters: Almost every business report is an aggregate per category.

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT COUNT(*) AS orders, SUM(amount) AS revenue, AVG(amount) AS avg_amount FROM orders")
run("""SELECT restaurant_id, COUNT(*) AS orders, SUM(amount) AS revenue
       FROM orders GROUP BY restaurant_id ORDER BY revenue DESC""")
run("SELECT status, COUNT(*) AS n, ROUND(AVG(amount),1) AS avg_amount FROM orders GROUP BY status")
run("""SELECT restaurant_id, ROUND(AVG(rating),2) AS avg_rating, COUNT(rating) AS rated, COUNT(*) AS orders
       FROM orders GROUP BY restaurant_id""")
run("""SELECT restaurant_id, SUM(amount) AS revenue FROM orders
       WHERE status = 'delivered' GROUP BY restaurant_id
       HAVING SUM(amount) > 2000 ORDER BY revenue DESC""")
run("SELECT MIN(amount) AS lo, MAX(amount) AS hi FROM orders")
```

Expected:
```
orders | revenue | avg_amount
24 | 13640 | 568.3333333333334
(1 rows)
restaurant_id | orders | revenue
R1 | 5 | 4720
R5 | 4 | 3430
R2 | 4 | 2820
R3 | 5 | 1320
R9 | 2 | 750
R4 | 4 | 600
(6 rows)
status | n | avg_amount
cancelled | 2 | 820.0
delivered | 22 | 545.5
(2 rows)
restaurant_id | avg_rating | rated | orders
R1 | 4.0 | 5 | 5
R2 | 3.33 | 3 | 4
R3 | 4.8 | 5 | 5
R4 | 4.33 | 3 | 4
R5 | 3.0 | 2 | 4
R9 | 4.0 | 2 | 2
(6 rows)
restaurant_id | revenue
R1 | 4060
R2 | 2820
R5 | 2450
(3 rows)
lo | hi
90 | 2400
(1 rows)
```

Say: "Without `GROUP BY`, an aggregate collapses the whole table into one row. With it you get one row per restaurant. `COUNT(*)` counts rows, but `COUNT(rating)` counts only the non-NULL ratings: R5 has 4 orders but only 2 ratings, so its average of 3.0 rests on little evidence. `AVG` ignores NULLs, which is usually right but worth knowing. `WHERE` filters rows before grouping; `HAVING` filters groups after, which is why it uses the aggregate. Total revenue per restaurant, status split, and a rating summary: three questions that would each have needed a loop in 3.1. And joins, to attach restaurant names to these ids, come next session."

**Key point**

**`WHERE` filters rows before grouping, `HAVING` filters groups after, and `COUNT(column)` skips NULLs.**

**Room check** `(30 sec)`

> **Ask:** "R5 has 4 orders but `COUNT(rating)` is 2. What does that tell you?"
>
> **Answer:** Two of its four orders have no rating (NULL), so its average rating is based on only two values.

**Student try** `(3 min)`

Write a query that returns, per `customer_id`, the number of orders and the total amount, with the biggest spender first.

Success: The first row is C04 (4 orders, 4940), then C03 (4, 2100) and C01 (4, 1920); the last row is C07 (1, 540).

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Comparing with NULL using `=`

**Wrong:**
```sql
SELECT order_id FROM orders WHERE rating = NULL;
```

**Right:**
```sql
SELECT order_id FROM orders WHERE rating IS NULL;
```

**Why it matters:** The wrong query returns zero rows even though four ratings are missing.

### Mistake 2: Selecting a column that is not grouped or aggregated

**Wrong:**
```sql
SELECT restaurant_id, order_id, COUNT(*) FROM orders GROUP BY restaurant_id;
```

**Right:**
```sql
SELECT restaurant_id, COUNT(*) FROM orders GROUP BY restaurant_id;
```

**Why it matters:** SQLite quietly picks an arbitrary `order_id` for each group (it printed 1001 for R1), while stricter databases raise an error; either way the column has no meaning.

### Mistake 3: Using an aggregate in WHERE

**Wrong:**
```sql
SELECT restaurant_id FROM orders WHERE COUNT(*) > 4 GROUP BY restaurant_id;
```

**Right:**
```sql
SELECT restaurant_id FROM orders GROUP BY restaurant_id HAVING COUNT(*) > 4;
```

**Why it matters:** `WHERE` runs before groups exist, so it raises `misuse of aggregate function`; use `HAVING`.

### Mistake 4: Mixing AND and OR without parentheses

**Wrong:**
```sql
WHERE status = 'cancelled' OR restaurant_id = 'R1' AND amount > 1000
```

**Right:**
```sql
WHERE (status = 'cancelled' OR restaurant_id = 'R1') AND amount > 1000
```

**Why it matters:** `AND` binds first, so the wrong version returned 3 rows instead of the intended 1.

### Mistake 5: Forgetting quotes around text or mistyping a table

**Wrong:**
```sql
SELECT order_id FROM orderz WHERE status = delivered;
```

**Right:**
```sql
SELECT order_id FROM orders WHERE status = 'delivered';
```

**Why it matters:** A wrong table raises `no such table: orderz`, and an unquoted word is read as a column name, not text.

**Live room check:**

> **Ask:** "Which keyword filters the groups after `GROUP BY`, and which filters the rows before it?"
>
> **Answer:** `HAVING` filters groups after; `WHERE` filters rows before.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Describe how a relational database stores data as tables, rows and a defined schema | A table is rows under a schema of named, typed columns, with a primary key that identifies each row. |
| Write a SELECT query returning named columns from a single table | `SELECT col1, col2 FROM table`, with `DISTINCT`, `AS`, and `LIMIT` for tidy output. |
| Filter rows using comparison operators in a WHERE clause | `WHERE` with `=`, `<>`, `<`, `>`, `AND`, `OR`, parentheses, and `IS NULL` for unknowns. |
| Write a query that sorts results on multiple columns with mixed ASC and DESC | `ORDER BY a ASC, b DESC`; the later column only breaks ties in the earlier one. |
| Aggregate rows per category using GROUP BY | `GROUP BY` plus `COUNT`, `SUM`, `AVG`; `HAVING` filters groups; `COUNT(column)` skips NULLs. |

Quick fire (2 min, cold-call): "What is a schema? How do you test for missing values? What does `HAVING` do? What does DESC do?"

**Path forward:**
SQL Joins in Depth — Every query today read one table, but restaurant details such as names and cities sit in a second one. Next, we match the two tables on `restaurant_id` and learn which rows survive each join type.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The planted problems from 3.1 are visible again: `R9` appears in orders but not in restaurants, `NULL` ratings, and `999` delivery times (not used in today's demos).
- `sqlite3` shows only what you print, so the `run` helper is essential; paste it before class starts.
- SQL keywords are not case-sensitive, but table and column names in this dataset are lower case; keep the habit of writing keywords in capitals for readability.

### Materials Checklist

- [ ] Python 3.10+ and a notebook or VS Code
- [ ] `orders.csv` and `restaurants.csv` in the working folder (from `_shared_data/make_data.py`)
- [ ] The `run` helper pasted and the tables loaded (Segment 1)

### Timing Contingencies

- Running short: Skip `DISTINCT restaurant_id` detail and the `HAVING` example.
- Running ahead: Add `LIKE`, `BETWEEN`, and `IN`, and ask students to rewrite Segment 3's range query with `BETWEEN`.

### Answer Key

- S1 Student try: `SELECT COUNT(*) AS n FROM restaurants` returns 6; `SELECT * FROM orders LIMIT 3`.
- S2 Student try: `SELECT order_id, delivery_min FROM orders LIMIT 4`; `SELECT DISTINCT customer_id FROM orders` returns C01 to C07.
- S3 Student try: `SELECT order_id, delivery_min FROM orders WHERE delivery_min < 25`; this returns 1004, 1009, and 1021; NULL and the 999 values are never below 25.
- S4 Student try: `SELECT order_id, order_date, amount FROM orders ORDER BY amount DESC, order_id ASC LIMIT 5`.
- S5 Student try: `SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS total FROM orders GROUP BY customer_id ORDER BY total DESC`.

### Glossary

- **Table / row / column:** The basic parts of a relational database.
- **Schema:** The definition of a table's columns and their types.
- **Primary key:** A column whose value is unique for every row.
- **NULL:** The database's marker for an unknown value.
- **Aggregate function:** `COUNT`, `SUM`, `AVG`, `MIN`, or `MAX`, which summarise many rows.
- **GROUP BY:** Collapses rows that share a value into one row per group.
- **HAVING:** Filters groups after aggregation.
