import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Library, Search, SquareTerminal } from 'lucide-react';
import { REFERENCE_CATEGORIES, searchReference } from '@/reference/entries';
import { CodeBlock } from '@/components/Code';
import { LiveOutput } from '@/components/LiveExample';
import { Button, EmptyState } from '@/components/ui';
import { Inline } from '@/lib/inline';

export function ReferencePage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [running, setRunning] = useState<Set<string>>(new Set());
  const { hash } = useLocation();
  const results = useMemo(() => searchReference(query, category), [query, category]);

  // Scroll to a deep-linked entry (/reference#where).
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) {
      el.scrollIntoView({ block: 'start' });
      setRunning((s) => new Set(s).add(hash.slice(1)));
    }
  }, [hash]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"><Library className="h-6 w-6 text-indigo-600" aria-hidden /> SQL Reference</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Syntax and runnable examples for every topic in the course. Examples run on the SQLite sample database.</p>

      <div className="mt-5 flex flex-wrap gap-3">
        <label className="relative block min-w-[14rem] flex-1">
          <span className="sr-only">Search the reference</span>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: join, rank, auto increment, limit…" className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-ink-700 dark:bg-ink-850" />
        </label>
        <label className="block text-xs font-medium text-slate-500">
          <span className="sr-only">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-ink-700 dark:bg-ink-850 dark:text-slate-200">
            {['All', ...REFERENCE_CATEGORIES].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <p className="mt-3 text-xs text-slate-500" role="status">{results.length} topic{results.length === 1 ? '' : 's'}</p>

      {results.length === 0 ? (
        <EmptyState title="Nothing matches that search">Try a keyword such as “join”, “group”, “null” or “window”.</EmptyState>
      ) : (
        <ul className="mt-3 space-y-4">
          {results.map((e) => (
            <li key={e.id} id={e.id} className="scroll-mt-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-ink-700 dark:bg-ink-850" data-testid="reference-entry">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{e.title}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-ink-700 dark:text-slate-300">{e.category}</span>
                <Link to={`/learn/${e.lessonId}`} className="ml-auto text-xs text-indigo-700 hover:underline dark:text-indigo-300">Lesson {e.lessonId} →</Link>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300"><Inline text={e.summary} /></p>
              {e.dialect && <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900 dark:bg-sky-950/40 dark:text-sky-200"><strong>Dialect:</strong> {e.dialect}</p>}
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <CodeBlock code={e.syntax} label="Syntax" />
                <CodeBlock code={e.example} label="Example" actions={
                  <Link to={`/explorer?sql=${encodeURIComponent(e.example)}`} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-ink-700"><SquareTerminal className="h-3.5 w-3.5" aria-hidden /> Playground</Link>
                } />
              </div>
              <div className="mt-3">
                {running.has(e.id) ? (
                  <LiveOutput sql={e.example} />
                ) : (
                  <Button size="sm" onClick={() => setRunning((s) => new Set(s).add(e.id))}>Run example</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
