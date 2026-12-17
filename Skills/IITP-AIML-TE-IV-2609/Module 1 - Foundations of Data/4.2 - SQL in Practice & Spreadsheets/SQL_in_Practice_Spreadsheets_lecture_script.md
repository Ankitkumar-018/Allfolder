# Instructor Reference: Session 4.2 — SQL in Practice & Spreadsheets

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Mixed (SQL coding plus intro-level spreadsheet work) | Tools: Python 3, `sqlite3`, `food.db`, Google Sheets or Excel | Prior: SQL Joins in Depth | Next: NumPy Arrays & pandas DataFrames | Visual load: Medium

**Goal:** Get students to answer a business question with one SQL statement that joins, filters, and aggregates, avoid the LEFT JOIN trap, and then answer the same kind of question in a spreadsheet with a sort, a filter, and a pivot table.

**Student profile:** Can write WHERE, ORDER BY, GROUP BY, and all four join types separately, but has not yet combined them or used a spreadsheet for the same questions.

**Key outcome:** By the end, every student can write a single query that combines a join, a filter, and an aggregate, join three tables, diagnose a LEFT JOIN reduced to an inner join, and build a sorted, filtered table and a pivot table in a spreadsheet.

| Block | Minutes |
|---|---|
| Segment 1 — One query: join, filter, and aggregate together | 18 |
| Segment 2 — Joining a third table through a shared key | 18 |
| Break 1 | 5 |
| Segment 3 — The LEFT JOIN silently turned into an inner join | 18 |
| Segment 4 — Spreadsheets: filter and sort without breaking rows | 18 |
| Break 2 | 5 |
| Segment 5 — Pivot tables: the spreadsheet echo of GROUP BY | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Reuse `food.db` from 3.2 and 4.1. Paste the helper below, and load the `customers` table once (the code is in Segment 2). For the spreadsheet segments, students need `orders.csv` imported into Google Sheets (File, Import, Upload) or opened in Excel, with the header in row 1.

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

## SEGMENT 1 — One Query: Join, Filter, and Aggregate Together `(18 min)`

> Instructor note: WHERE and GROUP BY came from 3.2 and joins from 4.1. Name them; today they run together in one statement.

**Hook-in** `(30 sec)`

"A manager does not say 'do a join, then a filter, then a group'. They say 'which cities earn the most from delivered orders?' One question, one query, so let us read a question and translate it."

**Concept** `(4 min)`

Analogy: An assembly line. Raw orders enter, the join attaches restaurant details, the WHERE removes unwanted orders, the GROUP BY packs what is left into one row per city, and ORDER BY puts the boxes in sequence. Each clause is one station, and the order of stations is fixed.

**A SQL statement runs its clauses in a fixed logical order: FROM and JOIN first, then WHERE, then GROUP BY, then HAVING, then SELECT, and finally ORDER BY and LIMIT.**

Why it matters: Knowing the order explains why WHERE cannot use aggregates, why HAVING exists, and where a join filter belongs.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["FROM + JOIN"] --> B["WHERE"] --> C["GROUP BY"] --> D["HAVING"] --> E["SELECT"] --> F["ORDER BY + LIMIT"]
```

> **Say while pointing:** "Read the boxes left to right: rows are built, filtered, grouped, filtered again by group, then shown and sorted."

**Implementation / Demonstration** `(8 min)`

```python
run("""SELECT r.city, COUNT(*) AS orders, SUM(o.amount) AS revenue, ROUND(AVG(o.amount), 1) AS avg_order
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.status = 'delivered'
       GROUP BY r.city
       ORDER BY revenue DESC""")

run("""SELECT r.name, COUNT(*) AS orders, SUM(o.amount) AS revenue
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.status = 'delivered' AND o.order_date >= '2026-09-05'
       GROUP BY r.name
       HAVING SUM(o.amount) > 1000
       ORDER BY revenue DESC""")

run("""SELECT r.cuisine, ROUND(AVG(o.delivery_min), 1) AS avg_min, COUNT(o.delivery_min) AS timed
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.delivery_min < 999
       GROUP BY r.cuisine
       ORDER BY avg_min""")
