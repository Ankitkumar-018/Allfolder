# Lecture Script — Session 4.3
## Filtering: WHERE and Operators
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "So far every query you've written returns the *whole* table. In practice, nobody wants 10,000 rows dumped on screen — you want 'orders from Mumbai,' or 'orders over ₹1000,' or 'customers who never ordered Electronics.' Today: filtering."

Live open:
```sql
SELECT * FROM orders WHERE city = 'Mumbai';
```
> "Same table as last time you saw it, but now only the rows that matter for this question. That's the entire idea of today, in one line."

---

### 1. The `WHERE` Clause (20 min)

**Definition:** `WHERE` filters rows, keeping only the ones where a condition evaluates to true — applied *before* the result set is returned.

```sql
SELECT customer_name, city, price
FROM orders
WHERE city = 'Mumbai';
```

Point out syntax precisely:
- `WHERE` comes after `FROM`, before any ordering (we'll get to `ORDER BY` next session)
- Text values are wrapped in single quotes: `'Mumbai'`, not double quotes
- `=` here means equality check, exactly like Python's `==` — not assignment

**Comparison operators — put a table on screen:**
```sql
SELECT * FROM orders WHERE price > 1000;
SELECT * FROM orders WHERE price >= 1000;
SELECT * FROM orders WHERE price < 1000;
SELECT * FROM orders WHERE price <= 1000;
SELECT * FROM orders WHERE price != 799;    -- or <> 799
```
> "These should feel completely familiar from Module 1's `if` statements — the difference is these conditions now filter *rows of a table* instead of branching code."

---

### 2. `IN` — Matching Against a List (15 min)

**Definition:** `IN` checks whether a value matches any item in a given list — a cleaner alternative to chaining many `OR` conditions.

```sql
SELECT * FROM orders
WHERE city IN ('Mumbai', 'Delhi', 'Bangalore');
```
> "Without `IN`, you'd write `city = 'Mumbai' OR city = 'Delhi' OR city = 'Bangalore'` — works, but gets unreadable fast as the list grows. `IN` says the same thing far more clearly."

---

### 3. `BETWEEN` — Range Checks (15 min)

**Definition:** `BETWEEN` checks whether a value falls within a range, inclusive of both endpoints.

```sql
SELECT * FROM orders
WHERE price BETWEEN 700 AND 1500;
```
> "Inclusive means 700 and 1500 themselves *are* included in the results — worth testing explicitly with the class by checking if a row with exactly `price = 700` shows up."

Works on dates too — foreshadow next session:
```sql
SELECT * FROM orders
WHERE order_date BETWEEN '2024-02-01' AND '2024-02-29';
```

---

### 4. `LIKE` — Pattern Matching on Text (20 min)

**Definition:** `LIKE` matches text against a pattern using wildcards: `%` for any number of characters, `_` for exactly one character.

```sql
SELECT * FROM orders WHERE product_name LIKE 'Wireless%';   -- starts with "Wireless"
SELECT * FROM orders WHERE product_name LIKE '%Speaker';     -- ends with "Speaker"
SELECT * FROM orders WHERE product_name LIKE '%Table%';      -- contains "Table" anywhere
```

**Live demo of `_`:**
```sql
SELECT * FROM orders WHERE customer_name LIKE '_arav Singh';
```
> "The underscore stands in for exactly one unknown character — much rarer in practice than `%`, but useful to recognize when you see it."

**Common beginner mistake:** forgetting `LIKE` is usually case-sensitive depending on the database — point out we're using SQLite in these notebooks, which is case-insensitive for ASCII text by default, but not every database behaves the same way. "Always test assumptions like this against the real system you're working with."

---

### 5. `IS NULL` — Checking for Missing Data (15 min)

**Definition:** `NULL` represents a missing or unknown value. You can't use `= NULL` to check for it — SQL requires the special `IS NULL` / `IS NOT NULL` syntax.

```sql
SELECT * FROM orders WHERE city IS NULL;
SELECT * FROM orders WHERE city IS NOT NULL;
```

**Demonstrate the trap live:**
```sql
SELECT * FROM orders WHERE city = NULL;   -- returns NOTHING, silently!
```
> "This doesn't error — it just quietly returns zero rows, which is worse, because nothing tells you it's wrong. `NULL` isn't a value that can equal anything, including itself — it means 'unknown,' and you can't compare 'unknown' to anything with `=`. This is one of the most common silent bugs in real SQL work — always use `IS NULL`."

---

### 6. Combining Conditions: `AND`, `OR`, `NOT` (25 min)

**Definition:** Just like Python's boolean logic, `AND` requires all conditions true, `OR` requires at least one, `NOT` inverts a condition.

```sql
SELECT * FROM orders
WHERE category = 'Electronics' AND price > 1000;

SELECT * FROM orders
WHERE status = 'Cancelled' OR status = 'Returned';

SELECT * FROM orders
WHERE NOT status = 'Delivered';
```

**Operator precedence — use parentheses, always:**
```sql
SELECT * FROM orders
WHERE (category = 'Electronics' OR category = 'Books')
  AND price > 700;
```
> "Without parentheses, SQL's default precedence (AND before OR) can silently give you a different result than you intended. This is exactly the same lesson from Module 1's boolean logic — make your intent explicit rather than relying on memorized rules."

---

### 7. Isolating a Real Segment (10 min)

Walk through this as a realistic combined example:

> **Problem:** Find all delivered orders from Mumbai or Delhi, priced above ₹800, excluding the Books category.

```sql
SELECT customer_name, city, product_name, category, price, status
FROM orders
WHERE status = 'Delivered'
  AND city IN ('Mumbai', 'Delhi')
  AND price > 800
  AND category != 'Books';
```
> "Notice how each line reads almost like a sentence — that's the mark of a well-written `WHERE` clause. If you can't read it back in plain English easily, it probably needs parentheses or restructuring."

---

### 8. In-Class Practice (10 min)

> **Problem:** Find all orders that are either Pending or Cancelled, where the city is not null, sorted logically by asking: "which customers might need a follow-up call?"

```sql
SELECT customer_name, city, product_name, status
FROM orders
WHERE (status = 'Pending' OR status = 'Cancelled')
  AND city IS NOT NULL;
```

---

### 9. Wrap-Up (5 min)

Recap explicitly:
- `WHERE` filters rows based on a condition, before the result set is shown.
- `IN` matches against a list; `BETWEEN` checks an inclusive range; `LIKE` matches text patterns with `%` and `_`.
- `NULL` means unknown — always test it with `IS NULL` / `IS NOT NULL`, never `=`.
- `AND` / `OR` / `NOT` combine conditions — use parentheses to make intent explicit.

> "Next session: sorting your filtered results with `ORDER BY`, limiting how many rows come back, and cleaning up messy text and date values with built-in functions."
