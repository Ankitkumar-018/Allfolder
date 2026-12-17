# Instructor Reference: Session 4.1 — SQL Joins in Depth

Duration: 110 min teaching + 2 × 5-min breaks = 120 min
Domain: Coding | Tools: Python 3, `sqlite3` (SQLite 3.39 or newer for RIGHT and FULL OUTER JOIN), `food.db` from 3.2 | Prior: SQL: Querying & Aggregating | Next: SQL in Practice & Spreadsheets | Visual load: Medium

**Goal:** Get students to match two tables on a key and to choose the join type by asking which unmatched rows a report needs to keep.

**Student profile:** Can write SELECT, WHERE, ORDER BY, and GROUP BY on the single `orders` table, and has seen that `R9` appears in orders but not in restaurants.

**Key outcome:** By the end, every student can write INNER and LEFT joins, compare all four join types by the rows they keep, find orders with no restaurant, and predict the row count when a key repeats.

| Block | Minutes |
|---|---|
| Segment 1 — INNER JOIN: matching two tables on a key | 18 |
| Segment 2 — LEFT JOIN and finding orders with no restaurant | 18 |
| Break 1 | 5 |
| Segment 3 — RIGHT and FULL OUTER joins compared | 18 |
| Segment 4 — Choosing the join type a report needs | 18 |
| Break 2 | 5 |
| Segment 5 — Repeated keys: inflated row counts and totals | 18 |
| Segment 6 — Common Mistakes | 12 |
| Segment 7 — Session Recap | 8 |
| **Total** | **120** |

**Setup:** Reuse `food.db` built in 3.2 (tables `orders` with 24 rows and `restaurants` with 6 rows). Paste the helper below. The dataset has three planted facts that make joins interesting: orders 1012 and 1018 belong to restaurant `R9`, which is not in `restaurants`; restaurant `R6` (Green Bowl) has no orders; and Segment 5 adds a small `zones` table whose key repeats.

```python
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

## SEGMENT 1 — INNER JOIN: Matching Two Tables on a Key `(18 min)`

> Instructor note: Every 3.2 query read one table. Name that limit: the restaurant's name and city are in another table.

**Hook-in** `(30 sec)`

"In 3.2 we got revenue per `restaurant_id`: R1, R5, R2. A manager does not know what R1 is. The names live in the `restaurants` table, so we have to match the two tables up."

**Concept** `(4 min)`

Analogy: A school has a list of students with their class code and a separate list of class codes with teacher names. To print each student's teacher, you look up the code in the second list. A join does that lookup for every row at once.

**A join combines rows from two tables by matching a key column, and an INNER JOIN keeps only the rows whose key has a match in both tables.**

Why it matters: Real data is split across tables to avoid repetition, and joins put it back together for analysis.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["orders: order_id, restaurant_id, amount"] -->|"match on restaurant_id"| C["joined rows"]
    B["restaurants: restaurant_id, name, city"] -->|"match on restaurant_id"| C
```

> **Say while pointing:** "Each order row looks for the restaurant row with the same `restaurant_id`; where it finds one, the two rows are glued side by side."

**Implementation / Demonstration** `(8 min)`

```python
run("SELECT COUNT(*) AS n FROM orders")
run("SELECT COUNT(*) AS n FROM restaurants")

run("""SELECT o.order_id, o.restaurant_id, r.name, o.amount
       FROM orders AS o
       INNER JOIN restaurants AS r ON o.restaurant_id = r.restaurant_id
       LIMIT 5""")

run("""SELECT COUNT(*) AS n FROM orders o
       INNER JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")

run("""SELECT r.name, r.city, SUM(o.amount) AS revenue
       FROM orders o INNER JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       GROUP BY r.name, r.city ORDER BY revenue DESC""")

run("""SELECT r.city, COUNT(*) AS orders
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.status = 'delivered'
       GROUP BY r.city ORDER BY orders DESC, r.city""")

run("""SELECT o.order_id, r.name, r.cuisine
       FROM orders o JOIN restaurants r USING (restaurant_id)
       WHERE o.amount > 1000""")
```

