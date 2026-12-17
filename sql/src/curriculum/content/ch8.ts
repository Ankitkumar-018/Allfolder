import type { Chapter } from '../types';

export const chapter8: Chapter = {
  number: 8,
  title: 'Working With Tables',
  description: 'Design and change the structure of your database with CREATE, ALTER and DROP.',
  lessons: [
    {
      id: '8.1',
      title: 'Working With Tables',
      kind: 'lesson',
      content: {
        intro: 'So far you queried and changed **data**. Now you will change the **structure**: the tables and columns themselves. Statements that define structure are called **DDL** (Data Definition Language).',
        objectives: ['Distinguish data statements from structure statements', 'Know SQLite\'s core data types', 'Inspect the tables in a database'],
        sections: [
          { heading: 'SQLite data types', body: ['SQLite uses **type affinity**: columns are declared as `INTEGER`, `REAL`, `TEXT`, `BLOB` or `NUMERIC`, and SQLite stores values flexibly. A declared `VARCHAR(50)` is accepted but the length is **not enforced**.'], callout: { kind: 'dialect', text: 'MySQL and PostgreSQL enforce column types and VARCHAR lengths strictly. SQLite is more permissive unless you create the table with the STRICT option.' } },
          { heading: 'Looking inside the database', body: ['SQLite keeps its catalog in a table called `sqlite_master`. Query it to list tables, views and indexes. `PRAGMA table_info(table)` lists a table\'s columns. SQLite has no `SHOW TABLES` or `DESCRIBE`.'] },
        ],
        syntax: { code: "SELECT name FROM sqlite_master WHERE type = 'table';\nPRAGMA table_info(products);" },
        examples: [
          { title: 'List all tables', sql: "SELECT name, type\nFROM sqlite_master\nWHERE type = 'table' AND name NOT LIKE 'sqlite_%'\nORDER BY name;", explain: ['sqlite_master holds one row per schema object.', 'The filter hides SQLite\'s internal tables.'] },
          { title: 'Describe a table', sql: 'PRAGMA table_info(products);', explain: ['One row per column.', '`pk` = 1 marks the primary key and `notnull` = 1 marks NOT NULL columns.'] },
          { title: 'The CREATE statement SQLite stored', sql: "SELECT sql\nFROM sqlite_master\nWHERE name = 'orders';", explain: ['SQLite remembers the exact CREATE TABLE text.', 'Reading it is a quick way to see constraints.'] },
        ],
        mistakes: [
          { title: 'Using MySQL commands', wrong: 'SHOW TABLES;', why: 'SQLite has no SHOW. The editor will tell you so.', fix: "SELECT name FROM sqlite_master WHERE type = 'table';" },
        ],
        tryIt: { prompt: 'Describe the employees table.', sql: 'PRAGMA table_info(employees);' },
        exercises: ['ex-list-tables'],
        related: ['sqlite-master', 'data-types'],
      },
    },
    {
      id: '8.2',
      title: 'CREATE TABLE',
      kind: 'lesson',
      content: {
        intro: '`CREATE TABLE` defines a new table: its name, its columns, their types, and optional rules (constraints).',
        objectives: ['Write a CREATE TABLE statement', 'Choose sensible column types', 'Add DEFAULT values and basic constraints', 'Create a table only if it does not exist'],
        sections: [
          { heading: 'Anatomy', body: ['Inside the parentheses each column is `name type [constraints]`, separated by commas. Use `INTEGER PRIMARY KEY` for an id that SQLite generates for you.', '`DEFAULT` supplies a value when an INSERT omits the column. `IF NOT EXISTS` prevents an error when the table is already there.'] },
        ],
        syntax: { code: 'CREATE TABLE [IF NOT EXISTS] table_name (\n  column1 TYPE [constraints],\n  column2 TYPE [constraints],\n  ...\n);' },
        examples: [
          { title: 'A suppliers table', sql: "CREATE TABLE suppliers (\n  supplier_id INTEGER PRIMARY KEY,\n  name        TEXT NOT NULL,\n  country     TEXT,\n  active      INTEGER DEFAULT 1\n);\n\nINSERT INTO suppliers (name, country) VALUES ('Acme Parts', 'India');", after: { label: 'Rows', sql: 'SELECT * FROM suppliers;' }, explain: ['supplier_id is generated automatically.', 'active gets its DEFAULT of 1 because we did not supply it.'] },
          { title: 'Create from a query', sql: "CREATE TABLE electronics AS\nSELECT product_id, name, price\nFROM products\nWHERE category = 'Electronics';", after: { label: 'New table', sql: 'SELECT * FROM electronics;' }, explain: ['CREATE TABLE ... AS SELECT builds a table from query results.', 'It copies data but not constraints.'] },
          { title: 'IF NOT EXISTS', sql: 'CREATE TABLE IF NOT EXISTS departments (department_id INTEGER);\nSELECT COUNT(*) AS departments FROM departments;', explain: ['The departments table already exists, so nothing happens and no error is raised.', 'The existing 6 rows are untouched.'] },
          { title: 'Creating an existing table fails', sql: 'CREATE TABLE products (id INTEGER);', expectError: true, explain: ['products already exists.', 'SQLite refuses to overwrite it.'] },
        ],
        mistakes: [
          { title: 'Trailing comma', wrong: 'CREATE TABLE t (id INTEGER, name TEXT,);', why: 'A comma after the last column is a syntax error.', fix: 'Remove the final comma.' },
          { title: 'AUTO_INCREMENT', wrong: 'id INT AUTO_INCREMENT PRIMARY KEY', why: 'AUTO_INCREMENT is MySQL. SQLite does not reject it, it silently reads it as part of an odd type name, so no ids are generated and new rows get a NULL id. The editor shows a warning when it sees this.', fix: 'id INTEGER PRIMARY KEY' },
        ],
        tryIt: { prompt: 'Create a table of coupons and add a row.', sql: "CREATE TABLE coupons (\n  code TEXT PRIMARY KEY,\n  percent_off INTEGER NOT NULL\n);\nINSERT INTO coupons VALUES ('WELCOME10', 10);\nSELECT * FROM coupons;" },
        exercises: ['ex-create-suppliers'],
        related: ['create-table'],
      },
    },
    {
      id: '8.3',
      title: 'ALTER TABLE',
      kind: 'lesson',
      content: {
        intro: '`ALTER TABLE` changes an existing table without losing its data: add a column, rename a column or table, or drop a column.',
        objectives: ['Add a column with ADD COLUMN', 'Rename tables and columns', 'Drop a column', 'Know what SQLite cannot alter'],
        sections: [
          { heading: 'What SQLite supports', body: ['SQLite supports `RENAME TO`, `RENAME COLUMN`, `ADD COLUMN` and `DROP COLUMN` (3.35+). Existing rows get the new column\'s `DEFAULT` (or NULL).'], callout: { kind: 'dialect', text: 'SQLite does NOT support MODIFY / ALTER COLUMN TYPE, or adding a constraint to an existing column. For those you create a new table, copy the data, drop the old table and rename the new one. MySQL and PostgreSQL can do them directly.' } },
        ],
        syntax: { code: 'ALTER TABLE table_name ADD COLUMN column_name TYPE [DEFAULT value];\nALTER TABLE table_name RENAME COLUMN old TO new;\nALTER TABLE table_name RENAME TO new_name;\nALTER TABLE table_name DROP COLUMN column_name;' },
        examples: [
          { title: 'Add a column', sql: 'ALTER TABLE products ADD COLUMN discount_percent REAL DEFAULT 0;', after: { label: 'Existing rows got the default', sql: 'SELECT name, discount_percent FROM products LIMIT 3;' }, explain: ['A new column appears on every row.', 'DEFAULT 0 fills in existing rows.'] },
          { title: 'Rename a column', sql: 'ALTER TABLE departments RENAME COLUMN location TO city;', after: { label: 'Columns now', sql: 'SELECT * FROM departments LIMIT 2;' }, explain: ['Data is untouched; only the name changes.'] },
          { title: 'Drop a column', sql: 'ALTER TABLE employees DROP COLUMN hire_date;', after: { label: 'Columns now', sql: 'PRAGMA table_info(employees);' }, explain: ['DROP COLUMN removes the column and its data permanently.'] },
          { title: 'Rename a table', sql: 'CREATE TABLE temp_import (id INTEGER, payload TEXT);\nALTER TABLE temp_import RENAME TO staging_import;\nSELECT name FROM sqlite_master WHERE name LIKE \'%import\';', explain: ['RENAME TO changes only the table name.'] },
          { title: 'Unsupported: MODIFY', sql: 'ALTER TABLE products MODIFY COLUMN price INTEGER;', expectError: true, explain: ['This works in MySQL but not SQLite.', 'The playground reports the error and explains the SQLite workaround.'] },
        ],
        mistakes: [
          { title: 'Dropping a column used elsewhere', why: 'DROP COLUMN fails if the column is part of a PRIMARY KEY, UNIQUE constraint, index or foreign key.', fix: 'Remove the dependency first or rebuild the table.' },
        ],
        tryIt: { prompt: 'Add a `rating` column to products and check the table structure.', sql: 'ALTER TABLE products ADD COLUMN rating REAL;\nPRAGMA table_info(products);' },
        exercises: ['ex-alter-add-column', 'ex-alter-rename-table'],
        related: ['alter-table'],
      },
    },
    {
      id: '8.4',
      title: 'DROP TABLE',
      kind: 'lesson',
      content: {
        intro: '`DROP TABLE` permanently deletes a table **and all its data**. There is no undo, so use it carefully, and always with `IF EXISTS` in scripts.',
        objectives: ['Drop a table', 'Use IF EXISTS to avoid errors', 'Understand the order of dropping related tables', 'Recover your playground with Reset Database'],
        sections: [
          { heading: 'DROP versus DELETE', body: ['`DELETE FROM t` removes rows and keeps the table. `DROP TABLE t` removes the table, its rows, its indexes and its triggers.'] },
          { heading: 'Relationships', body: ['A table referenced by a foreign key cannot be dropped while foreign keys are enforced and the referencing rows exist. Drop child tables first.'], callout: { kind: 'tip', text: 'You can safely experiment: Reset Database recreates every sample table.' } },
        ],
        syntax: { code: 'DROP TABLE [IF EXISTS] table_name;' },
        examples: [
          { title: 'Drop a scratch table', sql: 'CREATE TABLE scratch (id INTEGER);\nDROP TABLE scratch;\nSELECT name FROM sqlite_master WHERE name = \'scratch\';', explain: ['The table is created and then dropped.', 'The final SELECT returns nothing: it is gone.'] },
          { title: 'IF EXISTS', sql: 'DROP TABLE IF EXISTS no_such_table;\nSELECT \'no error\' AS result;', explain: ['No table with that name exists, but IF EXISTS makes the statement succeed quietly.'] },
          { title: 'Dropping a missing table fails', sql: 'DROP TABLE no_such_table;', expectError: true, explain: ['Without IF EXISTS SQLite reports "no such table".'] },
          { title: 'Dropping a referenced table', sql: 'DROP TABLE customers;', expectError: true, explain: ['orders references customers through a foreign key.', 'SQLite blocks the drop while rows reference it.'] },
        ],
        mistakes: [
          { title: 'Dropping instead of deleting', wrong: 'DROP TABLE orders;  -- meant to remove old orders', why: 'The whole table disappears.', fix: "DELETE FROM orders WHERE order_date < '2024-01-01';" },
        ],
        tryIt: { prompt: 'Create and drop your own table, then check sqlite_master.', sql: 'CREATE TABLE temp_notes (id INTEGER);\nDROP TABLE IF EXISTS temp_notes;\nSELECT name FROM sqlite_master WHERE type = \'table\';' },
        exercises: ['ex-drop-temp'],
        related: ['drop-table'],
      },
    },
    {
      id: '8.5',
      title: 'Recap: Working With Tables',
      kind: 'recap',
      content: {
        intro: 'CREATE, ALTER and DROP shape the database itself.',
        examples: [
          { title: 'The whole lifecycle', sql: "CREATE TABLE warehouses (warehouse_id INTEGER PRIMARY KEY, city TEXT NOT NULL);\nALTER TABLE warehouses ADD COLUMN capacity INTEGER DEFAULT 0;\nINSERT INTO warehouses (city, capacity) VALUES ('Pune', 5000);\nSELECT * FROM warehouses;", explain: ['Create, extend, populate and read a table in one script.'] },
        ],
        recap: {
          summary: [
            '`CREATE TABLE` defines columns, types and constraints.',
            'SQLite types: INTEGER, REAL, TEXT, BLOB, NUMERIC (flexible type affinity).',
            '`ALTER TABLE` can ADD COLUMN, RENAME COLUMN, RENAME TO and DROP COLUMN in SQLite; not MODIFY.',
            '`DROP TABLE IF EXISTS` removes a table and all its data.',
            'Inspect structure with `sqlite_master` and `PRAGMA table_info`.',
          ],
          syntaxRef: [
            { label: 'Create', code: 'CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' },
            { label: 'Alter', code: 'ALTER TABLE t ADD COLUMN c TEXT;' },
            { label: 'Drop', code: 'DROP TABLE IF EXISTS t;' },
          ],
          revision: [
            { q: 'Which statement lists tables in SQLite?', a: "SELECT name FROM sqlite_master WHERE type = 'table';" },
            { q: 'Can SQLite change a column\'s data type with ALTER TABLE?', a: 'No. Rebuild the table.' },
            { q: 'What does IF EXISTS do?', a: 'Prevents an error when the table is missing.' },
          ],
        },
        tryIt: { prompt: 'Build a small table of your own.', sql: "CREATE TABLE reading_list (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL,\n  finished INTEGER DEFAULT 0\n);\nINSERT INTO reading_list (title) VALUES ('SQL for Beginners');\nSELECT * FROM reading_list;" },
        exercises: ['ex-recap-tables'],
        quizId: 'quiz-ch8',
      },
    },
  ],
};
