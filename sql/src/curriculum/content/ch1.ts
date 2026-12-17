import type { Chapter } from '../types';

export const chapter1: Chapter = {
  number: 1,
  title: 'Introduction to SQL',
  description: 'Meet databases, tables and the SELECT statement, the one command you will use every day.',
  lessons: [
    {
      id: '1.1',
      title: 'Getting Started',
      kind: 'lesson',
      content: {
        intro: 'SQL (Structured Query Language) is the standard language for talking to relational databases. Online shops, banks and apps all keep their data in tables and use SQL to read and change it.',
        objectives: ['Explain what a database, a table, a row and a column are', 'Describe what SQL is used for', 'Run your first query in the built-in editor and read the result'],
        sections: [
          {
            heading: 'Databases, tables, rows and columns',
            body: [
              'A **relational database** stores information in **tables**, much like spreadsheets. Each **column** holds one kind of information (such as `price`), and each **row** is one record (such as one product).',
              'Our practice database models a small online shop and its company: `customers`, `products`, `orders` and `order_items`, plus `employees` and `departments`. Open the **Schema** tab beside the editor to explore them.',
            ],
          },
          {
            heading: 'What SQL does',
            body: [
              'SQL lets you **ask questions** of the data ("Which products cost more than 200?") and **change** it (add a customer, update a price, remove a record). You describe *what* you want and the database works out *how* to get it.',
              'Statements end with a semicolon `;`. Keywords such as `SELECT` are not case-sensitive, but writing them in uppercase makes queries easier to read.',
            ],
            callout: { kind: 'dialect', text: 'SQL is a standard, but every database adds its own dialect. This course runs real **SQLite** in your browser. Where SQLite differs from MySQL or PostgreSQL, the lesson tells you.' },
          },
        ],
        syntax: { code: 'SELECT column_name\nFROM table_name;', notes: ['SELECT chooses what to show.', 'FROM names the table that holds the data.'] },
        examples: [
          { title: 'Look at every product', description: 'The simplest possible query: show everything in a table.', sql: 'SELECT * FROM products;', tables: ['products'], explain: ['`SELECT *` asks for all columns.', '`FROM products` says which table to read.', 'The database returns one result row for each of the 14 product rows.'] },
          { title: 'Look at one column', sql: 'SELECT name FROM departments;', explain: ['Only the `name` column is requested, so the result has one column.', 'All 6 departments are returned because there is no filter.'] },
        ],
        mistakes: [
          { title: 'Misspelling a table or column', wrong: 'SELECT * FROM product;', why: 'SQLite reports `no such table: product` because the table is called `products`.', fix: 'Check names in the Schema tab.' },
          { title: 'Forgetting FROM', wrong: 'SELECT *;', why: 'SELECT needs to know which table to read from.', fix: 'SELECT * FROM products;' },
        ],
        tryIt: { prompt: 'Run the query, then change `products` to `customers` and run it again.', sql: 'SELECT * FROM products;' },
        exercises: ['ex-first-query'],
        related: ['select'],
      },
    },
    {
      id: '1.2',
      title: 'SQL SELECT',
      kind: 'lesson',
      content: {
        intro: '`SELECT` retrieves data. You can pick exactly the columns you need, rename them with aliases, remove duplicates with `DISTINCT`, and even calculate new values on the fly.',
        objectives: ['Select specific columns from a table', 'Rename columns with AS', 'Remove duplicate rows with DISTINCT', 'Compute simple expressions in a query'],
        sections: [
          { heading: 'Choosing columns', body: ['List the columns you need, separated by commas. The result shows them in the order you wrote them. Asking only for what you need keeps results readable and fast.'] },
          { heading: 'Aliases and expressions', body: ['`AS` gives a column a friendlier name in the output. You can also calculate: `price * quantity` gives the stock value of each product.', 'In SQLite, join text with the `||` operator: `first_name || \' \' || last_name`.'], callout: { kind: 'dialect', text: "The SQL standard (and SQLite) join text with ||. MySQL traditionally uses CONCAT(a, b); recent SQLite versions, including the one in this playground, accept CONCAT() too, but || works everywhere SQLite does." } },
          { heading: 'DISTINCT', body: ['`SELECT DISTINCT` removes repeated rows. Use it to learn which different values a column contains.'] },
        ],
        syntax: { code: 'SELECT [DISTINCT] column1, column2 AS alias, expression\nFROM table_name;', notes: ['Square brackets mean optional.'] },
        examples: [
          { title: 'Specific columns', sql: 'SELECT first_name, last_name, country\nFROM customers;', tables: ['customers'], explain: ['Three columns are requested, so only three appear.', 'All 16 customers are returned, because there is no WHERE.'] },
          { title: 'Alias and calculation', sql: "SELECT name,\n       price * quantity AS stock_value\nFROM products;", explain: ['`price * quantity` is calculated for each row.', '`AS stock_value` names the new column.'] },
          { title: 'Full name with ||', sql: "SELECT first_name || ' ' || last_name AS full_name\nFROM customers;", explain: ["`||` concatenates text.", "The literal `' '` adds a space between the names."] },
          { title: 'DISTINCT', sql: 'SELECT DISTINCT category\nFROM products;', explain: ['14 products belong to only 4 categories.', 'DISTINCT removes the repeats so each category appears once.'] },
        ],
        mistakes: [
          { title: 'Trailing comma before FROM', wrong: 'SELECT name, price,\nFROM products;', why: 'A comma promises another column. SQLite reports a syntax error near FROM.', fix: 'Remove the last comma.' },
          { title: 'Using double quotes for text', wrong: 'SELECT "hello";', why: 'In standard SQL double quotes mark identifiers (names), and text values use single quotes. SQLite tolerates "hello" as text when no column has that name, but PostgreSQL and others reject it, and it silently turns into a column reference if a column named hello exists.', fix: "SELECT 'hello';" },
        ],
        tryIt: { prompt: 'Show each product name with its price after a 10% discount, aliased as `sale_price`.', sql: 'SELECT name, price, price * 0.9 AS sale_price\nFROM products;' },
        exercises: ['ex-select-columns', 'ex-distinct-countries'],
        quizId: 'quiz-ch1',
        related: ['select', 'distinct', 'alias'],
      },
    },
  ],
};
