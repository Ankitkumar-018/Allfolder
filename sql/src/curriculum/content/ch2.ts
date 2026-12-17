import type { Chapter } from '../types';

export const chapter2: Chapter = {
  number: 2,
  title: 'Filter Records',
  description: 'Return only the rows you care about using WHERE, logical operators, IN, BETWEEN, LIKE and LIMIT.',
  lessons: [
    {
      id: '2.1',
      title: 'Filtering in SQL',
      kind: 'lesson',
      content: {
        intro: 'Real tables hold thousands or millions of rows, and you rarely want all of them. **Filtering** means telling the database which rows to keep. SQL filters rows with the `WHERE` clause and a **condition** that is true or false for each row.',
        objectives: ['Explain the difference between choosing columns and filtering rows', 'Write simple conditions with comparison operators', 'Know how SQL treats text, numbers and NULL in conditions'],
        sections: [
          { heading: 'Columns versus rows', body: ['`SELECT` decides **which columns** appear. `WHERE` decides **which rows** appear. Together they let you cut a big table down to exactly the cells you need.'] },
          { heading: 'Comparison operators', body: ['A condition compares two values. The operators are `=` (equal), `<>` or `!=` (not equal), `<`, `>`, `<=` and `>=`.', 'Numbers are written plainly (`price > 200`). Text and dates are wrapped in **single quotes** (`status = \'Delivered\'`).'], callout: { kind: 'note', text: 'SQL uses a single `=` to compare, not `==`. SQLite accepts `==` as well, but other databases do not, so prefer `=`.' } },
          { heading: 'NULL is special', body: ['`NULL` means "no value". Nothing equals NULL, not even NULL itself, so `manager_id = NULL` never matches. Test with `IS NULL` or `IS NOT NULL`.'] },
        ],
        syntax: { code: 'SELECT columns\nFROM table_name\nWHERE condition;' },
        examples: [
          { title: 'Numeric comparison', sql: 'SELECT name, price\nFROM products\nWHERE price < 20;', tables: ['products'], explain: ['Every product row is tested: is `price < 20`?', 'Only the four rows where that is true are kept.'] },
          { title: 'Text comparison', sql: "SELECT order_id, status\nFROM orders\nWHERE status = 'Cancelled';", explain: ["The text 'Cancelled' is in single quotes.", 'In SQLite, `=` on text is case-sensitive.'] },
          { title: 'Testing for NULL', sql: 'SELECT first_name, last_name\nFROM employees\nWHERE manager_id IS NULL;', explain: ['Employees at the top of the hierarchy have no manager, so `manager_id` is NULL.', '`= NULL` would return nothing; `IS NULL` is the correct test.'] },
        ],
        mistakes: [
          { title: 'Quoting numbers or forgetting quotes on text', wrong: 'WHERE status = Delivered', why: 'Without quotes, Delivered is read as a column name and SQLite reports `no such column`.', fix: "WHERE status = 'Delivered'" },
          { title: '= NULL', wrong: 'WHERE manager_id = NULL', why: 'Comparing with NULL gives "unknown", so no rows match.', fix: 'WHERE manager_id IS NULL' },
        ],
        tryIt: { prompt: 'Change the status to Shipped or Processing and run again.', sql: "SELECT order_id, order_date, status\nFROM orders\nWHERE status = 'Delivered';" },
        exercises: ['ex-filter-delivered'],
        related: ['where', 'null'],
      },
    },
    {
      id: '2.2',
      title: 'SELECT WHERE',
      kind: 'lesson',
      content: {
        intro: 'The `WHERE` clause is the heart of filtering. It goes right after `FROM`, and a row is returned only when the condition is true. The same clause also controls which rows `UPDATE` and `DELETE` change, so mastering it matters.',
        objectives: ['Write SELECT queries with WHERE', 'Filter on numbers, text and dates', 'Understand the order in which a query is evaluated'],
        sections: [
          { heading: 'How WHERE is evaluated', body: ['Conceptually the database reads `FROM`, then tests every row against `WHERE`, and only then builds the `SELECT` columns. That is why you can filter on a column you do not display.'] },
          { heading: 'Dates', body: ['SQLite stores dates as text in the ISO format `YYYY-MM-DD`. Because that format sorts alphabetically in time order, comparisons such as `order_date >= \'2024-04-01\'` work as expected.'], callout: { kind: 'dialect', text: "SQLite has no dedicated DATE type. Use ISO text with date functions such as date('now'). MySQL's DATE type behaves differently." } },
        ],
        syntax: { code: 'SELECT column1, column2\nFROM table_name\nWHERE column operator value;' },
        examples: [
          { title: 'Customers from India', sql: "SELECT first_name, city\nFROM customers\nWHERE country = 'India';", tables: ['customers'], explain: ['The WHERE clause tests the `country` column of every row.', 'Only Aarav and Diya match, so the result has 2 rows.', 'We filter on `country` but display `first_name` and `city`.'] },
          { title: 'Large orders', sql: 'SELECT order_id, total_amount\nFROM orders\nWHERE total_amount >= 500;', explain: ['`>=` includes orders worth exactly 500.', 'The result shows only the high-value orders.'] },
          { title: 'Orders by date', sql: "SELECT order_id, order_date\nFROM orders\nWHERE order_date >= '2024-04-01';", explain: ['The date is a quoted ISO string.', 'The text comparison is chronological because of the YYYY-MM-DD layout.'] },
        ],
        mistakes: [
          { title: 'WHERE before FROM', wrong: "WHERE country = 'India'\nSELECT * FROM customers;", why: 'Clauses must appear in order: SELECT, FROM, WHERE.', fix: "SELECT * FROM customers WHERE country = 'India';" },
          { title: 'Wrong letter case in text', wrong: "WHERE country = 'india'", why: "= is case-sensitive in SQLite, so 'india' does not match 'India' and the result is empty.", fix: "Match the stored case, or use LIKE 'india'." },
        ],
        tryIt: { prompt: 'Find customers whose country is Japan, then try a country that does not exist and note the empty result.', sql: "SELECT first_name, city, country\nFROM customers\nWHERE country = 'India';" },
        exercises: ['ex-customers-india', 'ex-orders-after-april'],
        related: ['where'],
      },
    },
    {
      id: '2.3',
      title: 'AND, OR, and NOT',
      kind: 'lesson',
      items: [
        {
          slug: 'and-or-not', title: 'AND, OR, and NOT', kind: 'concept',
          content: {
            intro: 'One condition is often not enough. The **logical operators** `AND`, `OR` and `NOT` combine or reverse conditions so you can describe exactly which rows you want.',
            objectives: ['Know what AND, OR and NOT each do', 'Predict which rows a combined condition keeps', 'Understand operator precedence'],
            sections: [
              { heading: 'The three operators', body: ['`AND` keeps a row only if **both** conditions are true. `OR` keeps it if **at least one** is true. `NOT` **reverses** a condition.', 'Think of AND as "narrowing" a search, OR as "widening" it, and NOT as "excluding".'] },
              { heading: 'Truth table', body: ['For two conditions A and B: `A AND B` is true only when both are true; `A OR B` is false only when both are false; `NOT A` is true when A is false.'], callout: { kind: 'tip', text: 'In this lesson: AND/OR first, then NOT, then combining all three, each with a quiz and practice problems.' } },
            ],
            syntax: { code: 'WHERE condition1 AND condition2\nWHERE condition1 OR condition2\nWHERE NOT condition' },
            examples: [
              { title: 'All three at a glance', sql: "SELECT first_name, country, state\nFROM customers\nWHERE country = 'USA'\n  AND NOT state = 'Texas';", tables: ['customers'], explain: ['`country = \'USA\'` keeps American customers (6 rows).', '`NOT state = \'Texas\'` drops the three Texans.', 'AND requires both, leaving 3 customers.'] },
            ],
            tryIt: { prompt: 'Replace AND with OR and compare the number of rows.', sql: "SELECT first_name, country, state\nFROM customers\nWHERE country = 'USA'\n  AND NOT state = 'Texas';" },
          },
        },
        {
          slug: 'sql-and-operator', title: 'SQL AND Operator', kind: 'concept',
          content: {
            intro: '`AND` joins conditions that must **all** be true. Each extra AND narrows the result further.',
            objectives: ['Combine two or more conditions with AND', 'Mix numeric and text conditions'],
            sections: [
              { heading: 'Narrowing the result', body: ['A row is kept only when every condition around AND is true. If even one is false the row is dropped.', 'You can chain as many as you need: `a AND b AND c`.'] },
            ],
            syntax: { code: 'SELECT columns\nFROM table_name\nWHERE condition1 AND condition2 [AND condition3 ...];' },
            examples: [
              { title: 'Electronics under 100', sql: "SELECT name, category, price\nFROM products\nWHERE category = 'Electronics'\n  AND price < 100;", tables: ['products'], explain: ['Six products are Electronics.', 'Of those, the mouse, keyboard and USB-C hub cost under 100.', 'Both tests must pass, so Laptop, Monitor and Headphones are removed.'] },
              { title: 'Three conditions', sql: "SELECT first_name, city, state\nFROM customers\nWHERE country = 'USA'\n  AND state = 'Texas'\n  AND city <> 'Dallas';", explain: ['Chaining AND adds a third filter.', 'Dallas (Noah) is excluded, leaving Austin and Houston.'] },
            ],
            mistakes: [
              { title: 'Contradictory conditions', wrong: "WHERE state = 'Texas' AND state = 'California'", why: 'One column cannot hold two values at once, so nothing matches and the result is empty.', fix: "Use OR (or IN) when a row may match either value." },
            ],
            tryIt: { prompt: 'Find products in Furniture that cost more than 100.', sql: "SELECT name, category, price\nFROM products\nWHERE category = 'Furniture'\n  AND price > 100;" },
          },
        },
        {
          slug: 'sql-or-operator', title: 'SQL OR Operator', kind: 'concept',
          content: {
            intro: '`OR` keeps a row when **any** of its conditions is true, which makes the result bigger rather than smaller.',
            objectives: ['Use OR to match one of several possibilities', 'Avoid the common column-name mistake with OR'],
            sections: [
              { heading: 'Widening the result', body: ['A row passes when at least one side of OR is true. It only fails when every condition is false.', 'When you test one column against many values, `IN` is a tidy alternative: `state IN (\'Texas\', \'California\')`.'] },
            ],
            syntax: { code: 'SELECT columns\nFROM table_name\nWHERE condition1 OR condition2;' },
            examples: [
              { title: 'Two states', sql: "SELECT first_name, state\nFROM customers\nWHERE state = 'Texas' OR state = 'California';", tables: ['customers'], explain: ['Texans are kept (3).', 'Californians are kept too (2).', 'The result combines both groups: 5 rows.'] },
              { title: 'Cheap or plentiful', sql: 'SELECT name, price, quantity\nFROM products\nWHERE price < 10 OR quantity > 100;', explain: ['Ballpoint Pens qualifies by price (6.50).', 'Wireless Mouse (120) and Notebook Pack (200) qualify by quantity.', 'A row needs only one reason to be included.'] },
            ],
            mistakes: [
              { title: 'Dropping the column name', wrong: "WHERE state = 'Texas' OR 'California'", why: "'California' alone is not a condition. SQLite treats it as a (false) value and silently returns only the Texas rows.", fix: "WHERE state = 'Texas' OR state = 'California'" },
            ],
            tryIt: { prompt: 'Show orders that are either Cancelled or Processing.', sql: "SELECT order_id, status\nFROM orders\nWHERE status = 'Cancelled' OR status = 'Processing';" },
          },
        },
        {
          slug: 'quiz-filtering-user-by-state', title: 'Quiz: Filtering User by State', kind: 'quiz',
          content: { intro: 'Test your understanding of WHERE, AND and OR using the customers table and its `state` column.', quizId: 'quiz-filter-state' },
        },
        {
          slug: 'practice-find-expensive-products', title: 'Practice: Find Expensive Products', kind: 'practice',
          content: { intro: 'Apply a numeric comparison. Read the problem, write your query in the editor and press **Submit Solution**.', exercises: ['ex-find-expensive'] },
        },
        {
          slug: 'practice-quantity-25-or-cheap', title: 'Practice: Select Product with Quantity 25 Or Are Cheap', kind: 'practice',
          content: { intro: 'Combine two conditions with OR. A product qualifies if either is true.', exercises: ['ex-qty25-or-cheap', 'ex-customers-texas-or-california'] },
        },
        {
          slug: 'sql-not-operator', title: 'SQL NOT Operator', kind: 'concept',
          content: {
            intro: '`NOT` reverses a condition: rows that **would** match are removed, and rows that would not match are kept.',
            objectives: ['Negate a condition with NOT', 'Use <> as a shorthand for NOT with equality', 'Combine NOT with IN, LIKE and BETWEEN'],
            sections: [
              { heading: 'Excluding rows', body: ['`NOT condition` is true exactly when the condition is false. Writing `NOT country = \'UAE\'` and `country <> \'UAE\'` gives the same result.', 'NOT also pairs with other operators: `NOT IN`, `NOT LIKE`, `NOT BETWEEN`, `IS NOT NULL`.'] },
              { heading: 'Watch out for NULL', body: ['If a column is NULL, the comparison is "unknown", and NOT unknown is still unknown, so the row is **not** returned. Add `OR column IS NULL` if NULL rows should be kept.'] },
            ],
            syntax: { code: 'WHERE NOT condition\nWHERE column NOT IN (...)\nWHERE column NOT LIKE pattern\nWHERE column NOT BETWEEN a AND b' },
            examples: [
              { title: 'NOT with equality', sql: "SELECT name, category\nFROM products\nWHERE NOT category = 'Electronics';", tables: ['products'], explain: ['Six Electronics products are removed.', 'Eight products from the other categories remain.'] },
              { title: 'NOT IN', sql: "SELECT name, category\nFROM products\nWHERE category NOT IN ('Furniture', 'Stationery');", explain: ['NOT IN excludes every listed value.', 'Only Electronics and Accessories products remain.'] },
              { title: 'NOT LIKE', sql: "SELECT first_name\nFROM customers\nWHERE first_name NOT LIKE 'A%';", explain: ["'A%' matches names starting with A.", 'NOT LIKE keeps everyone else.'] },
            ],
            mistakes: [
              { title: 'NOT placed after the column', wrong: "WHERE country NOT = 'UAE'", why: "NOT must come before the whole condition (or use NOT IN / NOT LIKE). 'NOT =' is a syntax error.", fix: "WHERE NOT country = 'UAE'   or   WHERE country <> 'UAE'" },
            ],
            tryIt: { prompt: 'List orders that are not Delivered.', sql: "SELECT order_id, status\nFROM orders\nWHERE NOT status = 'Delivered';" },
          },
        },
        {
          slug: 'quiz-using-not-in-conditions', title: 'Quiz: Using NOT in Conditions', kind: 'quiz',
          content: { intro: 'Check that you can negate conditions correctly.', quizId: 'quiz-not' },
        },
        {
          slug: 'practice-exclude-quantity-25', title: 'Practice: Exclude Products Whose Quantity is 25', kind: 'practice',
          content: { intro: 'Use NOT (or <>) to leave out products with a specific quantity.', exercises: ['ex-exclude-qty25'] },
        },
        {
          slug: 'combining-and-or-not', title: 'Combining AND, OR, and NOT', kind: 'concept',
          content: {
            intro: 'Real questions mix all three operators. When you do, **precedence** decides how SQL reads your condition, and **parentheses** let you take control.',
            objectives: ['State the precedence: NOT, then AND, then OR', 'Use parentheses to make intent explicit', 'Translate an English requirement into a combined condition'],
            sections: [
              { heading: 'Precedence', body: ['SQL evaluates `NOT` first, then `AND`, then `OR`. So `a OR b AND c` means `a OR (b AND c)`, which is rarely what a beginner expects.', 'Parentheses override the default order and also make queries easier to read. When in doubt, add them.'], callout: { kind: 'warning', text: "category = 'Furniture' OR category = 'Stationery' AND price > 100 is NOT the same as (category = 'Furniture' OR category = 'Stationery') AND price > 100." } },
            ],
            syntax: { code: 'WHERE (condition1 OR condition2)\n  AND NOT condition3' },
            examples: [
              { title: 'Without parentheses', sql: "SELECT name, category, price\nFROM products\nWHERE category = 'Furniture'\n   OR category = 'Stationery' AND price > 100;", tables: ['products'], explain: ['AND binds first: Stationery AND price > 100 matches nothing.', 'OR then adds all Furniture, so 3 rows come back, including the 35.00 Desk Lamp.'] },
              { title: 'With parentheses', sql: "SELECT name, category, price\nFROM products\nWHERE (category = 'Furniture' OR category = 'Stationery')\n  AND price > 100;", explain: ['The parentheses make the category test one group.', 'The price filter now applies to both categories: 2 rows.'] },
              { title: 'All three operators', sql: "SELECT first_name, country, state\nFROM customers\nWHERE country = 'USA'\n  AND NOT (state = 'Texas' OR state = 'California');", explain: ['NOT applies to the whole parenthesised group.', 'Only Emma from Washington is left.'] },
            ],
            mistakes: [
              { title: 'Relying on precedence you cannot see', wrong: "WHERE a = 1 OR b = 2 AND c = 3", why: 'Readers (and you, later) may assume left-to-right evaluation.', fix: 'WHERE a = 1 OR (b = 2 AND c = 3)' },
            ],
            tryIt: { prompt: 'Find non-Electronics products that are cheap (< 50) or plentiful (quantity > 100).', sql: "SELECT name, category, price, quantity\nFROM products\nWHERE NOT category = 'Electronics'\n  AND (price < 50 OR quantity > 100);" },
          },
        },
        {
          slug: 'example-exclude-customers-from-uae', title: 'Example: Exclude Customers from UAE', kind: 'example',
          content: {
            intro: 'A worked example: our marketing team is running a promotion that is not available in the UAE. We need the list of customers who **can** receive it.',
            sections: [{ heading: 'The requirement', body: ['The customers table has a `country` column. Three customers are from the UAE. We want everyone else, which is the classic job for NOT.'] }],
            examples: [
              { title: 'Using <>', sql: "SELECT first_name, last_name, country\nFROM customers\nWHERE country <> 'UAE';", tables: ['customers'], explain: ['`<>` means not equal.', 'Omar, Fatima and Zara (UAE) are removed; 13 customers remain.'] },
              { title: 'Using NOT', sql: "SELECT first_name, last_name, country\nFROM customers\nWHERE NOT country = 'UAE';", explain: ['Same result, different wording.', 'Use whichever reads more naturally to you.'] },
              { title: 'Exclude UAE and sort', sql: "SELECT first_name, country\nFROM customers\nWHERE country NOT IN ('UAE', 'India')\nORDER BY country, first_name;", explain: ['NOT IN excludes several countries at once.', 'ORDER BY makes the list easy to scan.'] },
            ],
            tryIt: { prompt: 'Now exclude the USA instead.', sql: "SELECT first_name, last_name, country\nFROM customers\nWHERE country <> 'UAE';" },
            exercises: ['ex-exclude-uae', 'ex-usa-not-texas'],
          },
        },
        {
          slug: 'quiz-combining-conditions', title: 'Quiz: Combining Conditions', kind: 'quiz',
          content: { intro: 'Precedence, parentheses and NOT: the final quiz of this lesson.', quizId: 'quiz-combining' },
        },
      ],
    },
    {
      id: '2.4',
      title: 'IN and BETWEEN',
      kind: 'lesson',
      content: {
        intro: '`IN` and `BETWEEN` are shortcuts that make common filters shorter and easier to read. `IN` tests membership in a list; `BETWEEN` tests a range.',
        objectives: ['Replace long OR chains with IN', 'Filter ranges with BETWEEN, including the inclusive boundaries', 'Use NOT IN and NOT BETWEEN'],
        sections: [
          { heading: 'IN: match any value in a list', body: ["`category IN ('Furniture', 'Stationery')` is the same as `category = 'Furniture' OR category = 'Stationery'` but easier to read and extend."] },
          { heading: 'BETWEEN: match a range', body: ['`price BETWEEN 20 AND 100` is the same as `price >= 20 AND price <= 100`. **Both ends are included.** Always write the smaller value first.'], callout: { kind: 'warning', text: "BETWEEN 100 AND 20 returns nothing, because no number is both ≥ 100 and ≤ 20." } },
        ],
        syntax: { code: 'WHERE column IN (value1, value2, ...)\nWHERE column BETWEEN low AND high' },
        examples: [
          { title: 'IN with text', sql: "SELECT name, category\nFROM products\nWHERE category IN ('Furniture', 'Stationery');", tables: ['products'], explain: ['A product is kept if its category is any value in the list.', 'Three Furniture and two Stationery products match.'] },
          { title: 'BETWEEN with numbers', sql: 'SELECT name, price\nFROM products\nWHERE price BETWEEN 20 AND 100;', explain: ['Prices of exactly 20 or exactly 100 would be included.', 'Result: mouse, keyboard, hub, lamp and backpack.'] },
          { title: 'BETWEEN with dates', sql: "SELECT order_id, order_date\nFROM orders\nWHERE order_date BETWEEN '2024-02-01' AND '2024-02-29';", explain: ['Quoted ISO dates work as range limits.', 'All orders placed in February 2024 are returned.'] },
          { title: 'NOT IN', sql: 'SELECT first_name, department_id\nFROM employees\nWHERE department_id NOT IN (1, 2);', explain: ['Employees from departments 1 and 2 are excluded.', "Lina (department NULL) is also missing: NOT IN never matches NULL."] },
        ],
        mistakes: [
          { title: 'Empty IN list', wrong: 'WHERE category IN ()', why: 'SQLite accepts an empty list but it matches nothing, which is almost never intended.', fix: 'Provide at least one value.' },
          { title: 'Reversed BETWEEN', wrong: 'WHERE price BETWEEN 100 AND 20', why: 'The range is empty.', fix: 'WHERE price BETWEEN 20 AND 100' },
        ],
        tryIt: { prompt: 'Find employees whose salary is between 70000 and 100000.', sql: 'SELECT first_name, salary\nFROM employees\nWHERE salary BETWEEN 70000 AND 100000;' },
        exercises: ['ex-in-categories', 'ex-between-price'],
        related: ['in', 'between'],
      },
    },
    {
      id: '2.5',
      title: 'LIKE',
      kind: 'lesson',
      content: {
        intro: '`LIKE` searches text for **patterns** instead of exact values: names that start with a letter, emails at a domain, products containing a word.',
        objectives: ['Search text with LIKE', 'Use % to match any number of characters', 'Understand case-sensitivity in SQLite LIKE'],
        sections: [
          { heading: 'Patterns with %', body: ["`'O%'` means starts with O. `'%Desk'` ends with Desk. `'%Desk%'` contains Desk anywhere. `%` stands for zero or more characters."] },
          { heading: 'Case sensitivity', body: ["In SQLite, `LIKE` ignores the case of ASCII letters, so `LIKE 'o%'` also matches 'Omar'. In PostgreSQL, LIKE is case-sensitive and ILIKE is case-insensitive; SQLite has no ILIKE."], callout: { kind: 'dialect', text: "SQLite has no ILIKE. If you type it, the editor reports a syntax error and tells you LIKE already ignores ASCII case." } },
        ],
        syntax: { code: "WHERE column LIKE 'pattern'\nWHERE column NOT LIKE 'pattern'" },
        examples: [
          { title: 'Starts with', sql: "SELECT first_name, country\nFROM customers\nWHERE first_name LIKE 'O%';", tables: ['customers'], explain: ["'O%' = the letter O followed by anything.", 'Omar and Olivia match.'] },
          { title: 'Contains', sql: "SELECT name\nFROM products\nWHERE name LIKE '%Desk%';", explain: ["The % on both sides allows text before and after.", "Matches 'Standing Desk' and 'Desk Lamp'."] },
          { title: 'Ends with', sql: "SELECT email\nFROM employees\nWHERE email LIKE '%@acme.test';", explain: ['Useful for filtering by email domain.', 'Every employee has this domain, so all 15 rows match.'] },
          { title: 'Case-insensitive', sql: "SELECT first_name\nFROM customers\nWHERE first_name LIKE 'aarav';", explain: ["No wildcard: this is an exact, case-insensitive match.", "'Aarav' matches even though we typed lowercase."] },
        ],
        mistakes: [
          { title: 'Using = with a wildcard', wrong: "WHERE first_name = 'O%'", why: '= compares literally, so it looks for a name that is exactly the characters O%.', fix: "WHERE first_name LIKE 'O%'" },
          { title: 'Forgetting that a leading % is slower', why: "LIKE '%word' cannot use an index. On big tables prefer 'word%' when possible.", fix: 'Anchor the pattern at the start when you can.' },
        ],
        tryIt: { prompt: 'Find customers whose email contains "mehta".', sql: "SELECT first_name, email\nFROM customers\nWHERE email LIKE '%mehta%';" },
        exercises: ['ex-like-o-names', 'ex-like-desk'],
        related: ['like'],
      },
    },
    {
      id: '2.6',
      title: 'Wildcards',
      kind: 'lesson',
      content: {
        intro: 'Wildcards are the special characters inside a `LIKE` pattern. SQL has two: `%` (any number of characters) and `_` (exactly one character). SQLite adds `GLOB` with `*`, `?` and `[ ]`.',
        objectives: ['Use _ to match exactly one character', 'Combine % and _ in one pattern', 'Escape a literal % or _ with ESCAPE', 'Know what GLOB offers in SQLite'],
        sections: [
          { heading: '% versus _', body: ["`%` matches zero or more characters. `_` matches **exactly one**. `'U__'` (a U plus exactly two more characters) matches UAE and USA but not 'UK' or 'Uruguay'. `'_a%'` means any first letter, then a, then anything."] },
          { heading: 'Matching a literal % or _', body: ["To search for a real percent sign, choose an escape character: `LIKE '10\\%' ESCAPE '\\'`. Without ESCAPE the % is treated as a wildcard."] },
          { heading: 'GLOB (SQLite only)', body: ["`GLOB` uses Unix-style patterns: `*` for any characters, `?` for one character, `[abc]` for a set, and it is **case-sensitive**."], callout: { kind: 'dialect', text: "Character sets like [A-C] are not valid in LIKE (SQL Server supports them there). In SQLite use GLOB 'name*[A-C]'." } },
        ],
        syntax: { code: "WHERE col LIKE 'a%'   -- starts with a\nWHERE col LIKE '_a%'  -- second letter a\nWHERE col LIKE '%a_'  -- second to last letter a\nWHERE col GLOB '[A-C]*' -- SQLite character set" },
        examples: [
          { title: 'Exactly one character', sql: "SELECT DISTINCT country\nFROM customers\nWHERE country LIKE 'U__';", tables: ['customers'], explain: ["U, then exactly two more characters (each `_` is one character).", 'UAE and USA both fit the shape; a longer name like Uruguay would not.'] },
          { title: 'Second letter', sql: "SELECT last_name\nFROM customers\nWHERE last_name LIKE '_a%';", explain: ['`_` skips one letter, `a` must follow, `%` allows the rest.', 'Hassan, Carter, Martin and Tanaka match.'] },
          { title: 'Fixed length', sql: "SELECT first_name\nFROM customers\nWHERE first_name LIKE '____';", explain: ['Four underscores match names of exactly four characters.', 'Diya, Omar, Liam, Emma, Noah and Zara have exactly four letters.'] },
          { title: 'GLOB with a character set', sql: "SELECT first_name\nFROM customers\nWHERE first_name GLOB '[A-D]*';", explain: ['GLOB is case-sensitive.', 'Names starting with A, B, C or D are returned.'] },
        ],
        mistakes: [
          { title: 'Using [] in LIKE', wrong: "WHERE first_name LIKE '[AB]%'", why: 'In SQLite, [ and ] are ordinary characters inside LIKE, so nothing matches.', fix: "WHERE first_name GLOB '[AB]*'" },
        ],
        tryIt: { prompt: 'Match three-letter countries that start with U, then try the pattern "_A_" (second letter A) and "U%" (any length).', sql: "SELECT DISTINCT country\nFROM customers\nWHERE country LIKE 'U__';" },
        exercises: ['ex-wildcard-underscore', 'ex-wildcard-second-letter'],
        related: ['wildcards', 'glob'],
      },
    },
    {
      id: '2.7',
      title: 'LIMIT',
      kind: 'lesson',
      content: {
        intro: '`LIMIT` caps how many rows a query returns. Combined with `ORDER BY` it answers "top N" questions such as the three most expensive products.',
        objectives: ['Restrict the number of rows with LIMIT', 'Combine ORDER BY and LIMIT for top-N queries', 'Skip rows with OFFSET to paginate'],
        sections: [
          { heading: 'Always sort first', body: ['Without `ORDER BY` the database may return rows in any order, so "the first 3" is arbitrary. Sort first, then limit.', '`LIMIT 3 OFFSET 3` skips the first three rows and returns the next three, which is how paging works.'], callout: { kind: 'dialect', text: 'MySQL, PostgreSQL and SQLite use LIMIT. SQL Server uses SELECT TOP n, and Oracle uses FETCH FIRST n ROWS ONLY.' } },
        ],
        syntax: { code: 'SELECT columns\nFROM table_name\n[WHERE condition]\n[ORDER BY column]\nLIMIT count [OFFSET skip];' },
        examples: [
          { title: 'Top 3 most expensive', sql: 'SELECT name, price\nFROM products\nORDER BY price DESC\nLIMIT 3;', tables: ['products'], explain: ['ORDER BY price DESC puts the most expensive first.', 'LIMIT 3 keeps only the first three rows.'] },
          { title: 'Cheapest product', sql: 'SELECT name, price\nFROM products\nORDER BY price ASC\nLIMIT 1;', explain: ['LIMIT 1 returns a single row.', 'The cheapest product is the Ballpoint Pens (6.50).'] },
          { title: 'Paging', sql: 'SELECT order_id, order_date\nFROM orders\nORDER BY order_date\nLIMIT 5 OFFSET 5;', explain: ['OFFSET 5 skips the first five orders.', 'This is page 2 when the page size is 5.'] },
        ],
        mistakes: [
          { title: 'LIMIT without ORDER BY', wrong: 'SELECT name FROM products LIMIT 3;', why: 'It returns "some" 3 rows, not the best 3.', fix: 'Add ORDER BY to define which rows come first.' },
          { title: 'Using TOP', wrong: 'SELECT TOP 3 name FROM products;', why: 'TOP is SQL Server syntax, not SQLite.', fix: 'SELECT name FROM products LIMIT 3;' },
        ],
        tryIt: { prompt: 'Show the 5 highest paid employees.', sql: 'SELECT first_name, salary\nFROM employees\nORDER BY salary DESC\nLIMIT 5;' },
        exercises: ['ex-limit-top3'],
        related: ['limit', 'order-by'],
      },
    },
    {
      id: '2.8',
      title: 'Recap: Filter Records',
      kind: 'recap',
      content: {
        intro: 'You can now narrow any table to just the rows you need. This recap pulls the whole chapter together.',
        objectives: ['Review every filtering tool from the chapter', 'Choose the right operator for a requirement', 'Check yourself with revision questions and a quiz'],
        examples: [
          { title: 'Everything together', description: 'A filter that uses almost every operator from this chapter.', sql: "SELECT name, category, price\nFROM products\nWHERE category IN ('Electronics', 'Accessories')\n  AND price BETWEEN 15 AND 300\n  AND name NOT LIKE '%Mouse%'\nORDER BY price DESC\nLIMIT 5;", tables: ['products'], explain: ['IN narrows to two categories.', 'BETWEEN keeps mid-range prices.', 'NOT LIKE removes anything containing Mouse.', 'ORDER BY + LIMIT keeps the 5 most expensive of what is left.'] },
        ],
        recap: {
          summary: [
            '`WHERE` filters rows; it comes after `FROM`.',
            '`AND` narrows, `OR` widens, `NOT` excludes. NOT is evaluated first, then AND, then OR; use parentheses.',
            '`IN (...)` matches a list; `BETWEEN a AND b` matches an inclusive range.',
            '`LIKE` matches patterns: `%` = any characters, `_` = exactly one character.',
            '`IS NULL` / `IS NOT NULL` test for missing values; `= NULL` never works.',
            '`ORDER BY ... LIMIT n` answers top-N questions.',
          ],
          syntaxRef: [
            { label: 'Filter', code: "SELECT cols FROM t WHERE col = 'text' AND num > 5;" },
            { label: 'Lists and ranges', code: "WHERE col IN ('a','b') AND n BETWEEN 1 AND 10" },
            { label: 'Patterns', code: "WHERE col LIKE 'A%' OR col LIKE '_b%'" },
            { label: 'Top N', code: 'ORDER BY col DESC LIMIT 3' },
          ],
          revision: [
            { q: 'Which operator keeps a row when only one of two conditions is true?', a: 'OR.' },
            { q: 'Are the end values included in BETWEEN 20 AND 100?', a: 'Yes, both 20 and 100 are included.' },
            { q: "What does '_a%' match?", a: 'Text whose second letter is a.' },
            { q: 'Why does WHERE manager_id = NULL return nothing?', a: 'Nothing equals NULL. Use IS NULL.' },
            { q: 'How do you get the 3 cheapest products?', a: 'ORDER BY price ASC LIMIT 3.' },
          ],
        },
        tryIt: { prompt: 'Combine your own filters: customers outside the UAE whose name starts with a letter between A and L.', sql: "SELECT first_name, country\nFROM customers\nWHERE country <> 'UAE'\n  AND first_name < 'M'\nORDER BY first_name;" },
        exercises: ['ex-recap-filter'],
        quizId: 'quiz-ch2',
      },
    },
  ],
};
