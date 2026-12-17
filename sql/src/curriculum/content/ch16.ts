import type { Chapter } from '../types';

export const chapter16: Chapter = {
  number: 31,
  label: '16',
  title: 'Performance, Transactions & Design',
  description: 'Make queries fast with indexes, keep data safe with transactions and upserts, and design tables that stay clean as they grow.',
  lessons: [
    {
      id: '16.1',
      title: 'Indexes & Query Plans',
      kind: 'lesson',
      content: {
        intro: 'With 16 orders any query is instant. With 16 **million**, a query that reads every row is painfully slow. An **index** is a sorted shortcut that lets the database jump straight to the rows you ask for, like the index at the back of a book.',
        objectives: ['Explain what an index is and what it costs', 'Create single-column, composite and unique indexes', 'Read EXPLAIN QUERY PLAN to see SCAN versus SEARCH', 'Recognise queries that cannot use an index'],
        sections: [
          { heading: 'Book index analogy', body: ['To find "photosynthesis" in a 500-page book you could read every page (a **scan**), or look it up in the index and jump to page 312 (a **search**). A database index is the same: a sorted list of values with pointers to the rows.', 'Primary keys and `UNIQUE` columns get an index automatically. Everything else you add yourself with `CREATE INDEX`.'] },
          { heading: 'EXPLAIN QUERY PLAN', body: ['Put `EXPLAIN QUERY PLAN` in front of a query to see **how** SQLite will run it without running it. `SCAN orders` means it reads every row. `SEARCH orders USING INDEX ...` means it jumps straight to matches.', 'This is your lie detector: do not guess whether an index is used, check.'] },
          { heading: 'The costs and the traps', body: ['Indexes are not free. Each one takes disk space and makes `INSERT`, `UPDATE` and `DELETE` slower, because the index must be updated too. Add indexes for columns you **filter, join or sort by often**, not everywhere.', 'An index on `(category, price)` is a **composite** index. It helps filters on `category` alone, or on `category` and `price`, but **not** on `price` alone (the first column must be used).', 'Wrapping the column in a function, like `WHERE customer_id + 0 = 1` or `WHERE LOWER(email) = ...`, usually prevents the index from being used.'] },
        ],
        syntax: { code: 'CREATE INDEX idx_name ON table (column);\nCREATE INDEX idx_name ON table (col1, col2);\nCREATE UNIQUE INDEX idx_name ON table (column);\nDROP INDEX idx_name;\n\nEXPLAIN QUERY PLAN SELECT ...;', notes: ['UNIQUE INDEX also rejects duplicate values.', 'Name indexes idx_table_column so they are easy to find.'] },
        examples: [
          { title: 'Before: a full scan', sql: 'EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 1;', explain: ['The `detail` column says `SCAN orders`.', 'SQLite has no better option than to look at every order.'] },
          { title: 'After: an index search', sql: 'CREATE INDEX idx_orders_customer ON orders (customer_id);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 1;', explain: ['After creating the index the plan changes to `SEARCH orders USING INDEX idx_orders_customer (customer_id=?)`.', 'On a huge table this turns a full read into a handful of lookups.'] },
          { title: 'Defeating the index with a calculation', sql: 'CREATE INDEX idx_orders_customer ON orders (customer_id);\n\nEXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id + 0 = 1;', explain: ['The meaning is identical, but the column is wrapped in a calculation.', 'The plan falls back to `SCAN orders`: the index cannot help.', 'Keep the bare column on one side of the comparison.'] },
          { title: 'A composite index', sql: "CREATE INDEX idx_products_cat_price ON products (category, price);\n\nEXPLAIN QUERY PLAN\nSELECT name FROM products\nWHERE category = 'Furniture' AND price > 100;", explain: ['The index is sorted by category, then by price inside each category.', 'The plan shows `(category=? AND price>?)`: both filters use the index.'] },
          { title: 'Primary keys and UNIQUE are indexed for free', sql: "EXPLAIN QUERY PLAN\nSELECT * FROM customers WHERE email = 'aarav.mehta@example.com';", explain: ['`email` is declared UNIQUE, so SQLite built an automatic index.', 'The plan mentions `sqlite_autoindex_customers_1`.'] },
        ],
        mistakes: [
          { title: 'Indexing every column', why: 'Each extra index slows every write and uses space. Most are never used.', fix: 'Index columns you filter, join or sort on often, and check the plan.' },
          { title: 'Using the second column of a composite index alone', wrong: "CREATE INDEX i ON products (category, price);\nSELECT * FROM products WHERE price > 100;", why: 'The index is sorted by category first. Without a category condition it cannot narrow by price.', fix: 'Add an index on price, or put the most-used column first.' },
        ],
        tryIt: { prompt: 'Run the plan for `WHERE order_date = \'2024-03-01\'`, then create an index on `order_date` and run the plan again. What changed?', sql: "EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE order_date = '2024-03-01';" },
        exercises: ['ex-idx-composite', 'ex-idx-unique'],
        related: ['index', 'explain'],
      },
    },
    {
      id: '16.2',
      title: 'Transactions & Upserts',
      kind: 'lesson',
      content: {
        intro: 'Moving money from one account to another takes **two** updates. If the power fails between them, money vanishes. A **transaction** makes a group of statements succeed **together or not at all**. An **upsert** solves a related problem: "insert this row, or update it if it already exists".',
        objectives: ['Explain the four ACID guarantees in plain words', 'Group statements with BEGIN, COMMIT and ROLLBACK', 'Insert-or-update with ON CONFLICT DO UPDATE', 'Use INSERT OR IGNORE and RETURNING'],
        sections: [
          { heading: 'ACID in plain words', body: ['**Atomic**: all steps happen or none do. **Consistent**: the rules (constraints) always hold afterwards. **Isolated**: other users do not see half-finished work. **Durable**: once committed, the change survives a crash.', 'Together these are known as **ACID**, and they are the reason banks and shops trust relational databases.'] },
          { heading: 'BEGIN, COMMIT, ROLLBACK', body: ['`BEGIN` opens a transaction. Your changes are tentative. `COMMIT` makes them permanent. `ROLLBACK` throws them away as if nothing happened.', 'If any statement inside fails (for example a `CHECK` constraint), you normally `ROLLBACK` and fix the problem. Without `BEGIN`, SQLite treats every single statement as its own tiny transaction.'], callout: { kind: 'tip', text: 'Whenever two or more statements must agree with each other (transfer money, move stock, create an order and its items), wrap them in a transaction.' } },
          { heading: 'Upsert, IGNORE and RETURNING', body: ['`INSERT ... ON CONFLICT (key) DO UPDATE SET ...` inserts a new row, or if the key already exists, updates the existing row instead. Inside the UPDATE, `excluded.column` is the value you tried to insert.', '`INSERT OR IGNORE` silently skips a row that would break a UNIQUE or PRIMARY KEY rule. `RETURNING` hands back the rows you just changed, so you can read the generated id without another query.'], callout: { kind: 'dialect', text: 'MySQL writes upserts as ON DUPLICATE KEY UPDATE and PostgreSQL uses ON CONFLICT like SQLite. RETURNING needs SQLite 3.35+, which this playground has.' } },
        ],
        syntax: { code: 'BEGIN;\n  -- statements\nCOMMIT;   -- or ROLLBACK;\n\nINSERT INTO t (key, n) VALUES (?, ?)\nON CONFLICT (key) DO UPDATE SET n = n + excluded.n;\n\nINSERT OR IGNORE INTO t ...;\nINSERT INTO t ... RETURNING id;', notes: ['`excluded` is the row you tried to insert.', 'ROLLBACK undoes everything since BEGIN.'] },
        examples: [
          { title: 'A successful transfer', description: 'Two updates, one atomic unit.', sql: "CREATE TABLE accounts (\n  id INTEGER PRIMARY KEY,\n  owner TEXT,\n  balance INTEGER CHECK (balance >= 0)\n);\nINSERT INTO accounts VALUES (1, 'Asha', 100), (2, 'Ben', 50);\n\nBEGIN;\nUPDATE accounts SET balance = balance - 80 WHERE id = 1;\nUPDATE accounts SET balance = balance + 80 WHERE id = 2;\nCOMMIT;\n\nSELECT * FROM accounts;", explain: ['Both updates are applied only when COMMIT runs.', 'Asha ends with 20 and Ben with 130: the total is still 150.'] },
          { title: 'ROLLBACK undoes everything', sql: 'BEGIN;\nUPDATE products SET price = 0;\nROLLBACK;\n\nSELECT MIN(price) AS cheapest FROM products;', explain: ['Inside the transaction every price was set to 0.', 'ROLLBACK reverts it, so the cheapest product is still 6.5.'] },
          { title: 'Upsert: add stock or create the item', sql: "CREATE TABLE stock (sku TEXT PRIMARY KEY, qty INTEGER NOT NULL);\nINSERT INTO stock VALUES ('A', 5);\n\nINSERT INTO stock VALUES ('A', 3)\n  ON CONFLICT (sku) DO UPDATE SET qty = qty + excluded.qty;\nINSERT INTO stock VALUES ('B', 2)\n  ON CONFLICT (sku) DO UPDATE SET qty = qty + excluded.qty;\n\nSELECT * FROM stock ORDER BY sku;", explain: ['Item A already exists, so its quantity becomes 5 + 3 = 8.', 'Item B is new, so it is simply inserted with 2.', 'One statement handles both cases, with no need to check first.'] },
          { title: 'IGNORE versus REPLACE', sql: "CREATE TABLE settings (k TEXT PRIMARY KEY, v INTEGER);\nINSERT INTO settings VALUES ('theme', 1);\nINSERT OR IGNORE  INTO settings VALUES ('theme', 2);\nSELECT * FROM settings;", explain: ['OR IGNORE skips the duplicate silently, so `theme` stays 1.', 'INSERT OR REPLACE would delete the old row and insert the new one instead.'] },
          { title: 'RETURNING the new ids', sql: "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT);\nINSERT INTO notes (body) VALUES ('first'), ('second')\nRETURNING id, body;", explain: ['The database chose the ids 1 and 2.', 'RETURNING shows them immediately, with no second SELECT.'] },
        ],
        mistakes: [
          { title: 'Forgetting to COMMIT', why: 'An open transaction keeps your changes tentative. If the session ends they are lost, and other connections cannot see them.', fix: 'Always finish with COMMIT or ROLLBACK.' },
          { title: 'Update without a WHERE inside a transaction', wrong: 'BEGIN;\nUPDATE products SET price = 0;', why: 'A transaction is a safety net only if you roll back. Without ROLLBACK the careless update becomes permanent at COMMIT.', fix: 'Check the affected rows, then COMMIT or ROLLBACK deliberately.' },
        ],
        tryIt: { prompt: 'Try a transfer that breaks a CHECK rule: take 150 from an account that has 100. Read the error, then add ROLLBACK.', sql: "CREATE TABLE accounts (id INTEGER PRIMARY KEY, balance INTEGER CHECK (balance >= 0));\nINSERT INTO accounts VALUES (1, 100), (2, 50);\n\nBEGIN;\nUPDATE accounts SET balance = balance - 150 WHERE id = 1;", expectError: true },
        exercises: ['ex-tx-stock-move', 'ex-upsert-views', 'ex-insert-ignore-dept'],
        related: ['transactions', 'upsert'],
      },
    },
    {
      id: '16.3',
      title: 'Database Design & Normalization',
      kind: 'lesson',
      content: {
        intro: 'Good queries start with good tables. **Normalization** is the habit of storing each fact **once** and linking it, so that data cannot contradict itself. It is how the shop database in this course was built.',
        objectives: ['Spot the problems in one big "everything" table', 'Split data into tables linked by primary and foreign keys', 'Model one-to-many and many-to-many relationships', 'Describe 1NF, 2NF and 3NF in plain words'],
        sections: [
          { heading: 'The problem with one big table', body: ['Imagine storing every order in one sheet with the customer\'s name and city repeated on every row. Change a customer\'s city and you must update **every** row; miss one and the data disagrees with itself. Deleting their last order also erases the customer. These are called **update**, **insertion** and **deletion anomalies**.', 'The cure: put customers in a `customers` table and let each order store only a `customer_id`.'] },
          { heading: 'The three normal forms', body: ['**1NF**: each cell holds **one** value (no comma-separated lists) and each row is unique.', '**2NF**: every non-key column depends on the **whole** key. (Matters when a key has several columns.)', '**3NF**: non-key columns depend **only on the key**, not on each other. A `country` determined by `city` belongs in its own table.', 'A handy chant: every column must depend on "the key, the whole key and nothing but the key".'] },
          { heading: 'Relationships', body: ['**One-to-many**: one customer, many orders. Put the foreign key on the "many" side (`orders.customer_id`).', '**Many-to-many**: an order has many products and a product is in many orders. A third **junction table** (`order_items`) holds one row per pair, with a foreign key to each side.'], callout: { kind: 'note', text: 'Normalization is not a religion. Reporting databases sometimes denormalize on purpose for speed. Normalize first; denormalize only when you can show you need to.' } },
        ],
        syntax: { code: 'CREATE TABLE child (\n  child_id  INTEGER PRIMARY KEY,\n  parent_id INTEGER NOT NULL,\n  FOREIGN KEY (parent_id) REFERENCES parent (parent_id)\n);\n\n-- junction table for many-to-many\nCREATE TABLE a_b (\n  a_id INTEGER NOT NULL REFERENCES a (a_id),\n  b_id INTEGER NOT NULL REFERENCES b (b_id),\n  PRIMARY KEY (a_id, b_id)\n);', notes: ['A composite primary key stops the same pair appearing twice.'] },
        examples: [
          { title: 'An update anomaly in action', description: 'Customer info repeated on every row goes out of sync.', sql: "CREATE TABLE flat_orders (order_id INTEGER, customer TEXT, city TEXT, item TEXT);\nINSERT INTO flat_orders VALUES\n  (1, 'Asha', 'Pune', 'Lamp'),\n  (2, 'Asha', 'Pune', 'Desk');\n\n-- Asha moves, but we only fix one row...\nUPDATE flat_orders SET city = 'Delhi' WHERE order_id = 1;\n\nSELECT customer, city FROM flat_orders;", explain: ['Asha now lives in two cities at once.', 'Because her city is stored on every row, one forgotten UPDATE breaks the data.', 'The fix is to store the city once.'] },
          { title: 'The normalized version', sql: "CREATE TABLE people (person_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT);\nCREATE TABLE purchases (\n  purchase_id INTEGER PRIMARY KEY,\n  person_id INTEGER NOT NULL REFERENCES people (person_id),\n  item TEXT\n);\nINSERT INTO people VALUES (1, 'Asha', 'Pune');\nINSERT INTO purchases VALUES (1, 1, 'Lamp'), (2, 1, 'Desk');\n\nUPDATE people SET city = 'Delhi' WHERE person_id = 1;\n\nSELECT p.name, p.city, u.item\nFROM purchases u JOIN people p ON p.person_id = u.person_id;", explain: ['The city lives in exactly one place.', 'One UPDATE fixes it for every purchase, and the JOIN shows the right city everywhere.'] },
          { title: 'Many-to-many with a junction table', sql: "CREATE TABLE students (student_id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE courses  (course_id  INTEGER PRIMARY KEY, title TEXT);\nCREATE TABLE enrollments (\n  student_id INTEGER NOT NULL REFERENCES students (student_id),\n  course_id  INTEGER NOT NULL REFERENCES courses (course_id),\n  PRIMARY KEY (student_id, course_id)\n);\nINSERT INTO students VALUES (1, 'Asha'), (2, 'Ben');\nINSERT INTO courses VALUES (1, 'SQL'), (2, 'Python');\nINSERT INTO enrollments VALUES (1, 1), (1, 2), (2, 1);\n\nSELECT s.name, c.title\nFROM enrollments e\nJOIN students s ON s.student_id = e.student_id\nJOIN courses c  ON c.course_id  = e.course_id\nORDER BY s.name, c.title;", explain: ['A student can take many courses and a course has many students.', 'Each row of `enrollments` is one pairing.', 'The composite primary key means Asha cannot be enrolled in SQL twice.'] },
          { title: 'The shop is already normalized', sql: "SELECT name AS table_name\nFROM sqlite_master\nWHERE type = 'table' AND name NOT LIKE 'sqlite_%'\nORDER BY name;", explain: ['`customers` and `orders` are one-to-many.', '`order_items` is the junction between orders and products.', 'Every fact (a product\'s price, a customer\'s city) is stored once.'] },
        ],
        mistakes: [
          { title: 'Comma-separated lists in one cell', wrong: "INSERT INTO orders (items) VALUES ('Lamp, Desk, Chair');", why: 'You cannot filter, count or join on individual items. It breaks 1NF.', fix: 'One row per item in a child table such as order_items.' },
          { title: 'Foreign key on the wrong side', why: 'In a one-to-many relationship the foreign key belongs to the "many" table. Putting `order_id` on customers would allow each customer only one order.', fix: 'orders.customer_id references customers.customer_id.' },
        ],
        tryIt: { prompt: 'Add one more enrollment for Ben (for example Ben and Python), run it again and watch his course count change.', sql: "CREATE TABLE enrollments (student TEXT, course TEXT, PRIMARY KEY (student, course));\nINSERT INTO enrollments VALUES ('Asha', 'SQL'), ('Asha', 'Python'), ('Ben', 'SQL');\n\nSELECT student, COUNT(*) AS courses\nFROM enrollments\nGROUP BY student;" },
        exercises: ['ex-design-reviews', 'ex-design-tags'],
        related: ['normalization'],
      },
    },
    {
      id: '16.4',
      title: 'Recap: Performance, Transactions & Design',
      kind: 'recap',
      content: {
        intro: 'Fast queries, safe changes and clean tables: the three habits that separate a hobby database from a professional one.',
        examples: [
          { title: 'Index, then verify', sql: "CREATE INDEX idx_items_order ON order_items (order_id);\nEXPLAIN QUERY PLAN\nSELECT * FROM order_items WHERE order_id = 4;", explain: ['Create the index, then ask for the plan.', 'The word SEARCH in the plan proves the index is in use.'] },
        ],
        recap: {
          summary: [
            'An **index** speeds up lookups and slows writes. Check usage with `EXPLAIN QUERY PLAN` (SCAN is slow, SEARCH uses an index).',
            'Wrapping an indexed column in a function usually stops the index from being used.',
            'A **transaction** (`BEGIN` ... `COMMIT` / `ROLLBACK`) makes several statements succeed or fail together (ACID).',
            '`ON CONFLICT ... DO UPDATE` is an **upsert**; `INSERT OR IGNORE` skips duplicates; `RETURNING` hands back changed rows.',
            '**Normalization**: store each fact once and link tables with keys (1NF, 2NF, 3NF).',
            'One-to-many uses a foreign key on the many side; many-to-many uses a junction table.',
          ],
          syntaxRef: [
            { label: 'Index', code: 'CREATE INDEX idx_t_c ON t (c);\nEXPLAIN QUERY PLAN SELECT ...;' },
            { label: 'Transaction', code: 'BEGIN;\n  UPDATE ...;\n  UPDATE ...;\nCOMMIT;' },
            { label: 'Upsert', code: 'INSERT INTO t (k, n) VALUES (1, 5)\nON CONFLICT (k) DO UPDATE SET n = n + excluded.n;' },
          ],
          revision: [
            { q: 'Why not index every column?', a: 'Each index uses space and slows INSERT, UPDATE and DELETE. Index what you filter, join and sort by.' },
            { q: 'What does ROLLBACK do?', a: 'It undoes every change made since BEGIN.' },
            { q: 'What is a junction table?', a: 'A table with a foreign key to each side of a many-to-many relationship, one row per pairing.' },
            { q: 'What does 3NF say?', a: 'Non-key columns depend only on the key, not on other non-key columns.' },
          ],
        },
        tryIt: { prompt: 'Check the plan for an employee email lookup. We never created an index on email, so why does the plan mention one?', sql: "EXPLAIN QUERY PLAN\nSELECT * FROM employees WHERE email = 'meera.nair@acme.test';" },
        exercises: ['ex-recap-design'],
        quizId: 'quiz-ch16',
      },
    },
  ],
};
