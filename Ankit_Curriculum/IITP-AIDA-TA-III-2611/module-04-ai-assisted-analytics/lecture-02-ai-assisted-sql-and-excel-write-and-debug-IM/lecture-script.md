# <font color='#1d4ed8'>Lecture Script: AI-Assisted SQL and Excel: Write and Debug</font>

## <font color='blue'>Agenda</font>

The lecture runs as four topics. Each topic ends with a quiz.

| Topic | What we do | Learning objectives covered | Minutes |
|:-:|:--|:--|:-:|
| 1 | Ask for a query and a formula | Write a prompt that generates a SQL query from a schema and a business question<br>Write a prompt that produces a spreadsheet formula for a stated calculation | 30 |
| 2 | Check the query | Validate an AI-generated SQL query against the schema and the question asked | 35 |
| 3 | Check the formula | Validate an AI-suggested spreadsheet formula against the stated calculation before using it | 25 |
| 4 | Fix what fails | Debug a failing script, query or formula with an AI tool's fix, testing it before accepting | 20 |
| — | Closing: Outcome & Summary | | 10 |
| | **Total** | | **120** |

> <font color="red">**🎯 Instructor Note**</font> Pace: the checking topics matter most. Run every query live, including the wrong ones.

---

## <font color='blue'>Scenario</font>

A Pepperfry-style furniture store has **120 orders** from May 2026.

| File | Holds |
|:--|:--|
| `data/furniture.sql` | MySQL tables `orders` and `products` |
| `data/orders_sheet.csv` | The same orders as one sheet |

> <font color="red">**🎯 Instructor Note**</font> The company is only the setting. All data is invented for teaching. Queries were run on MySQL.

---

## <font color='blue'>Problem Statement</font>

A manager asks, "What revenue did we get from delivered orders in each city?" An analyst pastes the question into a chat tool, copies the query it returns and sends the totals. The totals include cancelled orders. The city budget is planned on money that never arrived.

> <font color='purple'>**How do we let AI write queries and formulas without trusting them blindly?**</font>

> <font color="red">**🎯 Instructor Note**</font> Poll: "If a query runs without error, is its answer correct? Yes / No." Give learners 30 seconds to respond in chat. Reveal the answer in the Closing.

---

## <font color='blue'>What We Will Use</font>

Earlier you wrote joins, `GROUP BY` and `HAVING`, and used `SUMIFS`. Today a chat tool drafts them and you check.

| Topic | Tools | In one line |
|:-:|:--|:--|
| 1 | Chat tool, schema text | Give the tool the facts it needs |
| 2 | MySQL | Run and compare |
| 3 | Google Sheets or Excel | Test the formula on rows you can count |
| 4 | Error message plus chat tool | Fix, then test again |

> Chat replies shown here are **examples written for teaching**. Query results are real MySQL output.

---

## <font color='blue'>How: Walking Through the Manager's Question</font>

```mermaid
flowchart LR
    A["Topic 1<br>Prompt"] --> B["Topic 2<br>Check SQL"]
    B --> C["Topic 3<br>Check formula"]
    C --> D["Topic 4<br>Debug"]
    D --> E["Closing<br>Send verified totals"]
    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#dcfce7,stroke:#16a34a
    style C fill:#fef3c7,stroke:#d97706
    style D fill:#ede9fe,stroke:#7c3aed
    style E fill:#fee2e2,stroke:#dc2626
```

---

## <font color='blue'>Topic 1: Prompting for SQL and Formulas</font> `30 min`

> <font color='purple'>**The tool has never seen our tables. What must we tell it?**</font>

### <font color='green'>Example: a SQL prompt with a schema</font>

> <font color='purple'>**What goes in the prompt?**</font>

```text
MySQL 8. Tables:
orders(order_id, order_date, city, product_id, quantity, status)
products(product_id, product_name, price_rs)
status is 'Delivered', 'Cancelled' or 'Returned'.
Revenue = quantity * price_rs.
Question: revenue from Delivered orders per city, highest first.
Return one query and explain each clause in one line.
```

