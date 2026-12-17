import { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, FileCode2, Key, Link2, Table2 } from 'lucide-react';
import type { AsyncDatabase } from '@/db/async';
import type { ResultSet, TableSchema } from '@/db/engine';
import { ResultTable } from './ResultTable';
import { Button } from './ui';

interface Props {
  schema: TableSchema[];
  db: AsyncDatabase | null;
  /** Tables to list first (relevant to the current lesson / exercise). */
  highlight?: string[];
  /** Called with a starter query; the parent decides whether it may replace the editor text. */
  onUseQuery: (sql: string) => void;
  defaultOpen?: string[];
}

const quote = (name: string) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : `"${name.replace(/"/g, '""')}"`);

export function starterSelect(table: string) {
  return `SELECT *\nFROM ${quote(table)}\nLIMIT 10;`;
}

export function SchemaExplorer({ schema, db, highlight = [], onUseQuery, defaultOpen = [] }: Props) {
  const [open, setOpen] = useState<Set<string>>(new Set(defaultOpen));
  const [preview, setPreview] = useState<{ table: string; result: Pick<ResultSet, 'columns' | 'rows'> | null; error?: string } | null>(null);

  const ordered = [...schema].sort((a, b) => {
    const ah = highlight.includes(a.name) ? 0 : 1;
    const bh = highlight.includes(b.name) ? 0 : 1;
    return ah - bh || (a.kind === b.kind ? 0 : a.kind === 'table' ? -1 : 1);
  });

  const toggle = (name: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const showPreview = async (table: string) => {
    if (!db) return;
    if (preview?.table === table) {
      setPreview(null);
      return;
    }
    const out = await db.exec(`SELECT * FROM ${quote(table)} LIMIT 25;`);
    if (out.ok && out.results[0]) setPreview({ table, result: out.results[0] });
    else setPreview({ table, result: null, error: out.ok ? 'No data.' : out.error });
  };

  if (schema.length === 0) return <p className="p-4 text-sm text-slate-500">No tables yet. Create one with CREATE TABLE.</p>;

  return (
    <div className="space-y-2 p-3" data-testid="schema-explorer">
      {ordered.map((t) => {
        const isOpen = open.has(t.name);
        const relevant = highlight.includes(t.name);
        return (
          <section key={t.name} className={`rounded-lg border ${relevant ? 'border-indigo-300 dark:border-indigo-800' : 'border-slate-200 dark:border-ink-700'} bg-white dark:bg-ink-850`}>
            <h3 className="m-0">
              <button
                type="button"
                onClick={() => toggle(t.name)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-ink-800"
              >
                {isOpen ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
                {t.kind === 'view' ? <Eye className="h-4 w-4 text-violet-500" /> : <Table2 className="h-4 w-4 text-indigo-500" />}
                <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{t.name}</span>
                {t.kind === 'view' && <span className="rounded bg-violet-100 px-1.5 text-[10px] font-semibold uppercase text-violet-700 dark:bg-violet-950 dark:text-violet-300">view</span>}
                <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">{t.rowCount} row{t.rowCount === 1 ? '' : 's'}</span>
              </button>
            </h3>
            {isOpen && (
              <div className="border-t border-slate-100 px-3 pb-3 pt-2 dark:border-ink-800">
                <table className="w-full text-xs">
                  <caption className="sr-only">Columns of {t.name}</caption>
                  <thead>
                    <tr className="text-left text-slate-500 dark:text-slate-400">
                      <th scope="col" className="py-1 font-medium">Column</th>
                      <th scope="col" className="py-1 font-medium">Type</th>
                      <th scope="col" className="py-1 font-medium">Keys / rules</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {t.columns.map((c) => {
                      const fk = t.foreignKeys.find((f) => f.from === c.name);
                      return (
                        <tr key={c.name} className="border-t border-slate-100 dark:border-ink-800">
                          <td className="py-1 pr-2 text-slate-900 dark:text-slate-100">{c.name}</td>
                          <td className="py-1 pr-2 text-slate-500 dark:text-slate-400">{c.type || 'ANY'}</td>
                          <td className="py-1">
                            <span className="flex flex-wrap items-center gap-1 font-sans">
                              {c.primaryKey && <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300"><Key className="h-3 w-3" aria-hidden />PK</span>}
                              {fk && <span className="inline-flex items-center gap-0.5 rounded bg-sky-100 px-1 text-[10px] font-semibold text-sky-800 dark:bg-sky-950 dark:text-sky-300"><Link2 className="h-3 w-3" aria-hidden />FK → {fk.table}.{fk.to}</span>}
                              {c.notNull && !c.primaryKey && <span className="rounded bg-slate-100 px-1 text-[10px] text-slate-600 dark:bg-ink-700 dark:text-slate-300">NOT NULL</span>}
                              {c.defaultValue !== null && <span className="rounded bg-slate-100 px-1 text-[10px] text-slate-600 dark:bg-ink-700 dark:text-slate-300">DEFAULT {c.defaultValue}</span>}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => showPreview(t.name)} aria-pressed={preview?.table === t.name}>
                    <Eye className="h-3.5 w-3.5" /> {preview?.table === t.name ? 'Hide data' : 'Preview data'}
                  </Button>
                  <Button size="sm" onClick={() => onUseQuery(starterSelect(t.name))} title="Writes a SELECT into the editor. It does not run it.">
                    <FileCode2 className="h-3.5 w-3.5" /> Starter SELECT
                  </Button>
                </div>
                {preview?.table === t.name && (
                  <div className="mt-2">
                    {preview.result ? <ResultTable result={preview.result} maxHeight="16rem" dense caption={`First rows of ${t.name}`} /> : <p className="text-xs text-rose-600">{preview.error}</p>}
                    {preview.result && t.rowCount > 25 && <p className="mt-1 text-xs text-slate-500">Showing the first 25 of {t.rowCount} rows.</p>}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
