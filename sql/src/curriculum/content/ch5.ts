import type { Chapter } from '../types';

export const chapter5: Chapter = {
  number: 5,
  title: 'SQL JOINs',
  description: 'Combine rows from related tables: INNER, LEFT, RIGHT and FULL joins.',
  lessons: [
    {
      id: '5.1',
      title: 'SQL JOINs',
      kind: 'lesson',
      content: {
        intro: 'Good databases split information across tables so nothing is stored twice: customers live in one table and their orders in another. A **JOIN** puts related rows back together at query time.',
        objectives: ['Explain why data is split across tables', 'Identify primary key and foreign key columns', 'Write a basic join with ON', 'Use table aliases'],
        sections: [
          { heading: 'Keys connect tables', body: ['Each customer has a unique `customer_id` (the **primary key**). Each order stores the `customer_id` of the customer who placed it (a **foreign key**). A join matches rows whose key values are equal.'] },
          { heading: 'The ON clause and aliases', body: ['`ON a.key = b.key` states how rows pair up. Short **aliases** (`customers c`) keep queries readable. When a column name exists in both tables, prefix it: `c.customer_id`.'], callout: { kind: 'note', text: 'There are four join types. INNER keeps matches only; LEFT keeps every left row; RIGHT keeps every right row; FULL keeps everything. The next lessons cover each.' } },
        ],
        syntax: { code: 'SELECT a.column, b.column\nFROM table_a a\nJOIN table_b b ON a.key = b.key;' },
        examples: [
          { title: 'Customers with their orders', sql: 'SELECT c.first_name, o.order_id, o.order_date\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nORDER BY o.order_id;', tables: ['customers', 'orders'], explain: ['For each order, SQL finds the customer whose id matches.', 'The result has columns from both tables.', 'Aarav appears three times because he has three orders.'] },
          { title: 'Line items with product names', sql: 'SELECT oi.order_id, p.name, oi.quantity\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nWHERE oi.order_id <= 3;', explain: ['order_items only stores product_id.', 'The join looks up the readable name in products.'] },
        ],
        mistakes: [
          { title: 'Ambiguous column', wrong: 'SELECT customer_id FROM customers c JOIN orders o ON o.customer_id = c.customer_id;', why: 'Both tables have customer_id, so SQLite reports "ambiguous column name".', fix: 'SELECT c.customer_id ...' },
          { title: 'Forgetting ON', wrong: 'SELECT * FROM customers JOIN orders;', why: 'Without a condition every customer pairs with every order (16 × 16 = 256 rows).', fix: 'Always add ON.' },
        ],
        tryIt: { prompt: 'Show each order with the customer city.', sql: 'SELECT o.order_id, c.city, o.total_amount\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;' },
        exercises: ['ex-join-order-1'],
        related: ['joins'],
      },
    },
    {
      id: '5.2',
      title: 'INNER JOIN',
      kind: 'lesson',
      content: {
        intro: '`INNER JOIN` (or just `JOIN`) returns only the rows that have a **match in both tables**. Rows without a partner are left out.',
        objectives: ['Write INNER JOIN queries', 'Join three or more tables', 'Filter and aggregate joined data'],
        sections: [
          { heading: 'Only the matches', body: ['If a customer has no orders, they disappear from an INNER JOIN with orders. Likewise an order whose customer does not exist would vanish (foreign keys normally prevent that).'] },
          { heading: 'Chaining joins', body: ['Add one `JOIN` per extra table. To find which products each customer bought you walk customers → orders → order_items → products, matching keys at each step.'] },
        ],
        syntax: { code: 'SELECT columns\nFROM table_a\nINNER JOIN table_b ON table_a.key = table_b.key;' },
        examples: [
          { title: 'Customers and their orders', sql: 'SELECT c.first_name, o.order_id, o.total_amount\nFROM customers c\nINNER JOIN orders o ON c.customer_id = o.customer_id\nORDER BY c.first_name, o.order_id;', tables: ['customers', 'orders'], explain: ['Only customers that have at least one order appear.', 'Chloe, Isabella, Zara and Mia (no orders) are missing.'] },
          { title: 'Four-table join', sql: 'SELECT c.first_name, o.order_id, p.name, oi.quantity\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.status = \'Delivered\'\nORDER BY o.order_id;', explain: ['Each JOIN adds one table.', 'WHERE filters the combined rows.'] },
          { title: 'Join + aggregate', sql: 'SELECT c.first_name, COUNT(*) AS orders, SUM(o.total_amount) AS spent\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id\nORDER BY spent DESC;', explain: ['After joining, GROUP BY works on the combined rows.', 'Aarav is the top customer.'] },
        ],
        mistakes: [
          { title: 'Joining on the wrong columns', wrong: 'ON c.customer_id = o.order_id', why: 'It matches unrelated numbers and returns misleading rows.', fix: 'Join foreign key to the primary key it references.' },
        ],
        tryIt: { prompt: 'Which employees work in the Mumbai office? Join employees and departments.', sql: "SELECT e.first_name, d.name AS department, d.location\nFROM employees e\nINNER JOIN departments d ON d.department_id = e.department_id\nWHERE d.location = 'Mumbai';" },
        exercises: ['ex-join-customers-orders', 'ex-join-four-tables'],
        related: ['inner-join'],
      },
    },
    {
      id: '5.3',
      title: 'LEFT JOIN',
      kind: 'lesson',
      content: {
        intro: '`LEFT JOIN` keeps **every row from the left table**, even when there is no match on the right. Missing right-side values become `NULL`.',
        objectives: ['Keep unmatched rows with LEFT JOIN', 'Find rows with no match using IS NULL', 'Count related rows including zero'],
        sections: [
          { heading: 'Keeping the left side', body: ['In `customers LEFT JOIN orders` all 16 customers appear. Customers with orders appear once per order; customers without orders appear once with NULL order columns.'] },
          { heading: 'Anti-join pattern', body: ['LEFT JOIN plus `WHERE right.key IS NULL` finds left rows that have **no** match: customers who never ordered, departments with no employees.'], callout: { kind: 'tip', text: 'Put conditions on the right table in the ON clause (not WHERE) if you still want to keep unmatched left rows.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM left_table\nLEFT JOIN right_table ON left_table.key = right_table.key;' },
        examples: [
          { title: 'All customers, with or without orders', sql: 'SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nORDER BY c.customer_id;', tables: ['customers', 'orders'], explain: ['Customers like Chloe have NULL in order_id.', 'Every customer is present at least once.'] },
          { title: 'Customers who never ordered', sql: 'SELECT c.first_name, c.last_name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;', explain: ['Unmatched customers have NULL in every orders column.', 'WHERE o.order_id IS NULL keeps only those: 4 customers.'] },
          { title: 'Counting zero', sql: 'SELECT c.first_name, COUNT(o.order_id) AS orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id\nORDER BY orders, c.first_name;', explain: ['COUNT(o.order_id) ignores NULL, giving 0 for customers without orders.', 'COUNT(*) would wrongly report 1.'] },
        ],
        mistakes: [
          { title: 'Filtering the right table in WHERE', wrong: "LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.status = 'Delivered'", why: 'NULL rows fail the WHERE test, silently turning the LEFT JOIN into an INNER JOIN.', fix: "Move the test into ON: ... AND o.status = 'Delivered'" },
        ],
        tryIt: { prompt: 'Which departments have no employees?', sql: 'SELECT d.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id\nWHERE e.employee_id IS NULL;' },
        exercises: ['ex-left-no-orders'],
        related: ['left-join'],
      },
    },
    {
      id: '5.4',
      title: 'RIGHT JOIN',
      kind: 'lesson',
      content: {
        intro: '`RIGHT JOIN` is the mirror image of LEFT JOIN: it keeps **every row from the right table**. Most people simply swap the table order and use LEFT JOIN, but RIGHT JOIN exists and reads naturally in some queries.',
        objectives: ['Write RIGHT JOIN queries', 'Rewrite a RIGHT JOIN as a LEFT JOIN', 'Know SQLite version support'],
        sections: [
          { heading: 'Keeping the right side', body: ['`employees RIGHT JOIN departments` returns every department, with employee columns NULL for departments that have no employees (Research).', 'Employees without a department (Lina) are dropped because they have no matching row on the right.'] },
          { heading: 'SQLite support', body: ['`RIGHT JOIN` and `FULL JOIN` were added to SQLite in version **3.39.0** (2022). This playground runs a newer version, so they work here. On older SQLite you must rewrite them.'], callout: { kind: 'dialect', text: 'A RIGHT JOIN b is exactly b LEFT JOIN a with the columns in a different order.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM left_table\nRIGHT JOIN right_table ON left_table.key = right_table.key;' },
        examples: [
          { title: 'Every department', sql: 'SELECT d.name AS department, e.first_name\nFROM employees e\nRIGHT JOIN departments d ON d.department_id = e.department_id\nORDER BY d.name, e.first_name;', tables: ['departments'], explain: ['All 6 departments appear.', 'Research has no employees, so first_name is NULL.', 'Lina (no department) is missing.'] },
          { title: 'Same result with LEFT JOIN', sql: 'SELECT d.name AS department, e.first_name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id\nORDER BY d.name, e.first_name;', explain: ['Swapping the tables and using LEFT JOIN gives identical rows.', 'This is the form that works on every SQLite version.'] },
          { title: 'Employees per department, including empty', sql: 'SELECT d.name, COUNT(e.employee_id) AS headcount\nFROM employees e\nRIGHT JOIN departments d ON d.department_id = e.department_id\nGROUP BY d.department_id\nORDER BY headcount DESC;', explain: ['Research shows a head-count of 0.'] },
        ],
        mistakes: [
          { title: 'Expecting the left table to be kept', wrong: 'employees RIGHT JOIN departments  -- expecting Lina', why: 'RIGHT JOIN preserves the right table; Lina is on the left and has no match.', fix: 'Use FULL JOIN if you need both sides.' },
        ],
        tryIt: { prompt: 'Swap RIGHT JOIN for LEFT JOIN by reordering the tables and check the result is identical.', sql: 'SELECT d.name, e.first_name\nFROM employees e\nRIGHT JOIN departments d ON d.department_id = e.department_id;' },
        exercises: ['ex-right-departments'],
        related: ['right-join'],
      },
    },
    {
      id: '5.5',
      title: 'FULL JOIN',
      kind: 'lesson',
      content: {
        intro: '`FULL JOIN` (full outer join) returns **all rows from both tables**. Matching rows are paired; unmatched rows from either side appear with NULLs on the other side.',
        objectives: ['Use FULL JOIN to keep unmatched rows from both tables', 'Spot data-quality problems on either side', 'Emulate FULL JOIN on older SQLite'],
        sections: [
          { heading: 'Both sides preserved', body: ['`employees FULL JOIN departments` gives every employee-department pair, plus Lina (no department) and Research (no employees). It is perfect for finding mismatches in either direction.'] },
          { heading: 'Emulating FULL JOIN', body: ['MySQL has no FULL JOIN. The classic workaround is `LEFT JOIN ... UNION ... RIGHT JOIN` (or two LEFT JOINs combined with UNION), which also works on SQLite before 3.39.'], callout: { kind: 'dialect', text: 'FULL JOIN works in this playground (SQLite 3.39+), PostgreSQL and SQL Server, but not in MySQL.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM table_a\nFULL JOIN table_b ON table_a.key = table_b.key;' },
        examples: [
          { title: 'Employees and departments', sql: 'SELECT e.first_name, d.name AS department\nFROM employees e\nFULL JOIN departments d ON d.department_id = e.department_id\nORDER BY d.name, e.first_name;', tables: ['employees', 'departments'], explain: ['16 rows: 14 matched pairs, Lina with no department, Research with no employees.', 'NULLs show where one side is missing.'] },
          { title: 'Find only the mismatches', sql: 'SELECT e.first_name, d.name AS department\nFROM employees e\nFULL JOIN departments d ON d.department_id = e.department_id\nWHERE e.employee_id IS NULL OR d.department_id IS NULL;', explain: ['A NULL key on either side marks an unmatched row.', 'Exactly two rows remain: Lina and Research.'] },
          { title: 'Older-SQLite equivalent', sql: 'SELECT e.first_name, d.name AS department\nFROM employees e\nLEFT JOIN departments d ON d.department_id = e.department_id\nUNION\nSELECT e.first_name, d.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.department_id;', explain: ['The first query keeps all employees.', 'The second keeps all departments.', 'UNION merges them and removes duplicate rows.'] },
        ],
        mistakes: [
          { title: 'Using FULL JOIN in MySQL', why: 'MySQL reports a syntax error.', fix: 'Use the LEFT JOIN ... UNION ... pattern.' },
        ],
        tryIt: { prompt: 'Run the query and identify the two unmatched rows.', sql: 'SELECT e.first_name, d.name AS department\nFROM employees e\nFULL JOIN departments d ON d.department_id = e.department_id\nORDER BY e.first_name;' },
        exercises: ['ex-full-employees-departments'],
        related: ['full-join'],
      },
    },
    {
      id: '5.6',
      title: 'Recap: SQL JOINs',
      kind: 'recap',
      content: {
        intro: 'Joins are how relational databases earn their name. Here is the whole chapter at a glance.',
        examples: [
          { title: 'Join + aggregate + sort', sql: "SELECT c.first_name,\n       COUNT(o.order_id) AS orders,\n       COALESCE(SUM(o.total_amount), 0) AS spent\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id AND o.status <> 'Cancelled'\nGROUP BY c.customer_id\nORDER BY spent DESC, c.first_name;", tables: ['customers'], explain: ['LEFT JOIN keeps every customer.', 'The status test sits in ON, so customers with only cancelled orders still appear.', 'COALESCE turns a NULL total into 0.'] },
        ],
        recap: {
          summary: [
            'A join matches rows from two tables where key values are equal (`ON a.key = b.key`).',
            '`INNER JOIN` keeps matches only.',
            '`LEFT JOIN` keeps every left row; unmatched right columns are NULL.',
            '`RIGHT JOIN` keeps every right row (a LEFT JOIN with swapped tables).',
            '`FULL JOIN` keeps every row from both tables.',
            'Use `COUNT(right.col)` instead of `COUNT(*)` after a LEFT JOIN to count zero correctly.',
          ],
          syntaxRef: [
            { label: 'Inner', code: 'FROM a JOIN b ON a.id = b.a_id' },
            { label: 'Left / anti-join', code: 'FROM a LEFT JOIN b ON a.id = b.a_id WHERE b.a_id IS NULL' },
            { label: 'Full', code: 'FROM a FULL JOIN b ON a.id = b.a_id' },
          ],
          revision: [
            { q: 'Which join returns customers who never ordered when combined with IS NULL?', a: 'LEFT JOIN from customers to orders.' },
            { q: 'What does an unmatched row look like?', a: 'The other table\'s columns are NULL.' },
            { q: 'Does MySQL support FULL JOIN?', a: 'No; emulate it with LEFT JOIN UNION RIGHT JOIN.' },
          ],
        },
        tryIt: { prompt: 'List each product with the number of times it has been ordered (0 if never).', sql: 'SELECT p.name, COUNT(oi.order_item_id) AS times_ordered\nFROM products p\nLEFT JOIN order_items oi ON oi.product_id = p.product_id\nGROUP BY p.product_id\nORDER BY times_ordered DESC;' },
        exercises: ['ex-recap-join'],
        quizId: 'quiz-ch5',
      },
    },
  ],
};