```

Expected:
```
city | orders | revenue | avg_order
Pune | 8 | 6880 | 860.0
Mumbai | 3 | 2450 | 816.7
Chennai | 5 | 1320 | 264.0
Delhi | 4 | 600 | 150.0
(4 rows)
name | orders | revenue
Biryani House | 2 | 3100
Pizza Point | 2 | 1640
Tandoor Tales | 2 | 1200
(3 rows)
cuisine | avg_min | timed
Cafe | 20.0 | 3
South Indian | 27.8 | 5
Biryani | 42.5 | 4
Pizza | 44.0 | 4
North Indian | 53.3 | 4
(5 rows)
```

Say: "Query one is the whole sentence: join to get the city, keep only delivered orders, group by city, sort by revenue. Query two adds a date filter in WHERE (a row-level rule) and `HAVING SUM(...) > 1000` (a group-level rule): `WHERE` runs before grouping and `HAVING` after. Query three removes the `999` placeholder with `WHERE delivery_min < 999`; blank times are NULL and are skipped by `AVG` and `COUNT(column)`, so 'timed' shows how many orders each average rests on. Without the 999 filter, the averages would be badly inflated."

**Key point**

**Translate a question into clauses in order: tables and joins, row filter, grouping, group filter, sort.**

**Room check** `(30 sec)`

> **Ask:** "Which clause filters rows before grouping, and which filters groups after?"
>
> **Answer:** `WHERE` filters rows before; `HAVING` filters groups after.

**Student try** `(3 min)`

Write one query that returns, per `cuisine`, the number of delivered orders and their average `amount`, highest average first.

Success: Biryani (4, 1015.0), North Indian (3, 816.7), Pizza (4, 705.0), South Indian (5, 264.0), Cafe (4, 150.0).

---

## SEGMENT 2 — Joining a Third Table Through a Shared Key `(18 min)`

**Hook-in** `(30 sec)`

"So far every order matched one restaurant. But an order also has a customer, and the customer's tier, Gold, Silver, or Bronze, lives in a third table."

**Concept** `(4 min)`

Analogy: A chain of lookups. From the order you find the restaurant, and from the same order you find the customer. Each join adds one table's columns to the same row, and each uses its own matching key.

**To join three tables, chain two JOIN clauses, each with its own ON condition, so that every row from the first table collects columns from the second and the third.**

Why it matters: Real questions span several tables, and the chaining pattern extends to any number.

**Implementation / Demonstration** `(8 min)`

```python
cur.execute("DROP TABLE IF EXISTS customers")
cur.execute("""CREATE TABLE customers (
    customer_id TEXT PRIMARY KEY, name TEXT, city TEXT, tier TEXT)""")
with open("customers.csv", newline="") as f:
    cur.executemany("INSERT INTO customers VALUES (?,?,?,?)",
                    [tuple(r.values()) for r in csv.DictReader(f)])
conn.commit()

run("SELECT COUNT(*) AS n FROM customers")

run("""SELECT o.order_id, c.name AS customer, r.name AS restaurant, o.amount
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       JOIN customers c ON o.customer_id = c.customer_id
       ORDER BY o.amount DESC LIMIT 4""")

run("""SELECT COUNT(*) AS n FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       JOIN customers c ON o.customer_id = c.customer_id""")

