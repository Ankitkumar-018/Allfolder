import type { Chapter } from '../types';

export const chapter17: Chapter = {
  number: 32,
  label: '17',
  title: 'Capstone & Interview Prep',
  description: 'Put everything together: analyse a real shop like a data analyst, then solve the classic questions that come up in SQL interviews.',
  lessons: [
    {
      id: '17.1',
      title: 'Capstone: Shop Analytics',
      kind: 'lesson',
      content: {
        intro: 'You have learned every major tool. This capstone uses them the way a working analyst does: start with a business question, break it into small steps, build the query one layer at a time and check each layer before moving on.',
        objectives: ['Break a business question into checkable steps', 'Combine joins, CASE, CTEs and window functions in one query', 'Calculate month-over-month growth', 'Segment customers with CASE'],
        sections: [
          { heading: 'The analyst\'s method', body: ['1. **Restate** the question in one sentence with a number you can compute. 2. **Find** the tables and the join path. 3. **Build the smallest query** that returns the right rows. 4. **Add one layer** (a join, a filter, a group) and check the result again. 5. **Sanity-check** against a number you already know, like the total number of orders.', 'Never write the final query in one go. Layers are easier to debug than monoliths.'], callout: { kind: 'tip', text: 'Always decide up front what counts: do cancelled orders count as revenue? Writing the rule down (`status <> \'Cancelled\'`) prevents arguments later.' } },
          { heading: 'Three questions for the shop owner', body: ['**Growth**: how did revenue change from month to month? That needs a monthly total (GROUP BY with `strftime`) and the previous month beside it (`LAG`).', '**Segments**: who are our best customers? Total each customer\'s spend, then label them High, Medium or Low with `CASE`. Customers with no orders must still appear, so start from `customers` with a `LEFT JOIN`.', '**Winners**: which product earns the most in each category? Revenue per product, ranked inside each category.'] },
        ],
        syntax: { code: 'WITH monthly AS (\n  SELECT strftime(\'%Y-%m\', order_date) AS month, SUM(total_amount) AS revenue\n  FROM orders WHERE status <> \'Cancelled\' GROUP BY month\n)\nSELECT month, revenue,\n       LAG(revenue) OVER (ORDER BY month) AS previous\nFROM monthly;', notes: ['CTE for the aggregation, window function for the comparison.'] },
        examples: [
          { title: 'Step 1: monthly revenue', sql: "SELECT strftime('%Y-%m', order_date) AS month,\n       SUM(total_amount) AS revenue\nFROM orders\nWHERE status <> 'Cancelled'\nGROUP BY month\nORDER BY month;", tables: ['orders'], explain: ['Cancelled orders are excluded: they never earned money.', 'There are five months, from January (1424) to May (324).', 'Check: April is the biggest at 2225.'] },
          { title: 'Step 2: add month-over-month growth', sql: "WITH monthly AS (\n  SELECT strftime('%Y-%m', order_date) AS month,\n         SUM(total_amount) AS revenue\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY month\n)\nSELECT month,\n       revenue,\n       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))\n             / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct\nFROM monthly;", explain: ['The CTE is Step 1, unchanged: layering in action.', '`LAG(revenue)` reads the previous month\'s revenue on the same row.', 'The first month has no previous month, so growth is NULL.', 'April grew 373.4% over March, then May fell 85.4%.'] },
          { title: 'Step 3: segment every customer', sql: "SELECT c.first_name,\n       COALESCE(SUM(o.total_amount), 0) AS spend,\n       CASE\n         WHEN COALESCE(SUM(o.total_amount), 0) >= 500 THEN 'High'\n         WHEN COALESCE(SUM(o.total_amount), 0) >= 100 THEN 'Medium'\n         ELSE 'Low'\n       END AS segment\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id AND o.status <> 'Cancelled'\nGROUP BY c.customer_id\nORDER BY spend DESC;", explain: ['LEFT JOIN with the status filter in ON keeps customers who never ordered (see lesson 15.1).', 'COALESCE turns their NULL total into 0.', 'CASE labels: Aarav and Lucas are High, five customers are Medium and the rest Low.'] },
          { title: 'Step 4: best product in each category', sql: 'SELECT category, name, revenue\nFROM (\n  SELECT p.category, p.name,\n         SUM(oi.quantity * oi.unit_price) AS revenue,\n         ROW_NUMBER() OVER (\n           PARTITION BY p.category\n           ORDER BY SUM(oi.quantity * oi.unit_price) DESC\n         ) AS rn\n  FROM order_items oi\n  JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.product_id\n)\nWHERE rn = 1\nORDER BY revenue DESC;', explain: ['The inner query groups by product, then ranks products inside each category by revenue.', 'Window functions run after GROUP BY, so they can rank the grouped totals.', 'The outer query keeps rank 1: one winner per category.'] },
        ],
        mistakes: [
          { title: 'Counting cancelled orders as revenue', why: 'Totals look healthier than reality and every downstream number is wrong.', fix: "Decide the rule once and apply it: WHERE status <> 'Cancelled'." },
          { title: 'Starting from the wrong table', why: 'Starting from `orders` for a "all customers" report drops everyone with no orders.', fix: 'Start from the table whose rows you must keep, and LEFT JOIN the rest.' },
        ],
        tryIt: { prompt: 'Add a column to Step 3 that counts how many orders each customer placed. Which High customer has the most?', sql: "SELECT c.first_name,\n       COUNT(o.order_id) AS orders,\n       COALESCE(SUM(o.total_amount), 0) AS spend\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id AND o.status <> 'Cancelled'\nGROUP BY c.customer_id\nORDER BY spend DESC;" },
        exercises: ['ex-cap-growth', 'ex-cap-segments', 'ex-cap-category-winner'],
        quizId: 'quiz-ch17',
        related: ['window-functions'],
      },
    },
    {
      id: '17.2',
      title: 'Interview Questions',
      kind: 'lesson',
      content: {
        intro: 'SQL interviews repeat the same dozen ideas in different clothes. This lesson walks through the classics so that none of them surprises you: second-highest values, "who has no match", highest per group and gaps between events.',
        objectives: ['Find the Nth highest value two different ways', 'Find rows with no match using NOT EXISTS', 'Rank groups by an aggregate', 'Measure the gap between consecutive events'],
        sections: [
          { heading: 'How to approach a question in an interview', body: ['Say the question back in your own words. Name the tables and the key columns. Describe the plan in one sentence before typing: "I will group by department, sum salaries and take the largest." Then write the simplest query that works, and explain what happens with NULLs and ties.', 'Interviewers care more about your reasoning than about perfect syntax.'] },
          { heading: 'The classics', body: ['**Nth highest**: use `DISTINCT` + `ORDER BY ... DESC LIMIT 1 OFFSET N-1`, or `DENSE_RANK()`. Decide whether ties count as one rank.', '**No match**: `NOT EXISTS` (or a `LEFT JOIN ... WHERE right.id IS NULL`).', '**Highest per group**: aggregate, then take the top row, or rank inside groups.', '**Gap between events**: `LAG` on the date, then subtract with `julianday`.'] },
        ],
        syntax: { code: '-- Nth highest distinct value\nSELECT DISTINCT col FROM t ORDER BY col DESC LIMIT 1 OFFSET N-1;\n\n-- rows with no match\nSELECT ... FROM a WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.a_id = a.id);', notes: ['OFFSET skips rows; N-1 skips the ones above the Nth.'] },
        examples: [
          { title: 'Second-highest salary', sql: 'SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;', tables: ['employees'], explain: ['DISTINCT makes sure two people with the same salary count once.', 'ORDER BY ... DESC puts the biggest first; OFFSET 1 skips it.', 'The answer is 120000 (Meera earns 150000).'] },
          { title: 'Departments with no employees', sql: 'SELECT d.name\nFROM departments d\nWHERE NOT EXISTS (\n  SELECT 1 FROM employees e\n  WHERE e.department_id = d.department_id\n);', explain: ['NOT EXISTS keeps departments where the inner search finds nobody.', 'Research is the only one.'] },
          { title: 'Department with the largest payroll', sql: 'SELECT d.name, SUM(e.salary) AS payroll\nFROM departments d\nJOIN employees e ON e.department_id = d.department_id\nGROUP BY d.department_id\nORDER BY payroll DESC\nLIMIT 1;', explain: ['Join, group by department, sum the salaries.', 'ORDER BY payroll DESC with LIMIT 1 takes the top department: Engineering, 475000.'] },
          { title: 'Days between a customer\'s orders', sql: 'SELECT customer_id, order_id, order_date,\n       CAST(julianday(order_date) -\n            julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date))\n            AS INTEGER) AS days_since_previous\nFROM orders\nORDER BY customer_id, order_date;', explain: ['LAG inside PARTITION BY customer reads that customer\'s previous order date.', 'A customer\'s first order has no previous one, so the gap is NULL.', 'Customer 1 waited 37 days, then 74 days.'] },
        ],
        mistakes: [
          { title: 'Nth highest without DISTINCT', wrong: 'SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;', why: 'If the top salary is shared by two people, the second row is the same salary again, not the second-highest value.', fix: 'Add DISTINCT, or use DENSE_RANK().' },
          { title: 'Using MAX when you need the row', wrong: 'SELECT first_name, MAX(salary) FROM employees GROUP BY department_id;', why: 'It happens to work in SQLite for this shape, but it is not portable and can show the wrong name in other databases.', fix: 'Rank inside the group with ROW_NUMBER() and keep rank 1.' },
        ],
        tryIt: { prompt: 'Change OFFSET to find the **third**-highest distinct salary.', sql: 'SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;' },
        exercises: ['ex-int-second-salary', 'ex-int-empty-dept', 'ex-int-order-gaps'],
        related: ['limit'],
      },
    },
  ],
};
