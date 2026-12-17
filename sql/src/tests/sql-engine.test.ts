// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { SqlDatabase, createSampleDatabase, resultToCsv, validateSql, dialectHint, MAX_SQL_LENGTH, type ExecOutcome } from '@/db/engine';
import { SAMPLE_TABLES } from '@/db/seed';

let db: SqlDatabase;
beforeEach(async () => {
  db = await createSampleDatabase();
});

function ok(sql: string) {
  const out = db.exec(sql);
  if (!out.ok) throw new Error(`${sql}\n${out.error}`);
  return out;
}
const rows = (sql: string) => ok(sql).results.at(-1)!.rows;
const cell = (sql: string) => rows(sql)[0][0];
const failure = (sql: string) => {
  const out = db.exec(sql);
  expect(out.ok).toBe(false);
  return out as Extract<ExecOutcome, { ok: false }>;
};

describe('sample database', () => {
  it('contains the five required tables (plus order_items) with related data', () => {
    const names = db.getSchema().map((t) => t.name).sort();
    expect(names).toEqual([...SAMPLE_TABLES].sort());
    for (const required of ['customers', 'products', 'orders', 'employees', 'departments']) expect(names).toContain(required);
    expect(cell('SELECT COUNT(*) FROM customers')).toBe(16);
    expect(cell('SELECT COUNT(*) FROM products')).toBe(14);
    expect(cell('SELECT COUNT(*) FROM orders')).toBe(16);
    expect(cell('SELECT COUNT(*) FROM employees')).toBe(15);
    expect(cell('SELECT COUNT(*) FROM departments')).toBe(6);
  });

  it('is internally consistent: order totals match line items and keys resolve', () => {
    expect(rows('SELECT COUNT(*) FROM orders o WHERE total_amount IS NULL OR total_amount <> (SELECT SUM(quantity*unit_price) FROM order_items WHERE order_id = o.order_id)')[0][0]).toBe(0);
    expect(rows('PRAGMA foreign_key_check')).toHaveLength(0);
    expect(cell('SELECT COUNT(*) FROM order_items oi LEFT JOIN products p USING(product_id) WHERE p.product_id IS NULL')).toBe(0);
  });

  it('reports schema details: columns, types, primary and foreign keys, row counts', () => {
    const orders = db.getSchema().find((t) => t.name === 'orders')!;
    expect(orders.rowCount).toBe(16);
    expect(orders.columns.find((c) => c.name === 'order_id')).toMatchObject({ primaryKey: true, type: 'INTEGER' });
    expect(orders.foreignKeys).toEqual([{ from: 'customer_id', table: 'customers', to: 'customer_id' }]);
  });
});

describe('real SQL execution: filtering', () => {
  it('SELECT / WHERE / AND / OR / NOT', () => {
    expect(rows("SELECT first_name FROM customers WHERE country = 'India'")).toHaveLength(2);
    expect(rows("SELECT * FROM customers WHERE state = 'Texas' AND country = 'USA'")).toHaveLength(3);
    expect(rows("SELECT * FROM customers WHERE state = 'Texas' OR state = 'California'")).toHaveLength(5);
    expect(rows("SELECT * FROM customers WHERE NOT country = 'UAE'")).toHaveLength(13);
    expect(rows('SELECT * FROM products WHERE quantity = 25 OR price < 20').map((r) => r[1]).sort()).toEqual(['Ballpoint Pens (10)', 'Notebook Pack', 'Phone Stand', 'USB-C Hub', 'Water Bottle']);
  });
  it('IN / BETWEEN / LIKE / wildcards / LIMIT', () => {
    expect(rows("SELECT * FROM products WHERE category IN ('Furniture','Stationery')")).toHaveLength(5);
    expect(rows('SELECT * FROM products WHERE price BETWEEN 25 AND 85')).toHaveLength(5);
    expect(rows("SELECT first_name FROM customers WHERE first_name LIKE 'o%'")).toHaveLength(2);
    expect(rows("SELECT DISTINCT country FROM customers WHERE country LIKE 'U__'").map((r) => r[0]).sort()).toEqual(['UAE', 'USA']);
    expect(rows('SELECT name FROM products ORDER BY price DESC LIMIT 3').map((r) => r[0])).toEqual(['Laptop Pro 15', 'Standing Desk', 'Monitor 27 inch']);
    expect(rows('SELECT order_id FROM orders ORDER BY order_id LIMIT 3 OFFSET 2').map((r) => r[0])).toEqual([3, 4, 5]);
  });
  it('is case-sensitive for = but not for LIKE, and NULL needs IS NULL', () => {
    expect(rows("SELECT * FROM customers WHERE state = 'texas'")).toHaveLength(0);
    expect(rows("SELECT * FROM customers WHERE state LIKE 'texas'")).toHaveLength(3);
    expect(rows('SELECT * FROM employees WHERE manager_id = NULL')).toHaveLength(0);
    expect(rows('SELECT * FROM employees WHERE manager_id IS NULL')).toHaveLength(5);
  });
});

