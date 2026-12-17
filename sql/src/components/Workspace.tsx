import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { format as formatSql } from 'sql-formatter';
import {
  AlertCircle, BarChart3, CheckCircle2, ChevronsRight, Copy, Database, Download, Eraser, Info, Loader2, Play, RotateCcw, Send, Square, Table2, Wand2, XCircle,
} from 'lucide-react';
import { resultToCsv, type ExecOutcome } from '@/db/engine';
import { useDatabase } from '@/db/useDatabase';
import { gradeSubmission, type GradeResult } from '@/grading/grade';
import type { Exercise } from '@/exercises';
import { useProgress } from '@/progress/ProgressContext';
import { useTheme } from '@/lib/theme';
import { copyText, downloadText } from '@/lib/download';
import { readStorage, removeStorage, writeStorage } from '@/lib/storage';
import { SqlEditor } from './SqlEditor';
import { SchemaExplorer } from './SchemaExplorer';
import { motion } from 'motion/react';
import { Confetti } from './fx';
import { Button, IconButton, Spinner, Toast, useConfirm, useToast } from './ui';
import { OutcomeView, RUN_SHORTCUT } from './OutcomeView';
import { ChartPanel } from './ChartPanel';

export interface WorkspaceHandle {
  /** Put SQL into the editor. Asks before overwriting unsaved edits. Resolves to true if the editor changed. */
  loadQuery: (sql: string) => Promise<boolean>;
  isDirty: () => boolean;
  run: () => void;
}

interface Props {
  initialQuery: string;
  exercise?: Exercise;
  highlightTables?: string[];
  onCollapse?: () => void;
  onExitExercise?: () => void;
  /** Rendered inside the success banner once the exercise is solved (e.g. a "Next exercise" link). */
  solvedActions?: React.ReactNode;
  onSolved?: (exerciseId: string) => void;
  initialTab?: 'results' | 'schema' | 'chart';
  /** Extra dataset SQL for lessons outside the base sample database (ignored when an exercise brings its own). */
  dataset?: string;
  /** Persist the editor text per key so navigating away and back does not lose work. */
  draftKey?: string;
  className?: string;
}


