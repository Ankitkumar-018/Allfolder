import type { Chapter } from '../types';

export const chapter11: Chapter = {
  number: 11,
  title: 'Additional Topics',
  description: 'Views, a map of SQL command families, and where to go next.',
  lessons: [
    {
      id: '11.1',
      title: 'SQL Views',
      kind: 'lesson',
      content: {
        intro: 'A **view** is a saved `SELECT` query with a name. You query it like a table, but it stores no data of its own: each time you read it, the underlying query runs against the current data.',
        objectives: ['Create and query a view', 'Explain why views are useful', 'Drop and replace views', 'Know the limits of views in SQLite'],
        sections: [
          { heading: 'Why views?', body: ['Views **simplify** complex queries (hide joins), **standardise** business rules (one definition of "active customer"), and **limit** which columns people see.'] },
          { heading: 'Views in SQLite', body: ['`CREATE VIEW name AS SELECT ...;` creates a view; `DROP VIEW IF EXISTS name;` removes it. SQLite has no `CREATE OR REPLACE VIEW`, so drop and recreate. SQLite views are read-only (you cannot INSERT into them without triggers).'], callout: { kind: 'dialect', text: 'MySQL and PostgreSQL support CREATE OR REPLACE VIEW and (for simple views) updatable views. SQLite supports neither; it also has no materialized views.' } },
        ],
        syntax: { code: 'CREATE VIEW view_name AS\nSELECT ...;\n\nDROP VIEW [IF EXISTS] view_name;' },
        examples: [
          { title: 'A reusable join', sql: "CREATE VIEW order_summary AS\nSELECT o.order_id, c.first_name, c.country, o.order_date, o.status, o.total_amount\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id;\n\nSELECT * FROM order_summary WHERE country = 'USA';", explain: ['The view hides the join.', 'Queries on the view can filter, sort and aggregate as if it were a table.'] },
          { title: 'Views are always current', sql: "CREATE VIEW expensive_products AS\nSELECT name, price FROM products WHERE price > 200;\n\nUPDATE products SET price = 250 WHERE name = 'Wireless Mouse';\n\nSELECT * FROM expensive_products ORDER BY price;", explain: ['After the UPDATE, the mouse costs 250.', 'The view automatically includes it, because it re-runs its query.'] },
          { title: 'Replace a view', sql: 'CREATE VIEW v AS SELECT 1 AS n;\nDROP VIEW IF EXISTS v;\nCREATE VIEW v AS SELECT 2 AS n;\nSELECT * FROM v;', explain: ['Drop then create is the SQLite way to change a view.'] },
          { title: 'Views cannot be written to', sql: "CREATE VIEW cheap AS SELECT product_id, name FROM products WHERE price < 20;\nINSERT INTO cheap (product_id, name) VALUES (99, 'x');", expectError: true, explain: ['SQLite reports "cannot modify cheap because it is a view".'] },
        ],
        mistakes: [
          { title: 'Thinking a view is a copy', why: 'A view does not store rows. Dropping or changing the base table affects the view.', fix: 'Use CREATE TABLE ... AS SELECT if you want a snapshot.' },
          { title: 'Using CREATE OR REPLACE', wrong: 'CREATE OR REPLACE VIEW v AS ...', why: 'Not supported by SQLite.', fix: 'DROP VIEW IF EXISTS v; CREATE VIEW v AS ...' },
        ],
        tryIt: { prompt: 'Create a view of Engineering staff and query it.', sql: "CREATE VIEW engineering_staff AS\nSELECT first_name, last_name, salary\nFROM employees\nWHERE department_id = 1;\n\nSELECT * FROM engineering_staff ORDER BY salary DESC;" },
        exercises: ['ex-create-view', 'ex-view-customer-spend'],
        related: ['views'],
      },
    },
    {
      id: '11.2',
      title: 'SQL Commands',
      kind: 'lesson',
      content: {
        intro: 'SQL statements are traditionally grouped into families by what they do. Knowing the families gives you a map of the whole language and a vocabulary for talking about it.',
        objectives: ['Name the five command families', 'Place any statement in the right family', 'Create an index and use a transaction in SQLite'],
        sections: [
          { heading: 'The families', body: ['**DDL** (Data Definition): `CREATE`, `ALTER`, `DROP`. **DML** (Data Manipulation): `INSERT`, `UPDATE`, `DELETE`. **DQL** (Data Query): `SELECT`. **TCL** (Transaction Control): `BEGIN`, `COMMIT`, `ROLLBACK`. **DCL** (Data Control): `GRANT`, `REVOKE`.'], callout: { kind: 'dialect', text: 'SQLite has no users or permissions, so GRANT and REVOKE do not exist in it. Access is controlled by file permissions instead.' } },
          { heading: 'Indexes and transactions', body: ['An **index** (`CREATE INDEX`) speeds up lookups on a column like a book index. A **transaction** groups statements so they all succeed together or are all undone with `ROLLBACK`.'] },
        ],
        syntax: { code: 'CREATE INDEX index_name ON table_name (column);\nBEGIN;  -- statements  COMMIT;  or  ROLLBACK;' },
        examples: [
          { title: 'Create an index', sql: 'CREATE INDEX idx_orders_customer ON orders (customer_id);\nSELECT name, tbl_name FROM sqlite_master WHERE type = \'index\' AND name NOT LIKE \'sqlite_%\';', explain: ['The index is stored in the schema.', 'Lookups by customer_id can now avoid scanning every order.'] },
          { title: 'Transaction with ROLLBACK', sql: "BEGIN;\nUPDATE products SET price = 0;\nROLLBACK;\nSELECT MIN(price) AS min_price FROM products;", explain: ['The UPDATE ran inside a transaction.', 'ROLLBACK undid it: the minimum price is still 6.5.'] },
          { title: 'See the query plan', sql: 'EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 1;', explain: ['SQLite shows whether it scans the table or uses an index.', 'Create the index from the first example, then compare.'] },
          { title: 'GRANT is not available', sql: 'GRANT SELECT ON products TO analyst;', expectError: true, explain: ['SQLite has no GRANT. The editor will say so rather than pretend it worked.'] },
        ],
        mistakes: [
          { title: 'Forgetting to COMMIT', why: 'Changes inside BEGIN are not permanent until COMMIT.', fix: 'End with COMMIT or ROLLBACK. Statements outside a transaction commit automatically.' },
        ],
        tryIt: { prompt: 'Use a transaction to try a delete and roll it back.', sql: "BEGIN;\nDELETE FROM order_items;\nSELECT COUNT(*) AS inside_transaction FROM order_items;\nROLLBACK;\nSELECT COUNT(*) AS after_rollback FROM order_items;" },
        exercises: ['ex-create-index'],
        quizId: 'quiz-ch11',
        related: ['index', 'transactions'],
      },
    },
    {
      id: '11.3',
      title: "What's next?",
      kind: 'lesson',
      content: {
        intro: 'You have covered every core idea in SQL: querying, filtering, summarising, joining, nesting, changing data, designing tables, enforcing rules, window functions and views. That completes the core course. Chapters 12 to 17 now take you from solid beginner to confident professional, and this lesson shows how to turn it all into real skill.',
        objectives: ['Review the map of what you learned', 'Pick topics for deeper study', 'Complete the capstone challenge'],
        sections: [
          { heading: 'Where to practise', body: ['Revisit the **Practice** library and aim to solve every exercise without hints. Use the **Reference** for quick lookups, and the **Database Explorer** to invent your own questions about the sample data.'] },
          { heading: 'The advanced track starts next', body: ['Chapters 12 to 17 are the next step: **functions** for text, numbers, dates and NULL; **advanced joins** and set operators (`UNION`, `INTERSECT`, `EXCEPT`); **common table expressions**, correlated subqueries and recursion; **query patterns** and the real order SQL runs a query; **indexes, transactions** and **database design**; and finally a **capstone** with interview-style questions.', 'After that, learn the dialect of the database you will use at work: PostgreSQL, MySQL or SQL Server. **Triggers** and stored procedures are the main things SQLite does not teach you.'], callout: { kind: 'dialect', text: 'Most of what you learned is portable. The differences are mostly in data types, date functions, auto-increment, LIMIT/TOP and procedural extensions.' } },
        ],
        syntax: { code: 'WITH name AS (SELECT ...)\nSELECT ... FROM name;\n\nSELECT ... UNION SELECT ...;', notes: ['Both previews below are covered in depth in intermediate SQL courses.'] },
        mistakes: [
          { title: 'Only reading, never writing', why: 'SQL is learned by typing queries and seeing them fail. Reading solutions feels productive but builds little skill.', fix: 'Attempt every exercise before opening the solution, and re-solve the ones you needed hints for a few days later.' },
          { title: 'Memorising one dialect', why: 'Date functions, auto-increment and LIMIT/TOP differ between databases.', fix: 'Learn the concepts first, then look up the syntax for your database.' },
        ],
        examples: [
          { title: 'Preview: a common table expression', sql: "WITH customer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status <> 'Cancelled'\n  GROUP BY customer_id\n)\nSELECT c.first_name, t.spent\nFROM customer_totals t\nJOIN customers c ON c.customer_id = t.customer_id\nORDER BY t.spent DESC\nLIMIT 3;", explain: ['WITH names an intermediate result so the main query stays short.', 'It is like a view that exists for one query only.'] },
          { title: 'Preview: UNION', sql: "SELECT first_name AS name, 'customer' AS role FROM customers WHERE country = 'India'\nUNION\nSELECT first_name, 'employee' FROM employees WHERE department_id = 1\nORDER BY name;", explain: ['UNION stacks result sets that have the same columns.'] },
        ],
        tryIt: { prompt: 'Invent your own question. For example: which product category earns the most revenue?', sql: 'SELECT p.category, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue\nFROM order_items oi\nJOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC;' },
        exercises: ['ex-capstone-top-customers'],
        related: ['cte', 'union'],
      },
    },
  ],
};
