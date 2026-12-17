import { useCallback, useEffect, useRef, useState } from 'react';
import { AsyncDatabase } from './async';
import type { TableSchema } from './engine';

export type DbStatus = 'loading' | 'ready' | 'error';

export interface DatabaseHandle {
  db: AsyncDatabase | null;
  status: DbStatus;
  error?: string;
  schema: TableSchema[];
  sqliteVersion: string;
  /** Re-read the schema (after DDL or DML). */
  refresh: () => Promise<void>;
  /** Throw away all changes and rebuild the sample database (plus the dataset's extra setup). */
  reset: () => Promise<void>;
}

/** One isolated in-memory SQLite database per workspace. Rebuilt when `setupSql` changes. */
export function useDatabase(setupSql?: string): DatabaseHandle {
  const [db, setDb] = useState<AsyncDatabase | null>(null);
  const [status, setStatus] = useState<DbStatus>('loading');
  const [error, setError] = useState<string | undefined>();
  const [schema, setSchema] = useState<TableSchema[]>([]);
  const [sqliteVersion, setSqliteVersion] = useState('');
  const current = useRef<AsyncDatabase | null>(null);
  const generation = useRef(0);

  const build = useCallback(async () => {
    const gen = ++generation.current;
    setStatus('loading');
    try {
      const fresh = await AsyncDatabase.open(setupSql);
      if (gen !== generation.current) {
        fresh.close();
        return;
      }
      const [tables, version] = await Promise.all([fresh.getSchema(), fresh.query('SELECT sqlite_version() AS v')]);
      if (gen !== generation.current) {
        fresh.close();
        return;
      }
      current.current?.close();
      current.current = fresh;
      setDb(fresh);
      setSchema(tables);
      setSqliteVersion(String(version[0]?.v ?? ''));
      setError(undefined);
      setStatus('ready');
    } catch (e) {
      if (gen !== generation.current) return;
      setError(e instanceof Error ? e.message : String(e));
      setStatus('error');
    }
  }, [setupSql]);

  useEffect(() => {
    void build();
    return () => {
      generation.current += 1;
    };
  }, [build]);

  useEffect(
    () => () => {
      current.current?.close();
      current.current = null;
    },
    [],
  );

  const refresh = useCallback(async () => {
    const live = current.current;
    if (!live) return;
    try {
      const tables = await live.getSchema();
      if (current.current === live) setSchema(tables);
    } catch {
      /* the database was stopped; a reset is already on its way */
    }
  }, []);

  return { db, status, error, schema, sqliteVersion, refresh, reset: build };
}
