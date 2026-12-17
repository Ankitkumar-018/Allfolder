import { useSearchParams } from 'react-router-dom';
import { Workspace } from '@/components/Workspace';

const DEFAULT = '-- Free playground: every table is yours to experiment on.\nSELECT c.first_name, o.order_id, o.total_amount\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nORDER BY o.total_amount DESC\nLIMIT 5;';

export function ExplorerPage() {
  const [params] = useSearchParams();
  const sql = params.get('sql');
  // Limit what a link can pre-fill so a URL cannot smuggle in an enormous or surprising script.
  const initial = sql && sql.length <= 2000 ? sql : DEFAULT;
  return (
    <div className="mx-auto flex h-full max-w-6xl flex-col px-0 sm:px-4 sm:py-4">
      <div className="px-4 pb-3 pt-4 sm:px-0 sm:pt-0">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">SQL Playground & Database Explorer</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">Run any SQLite statement against the sample shop and company database. Open the Schema tab to see tables, keys and row counts; Reset Database restores everything.</p>
      </div>
      <div className="min-h-[36rem] flex-1 overflow-hidden border-slate-200 sm:rounded-xl sm:border dark:border-ink-700">
        <Workspace key={initial} initialQuery={initial} draftKey={sql ? undefined : 'playground'} initialTab={sql ? 'results' : 'schema'} />
      </div>
    </div>
  );
}
