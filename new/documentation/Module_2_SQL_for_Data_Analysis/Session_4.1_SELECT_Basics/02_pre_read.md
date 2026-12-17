# Pre-Read — Session 4.1
## Databases and the SQL Landscape: SELECT Basics

Read before class (10–15 minutes).

---

### What is a relational database?

**Definition:** A relational database stores data in tables — grids of rows and columns, similar to a spreadsheet, but built to handle far larger volumes and to enforce consistent structure.

- A **table** has a fixed set of **columns**, each with a name and a data type.
- Each **row** is one record.
- "Relational" refers to the fact that multiple tables can be linked together through shared values — we'll get to that in Week 6. For now, we work with one table at a time.

**Where SQL fits in:** most real analysis doesn't start with a clean CSV — it starts with pulling the right slice of data out of a company's database. SQL (Structured Query Language) is how you ask a database for exactly the data you need.

---

### Your first `SELECT`

**Definition:** `SELECT` retrieves data from a table. You specify which columns you want and which table to pull them from.

```sql
SELECT product_name, price
FROM orders;
```
- `SELECT` lists the columns you want
- `FROM` names the table
- `;` ends the statement

```sql
SELECT *
FROM orders;
```
`*` means "every column" — handy for quick exploration, but in real work you'll usually name only the columns you actually need.

---

### `DISTINCT` — unique values only

**Definition:** `DISTINCT` returns only the unique values found in the selected column(s), removing repeats.

```sql
SELECT category FROM orders;            -- repeats every time a category appears
SELECT DISTINCT category FROM orders;    -- each category listed once
```

With multiple columns, `DISTINCT` returns unique *combinations*:
```sql
SELECT DISTINCT category, status FROM orders;
```

---

### Expressions inside a query

**Definition:** You can compute new values directly inside a `SELECT` — not just read stored columns.

```sql
SELECT product_name, price, quantity, price * quantity AS line_total
FROM orders;
```
`price * quantity` is calculated fresh for every row. `AS line_total` gives that computed column a readable name.

---

### Reading a result set

**Definition:** A result set is the output table SQL returns after running a query. Running a `SELECT` never changes the original data — it only shows you a view of it.

---

### Come to class ready to answer:

1. What's the difference between a table's row and a table's column?
2. If you run `SELECT DISTINCT category, status FROM orders;`, are you getting unique categories, unique statuses, or something else?
3. If `price = 250` and `quantity = 4`, what would `price * quantity AS line_total` show for that row?
