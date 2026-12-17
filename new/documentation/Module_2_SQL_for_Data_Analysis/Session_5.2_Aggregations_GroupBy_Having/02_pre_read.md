# Pre-Read — Session 5.2
## Aggregations, GROUP BY and HAVING

Read before class (10–15 minutes).

---

### Aggregate functions

**Definition:** An aggregate function takes many rows and collapses them into a single summary value.

```sql
SELECT COUNT(*) AS total_orders FROM orders;
SELECT SUM(price * quantity) AS total_revenue FROM orders;
SELECT AVG(price) AS average_price FROM orders;
SELECT MIN(price) AS cheapest FROM orders;
SELECT MAX(price) AS most_expensive FROM orders;
```

**Subtlety:** `COUNT(*)` counts every row. `COUNT(column_name)` only counts rows where that column is **not** `NULL`.
```sql
SELECT COUNT(*) AS all_rows, COUNT(city) AS rows_with_city FROM orders;
```

---

### GROUP BY — aggregating per category

**Definition:** `GROUP BY` splits rows into groups that share the same value in a column, then applies an aggregate function separately to each group.

```sql
SELECT category, COUNT(*) AS order_count
FROM orders
GROUP BY category;
```
Without `GROUP BY`, `COUNT(*)` gives one number for the whole table. With it, you get one number **per category** — picture SQL sorting rows into piles by category, then counting each pile separately.

```sql
SELECT category, SUM(price * quantity) AS total_revenue
FROM orders
GROUP BY category
ORDER BY total_revenue DESC;
```

**The golden rule:** every column you `SELECT` that isn't wrapped in an aggregate function must appear in your `GROUP BY`. If a group could contain several different values for a non-aggregated column, SQL has no reliable way to pick which one to show.

---

### HAVING — filtering groups

**Definition:** `HAVING` filters groups, **after** aggregation — the equivalent of `WHERE`, but for aggregated results.

```sql
SELECT category, COUNT(*) AS order_count
FROM orders
GROUP BY category
HAVING COUNT(*) > 3;
```
Writing `WHERE COUNT(*) > 3` instead fails — `WHERE` filters rows *before* grouping happens, so the count doesn't exist yet at that point.

Combining both:
```sql
SELECT category, SUM(price * quantity) AS total_revenue
FROM orders
WHERE status = 'Delivered'
GROUP BY category
HAVING SUM(price * quantity) > 2000
ORDER BY total_revenue DESC;
```
Processing order: filter rows (`WHERE`) → group → aggregate → filter groups (`HAVING`) → sort.

---

### WHERE vs. HAVING

| | `WHERE` | `HAVING` |
|---|---|---|
| Filters | individual rows | groups (after aggregation) |
| Runs | before `GROUP BY` | after `GROUP BY` |
| Can reference aggregates? | No | Yes |

---

### Come to class ready to answer:

1. What's the difference between `COUNT(*)` and `COUNT(city)` if some rows have a missing city?
2. Why does `WHERE COUNT(*) > 3` fail, while `HAVING COUNT(*) > 3` works?
3. If you `SELECT category, customer_name` but only `GROUP BY category`, what's the problem?
