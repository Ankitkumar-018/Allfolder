# Pre-Read — Session 5.1
## Sorting, Limiting, Aliases, and String and Date Functions

Read before class (10–15 minutes).

---

### ORDER BY — sorting results

**Definition:** `ORDER BY` sorts the rows of a result set by one or more columns.

```sql
SELECT product_name, price FROM orders ORDER BY price;         -- ascending (default)
SELECT product_name, price FROM orders ORDER BY price DESC;     -- descending
```

Sorting by multiple columns:
```sql
SELECT category, product_name, price
FROM orders
ORDER BY category ASC, price DESC;
```
Read as: sort by category first; within each category, most expensive first. The second column only breaks ties within the first.

---

### LIMIT — restricting row count

**Definition:** `LIMIT` restricts how many rows a query returns.

```sql
SELECT customer_name, price
FROM orders
ORDER BY price DESC
LIMIT 5;
```
Sort-then-limit is the standard pattern for "top N" questions. SQL sorts the full result set first, then takes the top N — so this always gives the true top 5, never a random 5.

---

### Aliases — renaming for readability

**Definition:** An alias gives a column or table a temporary, more readable name using `AS`, lasting only for that query.

```sql
SELECT customer_name AS customer,
       price * quantity AS total_spent
FROM orders
ORDER BY total_spent DESC;
```

Table aliases become useful once you're combining multiple tables (Week 6):
```sql
SELECT o.customer_name, o.price
FROM orders AS o
ORDER BY o.price DESC;
```

---

### String functions

**Definition:** String functions transform text inside a query — the SQL equivalent of Module 1's string methods.

```sql
SELECT UPPER(customer_name) FROM orders;
SELECT LOWER(city) FROM orders;
SELECT LENGTH(product_name) FROM orders;
SELECT SUBSTR(product_name, 1, 5) FROM orders;      -- first 5 characters
SELECT customer_name || ' from ' || city FROM orders;   -- concatenation
SELECT TRIM('   messy data   ');
```

---

### Date functions

**Definition:** Date functions extract parts of a date or compute a date relative to another.

```sql
SELECT STRFTIME('%Y', order_date) FROM orders;   -- year
SELECT STRFTIME('%m', order_date) FROM orders;   -- month
```

Answering "orders in the last month":
```sql
SELECT * FROM orders
WHERE order_date >= DATE('2024-03-01', '-1 month');
```

Because dates are stored as `YYYY-MM-DD` text, comparing them directly with `>=` also works and sorts correctly:
```sql
SELECT * FROM orders
WHERE order_date >= '2024-02-01'
ORDER BY order_date DESC;
```

---

### Come to class ready to answer:

1. If you write `ORDER BY category, price DESC`, does the `DESC` apply to just `price`, or to both columns?
2. Why does `ORDER BY` need to happen before `LIMIT` conceptually, even though you type `LIMIT` last?
3. What does `customer_name || ' from ' || city` produce for a customer named "Aarav" from "Mumbai"?
