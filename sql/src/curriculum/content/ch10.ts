import type { Chapter } from '../types';

export const chapter10: Chapter = {
  number: 10,
  title: 'SQL Window Functions',
  description: 'Calculate across related rows without collapsing them: running totals, rankings and comparisons with neighbouring rows.',
  lessons: [
    {
      id: '10.1',
      title: 'SQL Window Functions',
      kind: 'lesson',
      content: {
        intro: 'Aggregates with `GROUP BY` collapse rows. **Window functions** calculate over a set of related rows (the *window*) but **keep every row** in the result, so you can show an employee next to the department average, or each order next to the running total.',
        objectives: ['Explain how a window function differs from GROUP BY', 'Write an OVER clause', 'Use PARTITION BY and ORDER BY inside OVER', 'Know that SQLite supports window functions (3.25+)'],
        sections: [
          { heading: 'The OVER clause', body: ['Any aggregate becomes a window function when you add `OVER (...)`. `SUM(salary) OVER ()` puts the company total on every row. `PARTITION BY` splits rows into independent windows (like GROUP BY but without collapsing). `ORDER BY` inside OVER defines row order within the window.'] },
          { heading: 'Where you can use them', body: ['Window functions are allowed in `SELECT` and `ORDER BY` only. To filter on their result, wrap the query in a subquery or CTE and filter outside.'], callout: { kind: 'tip', text: 'Think: GROUP BY = "one row per group". Window function = "every row, plus a number computed from its group".' } },
        ],
        syntax: { code: 'function(...) OVER (\n  [PARTITION BY column]\n  [ORDER BY column]\n  [frame]\n)' },
        examples: [
          { title: 'GROUP BY versus window', sql: 'SELECT department_id, ROUND(AVG(salary)) AS avg_salary\nFROM employees\nGROUP BY department_id;', tables: ['employees'], explain: ['GROUP BY returns one row per department: the individual employees are gone.'] },
          { title: 'Same average, rows kept', sql: 'SELECT first_name, department_id, salary,\n       ROUND(AVG(salary) OVER (PARTITION BY department_id)) AS dept_avg\nFROM employees\nORDER BY department_id, salary DESC;', explain: ['Every employee is still listed.', 'dept_avg shows the average for that employee\'s department beside each row.'] },
          { title: 'Whole-table window', sql: 'SELECT first_name, salary,\n       SUM(salary) OVER () AS total_payroll,\n       ROUND(100.0 * salary / SUM(salary) OVER (), 1) AS pct_of_payroll\nFROM employees\nORDER BY salary DESC;', explain: ['OVER () means one window containing all rows.', 'Each salary is compared with the total.'] },
        ],
        mistakes: [
          { title: 'Window function in WHERE', wrong: 'WHERE RANK() OVER (ORDER BY salary DESC) = 1', why: 'WHERE is evaluated before window functions exist.', fix: 'Compute the rank in a subquery and filter in the outer query.' },
        ],
        tryIt: { prompt: 'Show each product with the average price of its category.', sql: 'SELECT name, category, price,\n       ROUND(AVG(price) OVER (PARTITION BY category), 2) AS category_avg\nFROM products\nORDER BY category, price;' },
        exercises: ['ex-window-payroll'],
        related: ['window-functions', 'over'],
      },
    },
    {
      id: '10.2',
      title: 'Aggregate Window Functions',
      kind: 'lesson',
      content: {
        intro: 'SUM, AVG, COUNT, MIN and MAX all work as window functions. With an `ORDER BY` inside `OVER` they produce **running** (cumulative) values.',
        objectives: ['Compute per-partition aggregates beside each row', 'Build running totals and moving averages', 'Understand the default frame'],
        sections: [
          { heading: 'Running totals', body: ['`SUM(x) OVER (ORDER BY d)` adds up everything from the first row to the current row. This is the default frame: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.'] },
          { heading: 'Moving windows', body: ['Specify a frame to limit the window: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` averages the current row and the two before it (a 3-row moving average).'], callout: { kind: 'warning', text: 'If the ORDER BY column has ties, rows with equal values share the same running total under the default RANGE frame. Add a unique tie-breaker such as order_id.' } },
        ],
        syntax: { code: 'SUM(col) OVER (PARTITION BY p ORDER BY o)\nAVG(col) OVER (ORDER BY o ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' },
        examples: [
          { title: 'Running total of orders', sql: 'SELECT order_id, order_date, total_amount,\n       SUM(total_amount) OVER (ORDER BY order_date) AS running_total\nFROM orders\nORDER BY order_date;', tables: ['orders'], explain: ['Orders are ordered by date.', 'Each row\'s running_total is the sum of every order up to and including that date.'] },
          { title: 'Running total per customer', sql: 'SELECT customer_id, order_id, total_amount,\n       SUM(total_amount) OVER (\n         PARTITION BY customer_id ORDER BY order_date\n       ) AS customer_running_total\nFROM orders\nORDER BY customer_id, order_date;', explain: ['PARTITION BY restarts the total for each customer.'] },
          { title: 'Moving average', sql: 'SELECT order_id, total_amount,\n       ROUND(AVG(total_amount) OVER (\n         ORDER BY order_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS moving_avg_3\nFROM orders\nORDER BY order_date;', explain: ['The frame covers the current row and the 2 rows before it.', 'The first rows average fewer values because fewer rows exist.'] },
          { title: 'Share of department payroll', sql: 'SELECT first_name, department_id, salary,\n       ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY department_id), 1) AS pct_of_dept\nFROM employees\nWHERE department_id IS NOT NULL\nORDER BY department_id, salary DESC;', explain: ['The window total is computed per department.', 'Dividing gives each employee\'s percentage.'] },
        ],
        mistakes: [
          { title: 'Forgetting ORDER BY for a running total', wrong: 'SUM(total_amount) OVER ()', why: 'Without ORDER BY the window is the whole table, so every row shows the grand total.', fix: 'SUM(total_amount) OVER (ORDER BY order_date)' },
        ],
        tryIt: { prompt: 'Add a running count of orders next to each order.', sql: 'SELECT order_id, order_date,\n       COUNT(*) OVER (ORDER BY order_date) AS orders_so_far\nFROM orders\nORDER BY order_date;' },
        exercises: ['ex-window-dept-avg', 'ex-running-total'],
        related: ['window-aggregates'],
      },
    },
    {
      id: '10.3',
      title: 'Ranking Window Functions',
      kind: 'lesson',
      content: {
        intro: 'Ranking functions number rows inside a window: `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`, `NTILE(n)`. They differ in how they treat **ties**.',
        objectives: ['Use ROW_NUMBER, RANK, DENSE_RANK and NTILE', 'Explain how ties are handled by each', 'Pick the top row per group'],
        sections: [
          { heading: 'Three ways to number', body: ['`ROW_NUMBER()` gives unique numbers 1, 2, 3, 4 even for ties. `RANK()` gives ties the same number and skips ahead: 1, 2, 2, 4. `DENSE_RANK()` gives ties the same number and does not skip: 1, 2, 2, 3.', '`NTILE(4)` splits the ordered rows into 4 buckets (quartiles).'] },
          { heading: 'Top-N per group', body: ['A classic pattern: number rows with `ROW_NUMBER() OVER (PARTITION BY group ORDER BY metric DESC)` in a subquery, then keep `rn = 1` (or `rn <= 3`) in the outer query.'] },
        ],
        syntax: { code: 'ROW_NUMBER() OVER (ORDER BY col)\nRANK() OVER (PARTITION BY p ORDER BY col DESC)\nDENSE_RANK() OVER (...)\nNTILE(n) OVER (...)' },
        examples: [
          { title: 'Three ranking functions compared', sql: 'SELECT first_name, salary,\n       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,\n       RANK()       OVER (ORDER BY salary DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk\nFROM employees\nORDER BY salary DESC;', tables: ['employees'], explain: ['Vikram and Neha both earn 70000.', 'ROW_NUMBER separates them; RANK and DENSE_RANK give them the same value.', 'After the tie, RANK jumps (13) while DENSE_RANK continues (12).'] },
          { title: 'Top earner per department', sql: 'SELECT first_name, department_id, salary\nFROM (\n  SELECT first_name, department_id, salary,\n         ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rn\n  FROM employees\n)\nWHERE rn = 1;', explain: ['The inner query numbers employees inside each department.', 'The outer WHERE keeps the first (highest paid) of each.'] },
          { title: 'Quartiles', sql: 'SELECT name, price,\n       NTILE(4) OVER (ORDER BY price) AS price_quartile\nFROM products\nORDER BY price;', explain: ['Products are divided into 4 groups by price.', 'Quartile 1 is the cheapest quarter.'] },
        ],
        mistakes: [
          { title: 'Using RANK for "exactly top 3 rows"', why: 'With ties RANK can return more than 3 rows with rank <= 3.', fix: 'Use ROW_NUMBER when you need exactly N rows.' },
        ],
        tryIt: { prompt: 'Rank products by price within each category.', sql: 'SELECT name, category, price,\n       RANK() OVER (PARTITION BY category ORDER BY price DESC) AS rank_in_category\nFROM products\nORDER BY category, rank_in_category;' },
        exercises: ['ex-rank-salary', 'ex-top-earner-per-dept'],
        related: ['ranking'],
      },
    },
    {
      id: '10.4',
      title: 'Analytic Window Functions',
      kind: 'lesson',
      content: {
        intro: 'Analytic (value) functions let a row look at **other rows**: `LAG()` the previous one, `LEAD()` the next one, `FIRST_VALUE()` and `LAST_VALUE()` the ends of the window. They make period-over-period comparisons simple.',
        objectives: ['Compare a row to the previous or next row with LAG / LEAD', 'Provide default values for missing neighbours', 'Use FIRST_VALUE and LAST_VALUE'],
        sections: [
          { heading: 'LAG and LEAD', body: ['`LAG(col)` returns the value from the previous row in window order; `LEAD(col)` the next. A second argument sets the offset (`LAG(col, 2)`) and a third supplies a default instead of NULL: `LAG(col, 1, 0)`.'] },
          { heading: 'FIRST_VALUE and LAST_VALUE', body: ['`FIRST_VALUE(col)` returns the first row\'s value in the window. `LAST_VALUE` needs an explicit frame (`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`) or it returns the current row.'], callout: { kind: 'warning', text: 'LAST_VALUE with the default frame returns the current row, which surprises almost everybody. Always specify the frame.' } },
        ],
        syntax: { code: 'LAG(col [, offset [, default]]) OVER (ORDER BY ...)\nLEAD(col [, offset [, default]]) OVER (ORDER BY ...)\nFIRST_VALUE(col) OVER (...)' },
        examples: [
          { title: 'Change from the previous order', sql: 'SELECT order_id, order_date, total_amount,\n       LAG(total_amount) OVER (ORDER BY order_date) AS previous_total,\n       total_amount - LAG(total_amount) OVER (ORDER BY order_date) AS change\nFROM orders\nORDER BY order_date;', tables: ['orders'], explain: ['LAG looks one row back in date order.', 'The first order has no previous row, so previous_total is NULL.'] },
          { title: 'LEAD with a default', sql: 'SELECT order_id, order_date,\n       LEAD(order_date, 1, \'none\') OVER (ORDER BY order_date) AS next_order_date\nFROM orders\nORDER BY order_date;', explain: ['LEAD looks forward; the third argument replaces NULL for the last row.'] },
          { title: 'Compare with the top salary', sql: 'SELECT first_name, department_id, salary,\n       FIRST_VALUE(first_name) OVER (\n         PARTITION BY department_id ORDER BY salary DESC\n       ) AS top_earner\nFROM employees\nWHERE department_id IS NOT NULL\nORDER BY department_id, salary DESC;', explain: ['Inside each department rows are sorted by salary.', 'FIRST_VALUE returns the name of the highest earner for every row.'] },
        ],
        mistakes: [
          { title: 'LAG without ORDER BY', wrong: 'LAG(total_amount) OVER ()', why: '"Previous row" is meaningless without an order.', fix: 'LAG(total_amount) OVER (ORDER BY order_date)' },
        ],
        tryIt: { prompt: 'Show each employee\'s salary difference from the next higher-paid employee in the same department.', sql: 'SELECT first_name, department_id, salary,\n       LAG(salary) OVER (PARTITION BY department_id ORDER BY salary) - salary AS gap_to_next\nFROM employees\nWHERE department_id IS NOT NULL\nORDER BY department_id, salary;' },
        exercises: ['ex-lag-orders'],
        related: ['lag-lead'],
      },
    },
    {
      id: '10.5',
      title: 'Recap: SQL Window Functions',
      kind: 'recap',
      content: {
        intro: 'Window functions add context to every row without losing detail.',
        examples: [
          { title: 'Everything in one query', sql: 'SELECT first_name, department_id, salary,\n       RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank,\n       ROUND(AVG(salary) OVER (PARTITION BY department_id)) AS dept_avg,\n       salary - LAG(salary) OVER (PARTITION BY department_id ORDER BY salary DESC) AS vs_higher_paid\nFROM employees\nWHERE department_id IS NOT NULL\nORDER BY department_id, dept_rank;', explain: ['PARTITION BY creates a window per department.', 'RANK, AVG and LAG each look at that window in different ways.'] },
        ],
        recap: {
          summary: [
            'A window function computes over related rows but keeps every row.',
            '`OVER (PARTITION BY ... ORDER BY ...)` defines the window.',
            'Aggregate windows: SUM, AVG, COUNT, MIN, MAX; with ORDER BY they run cumulatively.',
            'Ranking: ROW_NUMBER (unique), RANK (gaps after ties), DENSE_RANK (no gaps), NTILE(n).',
            'Analytic: LAG, LEAD, FIRST_VALUE, LAST_VALUE.',
            'Filter on window results by using a subquery.',
          ],
          syntaxRef: [
            { label: 'Aggregate', code: 'SUM(x) OVER (PARTITION BY p ORDER BY o)' },
            { label: 'Ranking', code: 'RANK() OVER (ORDER BY x DESC)' },
            { label: 'Analytic', code: 'LAG(x) OVER (ORDER BY o)' },
          ],
          revision: [
            { q: 'How is a window function different from GROUP BY?', a: 'It keeps all rows instead of collapsing them.' },
            { q: 'Which ranking function never skips numbers after ties?', a: 'DENSE_RANK.' },
            { q: 'How do you filter on a ranking?', a: 'Compute it in a subquery, filter outside.' },
          ],
        },
        tryIt: { prompt: 'Rank customers by total spent.', sql: "SELECT first_name, spent,\n       RANK() OVER (ORDER BY spent DESC) AS spend_rank\nFROM (\n  SELECT c.first_name, SUM(o.total_amount) AS spent\n  FROM customers c JOIN orders o ON o.customer_id = c.customer_id\n  WHERE o.status <> 'Cancelled'\n  GROUP BY c.customer_id\n);" },
        exercises: ['ex-recap-window'],
        quizId: 'quiz-ch10',
      },
    },
  ],
};
