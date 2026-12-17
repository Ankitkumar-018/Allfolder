/// <reference lib="webworker" />
/**
 * Web Worker that owns one SQLite database. Running queries here means a runaway query
 * (for example an endless recursive CTE) can be stopped by terminating the worker instead of
 * freezing the page.
 */
import { SqlDatabase, configureEngine } from './engine';
import { SEED_SQL } from './seed';

export type WorkerRequest =
  | { id: number; type: 'init'; wasmUrl: string; extraSetup?: string }
  | { id: number; type: 'exec'; sql: string }
  | { id: number; type: 'query'; sql: string; params?: (string | number | null)[] }
  | { id: number; type: 'schema' };

export type WorkerResponse = { id: number; ok: true; value: unknown } | { id: number; ok: false; error: string };

let db: SqlDatabase | null = null;
const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  const reply = (r: WorkerResponse) => ctx.postMessage(r);
  try {
    if (msg.type === 'init') {
      configureEngine({ locateFile: () => msg.wasmUrl, wasmUrl: msg.wasmUrl });
      db = await SqlDatabase.create(SEED_SQL);
      if (msg.extraSetup) {
        const out = db.exec(msg.extraSetup);
        if (!out.ok) throw new Error(`Dataset setup failed: ${out.error}`);
      }
      reply({ id: msg.id, ok: true, value: null });
      return;
    }
    if (!db) throw new Error('Database is not initialised');
    if (msg.type === 'exec') reply({ id: msg.id, ok: true, value: db.exec(msg.sql) });
    else if (msg.type === 'query') reply({ id: msg.id, ok: true, value: db.query(msg.sql, msg.params) });
    else if (msg.type === 'schema') reply({ id: msg.id, ok: true, value: db.getSchema() });
  } catch (e) {
    reply({ id: msg.id, ok: false, error: e instanceof Error ? e.message : String(e) });
  }
};