run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       LEFT JOIN customers c ON o.customer_id = c.customer_id""")

run("""SELECT c.tier, COUNT(*) AS orders, SUM(o.amount) AS revenue
       FROM orders o JOIN customers c ON o.customer_id = c.customer_id
       GROUP BY c.tier ORDER BY revenue DESC""")

run("""SELECT c.name AS customer, r.city AS restaurant_city, COUNT(*) AS orders
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       JOIN customers c ON o.customer_id = c.customer_id
       WHERE c.city = r.city
       GROUP BY c.name, r.city ORDER BY orders DESC, customer""")

run("""SELECT o.order_id, o.customer_id, o.amount
       FROM orders o LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE c.customer_id IS NULL""")
```

Expected:
```
n
6
(1 rows)
order_id | customer | restaurant | amount
1017 | Karan | Biryani House | 2400
1005 | Karan | Tandoor Tales | 1250
1013 | Dev | Pizza Point | 1100
1010 | Karan | Tandoor Tales | 980
(4 rows)
n
21
(1 rows)
n
24
(1 rows)
tier | orders | revenue
Bronze | 7 | 6580
Gold | 8 | 4020
Silver | 8 | 2500
(3 rows)
customer | restaurant_city | orders
Asha | Pune | 2
Karan | Mumbai | 2
Meera | Chennai | 2
Ravi | Delhi | 2
Sana | Pune | 2
Dev | Delhi | 1
(6 rows)
order_id | customer_id | amount
1020 | C07 | 540
(1 rows)
```

Say: "Two JOIN lines, two ON conditions, and the aliases `o`, `r`, `c` keep it readable. The three-way INNER JOIN returns 21 rows out of 24: three orders are missing, two with an unknown restaurant (R9) and one with an unknown customer (C07). Switching both joins to LEFT restores all 24. The tier query shows Bronze customers bring in the most revenue, driven by Karan's large orders. The last query finds the orphan customer with the anti-join pattern from last session. Each new table is a new chance to lose or duplicate rows, so check the row count after every join."

**Key point**

**Chain JOINs with one ON condition each, and check the row count after adding every table.**

**Room check** `(30 sec)`

> **Ask:** "Why does the three-table INNER JOIN return 21 rows instead of 24?"
>
> **Answer:** Three orders lack a match: two have an unknown restaurant (R9) and one has an unknown customer (C07).

**Student try** `(3 min)`

Write a query that returns the total order `amount` per customer `city`, highest first.

Success: Mumbai 4940, Delhi 3130, Pune 2930, Chennai 2100 (the order from the unknown customer C07 drops out of an inner join).

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the classic bug where your LEFT JOIN quietly stops being a LEFT JOIN, and nothing warns you."

---

## SEGMENT 3 — The LEFT JOIN Silently Turned into an Inner Join `(18 min)`

**Hook-in** `(30 sec)`

"Last session we used LEFT JOIN to keep orders from unknown restaurants. Now add one innocent filter on the restaurant table, and watch those orders disappear."

**Concept** `(4 min)`

Analogy: Hiring a security guard to check only people from the right-hand list after the party has let everyone in. Anyone with no entry on that list, a blank, fails the check and is thrown out, even though the party was meant to admit everybody.

**A WHERE condition on a column from the right table is false for the NULL rows a LEFT JOIN created, so those rows are removed and the LEFT JOIN behaves like an INNER JOIN; to keep them, move the condition into the ON clause or allow NULL explicitly.**

Why it matters: The query still runs, the totals look reasonable, and the unmatched rows are simply gone.

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT COUNT(*) AS n FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id")

run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE r.city <> 'Pune'""")

run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE r.city <> 'Pune' OR r.city IS NULL""")

run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id AND r.city = 'Pune'""")

run("""SELECT COUNT(r.city) AS pune_matched, COUNT(*) AS all_orders
       FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id AND r.city = 'Pune'""")

