import initSqlJs, { type Database, type SqlJsStatic, type SqlValue } from 'sql.js';
import { SEED_SQL } from './seed';

export type CellValue = SqlValue;

export interface ResultSet {
  /** 1-based index of the statement that produced this result set. */
  statementIndex: number;
  sql: string;
  columns: string[];
  rows: CellValue[][];
  /** Total rows the statement produced (rows may be capped for display). */
  totalRows: number;
  truncated: boolean;
}

export interface StatementInfo {
  index: number;
  sql: string;
  kind: 'query' | 'command';
  /** Rows changed by INSERT/UPDATE/DELETE. */
  changes: number;
}

export type ExecOutcome =
  | { ok: true; results: ResultSet[]; statements: StatementInfo[]; elapsedMs: number; warnings: string[] }
  | { ok: false; error: string; hint?: string; failedStatement?: number; results: ResultSet[]; statements: StatementInfo[]; elapsedMs: number; /** The query was stopped for running too long (worker backend only). */ timedOut?: boolean };

export const MAX_SQL_LENGTH = 20_000;
export const MAX_DISPLAY_ROWS = 1000;
/** Hard cap on rows read per statement, so runaway queries (e.g. recursive CTEs) cannot exhaust memory. */
export const MAX_READ_ROWS = 50_000;

export const SQL_DIALECT = 'SQLite';

let sqlPromise: Promise<SqlJsStatic> | null = null;
let engineConfig: { locateFile?: (file: string) => string; wasmBinary?: ArrayBuffer; /** Public URL of the wasm file; lets Web Workers load the engine too. */ wasmUrl?: string } = {};

/** Configure where the WebAssembly binary comes from. Must be called before the first database is created. */
export function getEngineConfig() {
  return engineConfig;
}

export function configureEngine(config: typeof engineConfig) {
  engineConfig = config;
  sqlPromise = null;
}

export function loadEngine(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    const { locateFile, wasmBinary } = engineConfig;
    sqlPromise = initSqlJs({ locateFile, wasmBinary }).catch((err) => {
      sqlPromise = null;
      throw err;
    });
  }
  return sqlPromise;
}

/** Remove comments and string/identifier literals so keyword checks do not trip on text inside them. */
export function stripLiterals(sql: string): string {
  return sql
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/"(?:[^"]|"")*"/g, '""');
}

const BLOCKED: { pattern: RegExp; message: string }[] = [
  { pattern: /\b(attach|detach)\b/i, message: 'ATTACH and DETACH are disabled: the playground works on a single in-memory practice database.' },
  { pattern: /\bload_extension\b/i, message: 'Loading extensions is disabled in the playground.' },
  { pattern: /\bvacuum\s+into\b/i, message: 'VACUUM INTO is disabled in the playground.' },
  { pattern: /\bpragma\s+(writable_schema|trusted_schema|journal_mode|locking_mode|synchronous|query_only)\b/i, message: 'This PRAGMA is disabled in the playground.' },
];

/** Returns an error message when the SQL must not be executed, otherwise null. */
export function validateSql(sql: string): string | null {
  if (!sql.trim()) return 'Write a query first, then press Run.';
  if (sql.length > MAX_SQL_LENGTH) return `Query is too long (limit ${MAX_SQL_LENGTH.toLocaleString()} characters).`;
  const bare = stripLiterals(sql);
  for (const rule of BLOCKED) if (rule.pattern.test(bare)) return rule.message;
  return null;
}

/**
 * SQLite is not MySQL. When an error looks like the student used syntax from another
 * dialect, say so honestly instead of leaving them with a bare "syntax error".
 */
