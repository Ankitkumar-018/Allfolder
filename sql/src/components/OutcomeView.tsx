import { AlertTriangle, CheckCircle2, Play, XCircle } from 'lucide-react';
import type { ExecOutcome } from '@/db/engine';
import { ResultTable } from './ResultTable';
import { EmptyState } from './ui';

const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const RUN_SHORTCUT = MAC ? '⌘ Enter' : 'Ctrl Enter';

export function OutcomeView({ outcome }: { outcome: ExecOutcome | null }) {
  if (!outcome) {
    return (
      <EmptyState icon={<Play className="h-8 w-8" />} title="Run a query to see its results here">
        Press <kbd className="rounded border border-slate-300 bg-slate-50 px-1 text-xs dark:border-ink-700 dark:bg-ink-800">{RUN_SHORTCUT}</kbd> or the Run SQL button. Open the Schema tab to explore the tables.
      </EmptyState>
    );
  }
  const commands = outcome.statements.filter((s) => s.kind === 'command');
  return (
    <div className="space-y-3" aria-live="polite">
      {outcome.ok === false && (
        <div role="alert" data-testid="sql-error" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          <p className="flex items-center gap-2 font-semibold"><XCircle className="h-4 w-4" aria-hidden /> SQL error{outcome.failedStatement && outcome.failedStatement > 1 ? ` in statement ${outcome.failedStatement}` : ''}</p>
          <p className="mt-1 break-words font-mono text-[13px]">{outcome.error}</p>
          {outcome.hint && <p className="mt-2 rounded bg-white/60 p-2 text-[13px] dark:bg-black/20"><strong>Hint:</strong> {outcome.hint}</p>}
          {outcome.statements.length > 0 && <p className="mt-2 text-xs opacity-80">{outcome.statements.length} earlier statement{outcome.statements.length === 1 ? '' : 's'} ran successfully and stay applied. Use Reset Database to undo.</p>}
        </div>
      )}
      {outcome.ok && outcome.warnings.length > 0 && (
        <div role="alert" data-testid="dialect-warning" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" aria-hidden /> SQLite dialect warning</p>
          <ul className="mt-1 list-disc pl-5">{outcome.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </div>
      )}
      {commands.map((s) => (
        <p key={s.index} className="flex items-start gap-2 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            <code className="font-mono text-xs">{s.sql.length > 80 ? s.sql.slice(0, 80) + '…' : s.sql}</code>
            {' '}succeeded{/^\s*(insert|update|delete|replace)/i.test(s.sql) ? `: ${s.changes} row${s.changes === 1 ? '' : 's'} affected` : ''}.
          </span>
        </p>
      ))}
      {outcome.results.map((r) => (
        <div key={r.statementIndex}>
          {outcome.results.length > 1 && <p className="mb-1 text-xs text-slate-500">Result of statement {r.statementIndex}</p>}
          {r.totalRows === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-ink-700" data-testid="empty-result">
              The query ran successfully but returned no rows. Columns: <code className="font-mono">{r.columns.join(', ')}</code>
            </p>
          ) : (
            <>
              <ResultTable result={r} caption={`Query result with ${r.totalRows} rows`} />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {r.totalRows.toLocaleString()} row{r.totalRows === 1 ? '' : 's'} · {r.columns.length} column{r.columns.length === 1 ? '' : 's'}
                {r.truncated && ` · showing the first ${r.rows.length.toLocaleString()}`}
              </p>
            </>
          )}
        </div>
      ))}
      {outcome.ok && outcome.results.length === 0 && commands.length === 0 && <p className="text-sm text-slate-500">Nothing to run: the editor only contains comments.</p>}
    </div>
  );
}

