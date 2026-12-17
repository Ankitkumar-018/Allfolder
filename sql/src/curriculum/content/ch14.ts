import type { Chapter } from '../types';

export const chapter14: Chapter = {
  number: 29,
  label: '14',
  title: 'CTEs & Advanced Subqueries',
  description: 'Write queries that read like a story: named steps with WITH, row-by-row questions with correlated subqueries and EXISTS, and loops with recursive CTEs.',
  lessons: [
    {
      id: '14.1',
      title: 'Common Table Expressions (WITH)',
      kind: 'lesson',
      content: {
        intro: 'A **Common Table Expression** (CTE) lets you give a sub-result a **name** and then use it like a table. Instead of burying a subquery in the middle of a long query, you write the steps top to bottom, the way you would explain them to a colleague.',
        objectives: ['Write a query with WITH and a named step', 'Chain several CTEs, each using the one before', 'Explain why a CTE is easier to read than a nested subquery', 'Reuse one CTE more than once in the same query'],
        sections: [
          { heading: 'Name a step, then use it', body: ['A CTE starts with the keyword `WITH`, then a name, then `AS` and the query in brackets. After the brackets comes the **main query**, which can use the name like any table.', 'Think of it as a **temporary table that only lives for this one statement**. Nothing is saved to the database.'], callout: { kind: 'tip', text: 'Good CTE names describe the result: `customer_totals`, `monthly_revenue`, `dept_avg`. Your future self will thank you.' } },
          { heading: 'Chaining steps', body: ['You can define several CTEs separated by commas. Later ones may use earlier ones. This is how you break a hard question into small, checkable steps: step 1 totals each customer, step 2 averages those totals, the main query compares them.', 'While building, test each CTE on its own by running `SELECT * FROM step_name` at the end.'] },
          { heading: 'Why not just a subquery?', body: ['A subquery works, but when you need the same result twice you must repeat it, and deep nesting is hard to read. A CTE is **named once and used as often as you like**, and the logic reads from top to bottom instead of from the inside out.'] },
        ],
        syntax: { code: 'WITH step1 AS (\n  SELECT ...\n),\nstep2 AS (\n  SELECT ... FROM step1\n)\nSELECT ...\nFROM step2;', notes: ['Separate CTEs with commas; only one WITH keyword.', 'The main SELECT comes last.'] },
        examples: [
          { title: 'Top spenders', description: 'Step one totals each customer. The main query joins names and takes the top five.', sql: "WITH customer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n)\nSELECT c.first_name, t.spent\nFROM customer_totals t\nJOIN customers c ON c.customer_id = t.customer_id\nORDER BY t.spent DESC\nLIMIT 5;", tables: ['orders'], explain: ['`customer_totals` has one row per customer who has a non-cancelled order.', 'The main query treats it like a table and joins it to `customers` for the names.', 'Aarav leads with 2745, then Lucas with 640.'] },
          { title: 'Two chained steps', description: 'Who spends more than the average customer?', sql: "WITH customer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n),\navg_spend AS (\n  SELECT AVG(spent) AS avg_spent FROM customer_totals\n)\nSELECT c.first_name, ROUND(t.spent, 2) AS spent\nFROM customer_totals t\nJOIN avg_spend a ON t.spent > a.avg_spent\nJOIN customers c ON c.customer_id = t.customer_id\nORDER BY spent DESC;", explain: ['`avg_spend` builds on `customer_totals`: it averages the totals (about 452.55).', 'The main query keeps customers whose total is above that average.', 'Only Aarav (2745) and Lucas (640) beat it.'] },
          { title: 'Employees above their department average', sql: 'WITH dept_avg AS (\n  SELECT department_id, AVG(salary) AS avg_sal\n  FROM employees\n  GROUP BY department_id\n)\nSELECT e.first_name, e.salary, ROUND(d.avg_sal) AS dept_average\nFROM employees e\nJOIN dept_avg d ON d.department_id = e.department_id\nWHERE e.salary > d.avg_sal\nORDER BY e.salary DESC;', tables: ['employees'], explain: ['`dept_avg` has one row per department.', 'Joining it back to each employee lets us compare a salary with its own department\'s average.', 'Six employees earn more than their department average.'] },
        ],
        mistakes: [
          { title: 'Using WITH twice', wrong: 'WITH a AS (SELECT 1)\nWITH b AS (SELECT 2)\nSELECT * FROM a, b;', why: 'There is only one WITH. Extra CTEs are separated by commas.', fix: 'WITH a AS (SELECT 1 AS x),\n     b AS (SELECT 2 AS y)\nSELECT * FROM a, b;' },
          { title: 'Using a CTE in a later statement', wrong: 'WITH t AS (SELECT 1 AS n) SELECT * FROM t;\nSELECT * FROM t;', why: 'A CTE exists only for the single statement that follows it.', fix: 'Repeat the WITH, or create a view if you need it permanently.' },
        ],
        tryIt: { prompt: 'Add a third column to the main query showing how far each customer is above the average (`t.spent - a.avg_spent`).', sql: "WITH customer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n)\nSELECT customer_id, spent\nFROM customer_totals\nORDER BY spent DESC;" },
        exercises: ['ex-cte-expensive-categories', 'ex-cte-dept-above-avg', 'ex-cte-above-avg-spenders'],
        related: ['cte'],
      },
    },
    {
      id: '14.2',
      title: 'Correlated Subqueries & EXISTS',
      kind: 'lesson',
      content: {
        intro: 'A normal subquery runs **once**. A **correlated subquery** runs **once for every row** of the outer query, because it refers to that row. That lets you ask personal questions: "is this employee paid more than **their own** department\'s average?"',
        objectives: ['Tell a normal subquery from a correlated one', 'Write a correlated subquery that uses a column of the outer row', 'Use EXISTS and NOT EXISTS to test for related rows', 'Pick EXISTS over IN when NULLs are possible'],
        sections: [
          { heading: 'A subquery that looks outward', body: ['Compare two subqueries. `(SELECT AVG(salary) FROM employees)` is **independent**: it returns the same number for every row. `(SELECT AVG(salary) FROM employees WHERE department_id = e.department_id)` mentions `e`, the outer row, so its answer **changes per employee**.', 'Read it as a loop: "for each employee e, work out the average salary in e\'s department, then compare."'], callout: { kind: 'note', text: 'Correlated subqueries are easy to read but can be slow on big tables because they run many times. A join with GROUP BY or a window function is often faster.' } },
          { heading: 'EXISTS: is there at least one?', body: ['`EXISTS (subquery)` is true when the subquery returns **at least one row**. What it selects does not matter, so people write `SELECT 1`. `NOT EXISTS` is true when it returns none.', 'It is the clearest way to say "customers who have at least one cancelled order" or "departments with no employees".'] },
          { heading: 'EXISTS versus IN', body: ['`NOT IN` has a trap: if the subquery returns even one `NULL`, `NOT IN` returns **no rows at all**. `NOT EXISTS` does not have this problem, so prefer it for "has no matching row" questions.'] },
        ],
        syntax: { code: 'SELECT ...\nFROM t1 outer_t\nWHERE column > (\n  SELECT AVG(column) FROM t1 WHERE group_col = outer_t.group_col\n);\n\nWHERE [NOT] EXISTS (\n  SELECT 1 FROM t2 WHERE t2.fk = outer_t.id\n)', notes: ['The inner query uses a column of the outer table.', 'EXISTS stops at the first matching row, so it is quick.'] },
        examples: [
          { title: 'Paid above your own department\'s average', sql: 'SELECT first_name, salary\nFROM employees e\nWHERE salary > (\n  SELECT AVG(salary)\n  FROM employees\n  WHERE department_id = e.department_id\n)\nORDER BY salary DESC;', tables: ['employees'], explain: ['For each outer employee `e`, the inner query averages the salaries of the **same department**.', 'The same query as the CTE version in the previous lesson, written the "per row" way.', 'Six employees qualify, led by Meera (150000).'] },
          { title: 'EXISTS: customers with a cancelled order', sql: "SELECT c.first_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1\n  FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.status = 'Cancelled'\n);", tables: ['customers', 'orders'], explain: ['For each customer, the inner query looks for a cancelled order belonging to them.', 'If one row is found, EXISTS is true and the customer is kept.', 'Diya and Noah each have a cancelled order.'] },
          { title: 'NOT EXISTS: customers who never ordered', sql: 'SELECT c.first_name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n);', explain: ['NOT EXISTS keeps a customer when the inner query finds nothing.', 'Chloe, Isabella, Zara and Mia have never placed an order.'] },
          { title: 'Products priced above their category average', sql: 'SELECT name, price,\n       (SELECT ROUND(AVG(price), 2)\n        FROM products p2\n        WHERE p2.category = p1.category) AS category_avg\nFROM products p1\nWHERE price > (SELECT AVG(price)\n               FROM products p2\n               WHERE p2.category = p1.category)\nORDER BY name;', tables: ['products'], explain: ['A correlated subquery can appear in the SELECT list as well as in WHERE.', 'Each product is compared with the average of its own category.', 'Five products sit above their category\'s average, including the Laptop (1200 vs 312.33).'] },
          { title: 'Each customer\'s most recent order', sql: 'SELECT customer_id, order_id, order_date\nFROM orders o\nWHERE order_date = (\n  SELECT MAX(order_date)\n  FROM orders o2\n  WHERE o2.customer_id = o.customer_id\n)\nORDER BY customer_id;', explain: ['For each order, the inner query finds the **latest date for that customer**.', 'Only the order that matches this latest date survives.', 'Customer 1 appears once (order 13, 2024-04-25) even though they placed three orders.'] },
        ],
        mistakes: [
          { title: 'Forgetting the link to the outer row', wrong: 'WHERE EXISTS (SELECT 1 FROM orders)', why: 'The inner query never mentions the outer customer, so it is true for **every** customer as long as any order exists.', fix: 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)' },
          { title: 'NOT IN with NULLs', wrong: 'SELECT name FROM departments\nWHERE department_id NOT IN (SELECT department_id FROM employees);', why: 'Lina has a NULL department, so the list contains a NULL. NOT IN can then never be true and the query returns nothing, instead of the expected Research department.', fix: 'Use NOT EXISTS, or filter NULLs out of the subquery.' },
        ],
        tryIt: { prompt: 'Which departments have no employees? Run it, then look at the `departments` and `employees` tables to see why.', sql: 'SELECT d.name\nFROM departments d\nWHERE NOT EXISTS (\n  SELECT 1 FROM employees e WHERE e.department_id = d.department_id\n);' },
        exercises: ['ex-exists-cancelled', 'ex-corr-above-category', 'ex-corr-latest-order'],
        related: ['exists', 'subquery'],
      },
    },
    {
      id: '14.3',
      title: 'Recursive CTEs',
      kind: 'lesson',
      content: {
        intro: 'Some data is a **tree**: an employee has a manager who has a manager. Some problems need a **loop**: list every day in a month. A **recursive CTE** is SQL\'s way of repeating a query until it runs out of new rows.',
        objectives: ['Describe the anchor and recursive parts of a recursive CTE', 'Generate a number or date sequence', 'Walk an organisation chart level by level', 'Stop a recursion safely'],
        sections: [
          { heading: 'Two parts joined by UNION ALL', body: ['A recursive CTE has an **anchor** (the starting row or rows) and a **recursive step** (how to get from the rows you have to the next ones), joined with `UNION ALL`.', 'SQLite runs the anchor once. Then it keeps running the recursive step on the rows it **just produced** until the step returns nothing. All rows are collected as the result.'] },
          { heading: 'A counter from 1 to 5', body: ['Anchor: `SELECT 1`. Step: take the previous `n` and add 1, but only `WHERE n < 5`. That `WHERE` is the brake: without it the query would never stop.'], callout: { kind: 'warning', text: 'Every recursion needs a stopping condition. In this playground a runaway query is stopped after 5 seconds, but in a real database it could run for a long time.' } },
          { heading: 'Walking a tree', body: ['For a hierarchy, the anchor is the top row (the employee with no manager). The step joins employees to the rows found so far: "whose manager is someone I already have?" Each pass goes one level deeper. A counter column can record the level.'] },
        ],
        syntax: { code: 'WITH RECURSIVE name(col1, col2) AS (\n  SELECT ...            -- anchor: start here\n  UNION ALL\n  SELECT ... FROM name  -- step: build on previous rows\n  WHERE stop_condition\n)\nSELECT * FROM name;', notes: ['The CTE refers to itself in the step.', 'The WHERE in the step ends the loop.'] },
        examples: [
          { title: 'Count from 1 to 5', sql: 'WITH RECURSIVE counter(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM counter WHERE n < 5\n)\nSELECT n FROM counter;', explain: ['The anchor produces one row: `n = 1`.', 'The step reads the latest row and returns `n + 1`, until `n` reaches 5.', 'At `n = 5` the WHERE is false, the step returns nothing and the loop ends.'] },
          { title: 'Everyone under Meera, at any depth', description: 'Direct reports and the reports of reports.', sql: 'WITH RECURSIVE under_meera(employee_id, first_name) AS (\n  SELECT employee_id, first_name\n  FROM employees\n  WHERE manager_id = 1\n  UNION ALL\n  SELECT e.employee_id, e.first_name\n  FROM employees e\n  JOIN under_meera u ON e.manager_id = u.employee_id\n)\nSELECT first_name FROM under_meera;', tables: ['employees'], explain: ['The anchor finds Meera\'s direct reports: Arjun and Priya.', 'The step finds employees whose manager is already in the result: Rohan reports to Arjun.', 'The loop stops when nobody new is found. Three people sit below Meera.'] },
          { title: 'Show the reporting path', sql: "WITH RECURSIVE org(employee_id, path, depth) AS (\n  SELECT employee_id, first_name, 0\n  FROM employees\n  WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.employee_id, o.path || ' > ' || e.first_name, o.depth + 1\n  FROM employees e\n  JOIN org o ON e.manager_id = o.employee_id\n)\nSELECT path, depth\nFROM org\nWHERE depth > 0\nORDER BY path;", explain: ['The anchor starts at every top-level person (depth 0).', 'Each pass appends the next name to the path and increases depth.', '`Meera > Arjun > Rohan` is the only chain with depth 2.'] },
          { title: 'A calendar with order counts', description: 'Generate every day in a range, even days with no orders.', sql: "WITH RECURSIVE days(d) AS (\n  SELECT '2024-03-01'\n  UNION ALL\n  SELECT date(d, '+1 day') FROM days WHERE d < '2024-03-10'\n)\nSELECT d AS day,\n       (SELECT COUNT(*) FROM orders o WHERE o.order_date = days.d) AS orders\nFROM days;", explain: ['The anchor is the first date. The step adds one day at a time.', 'The subquery counts orders per generated day.', 'A normal GROUP BY could not show empty days, because no rows exist for them. A generated calendar can.'] },
        ],
        mistakes: [
          { title: 'No stopping condition', wrong: 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n)\nSELECT * FROM n;', why: 'Nothing ever stops the recursion, so it keeps growing until the playground stops it.', fix: 'Add WHERE x < 100 (or a LIMIT in the outer query).' },
          { title: 'Using UNION instead of UNION ALL by habit', why: 'It works, but UNION removes duplicates on every pass, which costs time. Use UNION ALL unless you need that protection against cycles in your data.', fix: 'Prefer UNION ALL.' },
        ],
        tryIt: { prompt: 'Change the counter so it lists the first 10 square numbers (`n * n`). Hint: keep a separate column for `n`.', sql: 'WITH RECURSIVE counter(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM counter WHERE n < 10\n)\nSELECT n, n * n AS square FROM counter;' },
        exercises: ['ex-rec-numbers', 'ex-rec-chain-above-rohan', 'ex-rec-march-calendar'],
        related: ['recursive-cte'],
      },
    },
    {
      id: '14.4',
      title: 'Recap: CTEs & Advanced Subqueries',
      kind: 'recap',
      content: {
        intro: 'Named steps, row-by-row questions and loops: the tools that turn long queries into readable ones.',
        examples: [
          { title: 'A readable multi-step query', sql: "WITH order_value AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n)\nSELECT c.first_name, v.spent\nFROM order_value v\nJOIN customers c ON c.customer_id = v.customer_id\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = v.customer_id AND o.status = 'Shipped'\n)\nORDER BY v.spent DESC;", explain: ['A CTE computes spend; EXISTS filters to customers with a shipped order.', 'Each step does one job.'] },
        ],
        recap: {
          summary: [
            'A **CTE** (`WITH name AS (...)`) names a step; chain several with commas.',
            'A CTE lives for one statement only; it is not stored in the database.',
            'A **correlated subquery** uses a column of the outer row and runs once per row.',
            '`EXISTS` / `NOT EXISTS` test for related rows and are NULL-safe, unlike `NOT IN`.',
            'A **recursive CTE** has an anchor, a step joined with `UNION ALL`, and a stopping `WHERE`.',
            'Recursion generates sequences and walks hierarchies such as org charts.',
          ],
          syntaxRef: [
            { label: 'CTE', code: 'WITH step AS (\n  SELECT ...\n)\nSELECT * FROM step;' },
            { label: 'EXISTS', code: 'WHERE NOT EXISTS (\n  SELECT 1 FROM t2 WHERE t2.fk = t1.id\n)' },
            { label: 'Recursive', code: 'WITH RECURSIVE n(x) AS (\n  SELECT 1\n  UNION ALL\n  SELECT x + 1 FROM n WHERE x < 10\n)\nSELECT * FROM n;' },
          ],
          revision: [
            { q: 'What does "correlated" mean for a subquery?', a: 'It references a column of the outer query, so it is evaluated once per outer row.' },
            { q: 'Why is NOT EXISTS safer than NOT IN?', a: 'A single NULL in the NOT IN list makes the whole condition unknown and returns no rows; NOT EXISTS ignores NULLs.' },
            { q: 'What two parts must a recursive CTE have?', a: 'An anchor query and a recursive step, joined by UNION ALL, with a condition that eventually stops.' },
            { q: 'How long does a CTE exist?', a: 'Only for the single statement it belongs to.' },
          ],
        },
        tryIt: { prompt: 'Generate the 12 months of 2024 with a recursive CTE (`2024-01` to `2024-12`).', sql: "WITH RECURSIVE months(m) AS (\n  SELECT '2024-01-01'\n  UNION ALL\n  SELECT date(m, '+1 month') FROM months WHERE m < '2024-12-01'\n)\nSELECT strftime('%Y-%m', m) AS month FROM months;" },
        exercises: ['ex-recap-cte'],
        quizId: 'quiz-ch14',
      },
    },
  ],
};