| Part | Why it is there |
|:--|:--|
| Database and version | SQL differs between systems |
| Tables and columns | Stops invented names |
| Allowed values | The tool knows what "Delivered" looks like |
| Definition of revenue | There is no revenue column |
| Output wanted | One query you can read |

> <font color='green'>**Result**</font> The tool now has the facts it cannot guess.

### <font color='green'>Extending it: a formula prompt</font>

> <font color='purple'>**How do we describe a calculation for a spreadsheet?**</font>

```text
Google Sheets. Columns: A order_id, B order_date, C city,
D product_name, E quantity, F revenue_rs, G status.
Data rows are 2 to 121.
Give one formula: total revenue_rs where city is Mumbai
and status is Delivered. Explain each argument.
```

> <font color="red">**🎯 Instructor Note**</font> Ask what is lost if the row range is not given. Expected: the tool guesses it.

#### <font color='#c2410c'>Logic Explanation</font>

- Name the **columns**, the **rows** and **every condition**.
- Say which tool you use, because function support differs.
- Do not paste private rows. Column names are usually enough.

> <font color='green'>**Result**</font> A complete prompt states data, calculation and conditions.

### <font color='purple'>Quiz 1</font>

**Question:** What is the most important thing missing from "Write SQL for city revenue"?

**Options:**
- A) A polite greeting
- B) The tables, columns and the definition of revenue
- C) The colour of the result table
- D) The analyst's name

**Correct Answer:** B

**Explanation:**
- **A)** Wrong: manners do not supply facts.
- **B)** Correct: without them the tool must guess.
- **C)** Wrong: colour does not affect a query.
- **D)** Wrong: it is irrelevant to the data.

---

## <font color='blue'>Topic 2: Validate the SQL</font> `35 min`

> <font color='purple'>**The tool returns a query. How do we know it answers the question?**</font>

### <font color='green'>Example: check names against the schema</font>

> <font color='purple'>**Do all the columns exist?**</font>

```sql
SELECT city, SUM(revenue) FROM orders GROUP BY city;
```

**Predict before running: What will happen?**

> <font color="red">**🎯 Instructor Note**</font> Expected: an error, because `orders` has no `revenue` column.

**Output**

```
ERROR 1054 (42S22) at line 1: Unknown column 'revenue' in 'field list'
```

#### <font color='#c2410c'>Code Explanation</font>

- `revenue` is invented. Revenue must be computed from `quantity` and `price_rs`.
- This is the **easy** kind of mistake, because the database reports it.

> <font color='green'>**Result**</font> Compare every table and column name with the schema first.

### <font color='green'>Extending it: it runs but answers another question</font>

> <font color='purple'>**This query runs. Is it right?**</font>

```sql
SELECT o.city, SUM(o.quantity * p.price_rs) AS revenue_rs
FROM orders o JOIN products p ON o.product_id = p.product_id
GROUP BY o.city ORDER BY revenue_rs DESC;
```

**Output**

```
+---------+------------+
| city    | revenue_rs |
+---------+------------+
| Chennai |     311000 |
| Mumbai  |     267500 |
| Kolkata |     125700 |
+---------+------------+
```

The question said **delivered** orders. Add one line:

```sql
SELECT o.city, SUM(o.quantity * p.price_rs) AS revenue_rs
FROM orders o JOIN products p ON o.product_id = p.product_id
WHERE o.status = 'Delivered'
GROUP BY o.city ORDER BY revenue_rs DESC;
```

**Output**

```
+---------+------------+
| city    | revenue_rs |
+---------+------------+
| Chennai |     227200 |
| Mumbai  |     202600 |
| Kolkata |     104000 |
+---------+------------+
```

#### <font color='#c2410c'>Code Explanation</font>