describe('real SQL execution: aggregates and organising', () => {
  it('aggregate functions', () => {
    expect(cell('SELECT COUNT(*) FROM orders')).toBe(16);
    expect(cell('SELECT MIN(price) FROM products')).toBe(6.5);
    expect(cell('SELECT MAX(price) FROM products')).toBe(1200);
    expect(cell('SELECT SUM(quantity) FROM products')).toBe(15 + 120 + 40 + 25 + 18 + 30 + 12 + 8 + 60 + 200 + 25 + 45 + 90 + 25);
    expect(cell('SELECT ROUND(AVG(price), 2) FROM products')).toBe(196.32);
    expect(cell('SELECT COUNT(DISTINCT country) FROM customers')).toBe(8);
    expect(cell('SELECT COUNT(manager_id) FROM employees')).toBe(10);
  });
  it('GROUP BY / HAVING / ORDER BY / CASE', () => {
    expect(rows('SELECT customer_id, COUNT(*) c FROM orders GROUP BY customer_id HAVING c >= 2 ORDER BY customer_id')).toEqual([[1, 3], [2, 2], [5, 2]]);
    expect(rows('SELECT status, COUNT(*) FROM orders GROUP BY status ORDER BY COUNT(*) DESC')[0]).toEqual(['Delivered', 9]);
    expect(rows("SELECT name, CASE WHEN price >= 300 THEN 'Premium' WHEN price >= 50 THEN 'Standard' ELSE 'Budget' END tier FROM products WHERE name IN ('Monitor 27 inch','Backpack','Phone Stand') ORDER BY name").map((r) => r[1])).toEqual(['Standard', 'Premium', 'Budget']);
  });
  it('statements run in order and each result set is reported', () => {
    const out = ok("SELECT 1 AS a; SELECT 'x' AS b, 2 AS c;");
    expect(out.results.map((r) => r.columns)).toEqual([['a'], ['b', 'c']]);
    expect(out.statements).toHaveLength(2);
  });
});

describe('real SQL execution: joins and subqueries', () => {
  it('INNER / LEFT / RIGHT / FULL joins', () => {
    expect(cell('SELECT COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.customer_id')).toBe(16);
    expect(rows('SELECT c.first_name FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL ORDER BY 1').map((r) => r[0])).toEqual(['Chloe', 'Isabella', 'Mia', 'Zara']);
    expect(cell('SELECT COUNT(*) FROM employees e RIGHT JOIN departments d ON d.department_id = e.department_id')).toBe(15);
    expect(cell('SELECT COUNT(*) FROM employees e FULL JOIN departments d ON d.department_id = e.department_id')).toBe(16);
  });
  it('subqueries (scalar, IN, derived table, correlated)', () => {
    expect(rows('SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products)')).toHaveLength(5);
    expect(rows('SELECT first_name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders)')).toHaveLength(12);
    expect(cell('SELECT ROUND(AVG(n), 2) FROM (SELECT COUNT(*) n FROM orders GROUP BY customer_id)')).toBe(1.33);
    expect(rows('SELECT p.name FROM products p WHERE p.price > (SELECT AVG(price) FROM products WHERE category = p.category) ORDER BY 1').length).toBeGreaterThan(0);
  });
});

describe('real SQL execution: changing data', () => {
  it('INSERT reports rows and auto-generates the id', () => {
    const out = ok("INSERT INTO products (name, category, price, quantity) VALUES ('Webcam', 'Electronics', 69.99, 35)");
    expect(out.statements[0]).toMatchObject({ kind: 'command', changes: 1 });
    expect(cell("SELECT product_id FROM products WHERE name = 'Webcam'")).toBe(15);
  });
  it('UPDATE changes only the matching rows', () => {
    const out = ok("UPDATE products SET quantity = quantity + 10 WHERE category = 'Stationery'");
    expect(out.statements[0].changes).toBe(2);
    expect(cell("SELECT quantity FROM products WHERE name = 'Notebook Pack'")).toBe(210);
    expect(cell("SELECT quantity FROM products WHERE name = 'Laptop Pro 15'")).toBe(15);
  });
  it('DELETE removes rows; foreign keys block deleting referenced parents', () => {
    ok("INSERT INTO products (name, category, price, quantity) VALUES ('TEST', 'Testing', 1, 1)");
    expect(ok("DELETE FROM products WHERE name = 'TEST'").statements[0].changes).toBe(1);
    const err = failure('DELETE FROM customers WHERE customer_id = 1');
    expect(err.error).toMatch(/FOREIGN KEY/i);
    expect(err.hint).toMatch(/FOREIGN KEY/i);
    expect(cell('SELECT COUNT(*) FROM customers')).toBe(16);
  });
});

