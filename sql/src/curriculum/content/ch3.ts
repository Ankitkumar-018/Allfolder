import type { Chapter } from '../types';

export const chapter3: Chapter = {
  number: 3,
  title: 'SQL Aggregate Functions',
  description: 'Summarise many rows into a single value: counts, totals, averages, minimums and maximums.',
  lessons: [
    {
      id: '3.1',
      title: 'SQL Aggregate Functions',
      kind: 'lesson',
      content: {
        intro: 'An **aggregate function** takes many rows and returns **one value**: how many products exist, what the total sales are, what the highest salary is. They turn raw data into answers.',
        objectives: ['Explain what an aggregate function does', 'Name the five core aggregates: COUNT, SUM, AVG, MIN, MAX', 'Know how aggregates treat NULL', 'Combine WHERE with aggregates'],
        sections: [
          { heading: 'Many rows in, one row out', body: ['A normal SELECT returns one result row per table row. A query that uses an aggregate (without GROUP BY) collapses the matching rows into a **single** row.', '`WHERE` runs **first**, so `SELECT COUNT(*) FROM orders WHERE status = \'Cancelled\'` counts only cancelled orders.'] },
          { heading: 'NULL handling', body: ['Aggregates **ignore NULL** values, except `COUNT(*)`, which counts rows. For example `COUNT(manager_id)` skips employees without a manager.'], callout: { kind: 'warning', text: 'Do not mix an aggregate and a plain column in the same SELECT (without GROUP BY). SQLite lets it run but returns an arbitrary row for the plain column, which is a common source of wrong answers.' } },
        ],
        syntax: { code: 'SELECT AGGREGATE_FUNCTION(column)\nFROM table_name\n[WHERE condition];', notes: ['COUNT, SUM, AVG, MIN and MAX are covered in the next lessons.'] },
        examples: [
          { title: 'Many numbers, one answer', sql: 'SELECT COUNT(*) AS product_count,\n       SUM(quantity) AS units_in_stock\nFROM products;', tables: ['products'], explain: ['COUNT(*) counts rows: 14 products.', 'SUM(quantity) adds the quantity of every product.', 'The result has one row with two summary columns.'] },
          { title: 'Aggregate after a filter', sql: "SELECT COUNT(*) AS cancelled_orders\nFROM orders\nWHERE status = 'Cancelled';", explain: ['WHERE removes every non-cancelled order first.', 'COUNT(*) then counts what is left: 2.'] },
        ],
        mistakes: [
          { title: 'Aggregate in WHERE', wrong: 'SELECT * FROM products WHERE price > AVG(price);', why: 'WHERE runs before aggregation so AVG is not available there. SQLite reports "misuse of aggregate function".', fix: 'Use a subquery: WHERE price > (SELECT AVG(price) FROM products)' },
        ],
        tryIt: { prompt: 'Count the employees, then try COUNT(department_id) and compare.', sql: 'SELECT COUNT(*), COUNT(department_id)\nFROM employees;' },
        exercises: ['ex-count-products'],
        related: ['aggregates', 'count'],
      },
    },
    {
      id: '3.2',
      title: 'MIN() and MAX()',
      kind: 'lesson',
      content: {
        intro: '`MIN()` returns the smallest value in a column and `MAX()` the largest. They work on numbers, text (alphabetical order) and dates (earliest / latest).',
        objectives: ['Find the smallest and largest values', 'Use MIN and MAX on numbers, text and dates', 'Find the whole row that holds the maximum'],
        sections: [
          { heading: 'Beyond numbers', body: ['On text, MIN is the first alphabetically and MAX the last. On ISO dates, MIN is the earliest and MAX is the most recent.'] },
          { heading: 'Getting the row, not just the value', body: ['`SELECT name, MAX(price)` happens to return the matching name in SQLite, but that behaviour is a SQLite extension and not portable. The reliable pattern is a subquery or `ORDER BY ... LIMIT 1`.'] },
        ],
        syntax: { code: 'SELECT MIN(column), MAX(column)\nFROM table_name\n[WHERE condition];' },
        examples: [
          { title: 'Price range', sql: 'SELECT MIN(price) AS cheapest,\n       MAX(price) AS most_expensive\nFROM products;', tables: ['products'], explain: ['Both functions scan the whole price column.', 'Result: 6.5 and 1200.'] },
          { title: 'Dates', sql: 'SELECT MIN(order_date) AS first_order,\n       MAX(order_date) AS latest_order\nFROM orders;', explain: ['ISO dates sort chronologically.', 'MIN is the earliest order date and MAX the latest.'] },
          { title: 'Which product is the most expensive?', sql: 'SELECT name, price\nFROM products\nWHERE price = (SELECT MAX(price) FROM products);', explain: ['The subquery finds the highest price.', 'The outer query returns the row(s) with that price.'] },
        ],
        mistakes: [
          { title: 'Expecting the name of the maximum automatically', wrong: 'SELECT name, MAX(price) FROM products GROUP BY category;', why: 'Works in SQLite only for single MIN/MAX, and is not portable.', fix: 'Use a subquery like the example above.' },
        ],
        tryIt: { prompt: 'Find the lowest and highest salary in the Sales department (id 2).', sql: 'SELECT MIN(salary), MAX(salary)\nFROM employees\nWHERE department_id = 2;' },
        exercises: ['ex-min-max-price'],
        related: ['min-max'],
      },
    },
    {
      id: '3.3',
      title: 'COUNT()',
      kind: 'lesson',
      content: {
        intro: '`COUNT()` answers "how many?". It has three forms and each behaves differently around NULL and duplicates.',
        objectives: ['Use COUNT(*), COUNT(column) and COUNT(DISTINCT column)', 'Explain how each form treats NULL', 'Count rows that meet a condition'],
        sections: [
          { heading: 'Three forms', body: ['`COUNT(*)` counts every row. `COUNT(column)` counts rows where that column is **not NULL**. `COUNT(DISTINCT column)` counts the **different** non-NULL values.'] },
          { heading: 'Counting with conditions', body: ['Put the condition in `WHERE`. To count several groups in one pass, use `COUNT(CASE WHEN ... THEN 1 END)` because CASE returns NULL for rows that do not match and COUNT skips NULL.'] },
        ],
        syntax: { code: 'COUNT(*)\nCOUNT(column)\nCOUNT(DISTINCT column)' },
        examples: [
          { title: 'Three counts side by side', sql: 'SELECT COUNT(*) AS all_employees,\n       COUNT(manager_id) AS with_manager,\n       COUNT(DISTINCT department_id) AS departments_used\nFROM employees;', tables: ['employees'], explain: ['15 employees exist.', 'Five have no manager, so COUNT(manager_id) is 10.', 'Employees spread over 5 different departments (one has none).'] },
          { title: 'Count with a condition', sql: "SELECT COUNT(*) AS shipped_or_delivered\nFROM orders\nWHERE status IN ('Shipped', 'Delivered');", explain: ['WHERE keeps the 12 matching orders.', 'COUNT(*) counts them.'] },
          { title: 'Conditional counts in one query', sql: "SELECT COUNT(*) AS total,\n       COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) AS cancelled\nFROM orders;", explain: ['CASE returns 1 only for cancelled orders, otherwise NULL.', 'COUNT skips the NULLs, so it counts just the cancelled rows.'] },
        ],
        mistakes: [
          { title: 'COUNT(column) when you wanted all rows', wrong: 'SELECT COUNT(manager_id) FROM employees;', why: 'NULL managers are skipped, so you get 10, not 15.', fix: 'SELECT COUNT(*) FROM employees;' },
        ],
        tryIt: { prompt: 'How many distinct customers have placed orders?', sql: 'SELECT COUNT(DISTINCT customer_id) AS customers_with_orders\nFROM orders;' },
        exercises: ['ex-count-orders', 'ex-count-countries'],
        related: ['count'],
      },
    },
    {
      id: '3.4',
      title: 'SUM() and AVG()',
      kind: 'lesson',
      content: {
        intro: '`SUM()` adds numbers together and `AVG()` calculates their mean. Both ignore NULLs and work only on numeric columns.',
        objectives: ['Total a column with SUM', 'Average a column with AVG', 'Round results for display', 'Sum a calculated expression'],
        sections: [
          { heading: 'SUM and AVG', body: ['`SUM(total_amount)` is total sales. `AVG(salary)` is the mean salary. If every value is NULL, SUM returns NULL (not 0): wrap it in `COALESCE(SUM(x), 0)`.'] },
          { heading: 'Rounding and expressions', body: ['`ROUND(value, 2)` keeps two decimals. You can aggregate expressions: `SUM(quantity * unit_price)` is total revenue from line items.'] },
        ],
        syntax: { code: 'SELECT SUM(column), AVG(column)\nFROM table_name\n[WHERE condition];' },
        examples: [
          { title: 'Sales totals', sql: "SELECT SUM(total_amount) AS revenue,\n       ROUND(AVG(total_amount), 2) AS avg_order\nFROM orders\nWHERE status <> 'Cancelled';", tables: ['orders'], explain: ['Cancelled orders are removed first.', 'SUM and AVG work on the remaining 14 orders.', 'ROUND shows the average with two decimals.'] },
          { title: 'Total value of stock', sql: 'SELECT SUM(price * quantity) AS inventory_value\nFROM products;', explain: ['price * quantity is calculated for every row.', 'SUM adds all the row values.'] },
          { title: 'Payroll by department', sql: 'SELECT SUM(salary) AS payroll, ROUND(AVG(salary)) AS avg_salary\nFROM employees\nWHERE department_id = 1;', explain: ['Only Engineering employees (department 1) are included.'] },
        ],
        mistakes: [
          { title: 'Integer division surprises', wrong: 'SELECT SUM(salary) / COUNT(*) FROM employees;', why: 'Both values are integers, so SQLite performs integer division and drops the decimals.', fix: 'Use AVG(salary), or multiply by 1.0 first.' },
          { title: 'Averaging text', wrong: 'SELECT AVG(first_name) FROM employees;', why: 'Text is converted to 0, giving a meaningless 0.', fix: 'Only average numeric columns.' },
        ],
        tryIt: { prompt: 'Calculate the total number of units sold across all order lines.', sql: 'SELECT SUM(quantity) AS units_sold\nFROM order_items;' },
        exercises: ['ex-price-stats', 'ex-sum-inventory'],
        related: ['sum-avg'],
      },
    },
    {
      id: '3.5',
      title: 'Recap: SQL Aggregate Functions',
      kind: 'recap',
      content: {
        intro: 'Aggregates summarise data. Here is everything from the chapter in one place.',
        examples: [
          { title: 'One dashboard query', sql: "SELECT COUNT(*) AS orders,\n       SUM(total_amount) AS revenue,\n       ROUND(AVG(total_amount), 2) AS avg_order,\n       MIN(total_amount) AS smallest,\n       MAX(total_amount) AS largest\nFROM orders\nWHERE status <> 'Cancelled';", tables: ['orders'], explain: ['Five different aggregates summarise the same set of rows.', 'The WHERE clause is applied before any aggregate.'] },
        ],
        recap: {
          summary: [
            'Aggregates collapse many rows into one value.',
            '`COUNT(*)` counts rows; `COUNT(col)` skips NULLs; `COUNT(DISTINCT col)` counts different values.',
            '`SUM` and `AVG` work on numbers and ignore NULL.',
            '`MIN` and `MAX` work on numbers, text and dates.',
            '`WHERE` filters before aggregating; aggregates cannot appear in `WHERE`.',
          ],
          syntaxRef: [
            { label: 'Count', code: 'SELECT COUNT(*), COUNT(col), COUNT(DISTINCT col) FROM t;' },
            { label: 'Totals', code: 'SELECT SUM(col), AVG(col), ROUND(AVG(col), 2) FROM t;' },
            { label: 'Extremes', code: 'SELECT MIN(col), MAX(col) FROM t WHERE ...;' },
          ],
          revision: [
            { q: 'Which count includes rows where the column is NULL?', a: 'COUNT(*).' },
            { q: 'Why is `WHERE price > AVG(price)` invalid?', a: 'WHERE runs before aggregation; use a subquery.' },
            { q: 'What does SUM return if every value is NULL?', a: 'NULL.' },
            { q: 'How do you count different countries?', a: 'COUNT(DISTINCT country).' },
          ],
        },
        tryIt: { prompt: 'Summarise the employees table: head-count, payroll and salary range.', sql: 'SELECT COUNT(*) AS headcount,\n       SUM(salary) AS payroll,\n       MIN(salary) AS lowest,\n       MAX(salary) AS highest\nFROM employees;' },
        exercises: ['ex-avg-salary-eng'],
        quizId: 'quiz-ch3',
      },
    },
  ],
};
