import { useEffect, useState } from 'react';
import { Loader2, SquareTerminal } from 'lucide-react';
import { createSampleDatabase, type ExecOutcome, type ResultSet } from '@/db/engine';
import { ResultTable } from './ResultTable';
import { OutcomeView } from './OutcomeView';
import { Button } from './ui';
import { ChartView } from './charts';
import type { ChartSpec } from '@/curriculum/types';

export interface LiveRun {
  inputs: { table: string; preview: Pick<ResultSet, 'columns' | 'rows'>; total: number }[];
  outcome: ExecOutcome;
  after?: { label: string; outcome: ExecOutcome };
}

/**
 * Executes SQL against a throw-away copy of the sample database and returns
 * sample input tables + the real output. Nothing here is hard-coded.
 */
export async function runLive(sql: string, tables: string[] = [], after?: { label: string; sql: string }, setup?: string): Promise<LiveRun> {
  const db = await createSampleDatabase(setup);
  try {
    const inputs: LiveRun['inputs'] = [];
    for (const table of tables) {
      const out = db.exec(`SELECT * FROM "${table}" LIMIT 6;`);
      const total = Number(db.query(`SELECT COUNT(*) AS n FROM "${table}"`)[0]?.n ?? 0);
      if (out.ok && out.results[0]) inputs.push({ table, preview: out.results[0], total });
    }
    const outcome = db.exec(sql);
    const afterRun = after ? { label: after.label, outcome: db.exec(after.sql) } : undefined;
    return { inputs, outcome, after: afterRun };
  } finally {
    db.close();
  }
}

export function useLiveRun(sql: string, tables?: string[], after?: { label: string; sql: string }, setup?: string) {
  const [run, setRun] = useState<LiveRun | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const key = JSON.stringify([sql, tables, after, setup]);
  useEffect(() => {
    let cancelled = false;
    setRun(null);
    setFailed(null);
    runLive(sql, tables, after, setup)
      .then((r) => !cancelled && setRun(r))
      .catch((e) => !cancelled && setFailed(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { run, failed };
}

interface Props {
  sql: string;
  tables?: string[];
  after?: { label: string; sql: string };
  expectError?: boolean;
  onOpenInEditor?: () => void;
  inputOpenByDefault?: boolean;
  /** Extra dataset SQL (e.g. the analytics tables) the example needs. */
  setup?: string;
  chart?: ChartSpec;
}

export function LiveOutput({ sql, tables, after, expectError, onOpenInEditor, inputOpenByDefault, setup, chart }: Props) {
  return <SqlLiveOutput sql={sql} tables={tables} after={after} expectError={expectError} onOpenInEditor={onOpenInEditor} inputOpenByDefault={inputOpenByDefault} setup={setup} chart={chart} />;
}

function SqlLiveOutput({ sql, tables, after, expectError, onOpenInEditor, inputOpenByDefault, setup, chart }: Props) {
  const { run, failed } = useLiveRun(sql, tables, after, setup);
  if (failed) return <p className="text-sm text-rose-600" role="alert">Could not run example: {failed}</p>;
  if (!run) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Running example…
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {run.inputs.length > 0 && (
        <details open={inputOpenByDefault} className="group rounded-lg border border-slate-200 dark:border-ink-700">
          <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Sample input: {run.inputs.map((i) => i.table).join(', ')}
          </summary>
          <div className="space-y-3 border-t border-slate-200 p-3 dark:border-ink-700">
            {run.inputs.map((i) => (
              <div key={i.table}>
                <p className="mb-1 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">{i.table}</p>
                <ResultTable result={i.preview} dense maxHeight="14rem" caption={`Sample rows of ${i.table}`} />
                {i.total > i.preview.rows.length && <p className="mt-1 text-xs text-slate-500">First {i.preview.rows.length} of {i.total} rows</p>}
              </div>
            ))}
          </div>
        </details>
      )}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{expectError ? 'Output (this error is expected)' : 'Output'}</p>
          {onOpenInEditor && (
            <Button size="sm" variant="ghost" onClick={onOpenInEditor} className="ml-auto">
              <SquareTerminal className="h-3.5 w-3.5" /> Open in editor
            </Button>
          )}
        </div>
        <OutcomeView outcome={run.outcome} />
        {chart && run.outcome.ok && run.outcome.results.length > 0 && (
          <div className="mt-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Chart</p>
            <ChartView data={run.outcome.results[run.outcome.results.length - 1]} spec={chart} />
          </div>
        )}
        {run.after && (
          <div className="mt-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{run.after.label}</p>
            <OutcomeView outcome={run.after.outcome} />
          </div>
        )}
      </div>
    </div>
  );
}
