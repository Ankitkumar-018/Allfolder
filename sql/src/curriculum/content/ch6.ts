import type { Chapter } from '../types';

export const chapter6: Chapter = {
  number: 6,
  title: 'Subquery',
  description: 'Put one query inside another to answer multi-step questions.',
  lessons: [
    {
      id: '6.1',
      title: 'Subquery',
      kind: 'lesson',
      content: {
        intro: 'A **subquery** is a `SELECT` written inside parentheses within another statement. It lets you answer questions that need two steps, such as "products priced above the average", where the average itself must first be calculated.',
        objectives: ['Write a scalar subquery in WHERE', 'Use IN and NOT IN with a subquery', 'Use a subquery in FROM and SELECT', 'Decide when a JOIN is a better choice'],
        sections: [
          { heading: 'Scalar subqueries', body: ['A subquery that returns **one value** (one row, one column) can be used wherever a value is expected: `WHERE price > (SELECT AVG(price) FROM products)`. The inner query runs first and its result is plugged into the outer one.'] },
          { heading: 'Lists, tables and columns', body: ['A subquery that returns a **column of values** works with `IN`: `WHERE customer_id IN (SELECT customer_id FROM orders)`.', 'A subquery in `FROM` acts as a temporary table (a *derived table*) and must have an alias in most databases. A subquery in `SELECT` can compute one value per row.'], callout: { kind: 'warning', text: 'NOT IN returns nothing if the subquery list contains a NULL. When NULLs are possible, use NOT EXISTS or filter them out with WHERE col IS NOT NULL.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM table_name\nWHERE column operator (SELECT ... FROM ... );' },
        examples: [
          { title: 'Above the average price', sql: 'SELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price;', tables: ['products'], explain: ['The inner query calculates the average price (196.32).', 'The outer query keeps products priced above that number.'] },
          { title: 'Customers who placed an order', sql: 'SELECT first_name, country\nFROM customers\nWHERE customer_id IN (SELECT customer_id FROM orders);', explain: ['The inner query returns the customer ids that appear in orders.', 'IN checks whether each customer id is in that list: 12 customers.'] },
          { title: 'Customers who never ordered', sql: 'SELECT first_name\nFROM customers\nWHERE customer_id NOT IN (SELECT customer_id FROM orders);', explain: ['NOT IN reverses the test.', 'Safe here because orders.customer_id is NOT NULL.'] },
          { title: 'Subquery in FROM', sql: 'SELECT AVG(order_count) AS avg_orders_per_customer\nFROM (\n  SELECT customer_id, COUNT(*) AS order_count\n  FROM orders\n  GROUP BY customer_id\n) AS per_customer;', explain: ['The inner query builds a temporary table of order counts.', 'The outer query averages that table.'] },
          { title: 'Subquery in SELECT', sql: 'SELECT name, price,\n       ROUND(price - (SELECT AVG(price) FROM products), 2) AS vs_average\nFROM products\nORDER BY vs_average DESC;', explain: ['The scalar subquery runs once and is reused for every row.', 'Positive numbers are above average.'] },
        ],
        mistakes: [
          { title: 'Subquery returns more than one value', wrong: 'WHERE price > (SELECT price FROM products)', why: 'SQLite silently uses the first row. Other databases raise an error. Either way the result is wrong.', fix: 'Use an aggregate (MAX, AVG) or IN / ANY semantics.' },
          { title: 'Missing parentheses', wrong: 'WHERE price > SELECT AVG(price) FROM products', why: 'Subqueries must be wrapped in parentheses.', fix: 'WHERE price > (SELECT AVG(price) FROM products)' },
        ],
        tryIt: { prompt: 'Find employees earning more than the average salary.', sql: 'SELECT first_name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);' },
        exercises: ['ex-above-avg-price', 'ex-customers-with-orders'],
        related: ['subquery'],
      },
    },
    {
      id: '6.2',
      title: 'Recap: SQL Subquery',
      kind: 'recap',
      content: {
        intro: 'Subqueries chain questions together. Remember: the inner query runs first and hands its answer to the outer query.',
        examples: [
          { title: 'Top spender by subquery', sql: "SELECT first_name, last_name\nFROM customers\nWHERE customer_id = (\n  SELECT customer_id\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n  ORDER BY SUM(total_amount) DESC\n  LIMIT 1\n);", explain: ['The inner query finds the customer with the highest non-cancelled total.', 'The outer query turns that id into a name.'] },
        ],
        recap: {
          summary: [
            'A subquery is a SELECT inside parentheses.',
            'Scalar subqueries return one value and work with `=`, `>`, `<`.',
            '`IN` / `NOT IN` compare against a list returned by a subquery.',
            'Subqueries can sit in WHERE, FROM (needs an alias) or SELECT.',
            'Beware `NOT IN` with NULLs; consider `NOT EXISTS`.',
          ],
          syntaxRef: [
            { label: 'Scalar', code: 'WHERE col > (SELECT AVG(col) FROM t)' },
            { label: 'List', code: 'WHERE id IN (SELECT t_id FROM other)' },
            { label: 'Derived table', code: 'FROM (SELECT ... ) AS alias' },
          ],
          revision: [
            { q: 'Which query runs first, inner or outer?', a: 'The inner subquery.' },
            { q: 'What must a scalar subquery return?', a: 'Exactly one row and one column.' },
            { q: 'Why alias a subquery in FROM?', a: 'It behaves like a table, so it needs a name.' },
          ],
        },
        tryIt: { prompt: 'Find products priced above the average of their own category (a correlated subquery).', sql: 'SELECT p.name, p.category, p.price\nFROM products p\nWHERE p.price > (\n  SELECT AVG(price) FROM products WHERE category = p.category\n);' },
        exercises: ['ex-recap-subquery'],
        quizId: 'quiz-ch6',
      },
    },
  ],
};