export const Workspace = forwardRef<WorkspaceHandle, Props>(function Workspace(
  { initialQuery, exercise, highlightTables, onCollapse, onExitExercise, solvedActions, onSolved, initialTab = 'results', dataset, draftKey, className = '' },
  ref,
) {
  const { theme } = useTheme();
  const { recordExercise } = useProgress();
  const confirm = useConfirm();
  const [toast, showToast] = useToast();
  const database = useDatabase(exercise?.setupSql ?? dataset);
  const { db, status, schema, sqliteVersion } = database;

  const [query, setQuery] = useState(() => (draftKey ? readStorage(`sqla.draft.${draftKey}`) ?? initialQuery : initialQuery));
  const [baseline, setBaseline] = useState(initialQuery);
  const [outcome, setOutcome] = useState<ExecOutcome | null>(null);
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [grading, setGrading] = useState(false);
  const [running, setRunning] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const [tab, setTab] = useState<'results' | 'schema' | 'chart'>(initialTab);
  const [showDialect, setShowDialect] = useState(false);
  const [editorHeight, setEditorHeight] = useState(210);
  const runningRef = useRef(false);
  runningRef.current = running;
  const queryRef = useRef(query);
  queryRef.current = query;
  const baselineRef = useRef(baseline);
  baselineRef.current = baseline;

  const editorSchema = useMemo(() => Object.fromEntries(schema.map((t) => [t.name, t.columns.map((c) => c.name)])), [schema]);

  const { reset: resetDb, refresh: refreshSchema } = database;

  /** Run the editor contents. A query that exceeds the time limit is stopped and the database is rebuilt. */
  const execute = useCallback(
    async (sql: string): Promise<ExecOutcome | null> => {
      if (!db) return null;
      setRunning(true);
      try {
        const out = await db.exec(sql);
        setOutcome(out);
        setGrade(null);
        setTab('results');
        if (!out.ok && out.timedOut) await resetDb();
        else await refreshSchema();
        return out;
      } catch (e) {
        setOutcome({ ok: false, error: e instanceof Error ? e.message : String(e), results: [], statements: [], elapsedMs: 0 });
        return null;
      } finally {
        setRunning(false);
      }
    },
    [db, resetDb, refreshSchema],
  );

  const run = useCallback(() => execute(queryRef.current), [execute]);

  /** Cancel a running query: terminating the worker is the only way to interrupt SQLite. */
  const stop = useCallback(async () => {
    setOutcome({ ok: false, timedOut: true, error: 'Query stopped by you. The database was rebuilt from the sample data.', results: [], statements: [], elapsedMs: 0 });
    await resetDb();
    setRunning(false);
  }, [resetDb]);

  const loadQuery = useCallback(
    async (sql: string) => {
      if (sql === queryRef.current) {
        setBaseline(sql);
        return false;
      }
      const dirty = queryRef.current !== baselineRef.current && queryRef.current.trim() !== '';
      if (dirty) {
        const ok = await confirm({
          title: 'Replace your query?',
          message: 'The editor contains changes you have not saved elsewhere. Loading this query will overwrite them.',
          confirmLabel: 'Replace query',
          danger: true,
        });
        if (!ok) return false;
      }
      setQuery(sql);
      setBaseline(sql);
      return true;
    },
    [confirm],
  );

  useImperativeHandle(ref, () => ({ loadQuery, isDirty: () => queryRef.current !== baselineRef.current, run: () => void run() }), [loadQuery, run]);

  const resetQuery = () => {
    setQuery(baseline);
    showToast('Query reset');
  };

  const clearOutput = () => {
    setOutcome(null);
    setGrade(null);
  };

  const resetDatabase = async () => {
    const ok = await confirm({
      title: 'Reset the database?',
      message: 'This rebuilds the sample database and discards every INSERT, UPDATE, DELETE and CREATE you ran. Your query text stays in the editor.',
      confirmLabel: 'Reset database',
      danger: true,
    });
    if (!ok) return;
    await resetDb();
    clearOutput();
    showToast('Database reset');
  };

  const onFormat = () => {
    try {
      setQuery(formatSql(query, { language: 'sqlite', keywordCase: 'upper', tabWidth: 2, linesBetweenQueries: 1 }));
    } catch {
      showToast('Could not format: check the SQL for syntax errors');
    }
  };

  const onCopy = async () => showToast((await copyText(query)) ? 'Query copied' : 'Copy failed');

  const lastResult = outcome?.results[outcome.results.length - 1];
  const onExport = () => {
    if (!lastResult) return;
    downloadText('query-result.csv', resultToCsv(lastResult));
    showToast('CSV downloaded');
  };

  const submit = async () => {
    if (!exercise || !db) return;
    setGrading(true);
    try {
      const out = await execute(queryRef.current);
      if (out?.ok === false && out.timedOut) return;
      const res = await gradeSubmission(exercise.id, queryRef.current);
      setGrade(res);
      recordExercise(exercise.id, res.status === 'correct', queryRef.current);
      if (res.status === 'correct') {
        setCelebrate((n) => n + 1);
        onSolved?.(exercise.id);
      }
    } finally {
      setGrading(false);
    }
  };

  // Drag handle between the editor and the results.
  const dragging = useRef<{ y: number; h: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    dragging.current = { y: e.clientY, h: editorHeight };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    setEditorHeight(Math.max(90, Math.min(600, dragging.current.h + e.clientY - dragging.current.y)));
  };
  const onHandleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') setEditorHeight((h) => Math.max(90, h - 24));
    if (e.key === 'ArrowDown') setEditorHeight((h) => Math.min(600, h + 24));
  };

  useEffect(() => {
    setShowDialect(false);
  }, [exercise?.id]);

  // Save the draft a moment after typing stops; drop it when it equals the starting query.
  useEffect(() => {
    if (!draftKey) return;
    const id = window.setTimeout(() => {
      if (query === baseline) removeStorage(`sqla.draft.${draftKey}`);
      else writeStorage(`sqla.draft.${draftKey}`, query);
    }, 400);
    return () => window.clearTimeout(id);
  }, [draftKey, query, baseline]);

  return (
    <section aria-label="SQL workspace" className={`relative flex h-full min-h-0 flex-col bg-white dark:bg-ink-900 ${className}`}>
      {/* header */}
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 dark:border-ink-700">
        <Database className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">SQL Editor</h2>
        <button
          type="button"
          onClick={() => setShowDialect((s) => !s)}
          aria-expanded={showDialect}
          className="flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-300"
          title="About this SQL dialect"
        >
          <Info className="h-3 w-3" aria-hidden /> SQLite{sqliteVersion ? ` ${sqliteVersion}` : ''}
        </button>
        {onCollapse && (
          <button type="button" onClick={onCollapse} aria-label="Collapse editor panel" title="Collapse editor panel" className="ml-auto rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-ink-700">
            <ChevronsRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDialect && (
        <div className="border-b border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-relaxed text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200" role="note">
          <p className="font-semibold">This editor runs real SQLite (compiled to WebAssembly) in your browser.</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>No SHOW TABLES / DESCRIBE: use <code>sqlite_master</code> and <code>PRAGMA table_info(t)</code>.</li>
            <li>No TOP, ILIKE, TRUNCATE, GRANT, CREATE DATABASE, or ALTER COLUMN / MODIFY. AUTO_INCREMENT is not recognised (it is silently ignored, so you get a warning).</li>
            <li>Auto ids use <code>INTEGER PRIMARY KEY</code>; text joins with <code>||</code>; limits use <code>LIMIT</code>.</li>
            <li>Column types are flexible (type affinity); VARCHAR lengths are not enforced.</li>
            <li>Foreign keys are switched on. Unsupported syntax produces an error; nothing is faked.</li>
          </ul>
        </div>
      )}

      {exercise && (
        <div className="flex flex-wrap items-center gap-2 border-b border-indigo-200 bg-indigo-50 px-3 py-2 dark:border-indigo-900 dark:bg-indigo-950/40">
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Exercise</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">{exercise.title}</span>
          <Button variant="primary" size="sm" onClick={submit} disabled={status !== 'ready' || grading || running}>
            {grading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Submit Solution
          </Button>
          {onExitExercise && (
            <Button size="sm" variant="ghost" onClick={onExitExercise}>
              Free play
            </Button>
          )}
        </div>
      )}

      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 px-3 py-2 dark:border-ink-700" role="toolbar" aria-label="Editor actions">
        {running && db?.canInterrupt ? (
          <Button variant="danger" size="sm" onClick={() => void stop()} title="Stop the running query">
            <Square className="h-3.5 w-3.5" /> Stop
          </Button>
        ) : (
          <Button variant="primary" size="sm" onClick={() => void run()} disabled={status !== 'ready' || running} title={`Run SQL (${RUN_SHORTCUT})`}>
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run SQL
            <kbd className="ml-1 hidden rounded bg-white/20 px-1 text-[10px] sm:inline">{RUN_SHORTCUT}</kbd>
          </Button>
        )}
        <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-ink-700" aria-hidden />
        <IconButton label="Format" onClick={onFormat} title="Format query"><Wand2 className="h-4 w-4" /></IconButton>
        <IconButton label="Reset Query" onClick={resetQuery} title="Restore the starting query"><RotateCcw className="h-4 w-4" /></IconButton>
        <IconButton label="Clear Output" onClick={clearOutput} title="Clear the output"><Eraser className="h-4 w-4" /></IconButton>
        <IconButton label="Copy" onClick={onCopy} title="Copy query"><Copy className="h-4 w-4" /></IconButton>
        <IconButton label="Export CSV" onClick={onExport} disabled={!lastResult} title="Export the result as CSV"><Download className="h-4 w-4" /></IconButton>
        <Button size="sm" onClick={resetDatabase} disabled={status !== 'ready'} title="Rebuild the sample database" className="ml-auto"><Database className="h-3.5 w-3.5" /> Reset Database</Button>
      </div>

      {/* editor */}
      <div style={{ height: editorHeight }} className="shrink-0 overflow-hidden border-b border-slate-200 dark:border-ink-700" data-testid="editor-area">
        <SqlEditor value={query} onChange={setQuery} onRun={() => { if (!runningRef.current) void run(); }} theme={theme} schema={editorSchema} ariaLabel="SQL query editor. Press Escape then Tab to leave the editor." />
      </div>
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize editor"
        aria-valuenow={editorHeight}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (dragging.current = null)}
        onKeyDown={onHandleKey}
        className="h-1.5 shrink-0 cursor-row-resize bg-slate-100 hover:bg-indigo-200 focus-visible:bg-indigo-300 focus-visible:outline-none dark:bg-ink-800 dark:hover:bg-indigo-900"
      />

      {/* tabs */}
      <div role="tablist" aria-label="Output views" className="flex gap-1 border-b border-slate-200 px-3 pt-1.5 dark:border-ink-700">
        {(['results', 'chart', 'schema'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            id={`ws-tab-${t}`}
            aria-selected={tab === t}
            aria-controls={`ws-panel-${t}`}
            onClick={() => setTab(t)}
            className={`flex items-center gap-1.5 rounded-t-md border-b-2 px-3 py-1.5 text-sm font-medium ${tab === t ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
          >
            {t === 'results' ? <Play className="h-3.5 w-3.5" /> : t === 'chart' ? <BarChart3 className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />}
            {t === 'results' ? 'Results' : t === 'chart' ? 'Chart' : 'Schema'}
            {t === 'schema' && <span className="rounded bg-slate-100 px-1.5 text-[10px] text-slate-500 dark:bg-ink-700">{schema.length}</span>}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-auto" role="tabpanel" id={`ws-panel-${tab}`} aria-labelledby={`ws-tab-${tab}`}>
        {status === 'loading' && !db && <div className="p-4"><Spinner label="Starting the SQLite engine" /></div>}
        {status === 'error' && (
          <div className="p-4 text-sm text-rose-700 dark:text-rose-300" role="alert">
            <p className="font-semibold">The SQL engine could not start.</p>
            <p className="mt-1">{database.error}</p>
            <Button className="mt-3" size="sm" onClick={() => void resetDb()}>Try again</Button>
          </div>
        )}
        {db && tab === 'results' && (
          <div className="space-y-3 p-3">
            {grade && <GradeBanner grade={grade} solvedActions={solvedActions} />}
            <OutcomeView outcome={outcome} />
          </div>
        )}
        {db && tab === 'chart' && <ChartPanel result={lastResult} />}
        {db && tab === 'schema' && (
          <SchemaExplorer
            schema={schema}
            db={db}
            highlight={highlightTables ?? exercise?.tables}
            onUseQuery={async (sql) => {
              if (await loadQuery(sql)) showToast('Starter query added. Press Run to execute it.');
            }}
          />
        )}
      </div>

      {/* status bar */}
      <StatusBar outcome={outcome} grading={grading} running={running} />
      <Toast message={toast} />
      <Confetti fireKey={celebrate} />
    </section>
  );
});

function GradeBanner({ grade, solvedActions }: { grade: GradeResult; solvedActions?: React.ReactNode }) {
  const style = {
    correct: 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
    incorrect: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
    error: 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200',
  }[grade.status];
  const Icon = grade.status === 'correct' ? CheckCircle2 : grade.status === 'error' ? XCircle : AlertCircle;
  return (
    <motion.div role="alert" data-testid="grade-banner" data-status={grade.status} initial={{ opacity: 0, scale: 0.95, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }} className={`flex gap-3 rounded-xl border p-3 text-sm shadow-sm ${style}`}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{grade.status === 'correct' ? 'Correct' : grade.status === 'error' ? 'SQL error' : 'Not quite'}</p>
        <p>{grade.message}</p>
        {grade.details.length > 0 && (
          <ul className="mt-1 list-disc pl-4">
            {grade.details.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        )}
        {grade.status === 'correct' && solvedActions && <div className="mt-2 flex flex-wrap gap-2">{solvedActions}</div>}
      </div>
    </motion.div>
  );
}

function StatusBar({ outcome, grading, running }: { outcome: ExecOutcome | null; grading: boolean; running: boolean }) {
  let text = 'Ready';
  let tone = 'text-slate-500 dark:text-slate-400';
  if (running) text = 'Running…';
  else if (grading) text = 'Grading…';
  else if (outcome) {
    const rows = outcome.results.reduce((n, r) => n + r.totalRows, 0);
    const ms = outcome.elapsedMs < 10 ? outcome.elapsedMs.toFixed(2) : outcome.elapsedMs.toFixed(0);
    if (outcome.ok) {
      text = `Success · ${outcome.results.length ? `${rows} row${rows === 1 ? '' : 's'}` : 'no result set'} · ${ms} ms`;
      tone = 'text-emerald-700 dark:text-emerald-400';
    } else {
      text = `Error · ${ms} ms`;
      tone = 'text-rose-700 dark:text-rose-400';
    }
  }
  return (
    <div className={`flex items-center gap-2 border-t border-slate-200 px-3 py-1.5 text-xs dark:border-ink-700 ${tone}`} data-testid="status-bar" role="status">
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> {text}
    </div>
  );
}
