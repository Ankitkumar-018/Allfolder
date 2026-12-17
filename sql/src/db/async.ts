import { SqlDatabase, createSampleDatabase, getEngineConfig, type CellValue, type ExecOutcome, type TableSchema } from './engine';
import type { WorkerRequest, WorkerResponse } from './sql.worker';

/** Longest an interactive query may run before it is stopped. */
export const QUERY_TIMEOUT_MS = 5000;

/** Distributes Omit over a union so each request type keeps its own fields. */
type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never;
type RequestBody = DistributiveOmit<WorkerRequest, 'id'>;

interface Backend {
  exec(sql: string, timeoutMs: number): Promise<ExecOutcome>;
  query(sql: string, params?: (string | number | null)[]): Promise<Record<string, CellValue>[]>;
  getSchema(): Promise<TableSchema[]>;
  close(): void;
  readonly isolated: boolean;
}

/** Runs on the page's own thread. Used where Web Workers are unavailable (tests, old browsers). */
class LocalBackend implements Backend {
  readonly isolated = false;
  constructor(private db: SqlDatabase) {}
  async exec(sql: string) {
    return this.db.exec(sql);
  }
  async query(sql: string, params?: (string | number | null)[]) {
    return this.db.query(sql, params);
  }
  async getSchema() {
    return this.db.getSchema();
  }
  close() {
    this.db.close();
  }
}

/** Runs in a dedicated Web Worker so a query can be killed when it takes too long. */
class WorkerBackend implements Backend {
  readonly isolated = true;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  private dead = false;

  private constructor(private worker: Worker) {
    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const p = this.pending.get(e.data.id);
      if (!p) return;
      this.pending.delete(e.data.id);
      if (e.data.ok) p.resolve(e.data.value);
      else p.reject(new Error(e.data.error));
    };
    worker.onerror = (e) => this.fail(new Error(e.message || 'The SQL worker crashed'));
  }

  static async open(extraSetup: string | undefined, wasmUrl: string): Promise<WorkerBackend> {
    const worker = new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' });
    const backend = new WorkerBackend(worker);
    try {
      await backend.request({ type: 'init', wasmUrl, extraSetup }, 20000);
    } catch (e) {
      backend.close();
      throw e;
    }
    return backend;
  }

  private fail(error: Error) {
    this.dead = true;
    for (const p of this.pending.values()) p.reject(error);
    this.pending.clear();
  }

  private request<T>(body: RequestBody, timeoutMs: number): Promise<T> {
    if (this.dead) return Promise.reject(new Error('The database was stopped. Reset it to continue.'));
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        this.worker.terminate();
        this.fail(new TimeoutError());
        reject(new TimeoutError());
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (v) => {
          window.clearTimeout(timer);
          resolve(v as T);
        },
        reject: (e) => {
          window.clearTimeout(timer);
          reject(e);
        },
      });
      this.worker.postMessage({ ...body, id } as WorkerRequest);
    });
  }

  async exec(sql: string, timeoutMs: number): Promise<ExecOutcome> {
    const started = performance.now();
    try {
      return await this.request<ExecOutcome>({ type: 'exec', sql }, timeoutMs);
    } catch (e) {
      if (e instanceof TimeoutError) {
        return {
          ok: false,
          timedOut: true,
          error: `Query stopped: it ran for more than ${Math.round(timeoutMs / 1000)} seconds. A query that never finishes (for example a recursive CTE without an end condition) has to be cancelled.`,
          hint: 'The database was rolled back to a fresh copy because the stopped query could not be undone cleanly. Fix the query and run it again.',
          results: [],
          statements: [],
          elapsedMs: performance.now() - started,
        };
      }
      throw e;
    }
  }

  query(sql: string, params?: (string | number | null)[]) {
    return this.request<Record<string, CellValue>[]>({ type: 'query', sql, params }, QUERY_TIMEOUT_MS);
  }

  getSchema() {
    return this.request<TableSchema[]>({ type: 'schema' }, QUERY_TIMEOUT_MS);
  }

  close() {
    this.dead = true;
    this.worker.terminate();
    this.pending.clear();
  }
}

export class TimeoutError extends Error {
  constructor() {
    super('Query timed out');
    this.name = 'TimeoutError';
  }
}

/** A SQLite database with an asynchronous API. Backed by a Web Worker in the browser. */
export class AsyncDatabase {
  private constructor(private backend: Backend) {}

  /**
   * Open the sample database (plus optional dataset setup SQL).
   * `isolated` puts it in a Web Worker, which is what makes timeouts possible. Falls back to the
   * page thread when workers (or the wasm URL) are unavailable.
   */
  static async open(extraSetup?: string, { isolated = true }: { isolated?: boolean } = {}): Promise<AsyncDatabase> {
    const wasmUrl = getEngineConfig().wasmUrl;
    if (isolated && typeof Worker !== 'undefined' && wasmUrl) {
      return new AsyncDatabase(await WorkerBackend.open(extraSetup, wasmUrl));
    }
    return new AsyncDatabase(new LocalBackend(await createSampleDatabase(extraSetup)));
  }

  /** True when queries run in a worker and can therefore be stopped on timeout. */
  get canInterrupt() {
    return this.backend.isolated;
  }

  exec(sql: string, timeoutMs = QUERY_TIMEOUT_MS) {
    return this.backend.exec(sql, timeoutMs);
  }

  query(sql: string, params?: (string | number | null)[]) {
    return this.backend.query(sql, params);
  }

  getSchema() {
    return this.backend.getSchema();
  }

  close() {
    this.backend.close();
  }
}
