# Pre-Read — Session 4.3
## Filtering: WHERE and Operators

Read before class (10–15 minutes).

---

### The WHERE clause

**Definition:** `WHERE` filters rows, keeping only the ones where a condition evaluates to true.

```sql
SELECT customer_name, city, price
FROM orders
WHERE city = 'Mumbai';
```
- `WHERE` comes after `FROM`
- Text values are wrapped in single quotes: `'Mumbai'`
- `=` is an equality check, same idea as Python's `==`

**Comparison operators** work exactly like they did in Module 1:
```sql
WHERE price > 1000
WHERE price >= 1000
WHERE price < 1000
WHERE price != 799   -- or <> 799
```

---

### IN — matching against a list

**Definition:** `IN` checks whether a value matches any item in a list — cleaner than chaining several `OR` conditions.

```sql
SELECT * FROM orders
WHERE city IN ('Mumbai', 'Delhi', 'Bangalore');
```

---

### BETWEEN — range checks

**Definition:** `BETWEEN` checks whether a value falls within a range, **inclusive** of both endpoints.

```sql
SELECT * FROM orders
WHERE price BETWEEN 700 AND 1500;
```
A row with `price` exactly `700` or exactly `1500` is included.

---

### LIKE — pattern matching on text

**Definition:** `LIKE` matches text against a pattern using wildcards: `%` for any number of characters, `_` for exactly one character.

```sql
WHERE product_name LIKE 'Wireless%'   -- starts with "Wireless"
WHERE product_name LIKE '%Speaker'     -- ends with "Speaker"
WHERE product_name LIKE '%Table%'      -- contains "Table" anywhere
```

---

### IS NULL — checking for missing data

**Definition:** `NULL` represents a missing or unknown value. You cannot check for it with `=` — SQL requires `IS NULL` / `IS NOT NULL`.

```sql
WHERE city IS NULL
WHERE city IS NOT NULL
```

> **Important trap:** `WHERE city = NULL` does not error — it silently returns zero rows, every time, because `NULL` can't be compared to anything with `=`, not even to another `NULL`. Always use `IS NULL`.

---

### Combining conditions: AND, OR, NOT

**Definition:** Same boolean logic as Module 1 — `AND` needs all conditions true, `OR` needs at least one, `NOT` inverts a condition.

```sql
SELECT * FROM orders
WHERE category = 'Electronics' AND price > 1000;

SELECT * FROM orders
WHERE status = 'Cancelled' OR status = 'Returned';
```

Use parentheses when mixing `AND` and `OR`, to make your intent explicit:
```sql
SELECT * FROM orders
WHERE (category = 'Electronics' OR category = 'Books')
  AND price > 700;
```

---

### Come to class ready to answer:

1. Why does `WHERE city = NULL` silently return nothing instead of raising an error?
2. What's the difference between `WHERE price BETWEEN 700 AND 1500` and writing `WHERE price >= 700 AND price <= 1500`?
3. Rewrite `WHERE city = 'Mumbai' OR city = 'Delhi' OR city = 'Pune'` using `IN`.
