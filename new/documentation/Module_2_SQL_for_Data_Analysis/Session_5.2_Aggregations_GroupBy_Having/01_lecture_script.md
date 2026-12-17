# Lecture Script — Session 5.2
## Aggregations, GROUP BY and HAVING
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Every query so far returns one row per order. But the questions that actually run a business are usually about *groups*: total revenue by category, average order value by city, how many orders each customer placed. Today: summarizing many rows into one number, and doing that per group."

Live open:
```sql
SELECT COUNT(*) AS total_orders FROM orders;
```
> "One number, summarizing all 20 rows. Now imagine that same idea, but computed separately for every city. That's where we're headed."

---

### 1. Aggregate Functions (25 min)

**Definition:** An aggregate function takes many rows and collapses them into a single summary value.

```sql
SELECT COUNT(*) AS total_orders FROM orders;
SELECT SUM(price * quantity) AS total_revenue FROM orders;
SELECT AVG(price) AS average_price FROM orders;
SELECT MIN(price) AS cheapest FROM orders;
SELECT MAX(price) AS most_expensive FROM orders;
```

Walk through each function's job explicitly:
- `COUNT(*)` — how many rows
- `SUM()` — total of a numeric column
- `AVG()` — mean of a numeric column
- `MIN()` / `MAX()` — smallest / largest value

**A subtlety worth flagging:** `COUNT(column_name)` versus `COUNT(*)`:
```sql
SELECT COUNT(*) AS all_rows, COUNT(city) AS rows_with_city FROM orders;
```
> "`COUNT(*)` counts every row, no exceptions. `COUNT(column)` only counts rows where that column is *not* `NULL`. Run this and notice the two numbers differ — that's our one row with a missing city."

---

### 2. `GROUP BY` — Aggregating Per Category (30 min)

**Definition:** `GROUP BY` splits rows into groups sharing the same value in a column, then applies an aggregate function separately to each group.

```sql
SELECT category, COUNT(*) AS order_count
FROM orders
GROUP BY category;
```
> "Without `GROUP BY`, `COUNT(*)` gives one number for the whole table. With it, you get one number *per category*. This is the single most important idea today — spend time here."

**Trace it live, step by step:** "Picture SQL sorting every row into piles by category first — an Electronics pile, an Apparel pile, a Home pile, a Books pile — *then* running `COUNT(*)` separately on each pile."

**Summarizing revenue by category — the canonical retail question:**
```sql
SELECT category, SUM(price * quantity) AS total_revenue
FROM orders
GROUP BY category
ORDER BY total_revenue DESC;
```
> "This single query answers a question a manager would actually ask: which category makes us the most money? Notice `ORDER BY` works perfectly fine on an aggregated column."

**Grouping by multiple columns:**
```sql
SELECT city, category, COUNT(*) AS order_count
FROM orders
GROUP BY city, category;
```
> "Now each group is a unique *combination* of city and category — same idea as `DISTINCT` on multiple columns from 4.1, just aggregated instead of just listed."

---

### 3. The Golden Rule of `GROUP BY` (10 min)

> "Every column you `SELECT` that isn't wrapped in an aggregate function *must* appear in your `GROUP BY`. If you `SELECT category, customer_name` but only `GROUP BY category`, SQL doesn't know which customer_name to show for a category with five different customers — some databases error, others silently pick one at random. Always ask: for every non-aggregated column, is it in my `GROUP BY`?"

Demonstrate the error deliberately if your SQL engine enforces it, or show the ambiguous/misleading result if it doesn't (SQLite is permissive here — flag this explicitly as a place where SQLite's leniency can hide a real bug).

---

### 4. `HAVING` — Filtering Groups (25 min)

**Definition:** `HAVING` filters *groups*, after aggregation — the equivalent of `WHERE`, but for aggregated results instead of individual rows.

```sql
SELECT category, COUNT(*) AS order_count
FROM orders
GROUP BY category
HAVING COUNT(*) > 3;
```
> "Only show categories with more than 3 orders. Try writing this with `WHERE COUNT(*) > 3` instead — it fails, because `WHERE` filters rows *before* grouping happens, and the count doesn't exist yet at that point."

**Combining `WHERE` and `HAVING` in one query — the full picture:**
```sql
SELECT category, SUM(price * quantity) AS total_revenue
FROM orders
WHERE status = 'Delivered'
GROUP BY category
HAVING SUM(price * quantity) > 2000
ORDER BY total_revenue DESC;
```
> "Read this top to bottom, in the order SQL actually processes it: filter to delivered orders first (`WHERE`), group what's left by category, aggregate each group's revenue, keep only groups above ₹2000 (`HAVING`), then sort. That processing order — `WHERE` before grouping, `HAVING` after — is the single most important distinction today."

---

### 5. `WHERE` vs. `HAVING` — Drilling the Distinction (15 min)

Put this table on screen and discuss it explicitly:

| | `WHERE` | `HAVING` |
|---|---|---|
| Filters | individual rows | groups (after aggregation) |
| Runs | before `GROUP BY` | after `GROUP BY` |
| Can reference aggregates? | No | Yes |

**Quick-fire comprehension check — ask the room to classify each:**
- "Only include orders over ₹1000" → `WHERE`
- "Only include categories with total revenue over ₹5000" → `HAVING`
- "Only include orders from Mumbai" → `WHERE`
- "Only include cities with more than 5 orders" → `HAVING`

---

### 6. In-Class Practice (10 min)

> **Problem:** For each city (excluding rows with a missing city), show the number of orders and total revenue, but only for cities with at least 2 orders, sorted by revenue descending.

```sql
SELECT city, COUNT(*) AS order_count, SUM(price * quantity) AS total_revenue
FROM orders
WHERE city IS NOT NULL
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY total_revenue DESC;
```

---

### 7. Wrap-Up (5 min)

Recap explicitly:
- Aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) collapse many rows into one summary value.
- `GROUP BY` runs that aggregation separately per group.
- Every non-aggregated `SELECT` column must appear in `GROUP BY`.
- `HAVING` filters groups after aggregation; `WHERE` filters rows before it — they are not interchangeable.

> "You can now filter, sort, transform, and summarize a single table completely. Starting Week 6, we combine *multiple* related tables together — starting with the most fundamental operation in relational databases: the join."
