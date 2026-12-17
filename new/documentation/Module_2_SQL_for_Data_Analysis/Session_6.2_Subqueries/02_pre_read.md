# Pre-Read — Session 6.2
## Subqueries

Read before class (10–15 minutes).

---

### What is a subquery?

**Definition:** A subquery is a `SELECT` statement nested inside another SQL statement — it runs first, and its result becomes an ingredient the outer query uses.

```sql
SELECT product_name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
SQL evaluates the inner query first (computing the average price), then uses that single number in the outer query's `WHERE` clause — as if you'd typed the number yourself.

---

### Subqueries in WHERE

**Definition:** A subquery inside `WHERE` filters the outer query's rows based on a value, or list of values, computed by the inner query.

```sql
SELECT customer_name
FROM customers
WHERE customer_id IN (
    SELECT customer_id FROM orders WHERE status = 'Cancelled'
);
```
The inner query returns a list of `customer_id`s; the outer query checks membership with `IN` — not `=`, since the subquery can return multiple rows.

---

### Subqueries in the SELECT list

**Definition:** A subquery can also compute one value per outer row, directly inside the column list.

```sql
SELECT product_name, price,
       (SELECT AVG(price) FROM products) AS overall_avg_price
FROM products;
```
This subquery must return exactly one value — it runs once and that result is attached to every output row.

---

### Correlated vs. uncorrelated subqueries

**Definition:** An **uncorrelated** subquery runs once, independent of the outer query. A **correlated** subquery references a column from the outer query, so it effectively re-runs once per outer row.

**Uncorrelated:**
```sql
SELECT product_name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```
The inner query computes the same single number no matter what row the outer query is on.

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
The inner query's `WHERE p2.category = p.category` references the outer table `p` — so it recomputes the average separately for each row's category. This answers "which products are priced above *their own category's* average?" — something an uncorrelated subquery can't do, since it only ever computes one number total.

---

### Building complex queries

Layered subqueries look intimidating but are almost always simple pieces stacked up. The reliable way to build one: write and test the innermost query alone first, confirm its result makes sense, then wrap it in the next layer, and repeat.

---

### Come to class ready to answer:

1. Why does `WHERE customer_id IN (subquery)` use `IN` instead of `=`?
2. What's the key difference between how many times an uncorrelated subquery runs versus a correlated one?
3. Why can't an uncorrelated subquery answer "which products are priced above their own category's average"?
