# Lecture Script — Session 6.2
## Subqueries
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Some questions can't be answered in one flat step. 'Which customers spent above the *average*?' — you can't compute that average and compare against it in a single pass without SQL first computing the average somewhere. Today: writing a query whose *result* feeds into another query."

Live open:
```sql
SELECT AVG(price) FROM products;
```
```sql
SELECT product_name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
> "Look at the second query closely — there's a whole `SELECT` statement sitting *inside* the `WHERE` clause. That's a subquery. Let's build up to writing these confidently."

---

### 1. What Is a Subquery? (20 min)

**Definition:** A subquery is a `SELECT` statement nested inside another SQL statement — it runs first, and its result becomes an ingredient the outer query uses.

```sql
SELECT product_name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
> "SQL evaluates the inner query first — computes the average price across all products — then substitutes that single number into the outer query's `WHERE` clause, as if you'd typed the number yourself. Trace it: what number does the inner query actually produce here? Run just the inner query to check, then run the full thing."

**Terminology:** the inner query is often called the subquery or nested query; the outer query is sometimes called the main query.

---

### 2. Subqueries in `WHERE` (25 min)

**Definition:** A subquery used inside `WHERE` filters the outer query's rows based on a value (or set of values) computed by the inner query.

**Single-value subquery (compare against one number):**
```sql
SELECT customer_name
FROM customers
WHERE customer_id IN (
    SELECT customer_id FROM orders WHERE status = 'Cancelled'
);
```
> "The inner query returns a *list* of customer_ids who had a cancelled order. The outer query then asks: which customers are in that list? Notice we use `IN` here, not `=`, because the subquery can return multiple rows."

**Answering the canonical question — customers who spend above average:**
```sql
SELECT c.customer_name, SUM(oi.quantity * p.price) AS total_spent
FROM customers AS c
JOIN orders AS o ON c.customer_id = o.customer_id
JOIN order_items AS oi ON o.order_id = oi.order_id
JOIN products AS p ON oi.product_id = p.product_id
GROUP BY c.customer_name
HAVING SUM(oi.quantity * p.price) > (
    SELECT AVG(customer_total) FROM (
        SELECT SUM(oi2.quantity * p2.price) AS customer_total
        FROM orders AS o2
        JOIN order_items AS oi2 ON o2.order_id = oi2.order_id
        JOIN products AS p2 ON oi2.product_id = p2.product_id
        GROUP BY o2.customer_id
    )
);
```
> "This is intentionally the most complex query you've seen yet — don't expect to write this cold on day one. Walk through it in layers: the innermost subquery computes each customer's total spend; the next layer averages *those* totals; the outer query then keeps only customers above that average. Building complex SQL is almost always this — small, understandable layers stacked up, not one clever line."

---

### 3. Subqueries in the `SELECT` List (20 min)

**Definition:** A subquery can also appear directly inside the list of columns you're selecting, computing one value per outer row.

```sql
SELECT product_name, price,
       (SELECT AVG(price) FROM products) AS overall_avg_price,
       price - (SELECT AVG(price) FROM products) AS diff_from_avg
FROM products;
```
> "Here the subquery runs once and its result — the overall average — gets attached to *every* row, so you can compare each product against the average directly in the output. Notice this subquery must return exactly one value, or SQL will error."

---

### 4. Correlated vs. Uncorrelated Subqueries (25 min)

**Definition:** An uncorrelated subquery runs once, independently of the outer query. A correlated subquery references a column from the outer query, so it effectively re-runs once per outer row.

**Uncorrelated (everything so far):**
```sql
SELECT product_name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
> "The inner query doesn't care what row of `products` the outer query is currently looking at — it computes the same single average regardless. Runs once, total."

**Correlated:**
```sql
SELECT p.product_name, p.category, p.price
FROM products AS p
WHERE p.price > (
    SELECT AVG(p2.price)
    FROM products AS p2
    WHERE p2.category = p.category
);
```
> "Now look closely at the inner query's `WHERE p2.category = p.category` — it references `p`, a table from the *outer* query. This means the inner query effectively runs once *per row* of the outer query, each time computing the average price for just that row's category. This answers: which products are priced above their own category's average? Very different question from the uncorrelated version."

**Comprehension check:** "Why can't the uncorrelated subquery answer the 'above their own category average' question, no matter how we rewrite it?" (Because it only ever computes one number, total — it has no way to know which category the outer row belongs to.)

---

### 5. In-Class Practice (20 min)

> **Problem:** Find all products that have never appeared in any order (nobody has bought them).

```sql
SELECT product_name
FROM products
WHERE product_id NOT IN (
    SELECT product_id FROM order_items
);
```
> "`NOT IN` is the natural counterpart to `IN` — same idea as `LEFT JOIN ... WHERE ... IS NULL` from last session, but expressed as a subquery instead. Both approaches are valid; recognizing both patterns matters more than picking a 'right' one."

> **Problem 2:** Find customers whose most recent order was cancelled.

```sql
SELECT c.customer_name, o.order_date, o.status
FROM customers AS c
JOIN orders AS o ON c.customer_id = o.customer_id
WHERE o.order_date = (
    SELECT MAX(o2.order_date)
    FROM orders AS o2
    WHERE o2.customer_id = c.customer_id
)
AND o.status = 'Cancelled';
```
> "Correlated again — the inner query needs to know *which* customer's most recent order to find, so it references the outer `c.customer_id`."

---

### 6. Wrap-Up (10 min)

Recap explicitly:
- A subquery is a `SELECT` nested inside another statement — it runs first, feeding a value or list into the outer query.
- Subqueries can appear in `WHERE` (filtering) or in the `SELECT` list (computing a per-row value).
- Uncorrelated subqueries run once, independent of the outer query; correlated subqueries reference the outer query and effectively re-run per row.
- Complex-looking queries are almost always simple layers stacked up — build them one layer at a time, testing the inner query alone first.

> "Next session: Common Table Expressions — a cleaner way to write exactly this kind of layered query, without nesting nearly as deep."