- **JOIN … ON** pairs each order with its product price.
- **WHERE** keeps delivered orders before the totals are made.
- **GROUP BY** gives one row per city.

> <font color='green'>**Result**</font> The first query overstated Chennai by ₹83,800 and raised no error.

### <font color='green'>Extending it: a missing join condition</font>

> <font color='purple'>**What if the join has no `ON`?**</font>

```sql
SELECT SUM(o.quantity * p.price_rs) AS revenue_rs
FROM orders o JOIN products p WHERE o.status='Delivered';
```

**Output**

```
+------------+
| revenue_rs |
+------------+
|    2383700 |
+------------+
```

#### <font color='#c2410c'>Code Explanation</font>

- Without `ON`, MySQL pairs every order with all 4 products.
- The true delivered total is ₹533,800, the sum of the three city values.

> <font color='green'>**Result**</font> Compare totals with a figure you can check another way.

> <font color='#b45309'>**Common mistake**</font> Reading only the first rows and accepting them. Check the filter, the join and the grain.

### <font color='purple'>Quiz 2</font>

**Question:** An AI query runs and returns a delivered revenue four times higher than expected. What should you check first?

**Options:**
- A) The font of the result
- B) The name of the database server
- C) The join condition between `orders` and `products`
- D) Whether the query ends with a semicolon

**Correct Answer:** C

**Explanation:**
- **A)** Wrong: display has no effect on values.
- **B)** Wrong: the query reached the data.
- **C)** Correct: a missing condition repeats each order once per product.
- **D)** Wrong: a semicolon does not change totals.

---

## <font color='blue'>Topic 3: Validate the Formula</font> `25 min`

> <font color='purple'>**A spreadsheet shows a number for almost any formula. How do we test it?**</font>

### <font color='green'>Example: a formula that misses a condition</font>

> <font color='purple'>**Does the formula use both conditions?**</font>

> **Example reply:** `=SUMIF(C2:C121, "Mumbai", F2:F121)`

This gives **₹267,500**. It includes cancelled and returned orders. The correct formula is:

```text
=SUMIFS(F2:F121, C2:C121, "Mumbai", G2:G121, "Delivered")
```

It gives **₹202,600**, which matches the MySQL result for Mumbai.

#### <font color='#c2410c'>Logic Explanation</font>

- Read the formula back in words and compare it with the request.
- `SUMIF` takes one condition. `SUMIFS` takes several.
- In `SUMIFS`, the **sum range comes first**.

> <font color="red">**🎯 Instructor Note**</font> Learners enter both formulas after importing `orders_sheet.csv`.

> <font color='green'>**Result**</font> The two formulas differ by ₹64,900.

### <font color='green'>Extending it: test on rows you can count</font>

> <font color='purple'>**How do we check logic without trusting a big total?**</font>

Copy a few rows to a test tab, including one cancelled Mumbai order.

| city | revenue_rs | status | Should count? |
|:--|:-:|:--|:-:|
| Mumbai | 2500 | Delivered | Yes |
| Mumbai | 4200 | Cancelled | No |
| Chennai | 1800 | Delivered | No |
| Mumbai | 3600 | Delivered | Yes |

By hand, the answer is $2500 + 3600 = 6100$.

> <font color='green'>**Result**</font> A formula that returns anything else on these rows is wrong.

### <font color='purple'>Quiz 3</font>

**Question:** On the four test rows, a formula returns 10,300. What did it miss?

**Options:**
- A) The status condition
- B) The city condition
- C) The Chennai row
- D) The currency symbol

**Correct Answer:** A

**Explanation:**
- **A)** Correct: $2500 + 4200 + 3600 = 10{,}300$ counts the cancelled order.
- **B)** Wrong: without the city condition, delivered rows total 7,900.
- **C)** Wrong: Chennai should be left out.
- **D)** Wrong: a symbol does not change a sum.

---

## <font color='blue'>Topic 4: Debug with an AI Tool</font> `20 min`

