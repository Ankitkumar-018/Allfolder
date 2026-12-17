import type { Quiz, QuizQuestion, QuestionType } from './types';

const TF = ['True', 'False'];
let counter = 0;
function q(
  type: QuestionType, prompt: string, options: string[], answer: number, explanation: string,
  extra: { sql?: string; verify?: QuizQuestion['verify'] } = {},
): QuizQuestion {
  counter += 1;
  return { id: `adv${counter}`, type, prompt, options, answer, explanation, ...extra };
}

/** Quizzes for the advanced chapters 12-17. */
export const ADVANCED_QUIZZES: Quiz[] = [
  {
    id: 'quiz-ch12', title: 'Chapter 12 Quiz: Functions & Data Types', lessonId: '12.5',
    description: 'Text, number, date and NULL functions.',
    questions: [
      q('predict-output', "What does this query return?", ['hello', 'ell', 'el', 'hel'], 1, 'SUBSTR starts at position 2 (the e) and takes 3 characters: e, l, l.', { sql: "SELECT SUBSTR('hello', 2, 3);", verify: { sql: "SELECT SUBSTR('hello', 2, 3)", firstCell: 'ell' } }),
      q('predict-output', 'What does this return?', ['3.5', '3', '4', '3.0'], 1, 'Both numbers are integers, so SQLite performs integer division and drops the .5.', { sql: 'SELECT 7 / 2;', verify: { sql: 'SELECT 7 / 2', firstCell: 3 } }),
      q('sql-result', 'How many orders were placed in April 2024?', ['2', '3', '4', '5'], 2, "strftime('%Y-%m', order_date) = '2024-04' matches orders 10, 11, 12 and 13.", { sql: "SELECT COUNT(*)\nFROM orders\nWHERE strftime('%Y-%m', order_date) = '2024-04';", verify: { sql: "SELECT COUNT(*) FROM orders WHERE strftime('%Y-%m', order_date) = '2024-04'", firstCell: 4 } }),
      q('multiple-choice', 'Which function returns the first value that is not NULL?', ['NULLIF', 'COALESCE', 'IIF', 'TRIM'], 1, 'COALESCE(a, b, c) walks the list and returns the first non-NULL value.'),
      q('true-false', "In SQLite, 'abc' || NULL returns 'abc'.", TF, 1, 'Joining text with NULL gives NULL. Wrap the nullable part in COALESCE(x, \'\') to avoid losing the whole value.'),
      q('predict-output', "What does this return? (Remember CAST cuts decimals.)", ['3', '4', '3.9', '4.0'], 0, 'CAST(3.9 AS INTEGER) drops the decimals instead of rounding.', { sql: 'SELECT CAST(3.9 AS INTEGER);', verify: { sql: 'SELECT CAST(3.9 AS INTEGER)', firstCell: 3 } }),
    ],
  },
  {
    id: 'quiz-ch13', title: 'Chapter 13 Quiz: Advanced Joins & Set Operations', lessonId: '13.4',
    description: 'Self joins, cross joins and UNION, INTERSECT and EXCEPT.',
    questions: [
      q('multiple-choice', 'Why does a self join need table aliases?', ['It is faster', 'The same table appears twice, so each copy needs its own name', 'Aliases are required by SQL for every join', 'To avoid NULLs'], 1, 'Without aliases SQLite cannot tell which copy of the table a column belongs to.'),
      q('sql-result', 'How many rows does this query return?', ['4', '6', '12', '24'], 3, 'A CROSS JOIN pairs every row with every row: 6 departments x 4 categories = 24.', { sql: 'SELECT d.name, c.category\nFROM departments d\nCROSS JOIN (SELECT DISTINCT category FROM products) c;', verify: { sql: 'SELECT d.name, c.category FROM departments d CROSS JOIN (SELECT DISTINCT category FROM products) c', rowCount: 24 } }),
      q('multiple-choice', 'Which operator keeps the rows of the first query that are missing from the second?', ['UNION', 'INTERSECT', 'EXCEPT', 'CROSS JOIN'], 2, 'EXCEPT subtracts the second result from the first.'),
      q('sql-result', 'How many rows does UNION ALL return here?', ['16', '19', '22', '6'], 2, 'UNION ALL keeps every row: 16 customer cities + 6 department locations = 22. (UNION would give 19.)', { sql: 'SELECT city FROM customers\nUNION ALL\nSELECT location FROM departments;', verify: { sql: 'SELECT city FROM customers UNION ALL SELECT location FROM departments', rowCount: 22 } }),
      q('true-false', 'UNION removes duplicate rows but UNION ALL does not.', TF, 0, 'UNION performs a duplicate check; UNION ALL simply stacks the results, which is faster.'),
      q('sql-result', 'How many customers have never placed an order?', ['2', '4', '6', '12'], 1, 'Customers 11, 13, 15 and 16 do not appear in orders.', { sql: 'SELECT customer_id FROM customers\nEXCEPT\nSELECT customer_id FROM orders;', verify: { sql: 'SELECT customer_id FROM customers EXCEPT SELECT customer_id FROM orders', rowCount: 4 } }),
    ],
  },
  {
    id: 'quiz-ch14', title: 'Chapter 14 Quiz: CTEs & Advanced Subqueries', lessonId: '14.4',
    description: 'WITH, correlated subqueries, EXISTS and recursion.',
    questions: [
      q('multiple-choice', 'How long does a CTE exist?', ['Until the database is closed', 'For the single statement that follows it', 'Until you DROP it', 'For the whole session'], 1, 'A CTE is a temporary name that lives only for one statement.'),
      q('predict-output', 'What is the largest number this query produces?', ['4', '5', '6', 'It never stops'], 1, 'The step stops adding rows once n reaches 5, because the WHERE n < 5 is false for n = 5.', { sql: 'WITH RECURSIVE c(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM c WHERE n < 5\n)\nSELECT MAX(n) FROM c;', verify: { sql: 'WITH RECURSIVE c(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM c WHERE n < 5) SELECT MAX(n) FROM c', firstCell: 5 } }),
      q('multiple-choice', 'What makes a subquery "correlated"?', ['It uses GROUP BY', 'It refers to a column of the outer query', 'It returns exactly one row', 'It is written inside a CTE'], 1, 'A correlated subquery depends on the current outer row, so it runs once per row.'),
      q('sql-result', 'How many customers have at least one cancelled order?', ['1', '2', '3', '4'], 1, 'Diya (order 16) and Noah (order 8).', { sql: "SELECT c.first_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.status = 'Cancelled'\n);", verify: { sql: "SELECT c.first_name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id AND o.status = 'Cancelled')", rowCount: 2 } }),
      q('true-false', 'NOT IN returns no rows if the subquery list contains a NULL.', TF, 0, 'x NOT IN (..., NULL) can never be true, so NOT EXISTS is the safer choice.'),
      q('multiple-choice', 'Which two parts must a recursive CTE contain?', ['SELECT and ORDER BY', 'An anchor and a recursive step joined with UNION ALL', 'Two CTEs', 'A JOIN and a GROUP BY'], 1, 'The anchor gives the start; the step builds new rows from the previous ones.'),
    ],
  },
  {
    id: 'quiz-ch15', title: 'Chapter 15 Quiz: Execution & Patterns', lessonId: '15.3',
    description: 'Order of execution and the reusable analytic patterns.',
    questions: [
      q('multiple-choice', 'Which clause runs first?', ['SELECT', 'WHERE', 'FROM', 'ORDER BY'], 2, 'FROM (and JOIN) build the working rows before anything else happens.'),
      q('true-false', 'You can use COUNT(*) in a WHERE clause.', TF, 1, 'WHERE runs before grouping, so aggregates are not available there. Use HAVING.'),
      q('sql-result', 'How many rows does this query return?', ['2', '4', '16', '18'], 0, "Filtering in WHERE removes every customer whose joined order is not cancelled, including the NULL rows, so only 2 rows remain.", { sql: "SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'Cancelled';", verify: { sql: "SELECT c.first_name, o.order_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.status = 'Cancelled'", rowCount: 2 } }),
      q('predict-output', 'What does the second version (condition in ON) return in terms of rows?', ['2', '16', '18', '32'], 1, 'All 16 customers are kept; the two with cancelled orders show an order id, the others show NULL.', { sql: "SELECT c.first_name, o.order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.customer_id\n AND o.status = 'Cancelled';", verify: { sql: "SELECT c.first_name, o.order_id FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'Cancelled'", rowCount: 16 } }),
      q('multiple-choice', 'Which technique picks the top 2 rows inside each group?', ['LIMIT 2', 'ROW_NUMBER() OVER (PARTITION BY ...) filtered with rn <= 2', 'GROUP BY ... LIMIT 2', 'DISTINCT TOP 2'], 1, 'LIMIT cuts the whole result. A per-group numbering lets you keep the first rows of every group.'),
      q('multiple-choice', 'How do you find duplicate emails in a table?', ['SELECT DISTINCT email', 'GROUP BY email HAVING COUNT(*) > 1', 'WHERE email = email', 'ORDER BY email DESC'], 1, 'Groups with more than one row are the duplicates.'),
    ],
  },
  {
    id: 'quiz-ch16', title: 'Chapter 16 Quiz: Performance, Transactions & Design', lessonId: '16.4',
    description: 'Indexes, query plans, transactions, upserts and normalization.',
    questions: [
      q('multiple-choice', 'What does SEARCH ... USING INDEX in a query plan tell you?', ['Every row is read', 'The database jumps straight to matching rows through an index', 'The query has an error', 'The table is empty'], 1, 'SCAN means a full table read; SEARCH means an index is used.'),
      q('true-false', 'Adding an index never has a downside.', TF, 1, 'Indexes take space and slow down INSERT, UPDATE and DELETE.'),
      q('multiple-choice', 'What does ROLLBACK do?', ['Saves the changes', 'Undoes everything since BEGIN', 'Deletes the table', 'Creates a savepoint'], 1, 'ROLLBACK cancels all changes made in the current transaction.'),
      q('predict-output', "A table has ('A', 5). What is qty for A afterwards?\nINSERT INTO stock VALUES ('A', 3) ON CONFLICT (sku) DO UPDATE SET qty = qty + excluded.qty;", ['3', '5', '8', 'An error'], 2, 'The conflict turns the insert into an update: 5 + 3 = 8.'),
      q('multiple-choice', 'Which table design models a many-to-many relationship?', ['Two tables joined by a comma', 'A junction table with a foreign key to each side', 'One table with a comma-separated list column', 'A view'], 1, 'A junction table (like order_items) stores one row for each pairing.'),
      q('multiple-choice', 'Why store a customer\'s city in one table instead of repeating it on every order?', ['It uses fewer columns', 'So one update fixes it everywhere and the data cannot contradict itself', 'SQLite requires it', 'To make joins impossible'], 1, 'Storing each fact once prevents update, insertion and deletion anomalies.'),
    ],
  },
  {
    id: 'quiz-ch17', title: 'Capstone Quiz: Shop Analytics', lessonId: '17.1',
    description: 'Check the thinking behind the capstone queries.',
    questions: [
      q('multiple-choice', 'Why start the customer-segment query from `customers` with a LEFT JOIN?', ['It is faster', 'So customers with no orders still appear', 'To avoid GROUP BY', 'Because orders has no customer_id'], 1, 'Starting from orders would drop everyone who has not ordered.'),
      q('predict-output', 'What is the first growth value in a month-over-month query using LAG?', ['0', 'NULL', '100', 'An error'], 1, 'The first month has no previous month, so LAG returns NULL.'),
      q('sql-result', 'What was the revenue of non-cancelled orders in April 2024?', ['1424', '470', '2225', '324'], 2, 'April has orders 10, 11, 12 and 13 worth 115 + 640 + 71 + 1399 = 2225.', { sql: "SELECT SUM(total_amount)\nFROM orders\nWHERE status <> 'Cancelled'\n  AND strftime('%Y-%m', order_date) = '2024-04';", verify: { sql: "SELECT SUM(total_amount) FROM orders WHERE status <> 'Cancelled' AND strftime('%Y-%m', order_date) = '2024-04'", firstCell: 2225 } }),
      q('multiple-choice', 'Which is the best first step for a long analytical query?', ['Write the whole query at once', 'Build the smallest query that is right, then add one layer at a time and check', 'Add DISTINCT everywhere', 'Copy a query from the internet'], 1, 'Layers are easy to check; monoliths are hard to debug.'),
      q('predict-output', 'What is the second-highest distinct salary in employees?', ['150000', '120000', '115000', '110000'], 1, 'Distinct salaries sorted high to low: 150000, 120000, ...; the second is 120000.', { sql: 'SELECT DISTINCT salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;', verify: { sql: 'SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1', firstCell: 120000 } }),
    ],
  },
];
