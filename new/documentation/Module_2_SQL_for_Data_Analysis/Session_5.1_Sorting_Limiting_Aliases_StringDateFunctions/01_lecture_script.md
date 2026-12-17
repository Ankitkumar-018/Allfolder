# Lecture Script — Session 5.1
## Sorting, Limiting, Aliases, and String and Date Functions
**Duration: 120 minutes**

---

### 0. Cold Open / Recap (10 min)

> "You can now pull exactly the rows you want. But 'exactly the rows' dumped in random order isn't very useful — who are the top 5 highest spenders? What were the 3 most recent orders? Today: ordering results, limiting how many come back, giving readable names to messy columns, and cleaning up text and dates."

Live open:
```sql
SELECT customer_name, price
FROM orders
ORDER BY price DESC
LIMIT 3;
```
> "Top 3 most expensive orders, in one query. Let's build up to writing this ourselves."

---

### 1. `ORDER BY` — Sorting Results (25 min)

**Definition:** `ORDER BY` sorts the rows of a result set by one or more columns.

```sql
SELECT product_name, price
FROM orders
ORDER BY price;
```
> "By default, `ORDER BY` sorts **ascending** — smallest to largest, A to Z."

```sql
SELECT product_name, price
FROM orders
ORDER BY price DESC;
```
> "`DESC` reverses it — largest to smallest. `ASC` is the explicit ascending keyword, but it's the default so you'll rarely type it."

**Sorting by multiple columns:**
```sql
SELECT category, product_name, price
FROM orders
ORDER BY category ASC, price DESC;
```
> "Read this as: group alphabetically by category first, and *within* each category, most expensive first. The second column only breaks ties within the first — trace this on the board with two rows sharing a category."

---

### 2. `LIMIT` — Restricting Row Count (15 min)

**Definition:** `LIMIT` restricts how many rows the query returns.

```sql
SELECT customer_name, price
FROM orders
ORDER BY price DESC
LIMIT 5;
```
> "This combination — sort, then limit — is one of the single most common patterns in real analytics: 'top N' anything. Top 5 customers, top 10 products, most recent 20 orders."

**Order matters conceptually, not just syntactically:**
> "SQL sorts the *entire* result set first, then takes the top N. If you limited first and sorted after, you'd get a random 5 rows sorted — not the actual top 5. Good news: SQL's clause order enforces the correct sequence for you."

---

### 3. Aliases — Renaming for Readability (15 min)

**Definition:** An alias gives a column or table a temporary, more readable name using `AS` — it only exists for the duration of that query.

```sql
SELECT customer_name AS customer,
       price * quantity AS total_spent
FROM orders
ORDER BY total_spent DESC;
```
> "You already used this in Module 4.1 with computed columns — today we use it more deliberately for readability, especially in reports someone else will read."

**Table aliases** (brief preview — pays off heavily once joins arrive in Week 6):
```sql
SELECT o.customer_name, o.price
FROM orders AS o
ORDER BY o.price DESC;
```
> "Once you're combining multiple tables, typing the full table name before every column gets exhausting. A short alias like `o` fixes that — keep it in the back of your mind for Week 6."

---

### 4. String Functions (25 min)

**Definition:** String functions transform text values inside a query — the SQL equivalent of the string methods you used in Module 1.

```sql
SELECT UPPER(customer_name) AS customer_upper
FROM orders;

SELECT LOWER(city) AS city_lower
FROM orders;
```

**Length and substring:**
```sql
SELECT product_name, LENGTH(product_name) AS name_length
FROM orders;

SELECT SUBSTR(product_name, 1, 5) AS first_five_chars
FROM orders;
```

**Concatenation:**
```sql
SELECT customer_name || ' from ' || city AS customer_summary
FROM orders;
```
> "`||` joins strings together in SQLite — different databases use different syntax here (`CONCAT()` in MySQL, for example), worth flagging so nobody's surprised switching tools later."

**Trimming whitespace:**
```sql
SELECT TRIM('   messy data   ') AS cleaned;
```

---

### 5. Date Functions (25 min)

**Definition:** Date functions extract parts of a date or compute differences between dates.

```sql
SELECT order_date, STRFTIME('%Y', order_date) AS order_year
FROM orders;

SELECT order_date, STRFTIME('%m', order_date) AS order_month
FROM orders;
```
> "`STRFTIME` is SQLite's date-formatting function — pulls out whichever piece of a date you specify with a format code. `%Y` is year, `%m` is month, `%d` is day."

**Answering a time-based question — orders in the last month:**
```sql
SELECT *
FROM orders
WHERE order_date >= DATE('2024-03-01', '-1 month');
```
> "`DATE()` with a modifier like `'-1 month'` computes a date relative to a given point — extremely common for 'recent activity' questions. Trace through what date this actually computes before running it."

**Comparing dates directly (they sort as text in `YYYY-MM-DD` format, conveniently):**
```sql
SELECT *
FROM orders
WHERE order_date >= '2024-02-01'
ORDER BY order_date DESC;
```

---

### 6. Putting It Together (15 min)

> **Problem:** Show the 5 most recent orders, with customer names in uppercase and a readable "days ago" style summary isn't needed yet — just show cleaned columns, most recent first.

```sql
SELECT UPPER(customer_name) AS customer,
       product_name,
       order_date,
       price * quantity AS total_spent
FROM orders
ORDER BY order_date DESC
LIMIT 5;
```

---

### 7. In-Class Practice (10 min)

> **Problem:** Find the top 3 highest-value orders (price × quantity) placed in February 2024, showing a clean customer summary string.

```sql
SELECT customer_name || ' (' || city || ')' AS customer_summary,
       product_name,
       price * quantity AS total_spent
FROM orders
WHERE order_date BETWEEN '2024-02-01' AND '2024-02-29'
ORDER BY total_spent DESC
LIMIT 3;
```

---

### 8. Wrap-Up (5 min)

Recap explicitly:
- `ORDER BY` sorts results — `ASC` (default) or `DESC`; multiple columns break ties in order.
- `LIMIT` restricts row count — nearly always paired with `ORDER BY` for "top N" questions.
- Aliases (`AS`) rename columns and tables for readability, for the life of that query only.
- String functions (`UPPER`, `LOWER`, `LENGTH`, `SUBSTR`, `||`, `TRIM`) clean and reshape text.
- Date functions (`STRFTIME`, `DATE`) extract parts of dates and compute relative dates.

> "Next session: instead of looking at rows one at a time, we start summarizing entire groups of them — counts, sums, averages — with aggregations and `GROUP BY`."
