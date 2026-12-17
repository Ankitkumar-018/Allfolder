import type { Chapter } from '../types';

export const chapter4: Chapter = {
  number: 4,
  title: 'Organize Records',
  description: 'Sort results, summarise by group, filter groups and build conditional columns.',
  lessons: [
    {
      id: '4.1',
      title: 'Organizing in SQL',
      kind: 'lesson',
      content: {
        intro: 'Raw rows are rarely in the order or shape you need. SQL gives you tools to **sort** rows (`ORDER BY`), **group** them (`GROUP BY`), **filter groups** (`HAVING`) and **label** them (`CASE`). This lesson shows how they fit together.',
        objectives: ['Know the four organising tools and what each is for', 'Write clauses in the correct order', 'Understand the logical order SQL evaluates a query'],
        sections: [
          { heading: 'The clause order', body: ['Clauses must be written in this order: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`.', 'SQL **evaluates** them in a different order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That is why WHERE cannot use an alias defined in SELECT, but ORDER BY can.'] },
          { heading: 'A first group', body: ['Grouping builds one bucket per distinct value and lets you summarise each bucket: how many products per category, how many orders per status.'] },
        ],
        syntax: { code: 'SELECT column, AGGREGATE(column)\nFROM table_name\nWHERE row_condition\nGROUP BY column\nHAVING group_condition\nORDER BY column\nLIMIT n;' },
        examples: [
          { title: 'Products per category', sql: 'SELECT category, COUNT(*) AS products\nFROM products\nGROUP BY category\nORDER BY products DESC;', tables: ['products'], explain: ['GROUP BY creates one bucket per category.', 'COUNT(*) counts the rows in each bucket.', 'ORDER BY sorts the buckets; it can use the alias `products` because it runs after SELECT.'] },
          { title: 'Clause order at work', sql: "SELECT status, COUNT(*) AS n\nFROM orders\nWHERE order_date >= '2024-02-01'\nGROUP BY status\nHAVING COUNT(*) >= 2\nORDER BY n DESC;", explain: ['WHERE keeps orders from February on.', 'GROUP BY buckets them by status.', 'HAVING keeps buckets with two or more orders.', 'ORDER BY sorts what remains.'] },
        ],
        mistakes: [
          { title: 'Writing clauses in the wrong order', wrong: 'SELECT * FROM orders ORDER BY order_date WHERE status = \'Shipped\';', why: 'WHERE must come before ORDER BY.', fix: "SELECT * FROM orders WHERE status = 'Shipped' ORDER BY order_date;" },
        ],
        tryIt: { prompt: 'Count employees per department.', sql: 'SELECT department_id, COUNT(*) AS employees\nFROM employees\nGROUP BY department_id;' },
        exercises: ['ex-products-per-category'],
        related: ['group-by', 'order-by'],
      },
    },
    {
      id: '4.2',
      title: 'ORDER BY',
      kind: 'lesson',
      content: {
        intro: '`ORDER BY` sorts the result. Without it, row order is **not guaranteed**, even if the data looks sorted today.',
        objectives: ['Sort ascending and descending', 'Sort by several columns', 'Sort by an alias or expression', 'Control where NULLs go'],
        sections: [
          { heading: 'ASC and DESC', body: ['`ASC` (smallest first) is the default. `DESC` puts the largest first. Text sorts alphabetically, dates chronologically.'] },
          { heading: 'Multiple columns and NULLs', body: ['`ORDER BY category, price DESC` sorts by category, and breaks ties by price from high to low. In SQLite, NULLs sort **first** in ASC order; add `NULLS LAST` to move them.'], callout: { kind: 'dialect', text: 'SQLite treats NULL as smaller than any value (like MySQL). PostgreSQL puts NULLs last in ASC order. SQLite 3.30+ supports NULLS FIRST / NULLS LAST.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM table_name\nORDER BY column1 [ASC|DESC], column2 [ASC|DESC];' },
        examples: [
          { title: 'Highest salary first', sql: 'SELECT first_name, salary\nFROM employees\nORDER BY salary DESC;', tables: ['employees'], explain: ['DESC lists the largest salary first.'] },
          { title: 'Two sort keys', sql: 'SELECT category, name, price\nFROM products\nORDER BY category ASC, price DESC;', explain: ['Rows are grouped alphabetically by category.', 'Within a category, the dearest product comes first.'] },
          { title: 'NULLs last', sql: 'SELECT first_name, department_id\nFROM employees\nORDER BY department_id NULLS LAST, first_name;', explain: ['Lina has no department (NULL).', 'NULLS LAST moves her to the end instead of the top.'] },
          { title: 'Sort by expression', sql: 'SELECT name, price * quantity AS stock_value\nFROM products\nORDER BY stock_value DESC\nLIMIT 5;', explain: ['ORDER BY can use a column alias from SELECT.', 'LIMIT 5 keeps the five most valuable stock lines.'] },
        ],
        mistakes: [
          { title: 'Assuming default order', wrong: 'SELECT name FROM products;', why: 'The rows usually come back by id, but that is never promised.', fix: 'Add ORDER BY whenever order matters.' },
          { title: 'DESC applies to one column only', wrong: 'ORDER BY category, price DESC', why: 'category is still ascending; DESC only applies to price.', fix: 'Write DESC after each column that needs it.' },
        ],
        tryIt: { prompt: 'List orders from newest to oldest.', sql: 'SELECT order_id, order_date, status\nFROM orders\nORDER BY order_date DESC;' },
        exercises: ['ex-order-employees', 'ex-order-products-multi'],
        related: ['order-by'],
      },
    },
    {
      id: '4.3',
      title: 'GROUP BY',
      kind: 'lesson',
      content: {
        intro: '`GROUP BY` splits rows into groups that share the same value, so an aggregate function can be computed **for each group** instead of for the whole table.',
        objectives: ['Summarise data per group', 'Group by more than one column', 'Understand which columns may appear in SELECT'],
        sections: [
          { heading: 'One row per group', body: ['`SELECT status, COUNT(*) FROM orders GROUP BY status` returns one row per different status. Each non-aggregated column in SELECT should appear in GROUP BY.'] },
          { heading: 'Grouping by several columns', body: ['`GROUP BY country, state` creates a group for every country/state combination. NULL values form their own group.'] },
        ],
        syntax: { code: 'SELECT group_column, AGGREGATE(column)\nFROM table_name\n[WHERE condition]\nGROUP BY group_column;' },
        examples: [
          { title: 'Orders per customer', sql: 'SELECT customer_id, COUNT(*) AS orders, SUM(total_amount) AS spent\nFROM orders\nGROUP BY customer_id;', tables: ['orders'], explain: ['Each customer_id becomes one group.', 'COUNT and SUM are computed inside every group.'] },
          { title: 'Average salary by department', sql: 'SELECT department_id, ROUND(AVG(salary)) AS avg_salary\nFROM employees\nGROUP BY department_id\nORDER BY avg_salary DESC;', explain: ['AVG is computed per department.', 'The department-less employee forms a NULL group.'] },
          { title: 'Two grouping columns', sql: 'SELECT country, state, COUNT(*) AS customers\nFROM customers\nGROUP BY country, state\nORDER BY customers DESC;', explain: ['A group is a unique (country, state) pair.', 'Texas has the most customers: 3.'] },
        ],
        mistakes: [
          { title: 'Selecting a column that is not grouped', wrong: 'SELECT category, name, COUNT(*) FROM products GROUP BY category;', why: 'name has many values per group. SQLite quietly picks one; other databases raise an error.', fix: 'Group by name too, or remove it from SELECT.' },
          { title: 'Filtering aggregates in WHERE', wrong: 'WHERE COUNT(*) > 1', why: 'WHERE cannot see group results.', fix: 'Use HAVING (next lesson).' },
        ],
        tryIt: { prompt: 'Total revenue per order status.', sql: 'SELECT status, SUM(total_amount) AS revenue\nFROM orders\nGROUP BY status;' },
        exercises: ['ex-group-orders-by-customer', 'ex-avg-salary-by-dept'],
        related: ['group-by'],
      },
    },
    {
      id: '4.4',
      title: 'HAVING',
      kind: 'lesson',
      content: {
        intro: '`HAVING` filters **groups** after `GROUP BY`. Use it when the condition involves an aggregate, such as "customers with at least two orders".',
        objectives: ['Filter groups with HAVING', 'Choose between WHERE and HAVING', 'Combine WHERE and HAVING in one query'],
        sections: [
          { heading: 'WHERE versus HAVING', body: ['`WHERE` filters individual **rows before** grouping and cannot use aggregates. `HAVING` filters **groups after** grouping and can.', 'Rule of thumb: if the condition is about a single row, use WHERE (it is faster). If it is about COUNT, SUM, AVG..., use HAVING.'] },
        ],
        syntax: { code: 'SELECT group_column, AGGREGATE(column)\nFROM table_name\nWHERE row_condition\nGROUP BY group_column\nHAVING aggregate_condition;' },
        examples: [
          { title: 'Repeat customers', sql: 'SELECT customer_id, COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;', tables: ['orders'], explain: ['Orders are grouped by customer.', 'HAVING keeps only groups with two or more orders.', 'Customers 1, 2 and 5 remain.'] },
          { title: 'WHERE and HAVING together', sql: "SELECT customer_id, SUM(total_amount) AS spent\nFROM orders\nWHERE status <> 'Cancelled'\nGROUP BY customer_id\nHAVING SUM(total_amount) > 500\nORDER BY spent DESC;", explain: ['WHERE first removes cancelled orders (rows).', 'GROUP BY totals each customer.', 'HAVING keeps customers who spent more than 500.'] },
          { title: 'Categories with high average price', sql: 'SELECT category, ROUND(AVG(price), 2) AS avg_price\nFROM products\nGROUP BY category\nHAVING AVG(price) > 100;', explain: ['Only Electronics and Furniture average over 100.'] },
        ],
        mistakes: [
          { title: 'HAVING without GROUP BY', wrong: 'SELECT name FROM products HAVING price > 100;', why: 'HAVING works on groups. SQLite reports "HAVING clause on a non-aggregate query".', fix: 'Use WHERE for row filters.' },
          { title: 'Using the alias in HAVING', wrong: 'HAVING orders >= 2', why: 'Standard SQL evaluates HAVING before the alias exists (SQLite is lenient, other databases are not).', fix: 'Repeat the aggregate: HAVING COUNT(*) >= 2' },
        ],
        tryIt: { prompt: 'Which departments have an average salary above 90000?', sql: 'SELECT department_id, ROUND(AVG(salary)) AS avg_salary\nFROM employees\nGROUP BY department_id\nHAVING AVG(salary) > 90000;' },
        exercises: ['ex-having-two-orders', 'ex-having-large-depts'],
        related: ['having'],
      },
    },
    {
      id: '4.5',
      title: 'SQL CASE',
      kind: 'lesson',
      content: {
        intro: '`CASE` is SQL\'s if/else. It lets a query return different values depending on conditions, so you can label, bucket and translate data without changing it.',
        objectives: ['Write searched CASE expressions', 'Use ELSE for the default', 'Use CASE inside ORDER BY and aggregates'],
        sections: [
          { heading: 'Searched CASE', body: ['Conditions are tested top to bottom; the **first** true one decides the result. If none is true you get the `ELSE` value, or NULL when ELSE is missing.'] },
          { heading: 'Simple CASE and aggregates', body: ["A simple CASE compares one column: `CASE status WHEN 'Shipped' THEN 1 ELSE 0 END`. Summing such flags counts matching rows per group."] },
        ],
        syntax: { code: 'CASE\n  WHEN condition1 THEN result1\n  WHEN condition2 THEN result2\n  ELSE default_result\nEND' },
        examples: [
          { title: 'Price labels', sql: "SELECT name, price,\n       CASE\n         WHEN price >= 300 THEN 'Premium'\n         WHEN price >= 50 THEN 'Standard'\n         ELSE 'Budget'\n       END AS tier\nFROM products;", tables: ['products'], explain: ['Rows are checked top to bottom.', 'A 320 product matches the first WHEN. A 199 product fails it, then matches the second.', 'ELSE catches everything else.'] },
          { title: 'Counting with CASE', sql: "SELECT SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered,\n       SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled\nFROM orders;", explain: ['Each row contributes 1 or 0.', 'SUM turns those flags into counts, side by side.'] },
          { title: 'Custom sort order', sql: "SELECT order_id, status\nFROM orders\nORDER BY CASE status\n           WHEN 'Processing' THEN 1\n           WHEN 'Shipped' THEN 2\n           WHEN 'Delivered' THEN 3\n           ELSE 4\n         END, order_id;", explain: ['CASE maps each status to a sort rank.', 'Active orders appear first.'] },
        ],
        mistakes: [
          { title: 'Forgetting END', wrong: "CASE WHEN price > 100 THEN 'High' ELSE 'Low'", why: 'A CASE expression must be closed with END.', fix: "CASE WHEN price > 100 THEN 'High' ELSE 'Low' END" },
          { title: 'Overlapping conditions in the wrong order', wrong: "WHEN price >= 50 THEN 'Standard' WHEN price >= 300 THEN 'Premium'", why: 'The first WHEN catches everything over 50, so Premium is never reached.', fix: 'Put the most specific condition first.' },
        ],
        tryIt: { prompt: 'Label employees as "Senior" when salary is 100000 or more, otherwise "Regular".', sql: "SELECT first_name, salary,\n       CASE WHEN salary >= 100000 THEN 'Senior' ELSE 'Regular' END AS level\nFROM employees;" },
        exercises: ['ex-case-price-tier'],
        related: ['case'],
      },
    },
    {
      id: '4.6',
      title: 'Recap: Organize Records',
      kind: 'recap',
      content: {
        intro: 'Sorting, grouping, filtering groups and labelling: the toolkit for turning rows into reports.',
        examples: [
          { title: 'A small report', sql: "SELECT category,\n       COUNT(*) AS products,\n       ROUND(AVG(price), 2) AS avg_price,\n       CASE WHEN AVG(price) >= 100 THEN 'High value' ELSE 'Everyday' END AS segment\nFROM products\nGROUP BY category\nHAVING COUNT(*) >= 2\nORDER BY avg_price DESC;", tables: ['products'], explain: ['GROUP BY builds categories.', 'HAVING drops single-product categories.', 'CASE labels each category.', 'ORDER BY sorts by the alias.'] },
        ],
        recap: {
          summary: [
            'Write clauses in the order SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.',
            '`ORDER BY` sorts; ASC is default, DESC reverses; add more columns to break ties.',
            '`GROUP BY` makes one row per group for aggregates.',
            '`HAVING` filters groups; `WHERE` filters rows before grouping.',
            '`CASE` returns different values based on conditions; first match wins.',
          ],
          syntaxRef: [
            { label: 'Sort', code: 'ORDER BY col1 DESC, col2 ASC' },
            { label: 'Group', code: 'SELECT col, COUNT(*) FROM t GROUP BY col HAVING COUNT(*) > 1' },
            { label: 'CASE', code: "CASE WHEN cond THEN 'a' ELSE 'b' END" },
          ],
          revision: [
            { q: 'Which filters rows before grouping, WHERE or HAVING?', a: 'WHERE.' },
            { q: 'What does CASE return if nothing matches and there is no ELSE?', a: 'NULL.' },
            { q: 'In what order do ORDER BY and LIMIT run?', a: 'ORDER BY sorts first, then LIMIT keeps the first rows.' },
            { q: 'Can ORDER BY use a SELECT alias?', a: 'Yes, because ORDER BY runs after SELECT.' },
          ],
        },
        tryIt: { prompt: 'Group customers by country and keep only countries with at least 2 customers.', sql: 'SELECT country, COUNT(*) AS customers\nFROM customers\nGROUP BY country\nHAVING COUNT(*) >= 2\nORDER BY customers DESC;' },
        exercises: ['ex-recap-organize'],
        quizId: 'quiz-ch4',
      },
    },
  ],
};
