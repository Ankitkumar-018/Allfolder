# Pre-Read — Session 6.1
## Joins I: INNER and LEFT, by Intuition

Read before class (10–15 minutes). This session switches from one flat `orders` table to four related tables — `customers`, `products`, `orders`, and `order_items`.

---

### Why data is split across tables

**Definition (conceptual):** Splitting related data into multiple linked tables avoids repeating the same information over and over, and keeps each table focused on one kind of thing.

```
customers                 orders                    order_items              products
customer_id (PK)  <---    customer_id (FK)          order_id (FK)   --->     product_id (PK)
customer_name              order_id (PK)             product_id (FK)
city                       order_date                quantity
                           status
```

A **primary key (PK)** uniquely identifies a row in its own table. A **foreign key (FK)** is a column in one table that points to a primary key in another table. That link is what a join uses to combine tables.

If you repeated customer name and city on every order row (like the flat table from earlier sessions), moving a customer to a new city would mean updating every one of their order rows instead of one row in `customers`. Splitting data avoids that repetition and the bugs it causes.

---

### INNER JOIN — matching rows across tables

**Definition:** Combines rows from two tables where a condition matches — only rows with a match on **both** sides appear in the result.

```sql
SELECT c.customer_name, o.order_date, o.status
FROM customers AS c
INNER JOIN orders AS o ON c.customer_id = o.customer_id;
```

For every row in `orders`, SQL looks up the matching `customer_id` in `customers` and combines the two rows. A customer with 3 orders effectively appears 3 times in the result — once per matching order. A customer with **zero** orders won't appear at all.

---

### LEFT JOIN — preserving unmatched rows

**Definition:** Returns every row from the left (first) table, whether or not it has a match in the right table — unmatched columns come back as `NULL`.

```sql
SELECT c.customer_name, o.order_date, o.status
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id;
```

A customer with no orders still appears, with `order_date` and `status` shown as `NULL`.

**A genuinely useful pattern — finding rows with no match:**
```sql
SELECT c.customer_name
FROM customers AS c
LEFT JOIN orders AS o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;
```
This finds customers who have never placed an order — it only works with `LEFT JOIN`, because `INNER JOIN` would drop those customers before you even got to filter for them.

---

### Choosing between them

Ask: do you want to see records with no match, or only records that matched?
- "What did each customer order?" → either works, but `INNER JOIN` is simpler if you don't care about non-orderers
- "Which customers have never ordered?" → **must** be `LEFT JOIN`

---

### Come to class ready to answer:

1. If `customers` has 6 rows and 1 customer has never ordered, how many rows does `INNER JOIN` on `orders` return, versus `LEFT JOIN`?
2. What does a foreign key actually point to?
3. Why does `WHERE o.order_id IS NULL` after a `LEFT JOIN` find customers with no orders, but the same filter after an `INNER JOIN` would find nothing?