> <font color='purple'>**Something fails. What do we give the tool, and what do we do with its fix?**</font>

### <font color='green'>Example: a failing query</font>

> <font color='purple'>**Which cities have more than 30 orders?**</font>

```sql
SELECT city, COUNT(*) AS orders FROM orders
WHERE COUNT(*) > 30 GROUP BY city;
```

**Output**

```
ERROR 1111 (HY000) at line 1: Invalid use of group function
```

Send the **query, the exact error, the schema and the goal**. A suggested fix:

```sql
SELECT city, COUNT(*) AS orders FROM orders
GROUP BY city HAVING COUNT(*) > 30 ORDER BY orders DESC, city;
```

**Output**

```
+---------+--------+
| city    | orders |
+---------+--------+
| Chennai |     49 |
| Mumbai  |     47 |
+---------+--------+
```

#### <font color='#c2410c'>Code Explanation</font>

- **WHERE** filters rows before groups exist, so it cannot use `COUNT(*)`.
- **HAVING** filters groups after counting.
- Test: Kolkata is missing, so confirm it has 30 or fewer. It has 24.

> <font color='green'>**Result**</font> Accept a fix only after it runs and its answer passes a check.

### <font color='green'>Extending it: a failing formula</font>

> <font color='purple'>**Why does this show an error?**</font>

```text
=SUMIFS(F2:F121, C2:C120, "Mumbai")
```

The ranges have different sizes, 120 rows and 119 rows, so the sheet reports an error. The fix is `C2:C121`.

> <font color="red">**🎯 Instructor Note**</font> The exact error text depends on the spreadsheet. Ask learners to read theirs aloud.

> <font color='#b45309'>**Common mistake**</font> Pasting an `IFERROR` around a broken formula. It hides the problem and shows a wrong blank.

### <font color='purple'>Quiz 4</font>

**Question:** The tool offers a fix for your error. What do you do next?

**Options:**
- A) Send the result to the manager at once
- B) Delete the old query without reading the new one
- C) Ask the tool whether its own fix is correct, and stop there
- D) Run it and compare the result with a value you can verify

**Correct Answer:** D

**Explanation:**
- **A)** Wrong: an untested fix can be wrong silently.
- **B)** Wrong: you lose the chance to compare.
- **C)** Wrong: the tool's confidence is not a test.
- **D)** Correct: testing is how you know.

---

## <font color='blue'>Closing: Outcome & Summary</font> `10 min`

Return to the manager's question.

> <font color='purple'>**1. What did we tell the tool? (Topic 1)**</font>

The schema, the allowed values, the definition of revenue and the question.

> <font color='purple'>**2. How did we check? (Topic 2 and Topic 3)**</font>

Names against the schema, filters and joins against the question, and a formula on countable rows.

> <font color='purple'>**3. What if it fails? (Topic 4)**</font>

Share the exact error, then test the fix.

### <font color='green'>Outcome</font>

| City | First query (₹) | Verified delivered revenue (₹) |
|:--|:-:|:-:|
| Chennai | 311,000 | 227,200 |
| Mumbai | 267,500 | 202,600 |
| Kolkata | 125,700 | 104,000 |

> <font color='green'>**Therefore,**</font> use AI to draft, and send only totals you have verified.

> <font color="red">**🎯 Instructor Note**</font> Reveal the opening poll: No. A query can run and still be wrong.

### <font color='green'>Summary</font>

| Learning objective | Takeaway |
|:--|:--|
| SQL prompt | Schema, values, definition and question |
| Formula prompt | Columns, rows and every condition |
| Validate SQL | Names, filter, join and grain |
| Validate formula | Read it back and test on small rows |
| Debug | Exact error in, tested fix out |
| **Practical value** | You can work faster with AI and still stand behind your numbers |

---

# <font color='red'>Launch the Feedback Poll</font>

> <font color="red">**🎯 Instructor Note**</font> Reminder: launch the feedback poll now to collect learner feedback.
