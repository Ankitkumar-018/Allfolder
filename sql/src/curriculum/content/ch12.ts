import type { Chapter } from '../types';

export const chapter12: Chapter = {
  number: 27,
  label: '12',
  title: 'Functions & Data Types',
  description: 'Clean, reshape and calculate with text, number, date and NULL functions: the everyday toolkit of real SQL work.',
  lessons: [
    {
      id: '12.1',
      title: 'Text Functions',
      kind: 'lesson',
      content: {
        intro: 'Real data is messy: names in the wrong case, extra spaces, an email address that holds two facts in one cell. **Text functions** let you measure, cut, clean and rebuild text right inside a query, so you never have to fix data by hand.',
        objectives: ['Measure and change the case of text with LENGTH, UPPER and LOWER', 'Cut text apart with SUBSTR and INSTR', 'Clean text with TRIM and REPLACE', 'Join pieces together with ||'],
        sections: [
          { heading: 'A function is a small machine', body: ['A **function** takes a value in, does one job and hands a value back. `UPPER(\'hi\')` takes the text `hi` and returns `HI`. You call a function by writing its name and putting its inputs (called **arguments**) in brackets.', 'Functions can be used anywhere a value can: in `SELECT`, in `WHERE`, in `ORDER BY`, and even inside other functions. The database applies the function to **every row** it processes.'] },
          { heading: 'The text toolbox', body: ['`LENGTH(x)` counts characters. `UPPER(x)` and `LOWER(x)` change case. `TRIM(x)` removes spaces from both ends. `REPLACE(x, old, new)` swaps every `old` for `new`.', '`SUBSTR(x, start, count)` cuts out a piece. Positions start at **1**, not 0, so `SUBSTR(\'hello\', 1, 2)` is `he`. `INSTR(x, find)` tells you where `find` first appears (0 if it does not).', 'A neat trick is to combine them: find the `@` in an email with `INSTR`, then cut before or after it with `SUBSTR`.'], callout: { kind: 'tip', text: 'Work from the inside out. Write `INSTR(email, \'@\')` alone first and check the number, then wrap it in SUBSTR. Small steps are far easier to debug.' } },
          { heading: 'NULL and text', body: ['If any input is `NULL`, most text functions return `NULL`, and so does `||`. `\'a\' || NULL` is `NULL`, not `a`. The next lessons show how to handle that with `COALESCE`.'], callout: { kind: 'dialect', text: 'SQLite counts positions from 1 and uses `||` to join text. MySQL has CONCAT() and SQL Server uses + for joining. LENGTH is called LEN in SQL Server.' } },
        ],
        syntax: { code: 'LENGTH(text)\nUPPER(text)  LOWER(text)  TRIM(text)\nREPLACE(text, old, new)\nSUBSTR(text, start, count)\nINSTR(text, find)\ntext1 || text2', notes: ['SUBSTR positions start at 1.', 'INSTR returns 0 when nothing is found.'] },
        examples: [
          { title: 'Measure and change case', description: 'Ask the database how long each name is and shout the last names.', sql: 'SELECT first_name,\n       LENGTH(first_name) AS name_length,\n       UPPER(last_name)   AS last_name_caps\nFROM customers;', tables: ['customers'], explain: ['`LENGTH(first_name)` runs once per row: Aarav has 5 letters, Diya has 4.', '`UPPER(last_name)` returns the same text in capitals. The stored data is **not** changed, only the output.', 'Aliases (`AS`) give the new columns readable names.'] },
          { title: 'Make a URL-friendly slug', description: 'Websites often turn a product name into a slug: lowercase with dashes instead of spaces.', sql: "SELECT name,\n       LOWER(REPLACE(name, ' ', '-')) AS slug\nFROM products;", explain: ["`REPLACE(name, ' ', '-')` swaps every space for a dash, e.g. `Wireless-Mouse`.", '`LOWER(...)` wraps around it and lowercases the result: `wireless-mouse`.', 'Functions nest: the inner one runs first, its answer feeds the outer one.'] },
          { title: 'Split an email at the @', description: 'One column holds two facts: who and where. Pull them apart.', sql: "SELECT email,\n       SUBSTR(email, 1, INSTR(email, '@') - 1) AS username,\n       SUBSTR(email, INSTR(email, '@') + 1)    AS domain\nFROM customers;", explain: ["`INSTR(email, '@')` finds the position of the @. For `aarav.mehta@example.com` that is 12.", 'The username is everything from position 1 up to one character **before** the @, so we count `12 - 1 = 11` characters.', 'The domain starts one character **after** the @. With no length given, `SUBSTR` runs to the end of the text.'] },
          { title: 'Build initials and a full name', sql: "SELECT first_name || ' ' || last_name AS full_name,\n       UPPER(SUBSTR(first_name, 1, 1) || SUBSTR(last_name, 1, 1)) AS initials\nFROM employees;", tables: ['employees'], explain: ["`||` glues text together. The `' '` in the middle adds the space.", 'Each `SUBSTR(x, 1, 1)` takes just the first letter.', 'Meera Nair becomes `MN`.'] },
        ],
        mistakes: [
          { title: 'Counting positions from 0', wrong: "SELECT SUBSTR('hello', 0, 2);", why: 'In SQL the first character is position 1. Starting at 0 shifts the result and returns only `h`, which is confusing.', fix: "SELECT SUBSTR('hello', 1, 2);" },
          { title: 'Forgetting that || with NULL gives NULL', wrong: "SELECT first_name || ' ' || middle_name FROM people;", why: 'If middle_name is NULL the whole joined text becomes NULL, so people without a middle name vanish from your output.', fix: "Wrap the nullable part: first_name || ' ' || COALESCE(middle_name, '')" },
        ],
        tryIt: { prompt: 'Show each employee email together with the part **before** the @. Then change it to show the department-style domain only.', sql: "SELECT email,\n       SUBSTR(email, 1, INSTR(email, '@') - 1) AS username\nFROM employees;" },
        exercises: ['ex-text-long-names', 'ex-text-email-domain', 'ex-text-initials'],
        related: ['text-functions'],
      },
    },
    {
      id: '12.2',
      title: 'Numbers & Type Conversion',
      kind: 'lesson',
      content: {
        intro: 'Numbers look simple until `7 / 2` gives `3`. SQL has rules about **integers**, **decimals** and **text that looks like numbers**. Learn them once and you avoid the most common silent mistakes in reports.',
        objectives: ['Round and compute with ROUND, ABS and %', 'Predict when division drops the decimals', 'Convert between types with CAST', 'Check a value\'s type with typeof()'],
        sections: [
          { heading: 'Integers versus decimals', body: ['SQLite stores whole numbers as **INTEGER** and numbers with a decimal point as **REAL**. When you divide two integers, SQLite gives you an integer too: `7 / 2` is `3`, not `3.5`. The `.5` is thrown away.', 'The fix is to make at least one side a decimal: `7 / 2.0` is `3.5`. This matters every time you calculate an average or a percentage by hand.'], callout: { kind: 'warning', text: 'Integer division is the number-one reason percentage columns show 0 or 1. Always multiply by `100.0` (with the `.0`) before dividing.' } },
          { heading: 'Rounding and remainders', body: ['`ROUND(x, 2)` rounds to 2 decimal places. `ABS(x)` removes a minus sign. `x % 2` gives the **remainder** after dividing by 2, so `x % 2 = 0` means x is even.', 'Prices and percentages usually go through `ROUND` right at the end so the output reads cleanly.'] },
          { heading: 'CAST: changing a value\'s type', body: ['`CAST(value AS type)` converts a value. `CAST(\'42\' AS INTEGER)` turns the text `42` into the number 42, and `CAST(3.9 AS INTEGER)` gives `3` (it **cuts** the decimals, it does not round).', '`typeof(x)` tells you what SQLite thinks a value is: `integer`, `real`, `text`, `blob` or `null`. It is the quickest way to debug "why is this comparison wrong?"'], callout: { kind: 'dialect', text: 'SQLite is flexible about types: a column can technically hold any type. Other databases are stricter, so CAST explicitly when you want to be portable.' } },
        ],
        syntax: { code: 'ROUND(number, digits)\nABS(number)\nnumber % divisor\nCAST(value AS INTEGER | REAL | TEXT)\ntypeof(value)', notes: ['Use 100.0 instead of 100 when you want decimals.', 'CAST to INTEGER removes decimals without rounding.'] },
        examples: [
          { title: 'Integer division surprise', description: 'Same numbers, two very different answers.', sql: 'SELECT 7 / 2     AS integer_division,\n       7 / 2.0   AS decimal_division,\n       7 % 2     AS remainder,\n       ROUND(2.567, 1) AS rounded;', explain: ['`7 / 2` has two integers, so SQLite answers `3`.', '`7 / 2.0` has one decimal, so the answer keeps its decimals: `3.5`.', '`7 % 2` is the remainder: 7 = 3 x 2 + **1**.', '`ROUND(2.567, 1)` keeps one decimal place: `2.6`.'] },
          { title: 'Price with tax', sql: 'SELECT name,\n       price,\n       ROUND(price * 1.18, 2) AS price_with_tax\nFROM products;', tables: ['products'], explain: ['Multiplying by `1.18` adds 18% tax.', '`ROUND(..., 2)` trims long decimals so prices look like money.'] },
          { title: 'Find even-numbered orders', sql: 'SELECT order_id, order_date\nFROM orders\nWHERE order_id % 2 = 0;', explain: ['`order_id % 2` is 0 for even numbers and 1 for odd ones.', 'Only the 8 even order ids survive the filter.'] },
          { title: 'Converting types', description: 'See what SQLite thinks each value is, then convert.', sql: "SELECT typeof(1)    AS a,\n       typeof(1.5)  AS b,\n       typeof('a')  AS c,\n       typeof(NULL) AS d,\n       CAST('42' AS INTEGER) + 1 AS text_to_number,\n       CAST(3.9 AS INTEGER)      AS cut_not_rounded;", explain: ['`typeof` reports `integer`, `real`, `text` and `null`.', "The text `'42'` becomes a real number, so adding 1 gives `43`.", '`CAST(3.9 AS INTEGER)` is `3`, not 4: decimals are chopped off.'] },
          { title: 'Percent of all orders', description: 'The classic percentage pattern.', sql: "SELECT status,\n       COUNT(*) AS orders,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS percent\nFROM orders\nGROUP BY status;", explain: ['`100.0 * COUNT(*)` starts the maths in decimals, so nothing is rounded away.', 'The subquery `(SELECT COUNT(*) FROM orders)` gives the total of 16.', 'Delivered is 9 of 16, which is `56.3` percent.'] },
        ],
        mistakes: [
          { title: 'Dividing integers for a percentage', wrong: 'SELECT COUNT(*) * 100 / 16 FROM orders;', why: 'With only integers, the answer is cut to a whole number. 9 * 100 / 16 shows 56, and small shares can even show 0.', fix: 'SELECT COUNT(*) * 100.0 / 16 FROM orders;' },
          { title: 'Thinking CAST rounds', wrong: 'SELECT CAST(2.9 AS INTEGER);', why: 'The result is `2`, because CAST to INTEGER simply drops the decimals.', fix: 'SELECT ROUND(2.9);' },
        ],
        tryIt: { prompt: 'Compute the average product price twice: once with plain `AVG`, once rounded to 1 decimal. Then try `CAST(AVG(price) AS INTEGER)` and compare.', sql: 'SELECT AVG(price) AS avg_price,\n       ROUND(AVG(price), 1) AS rounded\nFROM products;' },
        exercises: ['ex-num-tax', 'ex-num-even-orders', 'ex-num-status-share'],
        related: ['numeric-functions', 'cast'],
      },
    },
    {
      id: '12.3',
      title: 'Dates & Times',
      kind: 'lesson',
      content: {
        intro: '"How many orders per month?" "Who joined more than five years ago?" Almost every business question involves **dates**. SQLite has no special date type, but a handful of functions make date work easy once you know the format.',
        objectives: ['Store and compare dates as ISO text', 'Pull out the year, month or weekday with strftime', 'Add and subtract days and months with date modifiers', 'Measure the gap between two dates with julianday'],
        sections: [
          { heading: 'The ISO date format', body: ['SQLite stores dates as plain text in the form `YYYY-MM-DD`, for example `2024-03-15`. Because the biggest unit comes first, sorting the text also sorts the dates in time order, which is why `WHERE order_date >= \'2024-04-01\'` works.', 'Times use `YYYY-MM-DD HH:MM:SS`. `date(\'now\')` gives today, `datetime(\'now\')` gives today and the current time.'], callout: { kind: 'tip', text: 'Always store dates in this format. A date written as 15/03/2024 will not sort or compare correctly, and none of the functions below understand it.' } },
          { heading: 'strftime: pick out any part', body: ['`strftime(format, date)` formats a date using codes: `%Y` year, `%m` month (01-12), `%d` day, `%w` weekday (0 = Sunday), `%j` day of the year.', '`strftime(\'%Y-%m\', order_date)` turns `2024-03-15` into `2024-03`. Group by that and you have a **monthly report**.'] },
          { heading: 'Moving and measuring dates', body: ['`date(d, \'+7 days\')`, `date(d, \'-1 month\')` and `date(d, \'start of month\')` move a date. You can chain several modifiers and they apply left to right.', 'To measure a gap, convert each date to a day number with `julianday()` and subtract: `julianday(\'2024-06-01\') - julianday(\'2024-05-01\')` is `31` days.'], callout: { kind: 'warning', text: 'Month maths can overflow. `date(\'2024-01-31\', \'+1 month\')` is `2024-03-02`, because February 31st does not exist and SQLite rolls forward. Use `start of month` first when you need clean month steps.' } },
        ],
        syntax: { code: "date(value, modifier, ...)\ndatetime(value, modifier, ...)\nstrftime(format, value)\njulianday(value)\n\n-- example modifiers\n'+7 days'  '-1 month'  'start of month'", notes: ["'now' means the current moment.", 'Subtract two julianday values to get a number of days.'] },
        examples: [
          { title: 'Orders per month', description: 'The classic monthly report.', sql: "SELECT strftime('%Y-%m', order_date) AS month,\n       COUNT(*)                      AS orders,\n       ROUND(SUM(total_amount), 2)   AS revenue\nFROM orders\nGROUP BY month\nORDER BY month;", tables: ['orders'], explain: ["`strftime('%Y-%m', order_date)` reduces every date to its year and month.", 'GROUP BY then puts all orders of the same month together.', 'January has 2 orders worth 1424; April is the busiest month with 4 orders and 2225 in revenue.'] },
          { title: 'Moving dates around', sql: "SELECT date('2024-03-15', '-7 days')   AS week_ago,\n       date('2024-03-15', 'start of month') AS month_start,\n       date('2024-03-15', 'start of month', '+1 month', '-1 day') AS month_end,\n       date('2024-01-31', '+1 month')  AS overflow;", explain: ["`'-7 days'` goes back a week: `2024-03-08`.", "`'start of month'` jumps to `2024-03-01`.", 'Chaining three modifiers gives the **last day** of the month: start of month, go forward a month, go back a day: `2024-03-31`.', 'The last column is the overflow trap: January 31 plus a month lands on `2024-03-02`.'] },
          { title: 'Weekday of each order', sql: "SELECT order_id,\n       order_date,\n       strftime('%w', order_date) AS weekday_number\nFROM orders\nLIMIT 6;", explain: ['`%w` is `0` for Sunday through `6` for Saturday.', '2024-01-05 was a Friday, so it shows `5`.', 'You can wrap it in CASE to print day names.'] },
          { title: 'Years of service', description: 'Measure the gap between two dates.', sql: "SELECT first_name,\n       hire_date,\n       CAST((julianday('2024-06-01') - julianday(hire_date)) / 365.25 AS INTEGER) AS years\nFROM employees\nORDER BY hire_date\nLIMIT 5;", tables: ['employees'], explain: ["`julianday` turns each date into a day number, so subtracting gives the days between them.", 'Dividing by `365.25` converts days to years (the .25 allows for leap years).', 'CAST to INTEGER drops the decimals, giving **whole** years. Tara, hired December 2016, has 7.'] },
        ],
        mistakes: [
          { title: 'Using a non-ISO date', wrong: "WHERE order_date >= '01/04/2024'", why: 'Text is compared character by character, so this compares the wrong things and returns surprising rows.', fix: "WHERE order_date >= '2024-04-01'" },
          { title: 'Comparing a month without the year', wrong: "WHERE strftime('%m', order_date) = '03'", why: 'This matches March of **every** year. It works on this small dataset but mixes years in real data.', fix: "WHERE strftime('%Y-%m', order_date) = '2024-03'" },
        ],
        tryIt: { prompt: 'List every order with the number of days between its order date and 2024-06-01. Sort so the oldest is first.', sql: "SELECT order_id,\n       order_date,\n       CAST(julianday('2024-06-01') - julianday(order_date) AS INTEGER) AS days_ago\nFROM orders\nORDER BY order_date;" },
        exercises: ['ex-date-march-orders', 'ex-date-monthly-revenue', 'ex-date-service-years'],
        related: ['date-functions'],
      },
    },
    {
      id: '12.4',
      title: 'Handling NULL',
      kind: 'lesson',
      content: {
        intro: '`NULL` is SQL\'s way of saying **"we do not know"**. It is not zero and it is not an empty string. It quietly breaks totals, joins and comparisons unless you plan for it. This lesson gives you the tools to handle it on purpose.',
        objectives: ['Explain why NULL is different from 0 and from empty text', 'Replace NULL with a default using COALESCE and IFNULL', 'Turn a value into NULL on purpose with NULLIF', 'Make simple decisions with IIF and CASE'],
        sections: [
          { heading: 'NULL spreads', body: ['Any calculation that touches `NULL` becomes `NULL`: `5 + NULL` is `NULL`. Comparisons too: `NULL = NULL` is not true, it is also `NULL` (unknown). That is why we write `IS NULL`.', 'Aggregates are the exception: `SUM`, `AVG` and `COUNT(column)` simply **skip** NULL values. `COUNT(*)` counts rows no matter what.'] },
          { heading: 'Giving NULL a default: COALESCE', body: ['`COALESCE(a, b, c)` returns the **first value that is not NULL**. It is the all-purpose fix: `COALESCE(discount, 0)` treats a missing discount as 0.', '`IFNULL(a, b)` is the two-argument version of the same idea.'] },
          { heading: 'Making NULL on purpose: NULLIF', body: ['`NULLIF(a, b)` returns NULL when a equals b, otherwise it returns a. It is useful to ignore a special value, for example `COUNT(NULLIF(status, \'Cancelled\'))` counts everything **except** cancelled orders because COUNT skips NULLs.', '`IIF(condition, yes, no)` is a short if/else. For more than two outcomes, use `CASE`.'] },
        ],
        syntax: { code: 'COALESCE(value1, value2, ...)\nIFNULL(value, default)\nNULLIF(a, b)\nIIF(condition, when_true, when_false)', notes: ['COALESCE returns the first non-NULL argument.', 'NULLIF(a, b) is NULL when a = b.'] },
        examples: [
          { title: 'NULL behaves oddly', sql: "SELECT 5 + NULL            AS add_null,\n       NULL = NULL         AS equals,\n       NULL IS NULL        AS is_null,\n       COALESCE(NULL, NULL, 3) AS first_value;", explain: ['`5 + NULL` is `NULL` (shown as an empty cell).', '`NULL = NULL` is also `NULL`: not true, not false.', '`NULL IS NULL` is `1` (true). That is the correct test.', 'COALESCE skips the two NULLs and returns `3`.'] },
          { title: 'Show a friendly label instead of NULL', description: 'Five employees have no manager. Show a label instead of a blank.', sql: "SELECT e.first_name,\n       COALESCE(m.first_name, 'Top of the tree') AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.employee_id;", tables: ['employees'], explain: ['The LEFT JOIN keeps employees even when no manager is found, leaving `m.first_name` as NULL.', "`COALESCE` replaces that NULL with the text `'Top of the tree'`.", 'Everyone else keeps their real manager name.'] },
          { title: 'Count the NULLs', sql: 'SELECT COUNT(*)                         AS employees,\n       COUNT(department_id)             AS with_department,\n       COUNT(*) - COUNT(department_id)  AS without_department\nFROM employees;', explain: ['`COUNT(*)` counts all 15 rows.', '`COUNT(department_id)` skips NULLs and counts 14.', 'The difference, `1`, is the number of NULLs: one employee has no department.'] },
          { title: 'Ignore a value with NULLIF', sql: "SELECT COUNT(*) AS all_orders,\n       COUNT(NULLIF(status, 'Cancelled')) AS active_orders\nFROM orders;", explain: ["`NULLIF(status, 'Cancelled')` turns cancelled orders into NULL.", '`COUNT(column)` skips NULLs, so only the 14 non-cancelled orders are counted.', 'This is a compact alternative to a CASE expression.'] },
          { title: 'IIF for quick decisions', sql: "SELECT order_id,\n       total_amount,\n       IIF(total_amount >= 500, 'big', 'small') AS size\nFROM orders\nLIMIT 5;", explain: ['IIF checks the condition for each row.', 'Order 1 (1225) is `big`; the others are under 500 so they are `small`.'] },
        ],
        mistakes: [
          { title: 'Treating NULL like zero', wrong: 'SELECT AVG(bonus) FROM staff; -- NULL means "no bonus"', why: 'AVG skips NULLs, so people with no bonus are left out of the average and it looks higher than expected.', fix: 'SELECT AVG(COALESCE(bonus, 0)) FROM staff;' },
          { title: 'Using = with NULL', wrong: 'WHERE manager_id = NULL', why: 'The comparison is never true, so no row is returned.', fix: 'WHERE manager_id IS NULL' },
        ],
        tryIt: { prompt: 'Show each employee\'s name and department id, using 0 when they have no department. Then change 0 to the text `none`.', sql: 'SELECT first_name,\n       IFNULL(department_id, 0) AS department\nFROM employees;' },
        exercises: ['ex-null-default-dept', 'ex-null-no-manager', 'ex-null-active-orders'],
        related: ['coalesce', 'null'],
      },
    },
    {
      id: '12.5',
      title: 'Recap: Functions & Data Types',
      kind: 'recap',
      content: {
        intro: 'You now own the everyday toolkit. Here is the whole chapter on one page, followed by a quiz.',
        examples: [
          { title: 'A cleaned-up customer list', sql: "SELECT UPPER(SUBSTR(first_name, 1, 1)) || LOWER(SUBSTR(first_name, 2)) AS name,\n       SUBSTR(email, INSTR(email, '@') + 1)  AS domain,\n       COALESCE(state, 'n/a')                AS state\nFROM customers\nLIMIT 5;", tables: ['customers'], explain: ['Text functions rebuild the name with a capital first letter.', 'INSTR and SUBSTR extract the domain from the email.', 'COALESCE guards against a missing state.'] },
        ],
        recap: {
          summary: [
            'Functions run once per row and can be nested: the inner one runs first.',
            '`LENGTH`, `UPPER`, `LOWER`, `TRIM`, `REPLACE`, `SUBSTR` and `INSTR` handle text; positions start at 1.',
            '`7 / 2` is `3`. Use a decimal (`7 / 2.0`, `100.0 * x / y`) to keep decimals.',
            '`CAST(x AS type)` converts; casting to INTEGER cuts decimals. `typeof()` reveals the type.',
            'Dates are ISO text. `strftime` extracts parts, `date()` moves them, `julianday()` measures gaps.',
            '`COALESCE` supplies a default for NULL; `NULLIF` creates NULL on purpose; `IIF` is a quick if/else.',
          ],
          syntaxRef: [
            { label: 'Text', code: "SUBSTR(email, 1, INSTR(email, '@') - 1)\nREPLACE(name, ' ', '-')" },
            { label: 'Numbers', code: 'ROUND(100.0 * part / total, 1)\nCAST(x AS INTEGER)' },
            { label: 'Dates', code: "strftime('%Y-%m', d)\ndate(d, 'start of month')\njulianday(a) - julianday(b)" },
            { label: 'NULL', code: "COALESCE(col, 0)\nNULLIF(col, 'x')\nIIF(cond, a, b)" },
          ],
          revision: [
            { q: 'What does `SUBSTR(\'hello\', 2, 3)` return?', a: '`ell`: start at position 2 and take 3 characters.' },
            { q: 'Why does `SELECT 9 / 2` return 4?', a: 'Both numbers are integers, so SQLite performs integer division and drops the decimals.' },
            { q: 'How do you get the month of a date as `2024-03`?', a: "`strftime('%Y-%m', date_column)`." },
            { q: 'What is the difference between `COALESCE` and `NULLIF`?', a: 'COALESCE replaces NULL with a fallback; NULLIF turns a chosen value into NULL.' },
          ],
        },
        tryIt: { prompt: 'Build a tiny monthly report: month, number of orders and share of all orders as a percentage.', sql: "SELECT strftime('%Y-%m', order_date) AS month,\n       COUNT(*) AS orders,\n       ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM orders), 1) AS share_pct\nFROM orders\nGROUP BY month;" },
        exercises: ['ex-recap-functions'],
        quizId: 'quiz-ch12',
      },
    },
  ],
};
