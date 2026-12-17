# Pre-Read — Session 7.2
## Window Functions

Read before class (10–15 minutes). This is the final SQL topic of Module 2.

---

### Window functions vs. GROUP BY

**Definition:** A window function performs a calculation across a set of related rows (a "window") without collapsing them into a single output row — unlike `GROUP BY`, which reduces many rows into one per group.

```sql
-- GROUP BY: collapses to one row per category
SELECT category, SUM(price) AS total FROM products GROUP BY category;

-- Window function: keeps every row, adds a computed column
SELECT product_name, category, price,
       SUM(price) OVER (PARTITION BY category) AS category_total
FROM products;
```
`GROUP BY` returns one row per category. The window function version returns one row per **product**, with each row also showing its category's total.

**Anatomy of `OVER (...)`:**
- `PARTITION BY column` — splits rows into groups, like `GROUP BY`, but without collapsing them
- `ORDER BY ...` inside `OVER` — controls the order rows are processed in, needed for ranks and running totals
- The function before `OVER` (`SUM`, `RANK`, `ROW_NUMBER`, ...) is what gets computed per window

---

### Ranking functions: ROW_NUMBER and RANK

**Definition:** `ROW_NUMBER()` assigns a unique, sequential number to each row within a window. `RANK()` gives tied rows the same rank and skips the next number(s).

```sql
SELECT product_name, category, price,
       ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS row_num,
       RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rank_num
FROM products;
```
Tied prices get different numbers under `ROW_NUMBER` (1, 2) but the same rank under `RANK` (1, 1, then skip to 3).

**Important gotcha:** you can't filter directly on a window function's result in `WHERE`, because `WHERE` runs before window functions are computed. Wrap the query in a CTE first, then filter the CTE:
```sql
WITH ranked_products AS (
    SELECT category, product_name,
           RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rnk
    FROM products
)
SELECT * FROM ranked_products WHERE rnk = 1;
```

---

### Running totals and moving aggregates

**Definition:** A running total is a cumulative sum computed row by row, in a specified order.

```sql
SELECT order_date, revenue,
       SUM(revenue) OVER (ORDER BY order_date) AS running_total
FROM daily_revenue
ORDER BY order_date;
```
No `PARTITION BY` here — one continuous running total across every row. Adding `PARTITION BY category` would reset the running total at the start of each category instead.

---

### Come to class ready to answer:

1. If two products in the same category are tied on price, how do their `ROW_NUMBER()` values differ from their `RANK()` values?
2. Why does `WHERE rnk = 1` fail if `rnk` was just computed with a window function in the same `SELECT`?
3. What's the difference between `SUM(x) OVER (ORDER BY date)` and `SUM(x) OVER (PARTITION BY category ORDER BY date)`?
