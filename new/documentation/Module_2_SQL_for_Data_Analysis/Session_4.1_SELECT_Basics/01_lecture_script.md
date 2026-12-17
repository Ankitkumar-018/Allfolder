# Lecture Script — Session 4.1
## Databases and the SQL Landscape: SELECT Basics
**Duration: 120 minutes**

---

### 0. Cold Open (10 min)

> "Every app you've used stores data somewhere — Instagram's photos, Swiggy's orders, your bank's transactions. Almost none of that lives in a spreadsheet. It lives in a **database**, and the language you use to ask it questions is **SQL**. By the end of today, you'll write your first real queries against an actual orders table."

Live open — show the sample table first, no explanation yet:
```sql
SELECT * FROM orders LIMIT 5;
```
> "This one line just asked a database: 'show me 5 rows from the orders table.' That's it — that's a query. Let's build up to writing these ourselves."

---

### 1. What Is a Relational Database? (20 min)

**Definition:** A relational database stores data in **tables** — grids of rows and columns, similar to a spreadsheet, but built to handle much larger volumes and to enforce structure.

- A **table** has a fixed set of **columns** (fields), each with a name and a data type (e.g. `price` is a number, `order_date` is a date).
- Each **row** is one record — one order, one customer, one product.
- "Relational" means multiple tables can be linked to each other through shared values (we'll do this properly in Week 6 — today, we work with a single table).

**Analogy:** "A table is a spreadsheet tab with strict rules: every row must have the same columns, and every column holds one type of thing. A database is a whole workbook of these tabs, designed to be queried by thousands of people at once instead of opened by one person in Excel."

**Where SQL fits in a data analyst's workflow:**
> "You'll rarely get a clean CSV handed to you. Far more often, the data you need lives inside a company's database — sales records, user activity, inventory — and SQL is how you pull exactly the slice you need, before you ever open Python or a dashboard tool. It's the very first step of almost every real analysis."

---

### 2. Meet the `orders` Table (15 min)

Introduce the table the class will use for the next several sessions:

```sql
SELECT * FROM orders;
```

Walk through the columns on screen: `order_id`, `customer_name`, `city`, `product_name`, `category`, `price`, `quantity`, `order_date`, `status`.

> "Notice this looks exactly like a spreadsheet. That's deliberate — everything you already know about rows and columns transfers directly. The difference is *how* you ask questions about it."

---

### 3. Your First `SELECT` (25 min)

**Definition:** `SELECT` is the SQL command used to retrieve data from a table. You tell it which columns you want, and which table to get them from.

```sql
SELECT product_name, price
FROM orders;
```

Break down the syntax piece by piece:
- `SELECT` names the columns you want, separated by commas
- `FROM` names the table
- The semicolon `;` ends the statement (habit worth building now)
- SQL keywords are conventionally written in CAPS, column/table names in lowercase — not required, but a strong readability convention

**Selecting all columns:**
```sql
SELECT *
FROM orders;
```
> "The `*` means 'every column.' Convenient while exploring, but in real work you'll usually name only the columns you need — it's faster and clearer for anyone reading your query later."

**Selecting specific columns, in your own order:**
```sql
SELECT customer_name, product_name, order_date
FROM orders;
```
> "Notice the output columns appear in the order *you* listed them — not the order they're stored in the table. SQL lets you reshape the view without touching the underlying data."

---

### 4. `DISTINCT` — Removing Duplicates (20 min)

**Definition:** `DISTINCT` returns only the unique values in the selected column(s), removing repeats.

```sql
SELECT category
FROM orders;
```
> "Run this — you'll see 'Electronics' repeated many times, once per matching order. If I just want to know *which* categories exist, that's noisy."

```sql
SELECT DISTINCT category
FROM orders;
```
> "Now each category appears exactly once. `DISTINCT` is one of the most common first questions you ask of new data: 'what values does this column even contain?'"

**With multiple columns — distinct combinations:**
```sql
SELECT DISTINCT category, status
FROM orders;
```
> "This returns unique *pairs* of category and status — not unique categories and unique statuses separately. Worth tracing through an example on the board."

---

### 5. Basic Expressions in a Query (20 min)

**Definition:** You can compute new values directly inside a `SELECT`, not just read stored columns — arithmetic, string joining, and simple transformations.

```sql
SELECT product_name, price, quantity, price * quantity AS line_total
FROM orders;
```
> "`price * quantity` is computed fresh for every row. `AS line_total` gives that computed column a readable name — without it, SQL would show something ugly like the raw expression as the header."

```sql
SELECT product_name, price, price * 0.9 AS discounted_price
FROM orders;
```

**Comprehension check:** "If `price` is 500 and `quantity` is 3, what does `line_total` show for that row?" (1500 — reinforces this runs per-row, not once for the whole table.)

---

### 6. Reading a Result Set (15 min)

**Definition:** A result set is the table of output SQL returns after running a query — it is not a change to the original data, just a view of it.

> "This is worth saying explicitly: running a `SELECT` never modifies the `orders` table. You can run the same query a hundred times and the underlying data stays untouched. That safety is part of why `SELECT` is where every beginner starts."

Practice reading together — run this and interpret the output as a class:
```sql
SELECT DISTINCT city
FROM orders;
```
Ask: "How many different cities are represented in this dataset, just from reading the result set?"

---

### 7. In-Class Practice (10 min)

> **Problem:** Write a query that shows each order's customer name, product name, and the total value of that line (price × quantity), and find all the distinct product categories sold.

```sql
SELECT customer_name, product_name, price * quantity AS line_total
FROM orders;

SELECT DISTINCT category
FROM orders;
```

---

### 8. Wrap-Up (5 min)

Recap explicitly:
- A relational database stores data in tables — rows are records, columns are fields.
- `SELECT ... FROM ...` retrieves specific columns from a table.
- `DISTINCT` removes duplicate values or duplicate combinations.
- You can compute new values inside a query using expressions and `AS` aliases.
- `SELECT` only reads data — it never changes it.

> "Next session is a MasterClass zooming out — where SQL and the data you just queried fit into the bigger AI and analytics landscape. Then in 4.3, we come back down to earth and learn to filter these rows with `WHERE`."