Expected:
```
n
24
(1 rows)
n
6
(1 rows)
order_id | restaurant_id | name | amount
1001 | R1 | Biryani House | 640
1002 | R2 | Pizza Point | 420
1003 | R3 | Dosa Corner | 360
1004 | R4 | Chai Stop | 180
1005 | R5 | Tandoor Tales | 1250
(5 rows)
n
22
(1 rows)
name | city | revenue
Biryani House | Pune | 4720
Tandoor Tales | Mumbai | 3430
Pizza Point | Pune | 2820
Dosa Corner | Chennai | 1320
Chai Stop | Delhi | 600
(5 rows)
city | orders
Pune | 8
Chennai | 5
Delhi | 4
Mumbai | 3
(4 rows)
order_id | name | cuisine
1005 | Tandoor Tales | North Indian
1013 | Pizza Point | Pizza
1017 | Biryani House | Biryani
(3 rows)
```

Say: "`orders AS o` gives the table a short alias, so `o.restaurant_id` means 'the column from orders'. The `ON` clause is the matching rule. Look at the row count: 24 orders went in, 22 came out. Two orders vanished, and no error told us. Those are the `R9` orders, which have no match, and an INNER JOIN silently drops unmatched rows. Also notice that the revenue table sums to 12,890, not the 13,640 we saw in 3.2. `USING (restaurant_id)` is a shorthand when both tables use the same column name."

**Key point**

**An INNER JOIN keeps only rows with a match on both sides, so compare the row count before and after.**

**Room check** `(30 sec)`

> **Ask:** "24 orders were joined to restaurants with an INNER JOIN and 22 rows came back. Where did 2 orders go?"
>
> **Answer:** They had a `restaurant_id` (R9) that has no match in `restaurants`, so the INNER JOIN dropped them.

**Student try** `(3 min)`

Join orders to restaurants and compute the total `amount` per `cuisine`, biggest first.

Success: Biryani 4720, North Indian 3430, Pizza 2820, South Indian 1320, Cafe 600.

---

## SEGMENT 2 — LEFT JOIN and Finding Orders with No Restaurant `(18 min)`

**Hook-in** `(30 sec)`

"INNER JOIN lost two orders without telling us. A LEFT JOIN refuses to lose any rows from the table on its left, and that makes it the right tool for finding the orphans."

**Concept** `(4 min)`

Analogy: A teacher takes attendance from the class list (the left table) and checks each student against the sign-in sheet (the right table). Every student stays on the report; if someone did not sign in, their sign-in cells are blank.

**A LEFT JOIN keeps every row of the left table, filling the right table's columns with NULL where no match exists, so a `WHERE right_key IS NULL` filter finds the rows that have no match.**

Why it matters: Finding "things with no match" (orders without a restaurant, customers without orders) is one of the most common data-quality checks.

**Implementation / Demonstration** `(8 min)`

```python
run("""SELECT COUNT(*) AS n FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")

run("""SELECT o.order_id, o.restaurant_id, r.name
       FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.restaurant_id IN ('R9', 'R1') AND o.order_id > 1010""")

run("""SELECT o.order_id, o.restaurant_id, o.amount
       FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE r.restaurant_id IS NULL""")

run("""SELECT COALESCE(r.name, '(unknown restaurant)') AS restaurant, SUM(o.amount) AS revenue
       FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       GROUP BY COALESCE(r.name, '(unknown restaurant)') ORDER BY revenue DESC""")

run("""SELECT SUM(o.amount) AS total FROM orders o
       LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")
run("""SELECT SUM(o.amount) AS total FROM orders o
       INNER JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")
```

