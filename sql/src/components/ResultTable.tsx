import { formatCell, type ResultSet } from '@/db/engine';

interface Props {
  result: Pick<ResultSet, 'columns' | 'rows'> & Partial<Pick<ResultSet, 'totalRows' | 'truncated'>>;
  caption?: string;
  maxHeight?: string;
  dense?: boolean;
}

export function ResultTable({ result, caption, maxHeight = '100%', dense }: Props) {
  const { columns, rows } = result;
  const pad = dense ? 'px-2.5 py-1' : 'px-3 py-1.5';
  return (
    <div className="overflow-auto rounded-lg border border-slate-200 dark:border-ink-700" style={{ maxHeight }}>
      <table className="w-full border-collapse font-mono text-[12.5px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-ink-800">
          <tr>
            <th scope="col" className={`${pad} w-10 border-b border-slate-200 text-right font-normal text-slate-400 dark:border-ink-700`}>#</th>
            {columns.map((c, i) => (
              <th key={i} scope="col" className={`${pad} whitespace-nowrap border-b border-slate-200 text-left font-semibold text-slate-700 dark:border-ink-700 dark:text-slate-200`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="odd:bg-white even:bg-slate-50/60 dark:odd:bg-ink-900 dark:even:bg-ink-850">
              <td className={`${pad} border-b border-slate-100 text-right text-slate-400 dark:border-ink-800`}>{r + 1}</td>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`${pad} max-w-[22rem] truncate border-b border-slate-100 dark:border-ink-800 ${typeof cell === 'number' ? 'text-right tabular-nums text-sky-700 dark:text-sky-300' : 'text-slate-800 dark:text-slate-200'} ${cell === null ? 'italic text-slate-400 dark:text-slate-500' : ''}`}
                  title={formatCell(cell)}
                >
                  {formatCell(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