export function dialectHint(sql: string, message: string): string | undefined {
  const bare = stripLiterals(sql).trim();
  const first = bare.split(/\s+/)[0]?.toUpperCase() ?? '';
  const m = message.toLowerCase();
  if (first === 'SHOW') return "SQLite has no SHOW command. List tables with: SELECT name FROM sqlite_master WHERE type = 'table';";
  if (first === 'DESCRIBE' || first === 'DESC' || first === 'EXPLAIN')
    return first === 'EXPLAIN' ? undefined : "SQLite has no DESCRIBE. Inspect a table with: PRAGMA table_info(products); (or use the Schema tab).";
  if (first === 'USE') return 'SQLite has no USE statement. There is a single practice database, so tables are available directly.';
  if (/^(create|drop)\s+(database|schema)\b/i.test(bare)) return 'SQLite has no CREATE/DROP DATABASE. Each session already has its own practice database; use Reset Database to start over.';
  if (first === 'TRUNCATE') return 'SQLite has no TRUNCATE TABLE. Use DELETE FROM table_name; (without WHERE) to remove all rows.';
  if (/\bilike\b/i.test(bare)) return "SQLite has no ILIKE. LIKE is already case-insensitive for ASCII letters in SQLite.";
  if (/\balter\s+table\b[\s\S]*\b(modify|change)\b\s+(column\s+)?\w+/i.test(bare)) return 'SQLite cannot MODIFY or CHANGE a column type. It supports ADD COLUMN, RENAME COLUMN, RENAME TO and DROP COLUMN.';
  if (/\balter\s+table\b[\s\S]*\badd\s+(constraint|primary\s+key|foreign\s+key)/i.test(bare)) return 'SQLite cannot add constraints to an existing table with ALTER TABLE. Create a new table with the constraint and copy the data.';
  if (/\bidentity\s*\(/i.test(bare)) return 'IDENTITY is SQL Server syntax. In SQLite use INTEGER PRIMARY KEY.';
  if (/\bselect\s+top\s+\d+/i.test(bare)) return 'TOP is SQL Server syntax. In SQLite use LIMIT n at the end of the query.';
  if (/\bnow\s*\(\s*\)/i.test(bare) && m.includes('no such function')) return "SQLite has no NOW(). Use datetime('now') or date('now').";
  if (m.includes('foreign key constraint failed')) return 'A FOREIGN KEY blocked this change: the row references (or is referenced by) a row that does not exist. Fix the id, or change the child rows first.';
  if (m.includes('not null constraint failed')) return 'A NOT NULL column received no value. Provide a value for every NOT NULL column.';
  if (m.includes('unique constraint failed')) return 'A UNIQUE / PRIMARY KEY rule rejected a duplicate value.';
  if (m.includes('check constraint failed')) return 'A CHECK rule rejected this value.';
  if (m.includes('ambiguous column name')) return 'More than one table has this column. Prefix it with the table name or alias, e.g. customers.customer_id.';
  if (m.includes('no such table')) return 'Check the table name in the Schema tab. If you ran DROP TABLE earlier, use Reset Database to bring it back.';
  if (m.includes('no such column')) return 'Check the column name in the Schema tab. Text values need single quotes (\'USA\'), not double quotes.';
  if (m.includes('no tables used') || m.includes('misuse of aggregate')) return 'Aggregate functions like COUNT() cannot be used in WHERE; use HAVING after GROUP BY instead.';
  return undefined;
}

/**
 * Syntax that SQLite accepts without complaint but does NOT implement the way MySQL does.
 * These cannot be reported as errors, so the editor shows a warning next to the (successful) result.
 */
export function dialectWarnings(sql: string): string[] {
  const bare = stripLiterals(sql);
  const warnings: string[] = [];
  if (/\bauto_increment\b/i.test(bare)) warnings.push('SQLite ignored AUTO_INCREMENT: it read it as part of the column type, so ids are NOT generated automatically. Declare the column as INTEGER PRIMARY KEY instead.');
  if (/\bengine\s*=/i.test(bare)) warnings.push('ENGINE=... is MySQL-only. SQLite did not use it.');
  if (/\b(unsigned|zerofill)\b/i.test(bare)) warnings.push('UNSIGNED / ZEROFILL are MySQL-only and have no effect in SQLite.');
  return warnings;
}

export class SqlDatabase {
  private constructor(private db: Database) {}

  static async create(setupSql: string | null = SEED_SQL): Promise<SqlDatabase> {
    const SQL = await loadEngine();
    const db = new SQL.Database();
    const wrapper = new SqlDatabase(db);
    if (setupSql) {
      // Setup SQL is trusted, bundled content: run it straight through.
      db.exec(setupSql);
    }
    db.exec('PRAGMA foreign_keys = ON;');
    return wrapper;
  }

  /** Execute one or more statements, returning every result set and per-statement info. */
  exec(sql: string): ExecOutcome {
    const started = performance.now();
    const results: ResultSet[] = [];
    const statements: StatementInfo[] = [];
    const finish = () => performance.now() - started;

    const blocked = validateSql(sql);
    if (blocked) return { ok: false, error: blocked, results, statements, elapsedMs: finish() };

    let index = 0;
    let running = false;
    try {
      for (const stmt of this.db.iterateStatements(sql)) {
        index += 1;
        running = true;
        const text = stmt.getSQL().trim();
        const columns = stmt.getColumnNames();
        const rows: CellValue[][] = [];
        let total = 0;
        while (stmt.step()) {
          total += 1;
          if (rows.length < MAX_DISPLAY_ROWS) rows.push(stmt.get());
          if (total >= MAX_READ_ROWS) break;
        }
        const isQuery = columns.length > 0;
        stmt.free();
        if (isQuery) {
          results.push({ statementIndex: index, sql: text, columns, rows, totalRows: total, truncated: total > rows.length });
          statements.push({ index, sql: text, kind: 'query', changes: 0 });
        } else {
          statements.push({ index, sql: text, kind: 'command', changes: this.db.getRowsModified() });
        }
        running = false;
      }
    } catch (e) {
      const error = cleanError(e);
      // A statement that fails to *prepare* (syntax error, unknown table) has not been counted yet.
      return { ok: false, error, hint: dialectHint(sql, error), failedStatement: running ? index : index + 1, results, statements, elapsedMs: finish() };
    }
    return { ok: true, results, statements, elapsedMs: finish(), warnings: dialectWarnings(sql) };
  }

  /** Run a read-only internal query and return plain objects. */
  query(sql: string, params: SqlValue[] = []): Record<string, CellValue>[] {
    const stmt = this.db.prepare(sql, params);
    const out: Record<string, CellValue>[] = [];
    try {
      while (stmt.step()) out.push(stmt.getAsObject());
    } finally {
      stmt.free();
    }
    return out;
  }

  getSchema(): TableSchema[] {
    const tables = this.query("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type, name");
    return tables.map((t) => {
      const name = String(t.name);
      const quoted = name.replace(/"/g, '""');
      const columns = this.query(`PRAGMA table_info("${quoted}")`).map((c) => ({
        name: String(c.name),
        type: String(c.type || ''),
        notNull: Number(c.notnull) === 1,
        primaryKey: Number(c.pk) > 0,
        defaultValue: c.dflt_value === null ? null : String(c.dflt_value),
      }));
      const fks = this.query(`PRAGMA foreign_key_list("${quoted}")`).map((f) => ({
        from: String(f.from),
        table: String(f.table),
        to: String(f.to),
      }));
      let rowCount = 0;
      try {
        rowCount = Number(this.query(`SELECT COUNT(*) AS n FROM "${quoted}"`)[0]?.n ?? 0);
      } catch {
        rowCount = 0;
      }
      return { name, kind: t.type === 'view' ? ('view' as const) : ('table' as const), columns, foreignKeys: fks, rowCount };
    });
  }

  close() {
    this.db.close();
  }
}

export interface ColumnSchema {
  name: string;
  type: string;
  notNull: boolean;
  primaryKey: boolean;
  defaultValue: string | null;
}
export interface ForeignKeySchema {
  from: string;
  table: string;
  to: string;
}
export interface TableSchema {
  name: string;
  kind: 'table' | 'view';
  columns: ColumnSchema[];
  foreignKeys: ForeignKeySchema[];
  rowCount: number;
}

function cleanError(e: unknown): string {
  const message = e instanceof Error ? e.message : String(e);
  return message.replace(/^Error:\s*/, '');
}

/** Create a database with the sample data plus optional extra setup SQL. */
export async function createSampleDatabase(extraSetup?: string): Promise<SqlDatabase> {
  const db = await SqlDatabase.create(SEED_SQL);
  if (extraSetup) {
    const out = db.exec(extraSetup);
    if (!out.ok) throw new Error(`Dataset setup failed: ${out.error}`);
  }
  return db;
}

export function formatCell(value: CellValue): string {
  if (value === null) return 'NULL';
  if (value instanceof Uint8Array) return `<${value.length} bytes>`;
  return String(value);
}

export function resultToCsv(result: Pick<ResultSet, 'columns' | 'rows'>): string {
  const esc = (v: CellValue) => {
    if (v === null) return '';
    const s = v instanceof Uint8Array ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [result.columns.map(esc).join(','), ...result.rows.map((r) => r.map(esc).join(','))].join('\n');
}
