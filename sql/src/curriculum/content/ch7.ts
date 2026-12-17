import type { Chapter } from '../types';

export const chapter7: Chapter = {
  number: 7,
  title: 'Insert, Update & Delete',
  description: 'Add, change and remove rows safely. Every change here happens in your private practice database.',
  lessons: [
    {
      id: '7.1',
      title: 'INSERT INTO',
      kind: 'lesson',
      content: {
        intro: '`INSERT INTO` adds new rows to a table. Until now you only read data; from here on you will change it. All changes affect **your practice copy** of the database, and **Reset Database** restores it at any time.',
        objectives: ['Insert a single row with named columns', 'Insert several rows at once', 'Rely on default values and auto-generated ids', 'Insert rows copied from another query'],
        sections: [
          { heading: 'Always name the columns', body: ['List the columns after the table name and supply values in the same order. If you skip a column that has a default (or is an `INTEGER PRIMARY KEY`), SQLite fills it in automatically.'] },
          { heading: 'Multiple rows and INSERT ... SELECT', body: ['Separate several value lists with commas to insert many rows in one statement. `INSERT INTO ... SELECT` copies rows produced by a query.'], callout: { kind: 'tip', text: 'Use the "Reset Database" button above the editor to undo experiments. Statements are not committed anywhere outside your browser tab.' } },
        ],
        syntax: { code: 'INSERT INTO table_name (column1, column2, ...)\nVALUES (value1, value2, ...);\n\nINSERT INTO table_name (column1, column2)\nVALUES (a, b), (c, d);' },
        examples: [
          { title: 'Add one product', sql: "INSERT INTO products (name, category, price, quantity)\nVALUES ('Laptop Sleeve', 'Accessories', 29.50, 80);", after: { label: 'The new row', sql: "SELECT * FROM products WHERE name = 'Laptop Sleeve';" }, explain: ['We name the four columns and supply four values.', 'product_id was omitted: SQLite assigned the next number automatically.'] },
          { title: 'Add several rows', sql: "INSERT INTO departments (name, location)\nVALUES ('Support', 'Chennai'),\n       ('Legal', 'Delhi');", after: { label: 'Departments now', sql: 'SELECT * FROM departments ORDER BY department_id;' }, explain: ['One statement inserted two rows.', 'department_id values 7 and 8 were generated.'] },
          { title: 'Copy rows with INSERT ... SELECT', sql: "CREATE TABLE expensive_archive (name TEXT, price REAL);\nINSERT INTO expensive_archive (name, price)\nSELECT name, price FROM products WHERE price > 200;", after: { label: 'Copied rows', sql: 'SELECT * FROM expensive_archive;' }, explain: ['The SELECT supplies the rows.', 'Its columns line up with the column list.'] },
          { title: 'A rule is enforced', sql: "INSERT INTO products (name, category, price, quantity)\nVALUES ('Broken', 'Accessories', -5, 1);", expectError: true, explain: ['The products table has CHECK (price >= 0).', 'SQLite rejects the row and tells you which constraint failed.'] },
        ],
        mistakes: [
          { title: 'Value count does not match columns', wrong: "INSERT INTO products (name, price) VALUES ('Pen');", why: 'Two columns were named but only one value was supplied.', fix: "INSERT INTO products (name, category, price, quantity) VALUES ('Pen', 'Stationery', 2, 10);" },
          { title: 'Omitting NOT NULL columns', wrong: "INSERT INTO products (name) VALUES ('Pen');", why: 'category and price are NOT NULL and have no default.', fix: 'Provide every required column.' },
        ],
        tryIt: { prompt: 'Insert a new customer, then SELECT it to confirm.', sql: "INSERT INTO customers (first_name, last_name, email, city, state, country)\nVALUES ('Ravi', 'Kumar', 'ravi.kumar@example.com', 'Chennai', 'Tamil Nadu', 'India');\n\nSELECT * FROM customers WHERE first_name = 'Ravi';" },
        exercises: ['ex-insert-product'],
        related: ['insert'],
      },
    },
    {
      id: '7.2',
      title: 'UPDATE',
      kind: 'lesson',
      content: {
        intro: '`UPDATE` changes values in existing rows. It is powerful and dangerous: **without a `WHERE` clause it changes every row**.',
        objectives: ['Update one or many columns', 'Limit an update with WHERE', 'Use expressions to calculate new values', 'Preview an UPDATE with a SELECT first'],
        sections: [
          { heading: 'The safe habit', body: ['Before running an UPDATE, write the same WHERE clause in a SELECT and check which rows it returns. If those are the rows you expect, change `SELECT * FROM` to `UPDATE ... SET`.'], callout: { kind: 'warning', text: 'UPDATE products SET price = 0; sets every price to zero. Always check for WHERE before pressing Run.' } },
          { heading: 'Expressions', body: ['The new value can use the old one: `SET price = price * 1.10` adds 10%. Change several columns by separating assignments with commas.'] },
        ],
        syntax: { code: 'UPDATE table_name\nSET column1 = value1, column2 = value2\nWHERE condition;' },
        examples: [
          { title: 'Update one row', sql: "UPDATE products\nSET price = 1149.00\nWHERE name = 'Laptop Pro 15';", after: { label: 'Result', sql: "SELECT name, price FROM products WHERE name = 'Laptop Pro 15';" }, explain: ['WHERE selects exactly one product.', 'SET assigns the new price.'] },
          { title: 'Percentage increase', sql: "UPDATE products\nSET price = ROUND(price * 1.10, 2)\nWHERE category = 'Furniture';", after: { label: 'Furniture prices', sql: "SELECT name, price FROM products WHERE category = 'Furniture';" }, explain: ['The new price is calculated from the old one.', 'Only the 3 Furniture rows change.'] },
          { title: 'Several columns', sql: "UPDATE orders\nSET status = 'Delivered', total_amount = total_amount + 5\nWHERE order_id = 4;", after: { label: 'Order 4', sql: 'SELECT order_id, status, total_amount FROM orders WHERE order_id = 4;' }, explain: ['Two assignments are separated by a comma.'] },
          { title: 'Preview first', sql: "SELECT order_id, status\nFROM orders\nWHERE status = 'Processing';", explain: ['Run this SELECT before the matching UPDATE.', 'Two rows would be changed: orders 6 and 12.'] },
        ],
        mistakes: [
          { title: 'Forgetting WHERE', wrong: 'UPDATE products SET quantity = 0;', why: 'Every product now has zero stock.', fix: "UPDATE products SET quantity = 0 WHERE name = 'Standing Desk';" },
          { title: 'Using AND in SET', wrong: 'SET status = 1 AND quantity = 2', why: 'AND is a logical operator; assignments are separated by commas.', fix: 'SET status = 1, quantity = 2' },
        ],
        tryIt: { prompt: 'Give everyone in the Sales department (id 2) a 5% raise, then check.', sql: 'UPDATE employees\nSET salary = ROUND(salary * 1.05)\nWHERE department_id = 2;\n\nSELECT first_name, salary FROM employees WHERE department_id = 2;' },
        exercises: ['ex-update-price', 'ex-update-shipped'],
        related: ['update'],
      },
    },
    {
      id: '7.3',
      title: 'DELETE FROM',
      kind: 'lesson',
      content: {
        intro: '`DELETE FROM` removes rows. Like UPDATE it relies on `WHERE`; without it, **all rows are deleted** (the table itself remains).',
        objectives: ['Delete specific rows with WHERE', 'Understand DELETE versus DROP TABLE', 'See how foreign keys protect related data'],
        sections: [
          { heading: 'Preview, then delete', body: ['Run the WHERE clause in a SELECT first. When it returns exactly the rows you mean, switch to `DELETE FROM`.'] },
          { heading: 'Foreign keys', body: ['Rows referenced by other tables cannot be deleted while those references exist. Deleting a product that appears in `order_items` fails with "FOREIGN KEY constraint failed". Remove the child rows first, or design the key with `ON DELETE CASCADE`.'], callout: { kind: 'note', text: 'DELETE removes rows but keeps the table. DROP TABLE removes the table itself (lesson 8.4).' } },
        ],
        syntax: { code: 'DELETE FROM table_name\nWHERE condition;' },
        examples: [
          { title: 'Delete a test record', sql: "INSERT INTO products (name, category, price, quantity)\nVALUES ('TEST ITEM', 'Testing', 1, 1);\n\nDELETE FROM products\nWHERE name = 'TEST ITEM';", after: { label: 'Any test items left?', sql: "SELECT COUNT(*) AS test_rows FROM products WHERE category = 'Testing';" }, explain: ['First a throw-away row is inserted.', 'DELETE with a precise WHERE removes only that row.'] },
          { title: 'Delete by condition', sql: "DELETE FROM order_items\nWHERE order_id IN (SELECT order_id FROM orders WHERE status = 'Cancelled');\n\nDELETE FROM orders\nWHERE status = 'Cancelled';", after: { label: 'Orders left', sql: 'SELECT COUNT(*) AS orders_left FROM orders;' }, explain: ['Child rows (order_items) are deleted first.', 'Then the cancelled orders themselves can go: 14 remain.'] },
          { title: 'Foreign key protection', sql: "DELETE FROM customers\nWHERE customer_id = 1;", expectError: true, explain: ['Customer 1 has orders.', 'SQLite refuses to orphan them and reports FOREIGN KEY constraint failed.'] },
        ],
        mistakes: [
          { title: 'DELETE without WHERE', wrong: 'DELETE FROM employees;', why: 'Every employee row is removed.', fix: 'DELETE FROM employees WHERE employee_id = 15;' },
          { title: 'Confusing DELETE and DROP', wrong: 'DELETE TABLE products;', why: 'That is not valid SQL.', fix: 'DELETE FROM products WHERE ... to remove rows; DROP TABLE products to remove the table.' },
        ],
        tryIt: { prompt: 'Insert a throw-away department and delete it again.', sql: "INSERT INTO departments (name, location) VALUES ('Temp', 'Nowhere');\nDELETE FROM departments WHERE name = 'Temp';\nSELECT * FROM departments;" },
        exercises: ['ex-delete-test-record'],
        related: ['delete'],
      },
    },
    {
      id: '7.4',
      title: 'Recap: Insert, Update, and Delete',
      kind: 'recap',
      content: {
        intro: 'You can now add, change and remove data. The golden rule: **check your WHERE clause first**.',
        examples: [
          { title: 'A mini transaction', sql: "INSERT INTO products (name, category, price, quantity)\nVALUES ('Gift Card', 'Accessories', 50, 100);\n\nUPDATE products SET quantity = quantity - 5 WHERE name = 'Phone Stand';\n\nSELECT name, quantity FROM products WHERE name IN ('Gift Card', 'Phone Stand');", explain: ['One INSERT and one UPDATE, followed by a SELECT to verify.'] },
        ],
        recap: {
          summary: [
            '`INSERT INTO t (cols) VALUES (...)` adds rows; name the columns.',
            '`UPDATE t SET col = value WHERE ...` changes rows. No WHERE = all rows.',
            '`DELETE FROM t WHERE ...` removes rows. No WHERE = all rows.',
            'Preview the WHERE with a SELECT before UPDATE or DELETE.',
            'Foreign keys and CHECK / NOT NULL constraints can reject a change.',
          ],
          syntaxRef: [
            { label: 'Insert', code: "INSERT INTO t (a, b) VALUES (1, 'x'), (2, 'y');" },
            { label: 'Update', code: 'UPDATE t SET a = a + 1 WHERE id = 5;' },
            { label: 'Delete', code: 'DELETE FROM t WHERE id = 5;' },
          ],
          revision: [
            { q: 'What happens if you run DELETE FROM products; ?', a: 'Every row is deleted (or foreign keys block it), but the table stays.' },
            { q: 'How do you add several rows in one INSERT?', a: 'List several value tuples separated by commas.' },
            { q: 'How can you preview an UPDATE?', a: 'Run a SELECT with the same WHERE first.' },
          ],
        },
        tryIt: { prompt: 'Practise the full cycle on the departments table.', sql: "INSERT INTO departments (name, location) VALUES ('Pilot', 'Goa');\nUPDATE departments SET location = 'Kochi' WHERE name = 'Pilot';\nSELECT * FROM departments WHERE name = 'Pilot';\nDELETE FROM departments WHERE name = 'Pilot';" },
        exercises: ['ex-recap-dml'],
        quizId: 'quiz-ch7',
      },
    },
  ],
};