Expected:
```
n
24
(1 rows)
order_id | restaurant_id | name
1011 | R1 | Biryani House
1012 | R9 | NULL
1017 | R1 | Biryani House
1018 | R9 | NULL
1022 | R1 | Biryani House
(5 rows)
order_id | restaurant_id | amount
1012 | R9 | 300
1018 | R9 | 450
(2 rows)
restaurant | revenue
Biryani House | 4720
Tandoor Tales | 3430
Pizza Point | 2820
Dosa Corner | 1320
(unknown restaurant) | 750
Chai Stop | 600
(6 rows)
total
13640
(1 rows)
total
12890
(1 rows)
```

Say: "All 24 orders survive. For `R9` the restaurant `name` is `NULL`, because there was nothing to match. The `WHERE r.restaurant_id IS NULL` line is the standard pattern for 'rows in the left table with no partner': the orders 1012 and 1018. `COALESCE(x, 'text')` replaces NULL with a label, so the report shows `(unknown restaurant)` with 750 in revenue instead of hiding it. The last two queries prove the point: LEFT keeps total revenue at 13,640, INNER loses 750 of it. Same question, two answers, only because of the join type."

**Key point**

**A LEFT JOIN keeps every left row, and `WHERE right_key IS NULL` finds the left rows with no match.**

**Room check** `(30 sec)`

> **Ask:** "In the LEFT JOIN result, what does `NULL` in the restaurant `name` column mean?"
>
> **Answer:** The order's `restaurant_id` had no matching row in the restaurants table.

**Student try** `(3 min)`

Write a query that returns the `order_id` of every order with no matching restaurant.

Success: Returns `1012` and `1018`.

---

## Break 1 `(5 min)`

Re-entry hook: "After the break: the other two join types, and a table that shows exactly which rows each one keeps."

---

## SEGMENT 3 — RIGHT and FULL OUTER Joins Compared `(18 min)`

**Hook-in** `(30 sec)`

"A LEFT JOIN protects the left table. What if we need to protect the other side, say a restaurant with no orders at all? That is RIGHT, and FULL OUTER protects both."

**Concept** `(4 min)`

Analogy: Two guest lists for a wedding, the bride's side and the groom's side. INNER is guests on both lists. LEFT is the bride's whole list, with the groom's details where they overlap. RIGHT is the groom's whole list. FULL OUTER is everyone from either list.

**A RIGHT JOIN keeps every row of the right table, a FULL OUTER JOIN keeps every row of both tables, and in each case the columns of a side with no match are NULL.**

Why it matters: Choosing the wrong one silently drops rows, while choosing the right one lets you report what is missing on either side.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["INNER: matches only"] --- B["LEFT: all left + matches"] --- C["RIGHT: all right + matches"] --- D["FULL OUTER: everything"]
```

> **Say while pointing:** "Reading left to right, each type keeps more rows: only matches, then all of the left, then all of the right, then everything."

**Implementation / Demonstration** `(8 min)`

```python
run("""SELECT r.restaurant_id, r.name, o.order_id
       FROM restaurants r LEFT JOIN orders o ON o.restaurant_id = r.restaurant_id
       WHERE o.order_id IS NULL""")

