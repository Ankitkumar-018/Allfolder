import type { Quiz, QuizQuestion, QuestionType } from './types';
import { ADVANCED_QUIZZES } from './advanced';

const TF = ['True', 'False'];
let counter = 0;
function q(
  type: QuestionType, prompt: string, options: string[], answer: number, explanation: string,
  extra: { sql?: string; verify?: QuizQuestion['verify'] } = {},
): QuizQuestion {
  counter += 1;
  return { id: `q${counter}`, type, prompt, options, answer, explanation, ...extra };
}

export const QUIZZES: Quiz[] = [
  // ─────────────── Chapter 2: the three filtering quizzes inside lesson 2.3 ───────────────
  {
    id: 'quiz-filter-state', title: 'Quiz: Filtering User by State', lessonId: '2.3',
    description: 'Practise reading and predicting WHERE filters on the customers table.',
    questions: [
      q('query-interpretation', 'What does this query return?',
        ['The first names of customers who live in Texas', 'The first names of all customers', 'The state of every customer', 'An error, because Texas must be uppercase'], 0,
        "WHERE keeps only rows where state equals 'Texas'. SELECT then returns just the first_name column of those rows (Liam, Noah and Ethan).",
        { sql: "SELECT first_name\nFROM customers\nWHERE state = 'Texas';", verify: { sql: "SELECT first_name FROM customers WHERE state = 'Texas'", rowCount: 3 } }),
      q('sql-result', 'How many rows does this query return?',
        ['2', '3', '5', '8'], 2,
        '3 customers live in Texas and 2 in California. OR keeps a row when either condition is true, so 3 + 2 = 5 rows.',
        { sql: "SELECT *\nFROM customers\nWHERE state = 'Texas' OR state = 'California';", verify: { sql: "SELECT * FROM customers WHERE state = 'Texas' OR state = 'California'", rowCount: 5 } }),
      q('predict-output', 'What is the output of this query?',
        ['0 rows', '1 row', '3 rows', 'An error'], 0,
        'AND requires both conditions. Texas customers are in the USA, none are in India, so no row satisfies both: the result is empty (not an error).',
        { sql: "SELECT first_name\nFROM customers\nWHERE state = 'Texas' AND country = 'India';", verify: { sql: "SELECT first_name FROM customers WHERE state = 'Texas' AND country = 'India'", rowCount: 0 } }),
      q('true-false', "In SQLite, `state = 'texas'` (all lowercase) matches rows where state is 'Texas'.",
        TF, 1,
        "False. In SQLite, = on text is case-sensitive by default, so 'texas' does not equal 'Texas'. (LIKE, on the other hand, ignores case for ASCII letters.)",
        { verify: { sql: "SELECT * FROM customers WHERE state = 'texas'", rowCount: 0 } }),
      q('multiple-choice', 'Which WHERE clause correctly filters customers living in Texas?',
        ['WHERE state = Texas', "WHERE state = 'Texas'", "WHERE state := 'Texas'", 'WHERE state IS Texas'], 1,
        "Text values are written in single quotes. Without quotes, Texas would be read as a column name and SQLite would report 'no such column'."),
    ],
  },
  {
    id: 'quiz-not', title: 'Quiz: Using NOT in Conditions', lessonId: '2.3',
    description: 'Check you can negate conditions with NOT and <>.',
    questions: [
      q('sql-result', 'How many rows does this query return?',
        ['6', '8', '14', '0'], 1,
        'There are 14 products and 6 of them are Electronics, so NOT category = \'Electronics\' leaves 8.',
        { sql: "SELECT name\nFROM products\nWHERE NOT category = 'Electronics';", verify: { sql: "SELECT name FROM products WHERE NOT category = 'Electronics'", rowCount: 8 } }),
      q('true-false', 'For a column without NULLs, `NOT price > 100` returns the same rows as `price <= 100`.',
        TF, 0, 'Negating "greater than" gives "less than or equal to". Both include a price of exactly 100.'),
      q('multiple-choice', "Which condition is equivalent to NOT (country = 'UAE')?",
        ["country = 'UAE'", "country <> 'UAE'", "country LIKE 'UAE'", "country IN ('UAE')"], 1,
        '<> means "not equal to", so it expresses the same test as NOT with =.'),
      q('predict-output', 'What single value does this query return?',
        ['4', '10', '14', '0'], 1,
        'Four products cost less than 20 (Notebook Pack, Ballpoint Pens, Water Bottle, Phone Stand). NOT removes them: 14 - 4 = 10.',
        { sql: 'SELECT COUNT(*)\nFROM products\nWHERE NOT (price < 20);', verify: { sql: 'SELECT COUNT(*) FROM products WHERE NOT (price < 20)', firstCell: 10 } }),
      q('query-interpretation', 'Which orders does this query return?',
        ['Delivered and Shipped orders', 'Only Cancelled orders', 'Only Processing orders', 'All orders'], 0,
        'Excluding Cancelled and Processing leaves Delivered and Shipped, 9 + 3 = 12 orders.',
        { sql: "SELECT order_id\nFROM orders\nWHERE NOT status = 'Cancelled'\n  AND NOT status = 'Processing';", verify: { sql: "SELECT order_id FROM orders WHERE NOT status = 'Cancelled' AND NOT status = 'Processing'", rowCount: 12 } }),
    ],
  },
  {
    id: 'quiz-combining', title: 'Quiz: Combining Conditions', lessonId: '2.3',
    description: 'AND, OR and NOT together: operator precedence and parentheses.',
    questions: [
      q('sql-result', 'How many rows does this query return? (AND is evaluated before OR.)',
        ['0', '2', '3', '5'], 2,
        "It reads as: Furniture OR (Stationery AND price > 100). All 3 Furniture products match; no Stationery product costs over 100. Total 3.",
        { sql: "SELECT name\nFROM products\nWHERE category = 'Furniture'\n   OR category = 'Stationery' AND price > 100;", verify: { sql: "SELECT name FROM products WHERE category = 'Furniture' OR category = 'Stationery' AND price > 100", rowCount: 3 } }),
      q('sql-result', 'Parentheses change the meaning. How many rows now?',
        ['0', '2', '3', '5'], 1,
        '(Furniture OR Stationery) gives 5 products; AND price > 100 keeps only Office Chair (249) and Standing Desk (480).',
        { sql: "SELECT name\nFROM products\nWHERE (category = 'Furniture' OR category = 'Stationery')\n  AND price > 100;", verify: { sql: "SELECT name FROM products WHERE (category = 'Furniture' OR category = 'Stationery') AND price > 100", rowCount: 2 } }),
      q('true-false', 'In SQL, AND has higher precedence than OR.', TF, 0, 'AND binds tighter than OR, like multiplication before addition. Use parentheses to make your intent explicit.'),
      q('predict-output', 'What does this query return?',
        ['Emma', 'Emma and Liam', 'Liam, Noah and Ethan', 'No rows'], 0,
        'USA has 6 customers. Removing Texas (Liam, Noah, Ethan) and California (Olivia, Sophia) leaves only Emma from Washington.',
        { sql: "SELECT first_name\nFROM customers\nWHERE country = 'USA'\n  AND NOT (state = 'Texas' OR state = 'California');", verify: { sql: "SELECT first_name FROM customers WHERE country = 'USA' AND NOT (state = 'Texas' OR state = 'California')", rowCount: 1, firstCell: 'Emma' } }),
      q('multiple-choice', 'What is wrong with `WHERE price > 100 AND < 500`?',
        ['Nothing, it is valid', 'The second condition is missing the column name', 'AND cannot be used with numbers', 'It should use OR'], 1,
        'Each condition must be complete. Write price > 100 AND price < 500, or price BETWEEN 100 AND 500 (inclusive).'),
    ],
  },

  // ─────────────── Chapter quizzes ───────────────
  {
    id: 'quiz-ch1', title: 'Chapter 1 Quiz: Introduction to SQL', lessonId: '1.2',
    description: 'Databases, tables and your first SELECT queries.',
    questions: [
      q('multiple-choice', 'What does the SELECT statement do?', ['Deletes rows', 'Retrieves data from tables', 'Creates a table', 'Changes a column type'], 1, 'SELECT reads data. It never changes the stored rows.'),
      q('multiple-choice', 'Which query returns every column of the customers table?', ['SELECT ALL customers;', 'SELECT * FROM customers;', 'GET * FROM customers;', 'FROM customers SELECT *;'], 1, 'The shape is SELECT columns FROM table, and * means all columns.'),
      q('sql-result', 'How many rows does this query return?', ['2', '14', '1', '16'], 1, 'There is no WHERE clause, so every one of the 14 products is returned (only two columns of each).', { sql: 'SELECT name, price\nFROM products;', verify: { sql: 'SELECT name, price FROM products', rowCount: 14 } }),
      q('true-false', 'SQL keywords such as SELECT must be written in uppercase to work.', TF, 1, 'Keywords are not case-sensitive. Uppercase is only a readability convention.'),
      q('query-interpretation', 'How many rows does this query return?', ['16', '8', '1', '3'], 1, 'DISTINCT removes duplicate countries. The 16 customers come from 8 different countries.', { sql: 'SELECT DISTINCT country\nFROM customers;', verify: { sql: 'SELECT DISTINCT country FROM customers', rowCount: 8 } }),
    ],
  },
  {
    id: 'quiz-ch2', title: 'Chapter 2 Quiz: Filter Records', lessonId: '2.8',
    description: 'WHERE, IN, BETWEEN, LIKE, wildcards and LIMIT.',
    questions: [
      q('multiple-choice', 'Which operator tests a value against a list?', ['BETWEEN', 'LIKE', 'IN', 'LIMIT'], 2, "IN (...) matches any value in the list: category IN ('Furniture', 'Stationery')."),
      q('predict-output', 'What single value does this query return?', ['3', '5', '7', '14'], 1, 'Prices 25, 85, 45, 35 and 59 fall in the inclusive range 25–85, giving 5.', { sql: 'SELECT COUNT(*)\nFROM products\nWHERE price BETWEEN 25 AND 85;', verify: { sql: 'SELECT COUNT(*) FROM products WHERE price BETWEEN 25 AND 85', firstCell: 5 } }),
      q('sql-result', 'How many rows does this query return?', ['1', '2', '3', '14'], 1, "'Standing Desk' and 'Desk Lamp' both contain Desk.", { sql: "SELECT name\nFROM products\nWHERE name LIKE '%Desk%';", verify: { sql: "SELECT name FROM products WHERE name LIKE '%Desk%'", rowCount: 2 } }),
      q('multiple-choice', "What is the difference between '_' and '%' in LIKE?", ['No difference', '_ matches exactly one character, % matches any number', '% matches exactly one character, _ matches any number', '_ is only for numbers'], 1, "_ is a one-character wildcard; % matches zero or more characters."),
      q('predict-output', 'What is the first row returned?', ['Laptop Pro 15', 'Standing Desk', 'Monitor 27 inch', 'Ballpoint Pens (10)'], 0, 'ORDER BY price DESC puts the most expensive product first, and LIMIT 2 keeps two rows.', { sql: 'SELECT name\nFROM products\nORDER BY price DESC\nLIMIT 2;', verify: { sql: 'SELECT name FROM products ORDER BY price DESC LIMIT 2', rowCount: 2, firstCell: 'Laptop Pro 15' } }),
      q('true-false', 'LIMIT 5 without ORDER BY always returns the five cheapest rows.', TF, 1, 'Without ORDER BY the row order is not guaranteed. Sort first, then LIMIT.'),
    ],
  },
  {
    id: 'quiz-ch3', title: 'Chapter 3 Quiz: SQL Aggregate Functions', lessonId: '3.5',
    description: 'COUNT, SUM, AVG, MIN and MAX.',
    questions: [
      q('predict-output', 'What does this query return? (15 employees in total.)', ['15', '10', '5', '14'], 1, 'COUNT(column) ignores NULLs. Five employees have no manager (NULL), so 10 are counted.', { sql: 'SELECT COUNT(manager_id)\nFROM employees;', verify: { sql: 'SELECT COUNT(manager_id) FROM employees', firstCell: 10 } }),
      q('sql-result', 'What is the result?', ['196.32', '1200', '6.5', '14'], 0, 'The 14 prices add up to 2748.5; divided by 14 that is 196.32 (rounded).', { sql: 'SELECT ROUND(AVG(price), 2)\nFROM products;', verify: { sql: 'SELECT ROUND(AVG(price), 2) FROM products', firstCell: 196.32 } }),
      q('predict-output', 'What is the result?', ['95000', '150000', '55000', '205000'], 0, 'MAX(salary) is 150000 and MIN(salary) is 55000. The difference is 95000.', { sql: 'SELECT MAX(salary) - MIN(salary)\nFROM employees;', verify: { sql: 'SELECT MAX(salary) - MIN(salary) FROM employees', firstCell: 95000 } }),
      q('true-false', 'Aggregate functions such as COUNT() can be used directly in a WHERE clause.', TF, 1, 'WHERE runs before aggregation. Filter aggregated values with HAVING instead.'),
      q('multiple-choice', 'Which expression counts how many different countries there are?', ['COUNT(country)', 'COUNT(DISTINCT country)', 'DISTINCT COUNT(country)', 'SUM(country)'], 1, 'COUNT(DISTINCT col) counts each different value once.'),
      q('predict-output', 'What is the total of the cancelled orders?', ['570', '480', '90', '1000'], 0, 'Cancelled orders are #8 (480) and #16 (90): 570.', { sql: "SELECT SUM(total_amount)\nFROM orders\nWHERE status = 'Cancelled';", verify: { sql: "SELECT SUM(total_amount) FROM orders WHERE status = 'Cancelled'", firstCell: 570 } }),
    ],
  },
  {
    id: 'quiz-ch4', title: 'Chapter 4 Quiz: Organize Records', lessonId: '4.6',
    description: 'ORDER BY, GROUP BY, HAVING and CASE.',
    questions: [
      q('multiple-choice', 'In which order does SQL logically evaluate these clauses?', ['ORDER BY, WHERE, GROUP BY, HAVING', 'WHERE, GROUP BY, HAVING, ORDER BY', 'GROUP BY, WHERE, ORDER BY, HAVING', 'HAVING, WHERE, GROUP BY, ORDER BY'], 1, 'Rows are filtered (WHERE), grouped (GROUP BY), groups are filtered (HAVING), and finally the result is sorted (ORDER BY).'),
      q('predict-output', 'Which status is returned?', ['Delivered', 'Shipped', 'Processing', 'Cancelled'], 0, 'Delivered has 9 orders, the most of any status.', { sql: 'SELECT status, COUNT(*)\nFROM orders\nGROUP BY status\nORDER BY COUNT(*) DESC\nLIMIT 1;', verify: { sql: 'SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY COUNT(*) DESC LIMIT 1', firstCell: 'Delivered' } }),
      q('multiple-choice', 'What is the difference between WHERE and HAVING?', ['None', 'WHERE filters rows before grouping; HAVING filters groups after', 'HAVING filters rows before grouping; WHERE filters groups', 'HAVING can only be used with ORDER BY'], 1, 'WHERE cannot use aggregates; HAVING can.'),
      q('multiple-choice', 'What does CASE return when no WHEN matches and there is no ELSE?', ['0', 'An empty string', 'NULL', 'An error'], 2, 'Without ELSE, unmatched rows get NULL.'),
      q('true-false', 'ORDER BY sorts in ascending order unless DESC is specified.', TF, 0, 'ASC is the default.'),
      q('sql-result', 'How many rows does this query return?', ['1', '2', '4', '6'], 1, 'Engineering and Sales both have 4 employees.', { sql: 'SELECT department_id, COUNT(*)\nFROM employees\nGROUP BY department_id\nHAVING COUNT(*) > 3;', verify: { sql: 'SELECT department_id, COUNT(*) FROM employees GROUP BY department_id HAVING COUNT(*) > 3', rowCount: 2 } }),
    ],
  },
  {
    id: 'quiz-ch5', title: 'Chapter 5 Quiz: SQL JOINs', lessonId: '5.6',
    description: 'INNER, LEFT, RIGHT and FULL joins.',
    questions: [
      q('multiple-choice', 'Which join returns only rows with a match in both tables?', ['LEFT JOIN', 'INNER JOIN', 'FULL JOIN', 'RIGHT JOIN'], 1, 'INNER JOIN drops unmatched rows from both sides.'),
      q('multiple-choice', 'In customers LEFT JOIN orders, what do customers without orders look like?', ['They are removed', 'They appear with NULL in the orders columns', 'They cause an error', 'They appear twice'], 1, 'LEFT JOIN keeps every row from the left table.'),
      q('sql-result', 'What number does this query return?', ['12', '16', '20', '4'], 1, 'Every one of the 16 orders belongs to a customer, so the inner join has 16 rows.', { sql: 'SELECT COUNT(*)\nFROM customers c\nINNER JOIN orders o ON c.customer_id = o.customer_id;', verify: { sql: 'SELECT COUNT(*) FROM customers c INNER JOIN orders o ON c.customer_id = o.customer_id', firstCell: 16 } }),
      q('sql-result', 'What number does this query return?', ['16', '20', '12', '32'], 1, '16 matched rows plus 4 customers without orders (each kept once with NULLs) = 20.', { sql: 'SELECT COUNT(*)\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id;', verify: { sql: 'SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id', firstCell: 20 } }),
      q('true-false', 'The SQLite used in this course supports RIGHT JOIN and FULL JOIN.', TF, 0, 'Support was added in SQLite 3.39 (2022). Older SQLite versions require rewriting them as LEFT JOINs.', { verify: { sql: 'SELECT COUNT(*) FROM employees e FULL JOIN departments d ON e.department_id = d.department_id', firstCell: 16 } }),
      q('multiple-choice', 'What happens if you forget the ON condition in an INNER JOIN?', ['Nothing, it still works the same', 'SQLite returns every combination of rows (Cartesian product)', 'Only the first row matches', 'The query is rejected as an error in all cases'], 1, 'In SQLite a join without ON pairs every row with every row, which is rarely what you want.'),
    ],
  },
  {
    id: 'quiz-ch6', title: 'Chapter 6 Quiz: Subquery', lessonId: '6.2',
    description: 'Queries inside queries.',
    questions: [
      q('multiple-choice', 'What is a subquery?', ['A query stored on disk', 'A SELECT nested inside another statement', 'A faster kind of JOIN', 'A type of index'], 1, 'A subquery is a query in parentheses used inside another query.'),
      q('predict-output', 'What single number is returned?', ['5', '7', '9', '14'], 0, 'The inner query gives the average price (196.32); five products cost more.', { sql: 'SELECT COUNT(*)\nFROM products\nWHERE price > (SELECT AVG(price) FROM products);', verify: { sql: 'SELECT COUNT(*) FROM products WHERE price > (SELECT AVG(price) FROM products)', firstCell: 5 } }),
      q('multiple-choice', 'When a subquery is compared with > it must return…', ['Many rows and many columns', 'A single value (one row, one column)', 'Zero columns', 'A table name'], 1, 'A scalar subquery produces exactly one value.'),
      q('sql-result', 'How many customers does this return?', ['4', '12', '16', '0'], 0, '12 customers have orders, so 16 − 12 = 4 customers have none.', { sql: 'SELECT first_name\nFROM customers\nWHERE customer_id NOT IN (SELECT customer_id FROM orders);', verify: { sql: 'SELECT first_name FROM customers WHERE customer_id NOT IN (SELECT customer_id FROM orders)', rowCount: 4 } }),
      q('true-false', 'A subquery used in a WHERE clause is written inside parentheses.', TF, 0, 'Parentheses delimit the inner query.'),
    ],
  },
  {
    id: 'quiz-ch7', title: 'Chapter 7 Quiz: Insert, Update & Delete', lessonId: '7.4',
    description: 'Changing data safely.',
    questions: [
      q('multiple-choice', 'What happens when you run UPDATE without a WHERE clause?', ['Nothing', 'Every row is updated', 'Only the first row is updated', 'SQLite refuses to run it'], 1, 'Without WHERE, every row matches. Always check your WHERE before running UPDATE or DELETE.'),
      q('true-false', 'DELETE FROM products; removes the products table itself.', TF, 1, 'It removes all rows but keeps the (empty) table. DROP TABLE removes the table.'),
      q('multiple-choice', 'Which statement adds a row correctly?', ["INSERT products VALUES ('Pen', 2);", "INSERT INTO products (name, price) VALUES ('Pen', 2);", "ADD INTO products (name, price) VALUES ('Pen', 2);", "INSERT INTO products SET name = 'Pen';"], 1, 'INSERT INTO table (columns) VALUES (values); is the portable form. SET is MySQL-only.'),
      q('query-interpretation', 'How many rows does this statement change?', ['1', '2', '14', '0'], 1, 'Two products are Stationery: Notebook Pack and Ballpoint Pens.', { sql: "UPDATE products\nSET quantity = quantity + 10\nWHERE category = 'Stationery';", verify: { sql: "SELECT COUNT(*) FROM products WHERE category = 'Stationery'", firstCell: 2 } }),
      q('multiple-choice', 'Which statement removes certain rows but keeps the table?', ['DROP TABLE', 'DELETE FROM … WHERE …', 'ALTER TABLE', 'TRUNCATE DATABASE'], 1, 'DELETE removes rows. DROP TABLE removes the table itself.'),
    ],
  },
  {
    id: 'quiz-ch8', title: 'Chapter 8 Quiz: Working With Tables', lessonId: '8.5',
    description: 'CREATE, ALTER and DROP TABLE.',
    questions: [
      q('multiple-choice', 'Which statement creates a table?', ['MAKE TABLE t (id INTEGER);', 'CREATE TABLE t (id INTEGER);', 'NEW TABLE t (id INTEGER);', 'INSERT TABLE t (id INTEGER);'], 1, 'CREATE TABLE name (column definitions).'),
      q('multiple-choice', 'How do you add a column to an existing table?', ['ALTER TABLE t ADD COLUMN c TEXT;', 'UPDATE TABLE t ADD c TEXT;', 'INSERT COLUMN c INTO t;', 'CREATE COLUMN c ON t;'], 0, 'ALTER TABLE … ADD COLUMN.'),
      q('multiple-choice', 'What does DROP TABLE IF EXISTS suppliers do when the table is missing?', ['Raises an error', 'Does nothing and succeeds', 'Creates the table', 'Drops every table'], 1, 'IF EXISTS makes the statement safe to repeat.'),
      q('true-false', "SQLite supports ALTER TABLE t MODIFY COLUMN c VARCHAR(100) to change a column's type.", TF, 1, 'SQLite has no MODIFY COLUMN. You create a new table, copy data and swap names.'),
      q('multiple-choice', 'How do you list tables in SQLite (there is no SHOW TABLES)?', ["SHOW TABLES;", "SELECT name FROM sqlite_master WHERE type = 'table';", 'LIST TABLES;', 'DESCRIBE DATABASE;'], 1, 'sqlite_master is SQLite\'s system catalog.', { verify: { sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'", rowCount: 6 } }),
    ],
  },
  {
    id: 'quiz-ch9', title: 'Chapter 9 Quiz: Constraints', lessonId: '9.6',
    description: 'NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY and CHECK.',
    questions: [
      q('multiple-choice', 'What does a PRIMARY KEY do?', ['Encrypts a column', 'Uniquely identifies each row', 'Sorts the table', 'Copies the table'], 1, 'A primary key identifies one row; it cannot repeat.'),
      q('multiple-choice', 'How does UNIQUE differ from PRIMARY KEY?', ['A table can have many UNIQUE constraints but only one primary key', 'UNIQUE allows duplicates', 'There is no difference', 'UNIQUE is only for numbers'], 0, 'One primary key per table; any number of UNIQUE constraints.'),
      q('predict-output', "What happens when you insert an order with customer_id = 999 (no such customer)?", ['It succeeds', 'FOREIGN KEY constraint failed', 'customer_id is set to NULL', 'A customer is created'], 1, 'The foreign key forces every order to point at an existing customer.', { sql: "INSERT INTO orders (customer_id, order_date, status)\nVALUES (999, '2024-06-01', 'Processing');" }),
      q('true-false', 'NOT NULL means the column must always contain a value.', TF, 0, 'Rows without a value (NULL) in that column are rejected.'),
      q('multiple-choice', 'Which constraint rejects a negative price?', ['CHECK (price >= 0)', 'UNIQUE (price)', 'NOT NULL (price)', 'PRIMARY KEY (price)'], 0, 'CHECK evaluates any condition for every row.'),
    ],
  },
  {
    id: 'quiz-ch10', title: 'Chapter 10 Quiz: SQL Window Functions', lessonId: '10.5',
    description: 'OVER, PARTITION BY, ranking and LAG/LEAD.',
    questions: [
      q('multiple-choice', 'How does a window function differ from GROUP BY?', ['It keeps every individual row', 'It removes duplicate rows', 'It only works with strings', 'It modifies the table'], 0, 'GROUP BY collapses rows; a window function adds a computed value to each row.'),
      q('predict-output', 'Kabir earns 65000. Two employees earn 70000 (tied). What rank does Kabir get?', ['12', '13', '14', '11'], 1, 'RANK leaves gaps after ties: 10 people earn more, two tie at 11, so Kabir is 13.', { sql: "SELECT rnk FROM (\n  SELECT first_name,\n         RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n) WHERE first_name = 'Kabir';", verify: { sql: "SELECT rnk FROM (SELECT first_name, RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) WHERE first_name = 'Kabir'", firstCell: 13 } }),
      q('predict-output', 'The same data with DENSE_RANK: what rank does Kabir get?', ['12', '13', '14', '11'], 0, 'DENSE_RANK does not skip numbers after ties: 11 for the tied pair, 12 for Kabir.', { sql: "SELECT rnk FROM (\n  SELECT first_name,\n         DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n) WHERE first_name = 'Kabir';", verify: { sql: "SELECT rnk FROM (SELECT first_name, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) WHERE first_name = 'Kabir'", firstCell: 12 } }),
      q('true-false', 'ROW_NUMBER() can give two rows the same number when salaries tie.', TF, 1, 'ROW_NUMBER always assigns unique consecutive numbers.'),
      q('multiple-choice', 'What does LAG(total_amount) return?', ['The value from the previous row in the window order', 'The value from the next row', 'The largest value', 'The row count'], 0, 'LAG looks backwards; LEAD looks forwards.'),
    ],
  },
  {
    id: 'quiz-ch11', title: 'Chapter 11 Quiz: Additional Topics', lessonId: '11.2',
    description: 'Views and the families of SQL commands.',
    questions: [
      q('multiple-choice', 'What does a view store?', ['A copy of the data', 'A saved SELECT query', 'A backup file', 'A user account'], 1, 'Querying a view re-runs its SELECT.'),
      q('true-false', 'Changing the underlying table changes what a view returns.', TF, 0, 'A view always reflects the current table data.'),
      q('multiple-choice', 'CREATE, ALTER and DROP belong to which family?', ['DQL', 'DDL (data definition)', 'TCL', 'DCL'], 1, 'Data Definition Language defines structure.'),
      q('multiple-choice', 'INSERT, UPDATE and DELETE belong to which family?', ['DML (data manipulation)', 'DDL', 'DCL', 'TCL'], 0, 'DML changes the data inside tables.'),
      q('multiple-choice', 'COMMIT and ROLLBACK control…', ['Indexes', 'Transactions', 'Views', 'Joins'], 1, 'Transaction control (TCL) saves or undoes a group of changes.'),
      q('multiple-choice', 'Which statement deletes a view?', ['DELETE VIEW v;', 'DROP VIEW v;', 'REMOVE VIEW v;', 'ALTER VIEW v DROP;'], 1, 'DROP VIEW name; (DROP VIEW IF EXISTS is safe to repeat).'),
    ],
  },
];

QUIZZES.push(...ADVANCED_QUIZZES);

export const QUIZ_MAP: Record<string, Quiz> = Object.fromEntries(QUIZZES.map((qz) => [qz.id, qz]));
export const getQuiz = (id: string) => QUIZ_MAP[id];
