import { useEffect, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { createSampleDatabase, type ResultSet } from '@/db/engine';
import type { Exercise } from '@/exercises';
import { loadSolution } from '@/grading/grade';
import { ResultTable } from './ResultTable';

type Table = { name: string; result: Pick<ResultSet, 'columns' | 'rows'>; total: number };
interface SqlIO {
  inputs: Table[];
  columns: string[];
  totalRows: number;
  head: ResultSet['rows'];
  graded: 'result' | 'state';
}

/** Sample input and expected output for an exercise, computed live. Single values are never revealed. */
export function ExerciseIO({ exercise }: { exercise: Exercise }) {
  return (
    <section aria-label="Sample input and expected output" className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-ink-700 dark:bg-ink-850" data-testid="exercise-io">
      <div className="divide-y divide-slate-200 dark:divide-ink-700">
        <SqlIOPanel exercise={exercise} />
      </div>
    </section>
  );
}

function Pane({ title, tone, children }: { title: string; tone: 'in' | 'out'; children: React.ReactNode }) {
  return (
    <div className="min-w-0 p-3">
      <p className={`mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide ${tone === 'in' ? 'text-sky-700 dark:text-sky-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
        {tone === 'out' && <ArrowRight className="h-3.5 w-3.5" aria-hidden />} {title}
      </p>
      {children}
    </div>
  );
}

const Loading = () => <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Preparing…</p>;

function SqlIOPanel({ exercise }: { exercise: Exercise }) {
  const [io, setIo] = useState<SqlIO | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const spec = await loadSolution(exercise.id);
      if (!spec) return;
      const db = await createSampleDatabase(exercise.setupSql);
      try {
        const inputs: Table[] = [];
        for (const name of exercise.tables.filter((t) => t !== 'sqlite_master')) {
          const out = db.exec(`SELECT * FROM "${name}" LIMIT 3;`);
          if (out.ok && out.results[0]) inputs.push({ name, result: out.results[0], total: Number(db.query(`SELECT COUNT(*) AS n FROM "${name}"`)[0]?.n ?? 0) });
        }
        const run = db.exec(spec.solution);
        if (!run.ok) throw new Error(run.error);
        let shown = run.results[run.results.length - 1];
        if (spec.mode === 'state') {
          const verify = (spec.verify ?? []).find((v): v is string => typeof v === 'string');
          const v = verify ? db.exec(verify) : null;
          shown = v && v.ok ? v.results[0] : undefined!;
        }
        if (!cancelled) setIo({ inputs, columns: shown?.columns ?? [], totalRows: shown?.totalRows ?? 0, head: shown?.rows.slice(0, 2) ?? [], graded: spec.mode });
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : String(e));
      } finally {
        db.close();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [exercise]);

  return (
    <>
      <Pane title="Sample input" tone="in">
        {err ? <p className="text-sm text-rose-600">{err}</p> : !io ? <Loading /> : io.inputs.length === 0 ? <p className="text-sm text-slate-500">The statement describes the starting data.</p> : (
          <div className="space-y-2">
            {io.inputs.map((t) => (
              <div key={t.name}>
                <p className="mb-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">{t.name} <span className="font-sans font-normal text-slate-400">· first 3 of {t.total} rows</span></p>
                <ResultTable result={t.result} dense maxHeight="10rem" caption={`Sample rows of ${t.name}`} />
              </div>
            ))}
          </div>
        )}
      </Pane>
      <Pane title="Expected output" tone="out">
        {!io ? <Loading /> : (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">
              {io.graded === 'state' ? 'Graded by the database after your SQL runs. A check query then returns:' : 'Your query should return:'} <strong>{io.totalRows} row{io.totalRows === 1 ? '' : 's'}</strong> × <strong>{io.columns.length} column{io.columns.length === 1 ? '' : 's'}</strong>
            </p>
            {io.totalRows >= 3 ? (
              <ResultTable result={{ columns: io.columns, rows: io.head }} dense caption="First rows of the expected output" />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-dashed border-slate-300 p-2 dark:border-ink-700">
                <p className="font-mono text-xs text-slate-600 dark:text-slate-300">{io.columns.join('  |  ') || '(no columns)'}</p>
                <p className="mt-1 text-[11px] text-slate-400">Column names only: the value{io.totalRows === 1 ? '' : 's'} must come from your query.</p>
              </div>
            )}
            {io.totalRows >= 3 && <p className="text-[11px] text-slate-400">First 2 of {io.totalRows} rows shown. The statement says whether row order matters.</p>}
          </div>
        )}
      </Pane>
    </>
  );
}