run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE r.city = 'Pune'""")
```

Expected:
```
n
24
(1 rows)
n
13
(1 rows)
n
15
(1 rows)
n
24
(1 rows)
pune_matched | all_orders
9 | 24
(1 rows)
n
9
(1 rows)
```

Say: "The plain LEFT JOIN has 24 rows. Now ask for orders from restaurants outside Pune with `WHERE r.city <> 'Pune'`: 13 rows. But we know 24 minus 9 Pune orders is 15, so two orders are missing. They are the R9 orders: their `r.city` is NULL, and `NULL <> 'Pune'` is not true, so WHERE discards them. The LEFT JOIN has become an inner join. Fix one: `OR r.city IS NULL` brings back 15. Fix two: move the Pune condition into the `ON` clause, and the join keeps all 24 rows, with the restaurant columns filled only for Pune restaurants (9 matched). The debugging rule: after any LEFT JOIN, compare the row count with the left table's own count. If it dropped, look for a WHERE on a right-table column."

**Key point**

**A WHERE on a right-table column removes the LEFT JOIN's NULL rows; put the condition in ON, or allow `IS NULL`.**

**Room check** `(30 sec)`

> **Ask:** "A LEFT JOIN from 24 orders returns 13 rows after adding `WHERE r.city <> 'Pune'`. Why not 15?"
>
> **Answer:** The two R9 orders have NULL city, and `NULL <> 'Pune'` is not true, so WHERE removed them.

**Student try** `(3 min)`

Write a query that returns all 24 orders, joined to restaurants, but showing restaurant details only for the `Cafe` cuisine, and count how many orders have a restaurant filled in.

Success: 24 rows in total, with 4 orders showing a restaurant (the Chai Stop orders).

---

## SEGMENT 4 — Spreadsheets: Filter and Sort Without Breaking Rows `(18 min)`

> Instructor note: This segment is intro level only. Use the same `orders.csv` imported into Google Sheets (File, Import) or Excel. The skill taught is respecting the table's rows, not advanced spreadsheet features.

**Hook-in** `(30 sec)`

"Business teams often answer these same questions in a spreadsheet. The danger there is not a wrong query, it is a sort that scrambles the data without a single error message."

**Concept** `(4 min)`

Analogy: Rows in a spreadsheet are like index cards, each card holding one order's id, restaurant, and amount. If you sort only one column, you shuffle that column's numbers while the other columns stay put, and every number is now attached to the wrong card.

**A spreadsheet sort or filter must act on the whole table so each row stays intact; sorting a single column breaks the alignment between the columns of a row.**

Why it matters: A misaligned table looks normal and produces wrong answers with no warning.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["select ONE column, sort"] --> B["amounts move, ids stay: rows broken"]
    C["select WHOLE table, sort"] --> D["each row moves together: rows intact"]
```

> **Say while pointing:** "On the left only one column moves, so the amounts no longer belong to their orders. On the right the whole row moves as one unit."

**Implementation / Demonstration** `(8 min)`

Do this live in the spreadsheet, with the data in A1:I25 and headers in row 1.

Step 1, filter. Click any cell in the table. Google Sheets: Data, Create a filter. Excel: Data, Filter. Open the dropdown on `status`, keep only `delivered`; then on `amount`, choose a condition "greater than or equal to" 500.

Expected:
```
8 rows remain, matching the SQL query for delivered orders of 500 or more:
order_id  amount
1017      2400
1005      1250
1013      1100
1016      800
1007      760
1011      700
1001      640
1020      540
(in the sheet they appear in their original row order until you sort)
```

Step 2, sort the whole table. Click inside the table, then Data, Sort range (Google Sheets: tick "Data has header row", choose Sort by `amount`, Z to A). Excel: Data, Sort, choose `amount`, Largest to Smallest, with "My data has headers".

Expected:
```
Row 2 after the sort:  order_id 1017 | restaurant R1 | amount 2400 | status delivered
Row 3 after the sort:  order_id 1005 | restaurant R5 | amount 1250 | status delivered
```

Step 3, sort with two criteria. Add a second sort level: `restaurant_id` A to Z first, then `amount` Z to A.

Expected:
```
First rows for R1:  1017 (2400), 1011 (700), 1022 (660), 1001 (640), 1006 (320)
```

Step 4, the wrong way. Select only the `amount` column (click the column header `E`), then use the sort button A to Z. Look at row 2: the amount no longer belongs to order 1001. Undo with Ctrl+Z (Cmd+Z on Mac).

Say: "Always click inside the table and use Sort range or Sort with the whole table highlighted, or better, convert it to a table so the sheet knows where the table starts and ends. The sorted result matches the `ORDER BY amount DESC` and `ORDER BY restaurant_id ASC, amount DESC` queries from 3.2, and the filtered rows match the `WHERE status = 'delivered' AND amount >= 500` result. A quick integrity check: after any sort, spot-check one order id against the original file."

**Key point**

**Sort and filter the whole table, never a single column, and spot-check a row afterwards.**

**Room check** `(30 sec)`

> **Ask:** "After sorting only column E, order 1001 now shows amount 90. Is the data wrong or the sort wrong?"
>
> **Answer:** The sort broke the row alignment; undo it and sort the whole table.

**Student try** `(3 min)`

In your sheet, filter to `status` equal to `cancelled` and sort by `amount` from largest to smallest.

Success: Two rows remain: order 1010 (R5, 980) first, then order 1022 (R1, 660).

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the spreadsheet tool that business teams use for 'total by category', and it is secretly GROUP BY."

---

## SEGMENT 5 — Pivot Tables: The Spreadsheet Echo of GROUP BY `(18 min)`

**Hook-in** `(30 sec)`

"In 3.2 you typed `GROUP BY restaurant_id` and `SUM(amount)`. A pivot table is the same operation done with a drag-and-drop."

**Concept** `(4 min)`

Analogy: A pivot table is a self-sorting set of piles. You say which column labels the piles (rows), optionally which labels the second dimension (columns), and which number to total up for each pile (values).

**A pivot table groups a table's rows by one or more category fields and aggregates a measure for each group, so the Rows field plays the role of GROUP BY and the Values field with its summary plays the role of SUM, COUNT, or AVG.**

Why it matters: It lets non-programmers answer the same summary questions and gives you a quick way to cross-check a query.

**Implementation / Demonstration** `(8 min)`

Do this live. Click inside the data, then Insert, Pivot table (both Google Sheets and Excel), place it in a new sheet.

Pivot 1: Rows = `restaurant_id`, Values = `amount` summarised by SUM.

Expected:
```
restaurant_id   SUM of amount
R1              4720
R2              2820
R3              1320
R4              600
R5              3430
R9              750
Grand total     13640
```

Compare with the SQL on screen:

```python
run("SELECT restaurant_id, SUM(amount) AS revenue FROM orders GROUP BY restaurant_id ORDER BY restaurant_id")
```

Expected:
```
restaurant_id | revenue
R1 | 4720
R2 | 2820
R3 | 1320
R4 | 600
R5 | 3430
R9 | 750
(6 rows)
```

Pivot 2: add `status` to Columns.

Expected:
```
restaurant_id   cancelled   delivered   Grand total
R1              660         4060        4720
R2                          2820        2820
R3                          1320        1320
R4                          600         600
R5              980         2450        3430
R9                          750         750
Grand total     1640        12000       13640
```

Compare with the two-key SQL:

```python
run("SELECT restaurant_id, status, SUM(amount) AS revenue FROM orders GROUP BY restaurant_id, status ORDER BY restaurant_id, status")
run("SELECT restaurant_id, ROUND(AVG(amount), 1) AS avg_amount FROM orders GROUP BY restaurant_id ORDER BY restaurant_id")
```

Expected:
```
restaurant_id | status | revenue
R1 | cancelled | 660
R1 | delivered | 4060
R2 | delivered | 2820
R3 | delivered | 1320
R4 | delivered | 600
R5 | cancelled | 980
R5 | delivered | 2450
R9 | delivered | 750
(8 rows)
restaurant_id | avg_amount
R1 | 944.0
R2 | 705.0
R3 | 264.0
R4 | 150.0
R5 | 857.5
R9 | 375.0
(6 rows)
```

Pivot 3: change the summary on `amount` from SUM to AVERAGE.

Expected:
```
restaurant_id   AVERAGE of amount
R1              944
R2              705
R3              264
R4              150
R5              857.5
R9              375
```

Say: "The grand total of 13,640 matches the SQL total, which is the reconciliation check: pivot and query must agree. Dragging `status` into Columns is the same as `GROUP BY restaurant_id, status`, with the second key laid out across the top instead of down the side, and the blank cells are combinations that do not exist, which is why SQL printed only 8 rows. Changing SUM to AVERAGE changes the aggregate, as changing `SUM` to `AVG` in the query would. One difference: SQL returns an easily saved, repeatable text query, while a pivot table is a visual summary that must be rebuilt by hand if the data changes shape."

**Key point**

**Rows field means GROUP BY, Values field with SUM, COUNT, or AVERAGE means the aggregate, and the grand total must match your query.**

**Room check** `(30 sec)`

> **Ask:** "In a pivot table, what plays the role of `GROUP BY` and what plays the role of `SUM(amount)`?"
>
> **Answer:** The Rows (or Columns) field is the GROUP BY; the Values field summarised by SUM is `SUM(amount)`.

**Student try** `(3 min)`

Build a pivot table with Rows = `status` and Values = COUNT of `order_id`.

Success: `cancelled` 2, `delivered` 22, grand total 24.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: A filter on the right table in WHERE after a LEFT JOIN

**Wrong:**
```sql
SELECT COUNT(*) FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id WHERE r.city <> 'Pune';
```

**Right:**
```sql
SELECT COUNT(*) FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id WHERE r.city <> 'Pune' OR r.city IS NULL;
```

**Why it matters:** The wrong version returns 13 rows and silently drops the two R9 orders; the right one returns 15.

### Mistake 2: Forgetting one ON condition in a three-table join

**Wrong:**
```sql
FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id JOIN customers c
```

**Right:**
```sql
FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id JOIN customers c ON o.customer_id = c.customer_id
```

**Why it matters:** A join with no ON pairs every row with every row and multiplies the row count.

### Mistake 3: Using an aggregate in WHERE, or a plain filter in HAVING

**Wrong:**
```sql
WHERE SUM(o.amount) > 1000
```

**Right:**
```sql
HAVING SUM(o.amount) > 1000
```

**Why it matters:** WHERE runs before groups exist, so it cannot use an aggregate.

### Mistake 4: Ignoring the 999 placeholder in an average

**Wrong:**
```sql
SELECT AVG(delivery_min) FROM orders;
```

**Right:**
```sql
SELECT AVG(delivery_min) FROM orders WHERE delivery_min < 999;
```

**Why it matters:** Two 999 values drag the average far above any real delivery time.

### Mistake 5: Sorting one spreadsheet column on its own

**Wrong:**
```
Select column E only, then press Sort A to Z.
```

**Right:**
```
Click inside the table and use Data, Sort range with the header row ticked.
```

**Why it matters:** Only the amounts move, so every amount ends up on the wrong order and nothing shows an error.

**Live room check:**

> **Ask:** "Your LEFT JOIN query returned fewer rows than the left table. What is the first thing you check?"
>
> **Answer:** Whether a `WHERE` clause filters a column from the right table, which removes the NULL rows.

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Write a single query combining a join, a filter and an aggregate to answer a business question | Clauses run in order: join, WHERE, GROUP BY, HAVING, SELECT, ORDER BY; translate the question clause by clause. |
| Write a query joining three tables through a shared key | Chain two JOIN clauses, each with its own ON, and check the row count after each. |
| Debug a LEFT JOIN silently reduced to an inner join by a WHERE filter | A WHERE on a right-table column drops the NULL rows; use ON or `OR col IS NULL`. |
| Filter and sort a table on multiple criteria without breaking row alignment | Sort and filter the whole table, with the header row recognised, never a single column. |
| Build a pivot table that aggregates a measure by one or more categories | Rows field is GROUP BY, Values with SUM, COUNT, or AVERAGE is the aggregate, and the grand total must match the query. |

Quick fire (2 min, cold-call): "In what order does SQL run FROM, WHERE, GROUP BY, HAVING? Why did the LEFT JOIN lose two rows? What does a pivot table's Rows field correspond to in SQL?"

**Path forward:**
NumPy Arrays & pandas DataFrames — SQL answered these questions inside the database, but the data has to come back into Python to be modelled later, and looping over thousands of order rows is slow and clumsy. Next, NumPy arrays and pandas DataFrames let us load, select, and filter the orders directly in Python.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- The unknown restaurant `R9` and unknown customer `C07` are planted on purpose. In Segment 2, count three missing orders out loud so that students see "21 out of 24" as a signal.
- Spreadsheet menus differ slightly between Google Sheets and Excel. Pick one for the demo, and give a one-line mapping for the other.
- Spreadsheet work is intro level only; do not teach formulas such as VLOOKUP here.

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `food.db` with `orders` and `restaurants` from 3.2; `customers.csv` in the working folder
- [ ] The `run` helper pasted at the top
- [ ] Google Sheets or Excel, with `orders.csv` imported and headers in row 1

### Timing Contingencies

- Running short: Skip the `HAVING` example in Segment 1 and Pivot 3 in Segment 5.
- Running ahead: Add a fourth pivot with `order_date` in Rows and discuss why daily totals need sorting.

### Answer Key

- S1 Student try: `SELECT r.cuisine, COUNT(*) AS orders, ROUND(AVG(o.amount),1) AS avg_amount FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id WHERE o.status = 'delivered' GROUP BY r.cuisine ORDER BY avg_amount DESC`.
- S2 Student try: `SELECT c.city, SUM(o.amount) AS total FROM orders o JOIN customers c ON o.customer_id = c.customer_id GROUP BY c.city ORDER BY total DESC`.
- S3 Student try: `SELECT COUNT(*) AS all_orders, COUNT(r.restaurant_id) AS with_restaurant FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id AND r.cuisine = 'Cafe'` returns `24` and `4`.
- S4 Student try: filter `status` = cancelled, sort `amount` Z to A: 1010 (980), then 1022 (660).
- S5 Student try: Rows `status`, Values COUNT of `order_id`: cancelled 2, delivered 22, grand total 24.

### Glossary

- **Clause order:** The logical order in which SQL runs FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.
- **Anti-join:** A LEFT JOIN with `WHERE right_key IS NULL`, returning rows with no match.
- **ON vs WHERE (in a LEFT JOIN):** ON decides which rows match; WHERE removes rows after the join.
- **Row alignment:** The property that every value in a row still belongs to that row.
- **Pivot table:** A spreadsheet summary that groups rows by categories and aggregates a measure.
- **Grand total:** The pivot table's overall total, used to reconcile with a query.
