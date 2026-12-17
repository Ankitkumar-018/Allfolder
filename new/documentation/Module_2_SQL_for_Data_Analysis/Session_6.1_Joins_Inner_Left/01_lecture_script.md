# Lecture Script — Session 6.1
## Joins I: INNER and LEFT, by Intuition
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "Everything so far has lived in one flat `orders` table. Real businesses don't store data that way — customer details live in a `customers` table, product details in a `products` table, and each purchase links them together. Today we learn to stitch related tables back together: joins."

Live open — show the new schema first, no explanation yet:
```sql
SELECT * FROM customers;
SELECT * FROM products;
SELECT * FROM orders;
SELECT * FROM order_items;
```
> "Four tables. Somehow we need to answer 'what did Aarav Singh buy?' using all four at once. That's today."

---

### 1. Why Data Is Split Across Tables (20 min)

**Definition (conceptual):** Splitting related data into multiple linked tables — instead of one giant flat table — avoids repeating the same information over and over, and keeps each table focused on one kind of thing.

**Visual intuition — draw this on the board:**
```
customers                 orders                    order_items              products
customer_id (PK)  <---    customer_id (FK)          order_id (FK)   --->     product_id (PK)
customer_name              order_id (PK)             product_id (FK)         product_name
city                       order_date                quantity                category
                           status                                            price
```
> "A **primary key** (PK) uniquely identifies a row in its own table — `customer_id` in `customers`. A **foreign key** (FK) is a column in one table that points to a primary key in another — `customer_id` in `orders` points back to `customers`. That link is the entire mechanism a join uses."

> "Why not just repeat customer name and city on every single order row, like our old flat table did? Because if a customer moves city, you'd have to update every single order row instead of one row in `customers`. Splitting data like this avoids that repetition and the bugs it causes."

---

### 2. `INNER JOIN` — Matching Rows Across Tables (30 min)

**Definition:** `INNER JOIN` combines rows from two tables where a specified condition matches — only rows with a match on *both* sides appear in the result.

```sql
SELECT customers.customer_name, orders.order_date, orders.status
FROM customers
INNER JOIN orders ON customers.customer_id = orders.customer_id;
```

Break down the syntax:
- `FROM customers` — start with one table
- `INNER JOIN orders` — bring in a second table
- `ON customers.customer_id = orders.customer_id` — the matching rule: only combine rows where these values are equal

**Draw the visual intuition — two overlapping circles (Venn-style), but emphasize this isn't quite a Venn diagram:**
> "Better mental model than a Venn diagram: for every row in `orders`, SQL looks up the matching `customer_id` in `customers` and glues the two rows together side by side. If a customer has 3 orders, that customer's row effectively gets repeated 3 times — once per matching order."

**Using aliases to keep it readable (from Session 5.1):**
```sql
SELECT c.customer_name, o.order_date, o.status
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id;
```

**Predict row count before running — do this live with the class:**
> "5 customers, but customer 6 (Isha Shah) has zero orders, and we have 12 orders total. How many rows will this `INNER JOIN` return?" (12 — one per order, because Isha has no matching order rows to combine with.)

---

### 3. `LEFT JOIN` — Preserving Unmatched Rows (30 min)

**Definition:** `LEFT JOIN` returns every row from the left (first) table, whether or not it has a match in the right table — unmatched columns are filled with `NULL`.

```sql
SELECT c.customer_name, o.order_date, o.status
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id;
```
> "Now watch what happens to Isha Shah — she still appears, but `order_date` and `status` show `NULL`. `LEFT JOIN` says 'show me everyone in `customers`, and attach their orders if they have any.'"

**When to reach for `LEFT JOIN` over `INNER JOIN`:**
> "Ask yourself: do I want to see records with no match, or only records that matched? 'Which customers have never ordered?' *needs* `LEFT JOIN` — an `INNER JOIN` would silently drop exactly the customers you're trying to find."

**Finding customers with zero orders — a genuinely useful real pattern:**
```sql
SELECT c.customer_name
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;
```
> "This is one of the most useful join patterns in real analytics — find the left-side rows with no right-side match, by filtering for `NULL` on a right-table column *after* a `LEFT JOIN`. Trace through why this only works with `LEFT JOIN`, never `INNER JOIN`."

---

### 4. Predicting Row Counts (15 min)

Do this as a rapid-fire board exercise before moving on — write each scenario and have the class predict, then verify by running:

```sql
-- customers: 6 rows, orders: 12 rows, every order has a valid customer_id
SELECT COUNT(*) FROM customers INNER JOIN orders ON customers.customer_id = orders.customer_id;
-- predict: 12

SELECT COUNT(*) FROM customers LEFT JOIN orders ON customers.customer_id = orders.customer_id;
-- predict: 12 (still, but now includes Isha's NULL-filled row instead of dropping her -- so actually 13)
```
> "Correct this live if the class gets it wrong — this is exactly the kind of mistake worth making in class, where it's cheap, rather than in a real report."

---

### 5. Combining a Join with WHERE and GROUP BY (15 min)

> **Problem:** For each category, how many delivered order-items were sold, using all four tables together?

```sql
SELECT p.category, SUM(oi.quantity) AS units_sold
FROM order_items AS oi
INNER JOIN orders AS o ON oi.order_id = o.order_id
INNER JOIN products AS p ON oi.product_id = p.product_id
WHERE o.status = 'Delivered'
GROUP BY p.category
ORDER BY units_sold DESC;
```
> "Notice we joined *three* tables in one query — `order_items` to `orders` to get status, and `order_items` to `products` to get category. Chaining joins like this is completely normal; just add another `JOIN ... ON ...` block for each additional table you need."

---

### 6. In-Class Practice (10 min)

> **Problem:** List every customer's name and city, along with the order date and status of each order they placed — including customers who have never ordered.

```sql
SELECT c.customer_name, c.city, o.order_date, o.status
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id
ORDER BY c.customer_name;
```

---

### 7. Wrap-Up (5 min)

Recap explicitly:
- Data is split across related tables to avoid repetition; a foreign key in one table points to a primary key in another.
- `INNER JOIN` keeps only rows that match on both sides.
- `LEFT JOIN` keeps every row from the left table, filling unmatched columns with `NULL`.
- `LEFT JOIN` + `WHERE right_column IS NULL` finds left-side rows with no match — a genuinely common real pattern.
- Joins combine naturally with `WHERE`, `GROUP BY`, and everything else you already know.

> "Next session: subqueries — using the result of one query as an ingredient inside another, for questions a single flat query can't answer alone."
