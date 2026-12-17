import type { Chapter } from '../types';

export const chapter15: Chapter = {
  number: 30,
  label: '15',
  title: 'Query Mastery: Execution & Patterns',
  description: 'See how SQL really runs a query, then learn the reusable patterns analysts use every day: pivots, percentages, top-N per group and duplicate hunting.',
  lessons: [
    {
      id: '15.1',
      title: 'How SQL Really Runs a Query',
      kind: 'lesson',
      content: {
        intro: 'You **write** `SELECT` first, but the database **does** it nearly last. Knowing the real order explains most "why does this not work?" moments: why you cannot use `COUNT(*)` in `WHERE`, and why a filter in `ON` behaves differently from one in `WHERE`.',
        objectives: ['List the logical order in which a query is evaluated', 'Explain why aggregates are not allowed in WHERE', 'Predict the difference between a filter in ON and in WHERE on a LEFT JOIN', 'Know where window functions run'],
        sections: [
          { heading: 'Written order is not running order', body: ['The order you write is `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`. The **logical running order** is different:', '1. `FROM` and `JOIN`: build the working rows. 2. `WHERE`: remove rows. 3. `GROUP BY`: collapse rows into groups. 4. `HAVING`: remove groups. 5. `SELECT`: compute the output columns (and window functions). 6. `DISTINCT`. 7. `ORDER BY`. 8. `LIMIT`.', 'Read a query in that order and it almost always makes sense.'], callout: { kind: 'tip', text: 'Memory trick: **F**rom **W**here **G**roup **H**aving **S**elect **O**rder **L**imit. "Fresh Wombats Get Hungry, So Others Leave."' } },
          { heading: 'What the order explains', body: ['`WHERE` runs **before** grouping, so it cannot see `COUNT(*)`. That is why `HAVING` exists: it runs after grouping.', '`ORDER BY` runs after `SELECT`, so it can use your column aliases. Standard SQL does not let `WHERE` use aliases (the alias does not exist yet), though SQLite is lenient and allows it. Do not rely on that if your code must run on other databases.'], callout: { kind: 'dialect', text: 'PostgreSQL, MySQL and SQL Server reject an alias in WHERE. SQLite accepts it, so a query that works here may fail elsewhere.' } },
          { heading: 'ON versus WHERE with LEFT JOIN', body: ['With a `LEFT JOIN`, the `ON` condition decides **which right-hand rows match**; unmatched left rows are kept with NULLs. A `WHERE` filter on a right-hand column runs **after** the join and throws those NULL rows away, quietly turning your LEFT JOIN into an INNER JOIN.', 'Rule of thumb: conditions that describe **which related rows to attach** go in `ON`; conditions that decide **which result rows to keep** go in `WHERE`.'] },
        ],
        syntax: { code: 'FROM / JOIN  ->  WHERE  ->  GROUP BY  ->  HAVING\n  ->  SELECT (and window functions)  ->  DISTINCT\n  ->  ORDER BY  ->  LIMIT', notes: ['Each step receives the output of the one before it.'] },
        examples: [
          { title: 'Aggregates cannot be filtered in WHERE', description: 'WHERE runs before any group exists.', sql: 'SELECT status, COUNT(*) AS n\nFROM orders\nWHERE COUNT(*) > 1\nGROUP BY status;', expectError: true, explain: ['At the WHERE step the rows have not been grouped, so `COUNT(*)` has no meaning yet.', 'SQLite reports "misuse of aggregate: COUNT()".', 'Move the condition to HAVING, which runs after GROUP BY.'] },
          { title: 'The fix: HAVING', sql: 'SELECT status, COUNT(*) AS n\nFROM orders\nGROUP BY status\nHAVING COUNT(*) > 1\nORDER BY n DESC;', explain: ['GROUP BY forms the four status groups.', 'HAVING keeps groups with more than one order. All four qualify here.', 'ORDER BY runs last and can use the alias `n`.'] },
          { title: 'Filter in WHERE: LEFT JOIN becomes INNER', sql: "SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'Cancelled';", explain: ['The join first keeps all 16 customers, with NULLs for those without orders.', 'Then WHERE removes every row whose status is not Cancelled, **including all the NULL rows**.', 'Only Noah and Diya remain: the customers without cancelled orders vanished.'] },
          { title: 'Same filter in ON: keeps every customer', sql: "SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id\n AND o.status = 'Cancelled';", explain: ['Now the filter only decides which orders get attached.', 'All 16 customers stay. Noah and Diya show their cancelled order id; everyone else shows NULL.', 'Same words, very different result: the clause decides the meaning.'] },
        ],
        mistakes: [
          { title: 'Filtering the right table of a LEFT JOIN in WHERE', wrong: "FROM customers c LEFT JOIN orders o ON ...\nWHERE o.status = 'Cancelled'", why: 'It silently removes the customers without orders, so the LEFT JOIN no longer does anything.', fix: "Put the condition in ON, or add: OR o.order_id IS NULL" },
          { title: 'Using a window function result in WHERE', wrong: 'SELECT name, RANK() OVER (ORDER BY price DESC) AS r\nFROM products\nWHERE r <= 3;', why: 'Window functions are computed in the SELECT step, after WHERE has already run.', fix: 'Wrap the query in a subquery or CTE, then filter on `r`.' },
        ],
        tryIt: { prompt: 'Run the two LEFT JOIN queries from the examples side by side by editing the query: first with the filter in ON, then moved to WHERE. Count the rows each time.', sql: "SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id\n AND o.status = 'Cancelled';" },
        exercises: ['ex-order-left-on', 'ex-order-repeat-buyers'],
        related: ['order-of-execution'],
      },
    },
    {
      id: '15.2',
      title: 'Analytical Patterns',
      kind: 'lesson',
      content: {
        intro: 'Experienced analysts do not invent a new query for every question. They reach for a handful of **patterns**. Learn these five and you can answer most business questions: pivot, percent of total, top-N per group, find duplicates and running totals.',
        objectives: ['Turn rows into columns with conditional aggregation', 'Calculate each group\'s share of the total', 'Pick the top N rows inside each group', 'Find duplicate values with GROUP BY and HAVING'],
        sections: [
          { heading: 'Pattern 1: pivot with conditional aggregation', body: ['SQLite has no `PIVOT` keyword. Instead, put a `CASE` **inside** an aggregate: `SUM(CASE WHEN status = \'Shipped\' THEN 1 ELSE 0 END)` counts only the shipped rows. Do that once per column and you have a cross-tab.', 'The same idea works for any "split this total into columns" question.'] },
          { heading: 'Pattern 2 and 3: percent of total, top-N per group', body: ['**Percent of total**: `100.0 * part / (SELECT total)` or `100.0 * SUM(x) / SUM(SUM(x)) OVER ()`.', '**Top N per group**: number the rows inside each group with `ROW_NUMBER() OVER (PARTITION BY group ORDER BY value DESC)`, then keep `WHERE rn <= N` in an outer query. A plain `LIMIT` cannot do this because it limits the whole result, not each group.'] },
          { heading: 'Pattern 4 and 5: duplicates and running totals', body: ['**Find duplicates**: `GROUP BY` the column that should be unique and keep groups with `HAVING COUNT(*) > 1`.', '**Running total**: `SUM(x) OVER (ORDER BY date)` adds up everything so far. Add `PARTITION BY` to restart for each customer or product.'] },
        ],
        syntax: { code: 'SUM(CASE WHEN cond THEN 1 ELSE 0 END)           -- pivot / conditional count\n100.0 * COUNT(*) / (SELECT COUNT(*) FROM t)      -- percent of total\nROW_NUMBER() OVER (PARTITION BY g ORDER BY v DESC) -- rank inside a group\nGROUP BY col HAVING COUNT(*) > 1                  -- duplicates', notes: ['Wrap ROW_NUMBER in a subquery to filter on it.'] },
        examples: [
          { title: 'Pivot: one column per status', sql: "SELECT SUM(CASE WHEN status = 'Delivered'  THEN 1 ELSE 0 END) AS delivered,\n       SUM(CASE WHEN status = 'Shipped'    THEN 1 ELSE 0 END) AS shipped,\n       SUM(CASE WHEN status = 'Processing' THEN 1 ELSE 0 END) AS processing,\n       SUM(CASE WHEN status = 'Cancelled'  THEN 1 ELSE 0 END) AS cancelled\nFROM orders;", tables: ['orders'], explain: ['Each CASE yields 1 for a matching row and 0 otherwise.', 'SUM adds those ones, which is a conditional count.', 'The result is a single row: 9 delivered, 3 shipped, 2 processing, 2 cancelled.'] },
          { title: 'Cancellation rate per month', sql: "SELECT strftime('%Y-%m', order_date) AS month,\n       COUNT(*) AS total,\n       SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled,\n       ROUND(100.0 * SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) / COUNT(*), 1) AS cancelled_pct\nFROM orders\nGROUP BY month\nORDER BY month;", explain: ['The same conditional SUM, now per month.', 'Dividing by `COUNT(*)` with a `100.0` gives a percentage.', 'March had 1 cancelled order out of 4 (25%); May had 1 of 3 (33.3%).'] },
          { title: 'Share of products per category', sql: 'SELECT category,\n       COUNT(*) AS products,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM products), 1) AS share_pct\nFROM products\nGROUP BY category\nORDER BY share_pct DESC;', explain: ['The scalar subquery returns the grand total (14).', 'Electronics has 6 of 14 products: 42.9%.'] },
          { title: 'Top 2 priciest products per category', sql: 'SELECT category, name, price\nFROM (\n  SELECT category, name, price,\n         ROW_NUMBER() OVER (PARTITION BY category ORDER BY price DESC) AS rn\n  FROM products\n)\nWHERE rn <= 2\nORDER BY category, price DESC;', explain: ['Inside the subquery, each category gets its own numbering 1, 2, 3 by price.', 'The outer WHERE keeps rows 1 and 2.', 'LIMIT 2 alone would have returned only 2 rows overall.'] },
          { title: 'Find repeated cities', description: 'Which places appear on both the customer and the department lists?', sql: 'SELECT city, COUNT(*) AS appearances\nFROM (\n  SELECT city FROM customers\n  UNION ALL\n  SELECT location FROM departments\n)\nGROUP BY city\nHAVING COUNT(*) > 1;', explain: ['UNION ALL stacks both lists and keeps every row, so repeats are visible.', 'GROUP BY city and HAVING COUNT(*) > 1 keep only repeated cities.', 'Mumbai appears 3 times and Delhi twice.'] },
          { title: 'Running total per customer', sql: 'SELECT customer_id, order_id, order_date, total_amount,\n       SUM(total_amount) OVER (\n         PARTITION BY customer_id ORDER BY order_date\n       ) AS running_total\nFROM orders\nWHERE customer_id IN (1, 5)\nORDER BY customer_id, order_date;', explain: ['PARTITION BY restarts the total for each customer.', 'ORDER BY inside OVER sets the order in which rows are added.', 'Customer 1\'s total grows 1225, 1346, 2745.'] },
        ],
        mistakes: [
          { title: 'LIMIT for "top N per group"', wrong: 'SELECT category, name, price FROM products\nORDER BY price DESC LIMIT 2;', why: 'LIMIT cuts the whole result to two rows, so you get the two most expensive products overall, not two per category.', fix: 'Use ROW_NUMBER() OVER (PARTITION BY category ...) and filter in an outer query.' },
          { title: 'Percent with integer division', wrong: 'COUNT(*) * 100 / (SELECT COUNT(*) FROM orders)', why: 'Integer division drops the decimals (56 instead of 56.3).', fix: 'Start with 100.0.' },
        ],
        tryIt: { prompt: 'Change the pivot so each column counts a **product category** instead of a status.', sql: "SELECT SUM(CASE WHEN category = 'Electronics' THEN 1 ELSE 0 END) AS electronics,\n       SUM(CASE WHEN category = 'Furniture'   THEN 1 ELSE 0 END) AS furniture\nFROM products;" },
        exercises: ['ex-pat-status-pivot', 'ex-pat-category-share', 'ex-pat-top2-category', 'ex-pat-duplicate-cities'],
        related: ['conditional-aggregation', 'ranking'],
      },
    },
    {
      id: '15.3',
      title: 'Recap: Execution & Patterns',
      kind: 'recap',
      content: {
        intro: 'The order SQL runs a query and five patterns you will reuse for the rest of your career.',
        examples: [
          { title: 'Patterns together', sql: "SELECT category,\n       COUNT(*) AS products,\n       ROUND(AVG(price), 2) AS avg_price,\n       SUM(CASE WHEN price > 100 THEN 1 ELSE 0 END) AS premium_items\nFROM products\nGROUP BY category\nHAVING COUNT(*) >= 2\nORDER BY avg_price DESC;", explain: ['FROM, then GROUP BY, then HAVING, then SELECT, then ORDER BY.', 'A conditional SUM counts premium items inside each group.'] },
        ],
        recap: {
          summary: [
            'Logical order: FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.',
            'WHERE filters rows before grouping, HAVING filters groups after it.',
            'On a LEFT JOIN, a filter on the right table belongs in ON, or the join turns into an INNER JOIN.',
            'Pivot: `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. Percent: `100.0 * part / total`.',
            'Top N per group: `ROW_NUMBER() OVER (PARTITION BY ...)` in a subquery, then filter.',
            'Duplicates: `GROUP BY col HAVING COUNT(*) > 1`.',
          ],
          syntaxRef: [
            { label: 'Pivot', code: "SUM(CASE WHEN col = 'x' THEN 1 ELSE 0 END)" },
            { label: 'Top N per group', code: 'SELECT * FROM (\n  SELECT ..., ROW_NUMBER() OVER (\n    PARTITION BY g ORDER BY v DESC) AS rn\n  FROM t\n) WHERE rn <= 2' },
          ],
          revision: [
            { q: 'Why can ORDER BY use a column alias but WHERE (in standard SQL) cannot?', a: 'ORDER BY runs after SELECT, when the alias exists; WHERE runs before.' },
            { q: 'Why does a WHERE filter on the right table of a LEFT JOIN remove unmatched rows?', a: 'The unmatched rows have NULLs there, and NULL never satisfies the condition.' },
            { q: 'How do you find duplicate emails?', a: 'GROUP BY email HAVING COUNT(*) > 1.' },
            { q: 'Why is LIMIT not enough for top N per group?', a: 'LIMIT trims the entire result, not each group.' },
          ],
        },
        tryIt: { prompt: 'Show each country, its number of customers, and what percentage of all customers that is.', sql: 'SELECT country,\n       COUNT(*) AS customers,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM customers), 1) AS pct\nFROM customers\nGROUP BY country\nORDER BY customers DESC;' },
        exercises: ['ex-recap-patterns'],
        quizId: 'quiz-ch15',
      },
    },
  ],
};
