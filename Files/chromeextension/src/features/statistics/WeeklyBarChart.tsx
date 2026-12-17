import { format, parseISO } from 'date-fns';

interface WeeklyBarChartProps {
  series: { date: string; count: number }[];
}

export function WeeklyBarChart({ series }: WeeklyBarChartProps) {
  const max = Math.max(...series.map((d) => d.count), 1);

  return (
    <div className="flex h-40 items-end gap-3 px-2">
      {series.map((point) => (
        <div key={point.date} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex h-28 w-full items-end">
            <div
              className="w-full rounded-t-md bg-brand-500/80 transition-all"
              style={{
                height: `${(point.count / max) * 100}%`,
                minHeight: point.count > 0 ? 4 : 0,
              }}
              title={`${point.count} completed`}
            />
          </div>
          <span className="text-[10px] text-zinc-400">
            {format(parseISO(point.date), 'EEE')}
          </span>
          <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
            {point.count}
          </span>
        </div>
      ))}
    </div>
  );
}