run("""SELECT COUNT(*) AS n FROM orders o
       RIGHT JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")

run("""SELECT r.name, COUNT(o.order_id) AS orders, COALESCE(SUM(o.amount), 0) AS revenue
       FROM restaurants r LEFT JOIN orders o ON o.restaurant_id = r.restaurant_id
       GROUP BY r.name ORDER BY orders, r.name""")

run("""SELECT COUNT(*) AS n FROM orders o
       FULL OUTER JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")

run("""SELECT o.order_id, o.restaurant_id AS o_rest, r.restaurant_id AS r_rest, r.name
       FROM orders o FULL OUTER JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.order_id IS NULL OR r.restaurant_id IS NULL""")

for jt in ["INNER", "LEFT", "RIGHT", "FULL OUTER"]:
    cur.execute(f"""SELECT COUNT(*), SUM(o.order_id IS NULL), SUM(r.restaurant_id IS NULL)
                    FROM orders o {jt} JOIN restaurants r ON o.restaurant_id = r.restaurant_id""")
    print(jt, cur.fetchone())
```

Expected:
```
restaurant_id | name | order_id
R6 | Green Bowl | NULL
(1 rows)
n
23
(1 rows)
name | orders | revenue
Green Bowl | 0 | 0
Chai Stop | 4 | 600
Pizza Point | 4 | 2820
Tandoor Tales | 4 | 3430
Biryani House | 5 | 4720
Dosa Corner | 5 | 1320
(6 rows)
n
25
(1 rows)
order_id | o_rest | r_rest | name
1012 | R9 | NULL | NULL
1018 | R9 | NULL | NULL
NULL | NULL | R6 | Green Bowl
(3 rows)
INNER (22, 0, 0)
LEFT (24, 0, 2)
RIGHT (23, 1, 0)
FULL OUTER (25, 1, 2)
```

Say: "Starting from `restaurants` and joining orders with LEFT shows `R6`, Green Bowl, with no orders; `COUNT(o.order_id)` counts 0 for it, because COUNT of a column skips NULLs, whereas `COUNT(*)` would have wrongly said 1. RIGHT on orders-to-restaurants is the mirror image of that query. The summary loop at the bottom is the key slide: the three numbers are total rows, rows with no order, and rows with no restaurant. INNER is 22 with nothing missing. LEFT is 24 and shows the two orders with no restaurant. RIGHT is 23 and shows one restaurant with no orders. FULL OUTER is 25 and shows both problems at once. In practice LEFT is used most, because any RIGHT join can be rewritten as a LEFT by swapping the table order."

**Key point**

**INNER keeps matches only, LEFT adds all left rows, RIGHT adds all right rows, and FULL OUTER keeps everything.**

**Room check** `(30 sec)`

> **Ask:** "Orders has 24 rows, 2 of which have no restaurant, and restaurants has 1 row with no orders. How many rows in a FULL OUTER JOIN?"
>
> **Answer:** 25: 22 matched rows, plus the 2 unmatched orders, plus the 1 unmatched restaurant.

**Student try** `(3 min)`

Write a query that lists every restaurant with its number of orders, including restaurants with zero orders, using `restaurants` as the left table.

Success: Six rows, with Green Bowl showing 0 orders and the others showing 4 or 5.

---

## SEGMENT 4 — Choosing the Join Type a Report Needs `(18 min)`

**Hook-in** `(30 sec)`

"You now have four tools. The skill is not typing them: it is asking, before you write anything, 'which unmatched rows must survive in this report?'"

**Concept** `(4 min)`

Analogy: Before ordering a delivery you decide who must be on the list: only people who confirmed (inner), everyone invited even if they did not reply (left), or every name from either list (full). The question decides the join.

**To choose a join, name the table whose rows must all appear, and the join type follows: both sides matched only means INNER, all of one side means LEFT or RIGHT with that table protected, and all of both means FULL OUTER.**

Why it matters: The wrong join gives a report that looks fine but quietly omits rows or invents totals.

**Implementation / Demonstration** `(8 min)`

```python
run("""SELECT COUNT(*) AS delivered_with_known_restaurant
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       WHERE o.status = 'delivered'""")

run("""SELECT r.name, COUNT(o.order_id) AS orders
       FROM restaurants r LEFT JOIN orders o ON o.restaurant_id = r.restaurant_id
       GROUP BY r.name HAVING COUNT(o.order_id) = 0""")

run("""SELECT o.status, COUNT(*) AS n, SUM(o.amount) AS revenue
       FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id
       GROUP BY o.status""")
```

Expected:
```
delivered_with_known_restaurant
20
(1 rows)
name | orders
Green Bowl | 0
(1 rows)
status | n | revenue
cancelled | 2 | 1640
delivered | 22 | 12000
(2 rows)
```

Use this decision table on screen:

| Report question | Rows that must survive | Join to use |
|---|---|---|
| Revenue by restaurant name, known restaurants only | Matched orders | INNER |
| Total revenue, with unknown restaurants shown separately | Every order | LEFT (orders on the left) |
| Which restaurants received no orders | Every restaurant | LEFT (restaurants on the left) |
| Full reconciliation of both lists | Everything from both | FULL OUTER |

Say: "Walk through the three queries with the table. Query one asks only about matched, delivered orders, so INNER is correct: 20. Query two asks which restaurants have no orders, so every restaurant must survive, which means `restaurants` goes on the left of a LEFT JOIN. Query three is about total revenue by status, so every order must survive; we used LEFT with orders on the left, and the totals match the raw 13,640 (1,640 plus 12,000). The pattern: say the sentence 'every ___ must appear' and the blank is your left table."

**Key point**

**Say "every ___ must appear": that table goes on the left of a LEFT JOIN, and if no table must be protected, use INNER.**

**Room check** `(30 sec)`

> **Ask:** "A report must list all customers, including those who never ordered. Which table goes on the left of a LEFT JOIN?"
>
> **Answer:** The customers table.

**Student try** `(3 min)`

For each of these requests, name the join type and the left table: (a) total revenue including orders from unknown restaurants; (b) average rating of restaurants that have at least one order.

Success: (a) LEFT JOIN with `orders` on the left; (b) INNER JOIN, since only matched rows matter.

---

## Break 2 `(5 min)`

Re-entry hook: "After the break: the most dangerous join bug, where every query runs fine and the totals are silently wrong."

---

## SEGMENT 5 — Repeated Keys: Inflated Row Counts and Totals `(18 min)`

**Hook-in** `(30 sec)`

"Everything so far lost or kept rows. The next failure adds rows that should not exist: when the key repeats on one side, each match multiplies."

**Concept** `(4 min)`

Analogy: One student with two phone numbers on the contact list. If you print each student next to each phone number, that student appears twice. Add up the student's fees from the printout and you charge them double.

**When a join key repeats on one side, each left row is matched to every matching right row, so the row count becomes the sum of (left rows per key) times (right rows per key), and any total taken afterwards is inflated.**

Why it matters: The query runs without error, the row count looks plausible, and the revenue is wrong.

**Visual** `(visual only, no extra time)`

```mermaid
flowchart LR
    A["order 1001, R1"] --> C["1001, North"]
    A --> D["1001, South"]
    B["R1 has 2 zones"] --> C
    B --> D
```

> **Say while pointing:** "One order meets two zone rows for R1, so it appears twice in the output, and its amount will be counted twice."

**Implementation / Demonstration** `(8 min)`

```python
cur.execute("DROP TABLE IF EXISTS zones")
cur.execute("CREATE TABLE zones (restaurant_id TEXT, zone TEXT)")
cur.executemany("INSERT INTO zones VALUES (?,?)",
                [("R1", "North"), ("R1", "South"), ("R2", "North"),
                 ("R3", "South"), ("R4", "North"), ("R5", "South")])
conn.commit()

run("SELECT COUNT(*) AS n FROM zones")
run("SELECT COUNT(*) AS n FROM orders o JOIN zones z ON o.restaurant_id = z.restaurant_id")
run("SELECT SUM(o.amount) AS inflated FROM orders o JOIN zones z ON o.restaurant_id = z.restaurant_id")
run("SELECT SUM(amount) AS true_total FROM orders WHERE restaurant_id IN ('R1','R2','R3','R4','R5')")

run("""SELECT o.order_id, z.zone, o.amount
       FROM orders o JOIN zones z ON o.restaurant_id = z.restaurant_id
       WHERE o.restaurant_id = 'R1' ORDER BY o.order_id, z.zone LIMIT 4""")

run("SELECT restaurant_id, COUNT(*) AS n FROM zones GROUP BY restaurant_id HAVING COUNT(*) > 1")

run("""SELECT COUNT(*) AS n FROM orders o
       JOIN (SELECT restaurant_id, MIN(zone) AS zone FROM zones GROUP BY restaurant_id) z
       ON o.restaurant_id = z.restaurant_id""")
```

Expected:
```
n
6
(1 rows)
n
27
(1 rows)
inflated
17610
(1 rows)
true_total
12890
(1 rows)
order_id | zone | amount
1001 | North | 640
1001 | South | 640
1006 | North | 320
1006 | South | 320
(4 rows)
restaurant_id | n
R1 | 2
(1 rows)
n
22
(1 rows)
```

Say: "`zones` has 6 rows, one restaurant, R1, appears twice. Joining orders to zones gave 27 rows, not 22: R1 has 5 orders, each matched twice, so 5 extra rows. The row count formula: for each key, left rows times right rows. The total jumped from the true 12,890 to 17,610, inflated by 4,720, which is exactly R1's revenue counted a second time. Look at order 1001: 640 appears twice. The defence is always the same: before joining, check that the key is unique on the side you expect, with `GROUP BY key HAVING COUNT(*) > 1`. To fix it, reduce the lookup table to one row per key first, as in the last query, which returns 22 again."

**Key point**

**Check that the join key is unique on the lookup side before joining; otherwise every repeat multiplies rows and inflates totals.**

**Room check** `(30 sec)`

> **Ask:** "R1 has 5 orders and 2 zone rows. How many rows does R1 contribute to the join?"
>
> **Answer:** 10 (5 times 2).

**Student try** `(3 min)`

Predict the row count of `orders LEFT JOIN zones` before running it, then run it.

Success: The prediction is 29 (22 matched orders plus 5 extra for R1 plus 2 R9 orders kept by LEFT), and the query returns `29`.

---

## SEGMENT 6 — Common Mistakes `(12 min)`

### Mistake 1: Ambiguous column names

**Wrong:**
```sql
SELECT restaurant_id FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id;
```

**Right:**
```sql
SELECT o.restaurant_id FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id;
```

**Why it matters:** Both tables have the column, so SQL raises `ambiguous column name`; prefix with the alias.

### Mistake 2: Forgetting the ON clause

**Wrong:**
```sql
SELECT COUNT(*) FROM orders o JOIN restaurants r;
```

**Right:**
```sql
SELECT COUNT(*) FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id;
```

**Why it matters:** Without a matching rule every row meets every row: 24 times 6 gives 144 rows.

### Mistake 3: Using INNER when every row must survive

**Wrong:**
```sql
SELECT SUM(o.amount) FROM orders o INNER JOIN restaurants r ON o.restaurant_id = r.restaurant_id;
```

**Right:**
```sql
SELECT SUM(o.amount) FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id;
```

**Why it matters:** The wrong version reports 12,890 when the true total is 13,640.

### Mistake 4: Joining on a key that repeats

**Wrong:**
```sql
SELECT SUM(o.amount) FROM orders o JOIN zones z ON o.restaurant_id = z.restaurant_id;
```

**Right:**
```sql
-- first reduce zones to one row per restaurant_id, then join
```

**Why it matters:** The wrong version returned 17,610, which is 4,720 too high.

### Mistake 5: Putting a filter on the right table in WHERE

**Wrong:**
```sql
SELECT COUNT(*) FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id WHERE r.city = 'Pune';
```

**Right:**
```sql
SELECT COUNT(*) FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id AND r.city = 'Pune';
```

**Why it matters:** The first returns 9 rows because `WHERE` throws away every NULL row and quietly turns the LEFT JOIN into an inner join; the second returns all 24 rows, with NULL city for non-Pune restaurants. We study this trap in depth next session.

**Live room check:**

> **Ask:** "Your join result has 144 rows from 24 orders and 6 restaurants. What did you forget?"
>
> **Answer:** The `ON` condition: without it every order was paired with every restaurant (24 times 6).

---

## SEGMENT 7 — Session Recap `(8 min)`

| Learning Outcome | What to Remember |
|---|---|
| Join two tables on a matching key using INNER JOIN | `FROM a JOIN b ON a.key = b.key` keeps only matched rows, so compare row counts before and after. |
| Compare INNER, LEFT, RIGHT and FULL OUTER joins by which unmatched rows survive | INNER keeps none, LEFT keeps left, RIGHT keeps right, FULL OUTER keeps both. |
| Select the join type for a stated reporting requirement, justifying by which rows must survive | Say "every ___ must appear"; that table is the protected side. |
| Retrieve rows present in one table but absent from another using LEFT JOIN | `LEFT JOIN ... WHERE right.key IS NULL` finds the left rows with no match. |
| Predict the row count of a join when the key repeats on one side | Per key: left rows times right rows; repeats inflate counts and totals. |

Quick fire (2 min, cold-call): "Which join keeps unmatched left rows? What does `WHERE b.key IS NULL` after a LEFT JOIN find? What happens to totals when a key repeats?"

**Path forward:**
SQL in Practice & Spreadsheets — The join types are known. Next, you write the single statement a business actually asks for, combining a join, a filter, and an aggregate, joining a third table, and then repeat the same questions with filters and pivot tables in a spreadsheet.

---

## SECTION 11: Instructor Companion Appendix

### Instructor Notes

- Make students say "every ___ must appear" aloud before choosing a join; it is the single most useful habit in this session.
- RIGHT and FULL OUTER JOIN need SQLite 3.39 or newer (Python 3.11+ typically ships it). If a student's version is older, show the same result with a LEFT JOIN and a UNION.
- Revenue figures in this session are meant to be compared: 13,640 (all orders), 12,890 (matched only), and 17,610 (inflated by a repeated key).

### Materials Checklist

- [ ] Python 3.10+ and a notebook
- [ ] `food.db` from 3.2 with `orders` and `restaurants`, or rebuild it using the 3.2 loading code
- [ ] The `run` helper pasted at the top

### Timing Contingencies

- Running short: Skip `USING`, `COALESCE`, and the summary loop in Segment 3.
- Running ahead: Ask students to write a LEFT JOIN with the `customers` table and find orders from the unknown customer `C07`, which previews 4.2.

### Answer Key

- S1 Student try: `SELECT r.cuisine, SUM(o.amount) AS revenue FROM orders o JOIN restaurants r ON o.restaurant_id = r.restaurant_id GROUP BY r.cuisine ORDER BY revenue DESC`.
- S2 Student try: `SELECT o.order_id FROM orders o LEFT JOIN restaurants r ON o.restaurant_id = r.restaurant_id WHERE r.restaurant_id IS NULL`.
- S3 Student try: `SELECT r.name, COUNT(o.order_id) AS orders FROM restaurants r LEFT JOIN orders o ON o.restaurant_id = r.restaurant_id GROUP BY r.name`.
- S4 Student try: (a) LEFT JOIN, `orders` on the left; (b) INNER JOIN.
- S5 Student try: prediction 29: R1 contributes 5 orders times 2 zones = 10, other known restaurants contribute 17 rows, and the two R9 orders are kept by LEFT (22 - 5 + 10 + 2 = 29).

### Glossary

- **Join:** Combining rows from two tables by matching a key.
- **Key:** The column used to match rows between tables.
- **INNER / LEFT / RIGHT / FULL OUTER JOIN:** Rules for which unmatched rows are kept.
- **Alias:** A short name for a table, such as `o` for `orders`.
- **NULL:** The marker for "no value", used where a join found no match.
- **COALESCE:** Replaces NULL with a stated value.
- **Duplicate key:** A key that appears more than once on one side, multiplying rows.