describe('real SQL execution: tables, constraints, views, windows', () => {
  it('CREATE / ALTER / DROP TABLE', () => {
    ok('CREATE TABLE suppliers (supplier_id INTEGER PRIMARY KEY, name TEXT NOT NULL)');
    ok("INSERT INTO suppliers (name) VALUES ('Acme')");
    ok('ALTER TABLE suppliers ADD COLUMN country TEXT DEFAULT \'IN\'');
    expect(rows('SELECT country FROM suppliers')).toEqual([['IN']]);
    ok('ALTER TABLE suppliers RENAME COLUMN country TO nation');
    ok('ALTER TABLE suppliers DROP COLUMN nation');
    expect(db.getSchema().find((t) => t.name === 'suppliers')!.columns.map((c) => c.name)).toEqual(['supplier_id', 'name']);
    ok('DROP TABLE suppliers');
    expect(db.getSchema().some((t) => t.name === 'suppliers')).toBe(false);
    expect(failure('DROP TABLE suppliers').error).toMatch(/no such table/);
    ok('DROP TABLE IF EXISTS suppliers');
  });
  it('enforces NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY and CHECK', () => {
    expect(failure("INSERT INTO customers (first_name, last_name, email, city, state, country) VALUES ('A', NULL, 'x@x.test', 'c', 's', 'k')").error).toMatch(/NOT NULL/);
    expect(failure("INSERT INTO customers (first_name, last_name, email, city, state, country) VALUES ('A', 'B', 'aarav.mehta@example.com', 'c', 's', 'k')").error).toMatch(/UNIQUE/);
    expect(failure("INSERT INTO products (product_id, name, category, price) VALUES (1, 'Dup', 'x', 1)").error).toMatch(/UNIQUE/);
    expect(failure("INSERT INTO orders (customer_id, order_date, status) VALUES (999, '2024-01-01', 'Shipped')").error).toMatch(/FOREIGN KEY/);
    expect(failure("INSERT INTO products (name, category, price, quantity) VALUES ('Neg', 'x', -1, 1)").error).toMatch(/CHECK/);
    expect(failure("INSERT INTO orders (customer_id, order_date, status) VALUES (1, '2024-01-01', 'Lost')").error).toMatch(/CHECK/);
  });
  it('window functions: running total, rank, dense rank, lag', () => {
    const running = rows('SELECT order_id, SUM(total_amount) OVER (ORDER BY order_date) FROM orders ORDER BY order_date');
    expect(running[0]).toEqual([1, 1225]);
    expect(running[1]).toEqual([3, 1424]);
    expect(rows("SELECT r, d FROM (SELECT first_name, RANK() OVER (ORDER BY salary DESC) r, DENSE_RANK() OVER (ORDER BY salary DESC) d FROM employees) WHERE first_name = 'Kabir'")).toEqual([[13, 12]]);
    expect(cell('SELECT LAG(total_amount) OVER (ORDER BY order_date) FROM orders ORDER BY order_date LIMIT 1')).toBeNull();
    expect(cell('SELECT ROW_NUMBER() OVER (ORDER BY salary DESC) FROM employees ORDER BY salary DESC LIMIT 1')).toBe(1);
  });
  it('views reflect current data and cannot be written to', () => {
    ok('CREATE VIEW expensive AS SELECT name, price FROM products WHERE price > 200');
    expect(rows('SELECT * FROM expensive')).toHaveLength(4);
    ok("UPDATE products SET price = 300 WHERE name = 'Wireless Mouse'");
    expect(rows('SELECT * FROM expensive')).toHaveLength(5);
    expect(db.getSchema().find((t) => t.name === 'expensive')!.kind).toBe('view');
    expect(failure("INSERT INTO expensive VALUES ('x', 1)").error).toMatch(/view/);
  });
  it('transactions roll back', () => {
    ok('BEGIN; UPDATE products SET price = 0; ROLLBACK;');
    expect(cell('SELECT MIN(price) FROM products')).toBe(6.5);
  });
});

