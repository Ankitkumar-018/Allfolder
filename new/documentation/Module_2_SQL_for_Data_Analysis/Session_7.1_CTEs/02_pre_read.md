# Pre-Read — Session 7.1
## Common Table Expressions (CTEs)

Read before class (10–15 minutes).

---

### What is a CTE?

**Definition:** A CTE (Common Table Expression) is a named, temporary result set defined with `WITH`, that you can reference like a table for the rest of that query.

```sql
WITH high_value_products AS (
    SELECT product_name, price
    FROM products
    WHERE price > 1000
)
SELECT * FROM high_value_products
ORDER BY price DESC;
```

- `WITH name AS (...)` defines the CTE — `name` becomes a temporary table
- The query after it uses that name exactly like a real table
- A CTE only exists for the duration of the single query it's attached to

A CTE can often do the same job as a subquery-in-`FROM` — the difference is mostly readability, especially once there's more than one layer of logic.

---

### Rewriting a correlated subquery as a CTE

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
Read the CTE version aloud: "first compute the average price per category, then join every product to its category's average and keep the ones priced above it." That sentence maps almost directly onto the SQL.

---

### Chaining multiple CTEs

**Definition:** You can define more than one CTE in a single `WITH` clause, separated by commas — each can reference the ones defined before it.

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
`spending_average` is allowed to reference `customer_totals`, because it's defined earlier in the same `WITH` clause. This is the exact "above average spender" question from last session — now written as clear, sequential steps instead of nested parentheses.

---

### Building a stepwise analytical query

The reliable way to build one: write and run the first CTE alone, confirm it's right, then add the next CTE that builds on it, and repeat — never write the whole chain in one shot.

---

### Come to class ready to answer:

1. What does `WITH name AS (...)` actually create, and how long does it exist?
2. Can a later CTE in the same `WITH` clause reference an earlier one? Can it work the other way around?
3. Why might a three-CTE query be easier to debug than the equivalent triple-nested subquery?
