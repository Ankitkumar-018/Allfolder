# Lecture Script — Session 7.2
## Window Functions
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "GROUP BY has one limitation you've probably already bumped into: it collapses rows. If I want each order's revenue *and* how it ranks against other orders, `GROUP BY` forces me to pick one or the other — either individual rows, or a summary. Today's answer: window functions, which let you compute a ranking or running total *without* losing the individual rows."

Live open:
```sql
SELECT p.category, p.product_name,
       SUM(oi.quantity * p.price) AS revenue,
       RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * p.price) DESC) AS rank_in_category
FROM order_items AS oi
JOIN products AS p ON oi.product_id = p.product_id
GROUP BY p.category, p.product_name
ORDER BY p.category, rank_in_category;
```
> "Every product still shows up as its own row, but now each one also knows its rank *within its own category*. `GROUP BY` alone could never give you both at once — that's the entire point of today."

---

### 1. Window Functions vs. GROUP BY — the Core Intuition (25 min)

**Definition:** A window function performs a calculation across a set of related rows (a "window") without collapsing them into a single output row — unlike `GROUP BY`, which reduces many rows into one per group.

**Side-by-side comparison, put both on screen:**
```sql
-- GROUP BY: collapses to one row per category
SELECT category, SUM(price) AS total FROM products GROUP BY category;

-- Window function: keeps every row, adds a computed column
SELECT product_name, category, price,
       SUM(price) OVER (PARTITION BY category) AS category_total
FROM products;
```
> "Run both. Count the rows in each result. `GROUP BY` gives you 4 rows — one per category. The window function version gives you 8 rows — one per product — but each row now also shows its category's total alongside it. Same underlying math, completely different shape of result."

**Anatomy of `OVER (...)`:**
- `PARTITION BY category` — split rows into groups, just like `GROUP BY`, but without collapsing them
- `ORDER BY ...` (inside `OVER`) — controls the order rows are processed in, needed for ranking and running totals
- The function before `OVER` (`SUM`, `RANK`, `ROW_NUMBER`, etc.) is what gets computed per window

---

### 2. Ranking Functions: `ROW_NUMBER` and `RANK` (30 min)

**Definition:** `ROW_NUMBER()` assigns a unique, sequential number to each row within a window. `RANK()` also assigns a rank, but gives tied rows the same rank and skips the next number(s).

```sql
SELECT product_name, category, price,
       ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS row_num,
       RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rank_num
FROM products;
```
> "If two products in the same category are tied on price, `ROW_NUMBER` still gives them different numbers (1, 2) — arbitrarily breaking the tie. `RANK` gives them the *same* rank (1, 1), then skips to 3 for the next row. Pick whichever matches your actual question: 'give me exactly N rows' wants `ROW_NUMBER`; 'what place did this come in, ties allowed' wants `RANK`."

**Top products per category — a genuinely common real report:**
```sql
WITH ranked_products AS (
    SELECT p.category, p.product_name,
           SUM(oi.quantity * p.price) AS revenue,
           RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * p.price) DESC) AS rnk
    FROM order_items AS oi
    JOIN products AS p ON oi.product_id = p.product_id
    GROUP BY p.category, p.product_name
)
SELECT category, product_name, revenue
FROM ranked_products
WHERE rnk = 1;
```
> "Notice we had to wrap the window function in a CTE before filtering on `rnk = 1` — window functions can't be filtered directly in `WHERE`, because `WHERE` runs *before* window functions are computed. This is a real, common gotcha — always reach for a CTE (or subquery) when you need to filter on a window function's result."

---

### 3. Running Totals and Moving Aggregates (30 min)

**Definition:** A running total is a cumulative sum computed row by row, in a specified order — each row's value includes everything up to and including that row.

```sql
WITH daily_revenue AS (
    SELECT o.order_date, SUM(oi.quantity * p.price) AS revenue
    FROM orders AS o
    JOIN order_items AS oi ON o.order_id = oi.order_id
    JOIN products AS p ON oi.product_id = p.product_id
    WHERE o.status = 'Delivered'
    GROUP BY o.order_date
)
SELECT order_date, revenue,
       SUM(revenue) OVER (ORDER BY order_date) AS running_total
FROM daily_revenue
ORDER BY order_date;
```
> "No `PARTITION BY` this time — we want one continuous running total across every date, not reset per group. Trace it row by row on screen: each `running_total` equals its own revenue plus every prior row's revenue."

**With `PARTITION BY` — running total that resets per group:**
```sql
SELECT p.category, p.product_name, p.price,
       SUM(p.price) OVER (PARTITION BY p.category ORDER BY p.price) AS running_category_total
FROM products AS p
ORDER BY p.category, p.price;
```
> "Now the running total resets at the start of each new category — `PARTITION BY` scopes the window, `ORDER BY` inside `OVER` controls the accumulation order."

---

### 4. Combining It All (15 min)

> **Problem:** For each order, show the order's total value, its rank among all orders by value, and a running total of revenue over time (delivered orders only).

```sql
WITH order_totals AS (
    SELECT o.order_id, o.order_date,
           SUM(oi.quantity * p.price) AS order_value
    FROM orders AS o
    JOIN order_items AS oi ON o.order_id = oi.order_id
    JOIN products AS p ON oi.product_id = p.product_id
    WHERE o.status = 'Delivered'
    GROUP BY o.order_id, o.order_date
)
SELECT order_id, order_date, order_value,
       RANK() OVER (ORDER BY order_value DESC) AS value_rank,
       SUM(order_value) OVER (ORDER BY order_date) AS running_total
FROM order_totals
ORDER BY order_date;
```
> "Three window functions in one query, each doing a different job, none of them requiring the rows to collapse. This is the kind of query that ends up directly behind a real analytics dashboard."

---

### 5. In-Class Practice (10 min)

> **Problem:** For each category, find the top 2 highest-priced products (not just the top 1).

```sql
WITH ranked AS (
    SELECT category, product_name, price,
           ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn
    FROM products
)
SELECT category, product_name, price
FROM ranked
WHERE rn <= 2
ORDER BY category, price DESC;
```

---

### 6. Wrap-Up (5 min)

Recap explicitly:
- Window functions compute across a set of related rows without collapsing them — unlike `GROUP BY`.
- `PARTITION BY` scopes the window; `ORDER BY` inside `OVER` controls processing order for ranks and running totals.
- `ROW_NUMBER()` always gives unique numbers; `RANK()` ties and skips.
- You can't filter directly on a window function in `WHERE` — wrap it in a CTE or subquery first.
- Running totals use `SUM() OVER (ORDER BY ...)`, with or without `PARTITION BY`.

> "That's the full SQL toolkit for Module 2 — from your very first `SELECT` to ranking and running totals across joined, filtered, aggregated data. Every one of these pieces — filtering, joining, grouping, layering logic, windowing — is exactly what you'll be doing inside Pandas starting next module, just with different syntax for the same ideas."
