import type { Chapter } from '../types';

export const chapter13: Chapter = {
  number: 28,
  label: '13',
  title: 'Advanced Joins & Set Operations',
  description: 'Join a table to itself, join four tables at once, generate every combination, and stack or compare results with UNION, INTERSECT and EXCEPT.',
  lessons: [
    {
      id: '13.1',
      title: 'Self JOIN',
      kind: 'lesson',
      content: {
        intro: 'Sometimes the other table you need to join with is **the same table**. An employee has a manager, and that manager is also a row in `employees`. A **self join** joins a table to itself by giving it two different nicknames.',
        objectives: ['Explain when a table needs to be joined to itself', 'Write a self join with two aliases', 'Choose between INNER and LEFT for a self join', 'Find pairs of rows that share a value'],
        sections: [
          { heading: 'One table, two roles', body: ['Look at `employees`: each row has a `manager_id` that points at another employee\'s `employee_id`. To print "Arjun reports to Meera" you need Arjun\'s row **and** Meera\'s row side by side, but both come from the same table.', 'The trick: pretend there are two copies. Give the first the alias `e` (the employee) and the second the alias `m` (the manager). Then join them like any other pair of tables.'], callout: { kind: 'tip', text: 'Say the roles out loud: "e is the employee, m is the manager, and e.manager_id equals m.employee_id". Naming aliases after roles keeps self joins readable.' } },
          { heading: 'INNER or LEFT?', body: ['An `INNER JOIN` only keeps employees who **have** a manager, so the top bosses disappear. A `LEFT JOIN` keeps every employee and shows NULL where there is no manager.', 'Choose by the question: "who reports to whom?" is an inner join; "list everyone and their manager, if any" is a left join.'] },
          { heading: 'Pairs of rows', body: ['A self join can also compare rows with each other, such as "which employees earn the same salary?". Joining on `a.salary = b.salary` would match every row with **itself**, so add `a.employee_id < b.employee_id` to keep each pair only once.'] },
        ],
        syntax: { code: 'SELECT e.column, m.column\nFROM table_name e\nJOIN table_name m\n  ON e.parent_id = m.id;', notes: ['Both aliases are required: SQL must know which copy a column belongs to.'] },
        examples: [
          { title: 'Employee and manager', description: 'A LEFT JOIN keeps the five people who have no manager.', sql: 'SELECT e.first_name AS employee,\n       m.first_name AS manager\nFROM employees e\nLEFT JOIN employees m\n  ON e.manager_id = m.employee_id\nORDER BY e.employee_id;', tables: ['employees'], explain: ['`e` plays the employee; `m` plays the manager.', 'The ON clause links an employee\'s `manager_id` to a manager\'s `employee_id`.', 'Meera, Sana, Isha, Ananya and Tara have no manager, so their `manager` cell is empty (NULL).'] },
          { title: 'How many people report to each manager?', sql: 'SELECT m.first_name AS manager,\n       COUNT(e.employee_id) AS reports\nFROM employees m\nJOIN employees e ON e.manager_id = m.employee_id\nGROUP BY m.employee_id\nORDER BY reports DESC, manager;', explain: ['This time `m` is the manager and `e` the report: we start from the manager.', 'GROUP BY collapses each manager\'s reports into one row.', 'Sana has 3 direct reports, the most. Six people manage somebody.'] },
          { title: 'Employees with the same salary', sql: 'SELECT a.first_name AS first_person,\n       b.first_name AS second_person,\n       a.salary\nFROM employees a\nJOIN employees b\n  ON a.salary = b.salary\n AND a.employee_id < b.employee_id;', explain: ['`a.salary = b.salary` finds matching salaries.', '`a.employee_id < b.employee_id` stops a row matching itself and stops each pair appearing twice (A-B and B-A).', 'Only Vikram and Neha share a salary: 70000.'] },
        ],
        mistakes: [
          { title: 'Forgetting aliases', wrong: 'SELECT first_name, first_name\nFROM employees\nJOIN employees ON manager_id = employee_id;', why: 'SQLite cannot tell the two copies apart and reports an ambiguous column name.', fix: 'Give each copy an alias (e and m) and prefix every column.' },
          { title: 'Pairs listed twice', wrong: 'ON a.salary = b.salary AND a.employee_id <> b.employee_id', why: '`<>` removes self-matches but keeps both (Vikram, Neha) and (Neha, Vikram).', fix: 'Use `<` so each pair appears once.' },
        ],
        tryIt: { prompt: 'Change LEFT JOIN to INNER JOIN and count how many rows disappear.', sql: 'SELECT e.first_name AS employee,\n       m.first_name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.employee_id;' },
        exercises: ['ex-self-manager-names', 'ex-self-report-counts', 'ex-self-same-salary'],
        related: ['self-join'],
      },
    },
    {
      id: '13.2',
      title: 'CROSS JOIN & Joining Many Tables',
      kind: 'lesson',
      content: {
        intro: 'Real questions rarely live in two tables. "Which products did Aarav buy?" touches **four**: customers, orders, order_items and products. And sometimes you want **every combination** of two lists, which is what `CROSS JOIN` does.',
        objectives: ['Chain several JOINs in one query', 'Read a join path from foreign key to primary key', 'Generate every combination with CROSS JOIN', 'Aggregate over a multi-table join'],
        sections: [
          { heading: 'Follow the foreign keys', body: ['Picture the shop as a chain: a **customer** places **orders**; an order contains **order_items**; each item points at a **product**. To go from customer to product you walk the chain, adding one `JOIN ... ON` per step.', 'Each ON clause links a foreign key to the primary key it points at: `o.customer_id = c.customer_id`. Draw the chain on paper first, then write the joins in the same order.'] },
          { heading: 'CROSS JOIN: all combinations', body: ['A `CROSS JOIN` has no ON clause. It pairs **every row of the first table with every row of the second**. 6 departments x 4 categories gives 24 rows.', 'That sounds odd, but it is exactly what you want to build a grid: every size with every colour, every day with every store, every month with every product.'], callout: { kind: 'warning', text: 'Forgetting the ON clause of a normal JOIN can silently turn it into a cross join. If a result suddenly has thousands of rows, check your ON conditions.' } },
          { heading: 'Joins plus aggregates', body: ['Once the rows are joined you can group them. Joining `order_items` to `products` lets you total revenue per **category**, even though revenue lives in one table and category in another.'] },
        ],
        syntax: { code: 'SELECT ...\nFROM a\nJOIN b ON b.a_id = a.id\nJOIN c ON c.b_id = b.id\nJOIN d ON d.id = c.d_id;\n\nSELECT ... FROM a CROSS JOIN b;', notes: ['Each new JOIN needs its own ON.', 'CROSS JOIN has no ON.'] },
        examples: [
          { title: 'Four tables, one question', description: 'What has Aarav bought?', sql: "SELECT DISTINCT c.first_name, p.name AS product\nFROM customers c\nJOIN orders o       ON o.customer_id = c.customer_id\nJOIN order_items oi ON oi.order_id   = o.order_id\nJOIN products p     ON p.product_id  = oi.product_id\nWHERE c.first_name = 'Aarav';", tables: ['customers', 'orders', 'order_items', 'products'], explain: ['Start at `customers`, hop to `orders`, then to `order_items`, then to `products`.', 'WHERE keeps only Aarav\'s rows.', 'DISTINCT removes repeats, since he bought the Laptop in two different orders. Five different products remain.'] },
          { title: 'Revenue per category', sql: 'SELECT p.category,\n       SUM(oi.quantity * oi.unit_price) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC;', explain: ['`quantity * unit_price` is the money for one line item.', 'After joining to products we can GROUP BY category and SUM.', 'Electronics brings in 4213, far ahead of Furniture (1083).'] },
          { title: 'Every department with every category', sql: 'SELECT d.name AS department,\n       c.category\nFROM departments d\nCROSS JOIN (SELECT DISTINCT category FROM products) c\nORDER BY d.name, c.category;', tables: ['departments'], explain: ['The subquery produces the 4 distinct product categories.', 'CROSS JOIN pairs each of the 6 departments with each of the 4 categories: 24 rows.', 'Cross joins are the basis for building reporting grids.'] },
        ],
        mistakes: [
          { title: 'Joining on the wrong key', wrong: 'JOIN products p ON p.product_id = o.order_id', why: 'Comparing unrelated ids returns nonsense matches. SQL cannot stop you: any condition that evaluates is accepted.', fix: 'Follow the foreign key: oi.product_id = p.product_id.' },
          { title: 'Row counts that are too big', wrong: 'FROM orders, order_items', why: 'A comma between tables (with no WHERE link) is a hidden CROSS JOIN: 16 x 25 = 400 rows.', fix: 'Use JOIN ... ON with the linking columns.' },
        ],
        tryIt: { prompt: 'Add the customer\'s country to the grouping so you see revenue per category per country.', sql: 'SELECT p.category,\n       SUM(oi.quantity * oi.unit_price) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category;' },
        exercises: ['ex-cross-grid', 'ex-multi-aarav-products', 'ex-multi-category-revenue'],
        related: ['cross-join', 'inner-join'],
      },
    },
    {
      id: '13.3',
      title: 'UNION, INTERSECT & EXCEPT',
      kind: 'lesson',
      content: {
        intro: 'JOINs put tables **side by side**. **Set operators** work **top to bottom**: they stack the results of two queries, or keep only what is shared, or only what is missing. They answer questions like "who is in both lists?" and "who is in this list but not that one?"',
        objectives: ['Stack two result sets with UNION and UNION ALL', 'Find shared rows with INTERSECT', 'Find missing rows with EXCEPT', 'Know the rules for combining queries'],
        sections: [
          { heading: 'Think in sets', body: ['Imagine two circles of customers: those who **have ordered** and those **who exist**. `UNION` is everything in either circle. `INTERSECT` is the overlap. `EXCEPT` is the first circle minus the overlap.', 'Each side is a normal `SELECT`. The operator sits between them.'] },
          { heading: 'UNION versus UNION ALL', body: ['`UNION` removes duplicate rows from the stacked result. `UNION ALL` keeps every row and is **faster** because it skips the duplicate check. If you know there are no duplicates, or you want to count them, use `UNION ALL`.', 'Customers live in 16 cities and departments sit in 6 locations: `UNION ALL` gives 22 rows, `UNION` gives 19, because Mumbai (3 rows in total) and Delhi (2 rows) are repeated.'] },
          { heading: 'The rules', body: ['Both queries must return the **same number of columns**, in compatible types. Column names come from the **first** query. `ORDER BY` goes once, at the very end, and refers to the first query\'s column names.'], callout: { kind: 'dialect', text: 'SQLite supports UNION, UNION ALL, INTERSECT and EXCEPT. MySQL added INTERSECT and EXCEPT only recently, and Oracle calls EXCEPT by the name MINUS.' } },
        ],
        syntax: { code: 'SELECT cols FROM a\nUNION [ALL]\nSELECT cols FROM b;\n\nSELECT cols FROM a INTERSECT SELECT cols FROM b;\nSELECT cols FROM a EXCEPT    SELECT cols FROM b;', notes: ['Same number of columns on both sides.', 'ORDER BY comes last.'] },
        examples: [
          { title: 'UNION removes duplicates', sql: 'SELECT city FROM customers\nUNION\nSELECT location FROM departments\nORDER BY city;', tables: ['customers', 'departments'], explain: ['The first query returns 16 cities and the second 6 locations.', 'UNION stacks them and removes repeats, leaving 19 different places.', 'The column is called `city` because the first query names it.'] },
          { title: 'UNION ALL keeps every row', sql: 'SELECT city FROM customers\nUNION ALL\nSELECT location FROM departments;', explain: ['No duplicate check happens, so all 22 rows come back.', 'Use this when you want to count or when the sets cannot overlap.'] },
          { title: 'Who has never ordered? (EXCEPT)', sql: 'SELECT customer_id FROM customers\nEXCEPT\nSELECT customer_id FROM orders;', explain: ['The first query lists all 16 customer ids.', 'EXCEPT removes any id that also appears in orders.', 'Four customers never ordered: 11, 13, 15 and 16.'] },
          { title: 'Who ordered both Delivered and Cancelled? (INTERSECT)', sql: "SELECT customer_id FROM orders WHERE status = 'Delivered'\nINTERSECT\nSELECT customer_id FROM orders WHERE status = 'Cancelled';", explain: ['Each query builds a set of customer ids.', 'INTERSECT keeps ids present in **both** sets.', 'Only customer 2 (Diya) had one order delivered and another cancelled.'] },
          { title: 'Stacking different tables with a label', sql: "SELECT first_name AS name, 'customer' AS kind FROM customers WHERE country = 'India'\nUNION ALL\nSELECT first_name, 'employee' FROM employees WHERE department_id = 2\nORDER BY name;", explain: ['Adding a constant column such as `kind` tells you where each row came from.', 'Both sides return two columns, so they can be stacked.', 'The final ORDER BY sorts the combined result.'] },
        ],
        mistakes: [
          { title: 'Different column counts', wrong: 'SELECT first_name, last_name FROM customers\nUNION\nSELECT first_name FROM employees;', why: 'SQLite stops with "SELECTs to the left and right of UNION do not have the same number of result columns".', fix: 'Make both queries return the same number of columns.' },
          { title: 'ORDER BY in the first query', wrong: 'SELECT city FROM customers ORDER BY city\nUNION\nSELECT location FROM departments;', why: 'ORDER BY can only appear once, after the last query.', fix: 'Move ORDER BY to the very end.' },
        ],
        tryIt: { prompt: 'Which products are Electronics but cost less than 100? Rewrite it using INTERSECT of two simpler queries.', sql: "SELECT name FROM products WHERE category = 'Electronics'\nINTERSECT\nSELECT name FROM products WHERE price < 100;" },
        exercises: ['ex-set-all-cities', 'ex-set-never-ordered', 'ex-set-delivered-and-cancelled'],
        related: ['union', 'intersect-except'],
      },
    },
    {
      id: '13.4',
      title: 'Recap: Advanced Joins & Set Operations',
      kind: 'recap',
      content: {
        intro: 'Joins combine tables sideways; set operators combine results vertically. Here is the whole chapter in one place.',
        examples: [
          { title: 'Managers and their team size', sql: 'SELECT m.first_name AS manager,\n       COUNT(*) AS team_size\nFROM employees e\nJOIN employees m ON e.manager_id = m.employee_id\nGROUP BY m.employee_id\nORDER BY team_size DESC, manager;', explain: ['A self join, then GROUP BY on the manager.', 'The same table plays two roles through its two aliases.'] },
        ],
        recap: {
          summary: [
            'A **self join** joins a table to itself using two aliases, one per role.',
            'Use `LEFT JOIN` to keep rows with no match (a top-level manager); `a.id < b.id` lists each pair once.',
            'To cross several tables, add one `JOIN ... ON` per foreign key.',
            '`CROSS JOIN` pairs every row with every row (no ON clause).',
            '`UNION` stacks and removes duplicates; `UNION ALL` keeps duplicates and is faster.',
            '`INTERSECT` keeps rows found in both queries; `EXCEPT` keeps rows only in the first.',
          ],
          syntaxRef: [
            { label: 'Self join', code: 'FROM employees e\nJOIN employees m\n  ON e.manager_id = m.employee_id' },
            { label: 'Set operators', code: 'query1\nUNION | UNION ALL | INTERSECT | EXCEPT\nquery2\nORDER BY ...;' },
          ],
          revision: [
            { q: 'Why does a self join need aliases?', a: 'The same table appears twice, so aliases tell SQL which copy each column belongs to.' },
            { q: 'What is the difference between UNION and UNION ALL?', a: 'UNION removes duplicate rows; UNION ALL keeps them and is faster.' },
            { q: 'Which operator finds rows in A that are missing from B?', a: 'EXCEPT.' },
            { q: 'How many rows does a CROSS JOIN of 6 and 4 rows produce?', a: '24 (6 x 4).' },
          ],
        },
        tryIt: { prompt: 'Which employees are managers (appear as someone\'s manager) and which are not? Use EXCEPT with `manager_id`.', sql: 'SELECT employee_id FROM employees\nEXCEPT\nSELECT manager_id FROM employees;' },
        exercises: ['ex-recap-joins-adv'],
        quizId: 'quiz-ch13',
      },
    },
  ],
};
