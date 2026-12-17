# Lecture Script — Session 7.1
## Common Table Expressions (CTEs)
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Last session's 'customers who spend above average' query had subqueries nested inside subqueries — readable if you already know what it's doing, painful if you're seeing it cold. Today we learn a cleaner way to write exactly that kind of layered logic: Common Table Expressions, or CTEs."

Live open — rewrite a familiar query:
```sql
WITH avg_price AS (
    SELECT AVG(price) AS avg_val FROM products
)
SELECT product_name, price
FROM products, avg_price
WHERE price > avg_val;
```
> "Same result as `WHERE price > (SELECT AVG(price) FROM products)` — but notice how the pieces are laid out top to bottom, in the order you'd actually explain them out loud. That's the whole value proposition of a CTE."

---

### 1. What Is a CTE? (20 min)

**Definition:** A CTE is a named, temporary result set defined with `WITH`, that you can reference like a table for the rest of that query.

```sql
WITH high_value_products AS (
    SELECT product_name, price
    FROM products
    WHERE price > 1000
)
SELECT * FROM high_value_products
ORDER BY price DESC;
```

Break down the syntax:
- `WITH name AS (...)` defines the CTE — `name` becomes a temporary table you can query
- The query after the CTE definition uses it exactly like a real table
- A CTE only exists for the duration of the single query it's attached to — it's not saved anywhere

**Comprehension check:** "Could I have written this as a subquery in `FROM` instead? Yes — a CTE and a subquery-in-`FROM` can often do the same job. The difference is almost entirely readability, especially once you have more than one layer."

---

### 2. Rewriting a Nested Subquery as a CTE (30 min)

Take the "products above their own category's average" correlated subquery from last session, and show it both ways side by side:

**As a correlated subquery (last session):**
```sql
SELECT p.product_name, p.category, p.price
FROM products AS p
WHERE p.price > (
    SELECT AVG(p2.price) FROM products AS p2
    WHERE p2.category = p.category
);
```

**As a CTE:**
```sql
WITH category_averages AS (
    SELECT category, AVG(price) AS avg_price
    FROM products
    GROUP BY category
)
SELECT p.product_name, p.category, p.price, ca.avg_price
FROM products AS p
JOIN category_averages AS ca ON p.category = ca.category
WHERE p.price > ca.avg_price;
```
> "Read the CTE version out loud: 'first, compute the average price per category. Then, join every product against its category's average, and keep the ones priced above it.' Compare that to reading the correlated subquery aloud — which one matches how you'd actually explain this to a colleague?"

**Bonus, worth mentioning:** the CTE version also directly shows `avg_price` in the output for free — something the correlated subquery version couldn't do without real extra work.

---

### 3. Chaining Multiple CTEs (30 min)

**Definition:** You can define more than one CTE in a single `WITH` clause, separated by commas — each one can reference the CTEs defined before it.

```sql
WITH customer_totals AS (
    SELECT o.customer_id, SUM(oi.quantity * p.price) AS total_spent
    FROM orders AS o
    JOIN order_items AS oi ON o.order_id = oi.order_id
    JOIN products AS p ON oi.product_id = p.product_id
    GROUP BY o.customer_id
),
spending_average AS (
    SELECT AVG(total_spent) AS avg_spent FROM customer_totals
)
SELECT c.customer_name, ct.total_spent
FROM customer_totals AS ct
JOIN customers AS c ON ct.customer_id = c.customer_id
JOIN spending_average AS sa
WHERE ct.total_spent > sa.avg_spent;
```
> "This is the exact 'above average spender' question from last session — but now in three clearly named, sequential steps instead of nested parentheses three levels deep. Notice `spending_average` is allowed to reference `customer_totals`, because it was defined earlier in the same `WITH` clause."

**Trace through it explicitly, step by step, on the board:**
1. `customer_totals` — one row per customer, their total spend
2. `spending_average` — one row, the average of those totals
3. Main query — join the two together, keep customers above the average

---

### 4. Building a Stepwise Analytical Query (25 min)

Walk through building this live, adding one CTE at a time, running and checking each stage before adding the next:

> **Problem:** For each category, show total revenue, and what percentage of the company's *total* revenue that category represents.

**Step 1 — revenue per category:**
```sql
WITH category_revenue AS (
    SELECT p.category, SUM(oi.quantity * p.price) AS revenue
    FROM order_items AS oi
    JOIN products AS p ON oi.product_id = p.product_id
    GROUP BY p.category
)
SELECT * FROM category_revenue;
```

**Step 2 — add total company revenue as a second CTE:**
```sql
WITH category_revenue AS (
    SELECT p.category, SUM(oi.quantity * p.price) AS revenue
    FROM order_items AS oi
    JOIN products AS p ON oi.product_id = p.product_id
    GROUP BY p.category
),
total_revenue AS (
    SELECT SUM(revenue) AS total FROM category_revenue
)
SELECT cr.category,
       cr.revenue,
       ROUND(100.0 * cr.revenue / tr.total, 1) AS pct_of_total
FROM category_revenue AS cr
JOIN total_revenue AS tr
ORDER BY pct_of_total DESC;
```
> "Notice `total_revenue` is built directly *from* `category_revenue` — a CTE referencing another CTE, chained together. This kind of question — 'what share of the total does each piece represent' — comes up constantly in real dashboards, and CTEs are how you build it without your query becoming unreadable."

---

### 5. In-Class Practice (10 min)

> **Problem:** Using a CTE, find which customers have placed more than 2 orders.

```sql
WITH order_counts AS (
    SELECT customer_id, COUNT(*) AS order_count
    FROM orders
    GROUP BY customer_id
)
SELECT c.customer_name, oc.order_count
FROM order_counts AS oc
JOIN customers AS c ON oc.customer_id = c.customer_id
WHERE oc.order_count > 2;
```

---

### 6. Wrap-Up (5 min)

Recap explicitly:
- A CTE is a named, temporary result set defined with `WITH`, usable like a table for the rest of the query.
- CTEs and subqueries can often do the same job — CTEs usually win on readability once logic has more than one layer.
- Multiple CTEs can be chained in one `WITH` clause, each referencing ones defined earlier.
- Build layered queries step by step: write and check one CTE at a time before adding the next.

> "Next session: window functions — computing rankings and running totals *without* collapsing rows the way `GROUP BY` does. The final piece of SQL for this module."