describe('database isolation and reset', () => {
  it('destructive changes never leak into another database instance', async () => {
    ok('DELETE FROM order_items');
    ok('DROP TABLE order_items');
    const other = await createSampleDatabase();
    expect(other.query('SELECT COUNT(*) AS n FROM order_items')[0].n).toBe(25);
  });
  it('a rebuilt database is back to the pristine sample data', async () => {
    ok('DELETE FROM order_items; DELETE FROM orders; UPDATE products SET price = 1');
    expect(cell('SELECT COUNT(*) FROM orders')).toBe(0);
    db.close();
    db = await createSampleDatabase();
    expect(cell('SELECT COUNT(*) FROM orders')).toBe(16);
    expect(cell('SELECT MAX(price) FROM products')).toBe(1200);
  });
  it('dataset setup SQL is applied on top of the sample data', async () => {
    const custom = await createSampleDatabase("CREATE TABLE extra (id INTEGER); INSERT INTO extra VALUES (1),(2);");
    expect(custom.query('SELECT COUNT(*) AS n FROM extra')[0].n).toBe(2);
    expect(custom.query('SELECT COUNT(*) AS n FROM customers')[0].n).toBe(16);
  });
});

describe('errors, unsupported syntax and safeguards', () => {
  it('reports syntax errors without pretending to run anything', () => {
    const err = failure('SELEC * FROM products');
    expect(err.error).toMatch(/syntax error/i);
    expect(err.results).toHaveLength(0);
  });
  it('keeps statements that ran before a failing one and says which failed', () => {
    const err = failure('SELECT 1; SELECT * FROM missing_table; SELECT 3;');
    expect(err.failedStatement).toBe(2);
    expect(err.results).toHaveLength(1);
    expect(err.error).toMatch(/no such table/);
  });
  it.each([
    ['SHOW TABLES', /sqlite_master/],
    ['DESCRIBE products', /PRAGMA table_info/],
    ['USE shop', /no USE/i],
    ['CREATE DATABASE shop', /CREATE\/DROP DATABASE/],
    ['TRUNCATE TABLE products', /no TRUNCATE/i],
    ['SELECT TOP 3 * FROM products', /LIMIT/],
    ["SELECT * FROM products WHERE name ILIKE 'a%'", /ILIKE/],
    ['ALTER TABLE products MODIFY COLUMN price INTEGER', /MODIFY/],
    ['GRANT SELECT ON products TO bob', null],
  ])('unsupported syntax fails honestly: %s', (sql, hint) => {
    const err = failure(sql);
    expect(err.error.length).toBeGreaterThan(0);
    if (hint) expect(err.hint).toMatch(hint);
  });
  it('warns (instead of silently succeeding) when SQLite ignores MySQL-only syntax', () => {
    const out = ok('CREATE TABLE t (id INT AUTO_INCREMENT PRIMARY KEY, n TEXT); INSERT INTO t (n) VALUES (\'a\')');
    expect(out.warnings.join(' ')).toMatch(/AUTO_INCREMENT/);
    expect(cell('SELECT id FROM t')).toBeNull();
    expect(ok('SELECT 1').warnings).toEqual([]);
  });
  it('never reports success for MySQL-only statements', () => {
    for (const sql of ['SHOW TABLES', 'DESCRIBE products', 'USE shop']) expect(db.exec(sql).ok).toBe(false);
  });
  it('blocks ATTACH, extensions, VACUUM INTO and dangerous pragmas, but not words inside strings', () => {
    expect(validateSql("ATTACH DATABASE 'x.db' AS x")).toMatch(/ATTACH/);
    expect(validateSql("SELECT load_extension('x')")).toMatch(/extension/i);
    expect(validateSql("VACUUM INTO 'x'")).toMatch(/VACUUM/);
    expect(validateSql('PRAGMA writable_schema = 1')).toMatch(/PRAGMA/);
    expect(validateSql("SELECT 'attach me' AS note -- attach")).toBeNull();
    expect(validateSql('   ')).toMatch(/Write a query/);
    expect(validateSql('x'.repeat(MAX_SQL_LENGTH + 1))).toMatch(/too long/);
    expect(failure("ATTACH DATABASE ':memory:' AS other").error).toMatch(/disabled/);
  });
  it('caps the rows it reads for display', () => {
    const out = ok('WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i < 5000) SELECT i FROM n');
    expect(out.results[0].rows).toHaveLength(1000);
    expect(out.results[0].totalRows).toBe(5000);
    expect(out.results[0].truncated).toBe(true);
  });
  it('gives dialect hints independent of execution', () => {
    expect(dialectHint('SHOW TABLES', 'near "SHOW": syntax error')).toMatch(/sqlite_master/);
    expect(dialectHint('SELECT 1', 'whatever')).toBeUndefined();
  });
  it('measures elapsed time', () => {
    expect(ok('SELECT 1').elapsedMs).toBeGreaterThanOrEqual(0);
  });
});

describe('result export', () => {
  it('exports CSV with quoting and NULLs', () => {
    const rs = ok("SELECT 'a,b' AS x, NULL AS y, 'say \"hi\"' AS z, 3 AS n").results[0];
    expect(resultToCsv(rs)).toBe('x,y,z,n\n"a,b",,"say ""hi""",3');
  });
});
