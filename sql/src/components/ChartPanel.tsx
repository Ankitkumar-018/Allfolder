import { useEffect, useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { ChartSpec } from '@/curriculum/types';
import type { ResultSet } from '@/db/engine';
import { ChartView, isNumericColumn, suggestChart } from './charts';
import { EmptyState } from './ui';

/** Lets a student chart whatever their last query returned. */
export function ChartPanel({ result }: { result?: Pick<ResultSet, 'columns' | 'rows'> }) {
  const suggestion = useMemo(() => (result ? suggestChart(result) : null), [result]);
  const [spec, setSpec] = useState<ChartSpec | null>(suggestion);
  useEffect(() => setSpec(suggestion), [suggestion]);

  if (!result || result.rows.length === 0) {
    return <EmptyState icon={<BarChart3 className="h-8 w-8" />} title="Run a query, then chart its result">Queries that return a text/date column plus numbers draw line or bar charts. Two numeric columns draw a scatter plot with an optional fitted line.</EmptyState>;
  }
  const numericCols = result.columns.filter((_, i) => isNumericColumn(result, i));
  if (!spec || numericCols.length === 0) {
    return <EmptyState icon={<BarChart3 className="h-8 w-8" />} title="This result has no numeric column to chart">Add an aggregate such as SUM(revenue) or COUNT(*) next to a label column.</EmptyState>;
  }
  const yList = Array.isArray(spec.y) ? spec.y : spec.y ? [spec.y] : [];
  const update = (patch: Partial<ChartSpec>) => setSpec({ ...spec, ...patch });
  const sel = 'rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-ink-700 dark:bg-ink-850';

  return (
    <div className="space-y-3 p-3">
      <div className="flex flex-wrap items-end gap-3 text-xs text-slate-500">
        <label>Chart<select className={`${sel} mt-0.5 block`} value={spec.type} onChange={(e) => update({ type: e.target.value as ChartSpec['type'], fit: undefined, clusters: undefined })}>
          <option value="line">Line</option><option value="bar">Bar</option><option value="scatter">Scatter</option><option value="histogram">Histogram</option>
        </select></label>
        <label>{spec.type === 'histogram' ? 'Values' : 'X axis'}<select className={`${sel} mt-0.5 block`} value={spec.x} onChange={(e) => update({ x: e.target.value })}>
          {result.columns.map((c) => <option key={c}>{c}</option>)}
        </select></label>
        {spec.type !== 'histogram' && (
          <label>Y axis<select className={`${sel} mt-0.5 block`} value={yList[0] ?? ''} onChange={(e) => update({ y: [e.target.value] })}>
            {numericCols.map((c) => <option key={c}>{c}</option>)}
          </select></label>
        )}
        {spec.type === 'scatter' && (
          <>
            <label>Model<select className={`${sel} mt-0.5 block`} value={spec.clusters ? 'kmeans' : spec.fit ?? 'none'} onChange={(e) => update({ fit: e.target.value === 'linear' || e.target.value === 'split' ? e.target.value : undefined, clusters: e.target.value === 'kmeans' ? 3 : undefined })}>
              <option value="none">None</option><option value="linear">Linear fit</option><option value="split">Linear fit + test split</option><option value="kmeans">k-means (3 clusters)</option>
            </select></label>
          </>
        )}
      </div>
      <ChartView data={result} spec={spec} />
    </div>
  );
}
