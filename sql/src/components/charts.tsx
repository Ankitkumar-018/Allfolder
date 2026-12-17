import { useMemo } from 'react';
import { motion } from 'motion/react';
import type { ChartSpec } from '@/curriculum/types';
import type { CellValue, ResultSet } from '@/db/engine';
import { histogram, kmeans, linearFit, meanAbsoluteError, niceTicks, predict, rSquared, trainTestSplit } from '@/analytics/ml';

type Data = Pick<ResultSet, 'columns' | 'rows'>;

const W = 640;
const H = 300;
const M = { top: 16, right: 20, bottom: 44, left: 58 };
const PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#0ea5e9', '#a855f7'];

const num = (v: CellValue): number | null => (typeof v === 'number' && isFinite(v) ? v : null);
const fmt = (v: number) => (Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : Math.abs(v) >= 1e4 ? `${(v / 1e3).toFixed(0)}k` : Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) < 10 ? 2 : 1));

export function isNumericColumn(data: Data, col: number): boolean {
  const vals = data.rows.map((r) => r[col]).filter((v) => v !== null);
  return vals.length > 0 && vals.every((v) => typeof v === 'number');
}

/** Pick a sensible chart for a result set when the student has not chosen one. */
export function suggestChart(data: Data): ChartSpec | null {
  const { columns } = data;
  if (data.rows.length < 2 || columns.length < 2) return columns.length === 1 && isNumericColumn(data, 0) && data.rows.length >= 5 ? { type: 'histogram', x: columns[0] } : null;
  const numeric = columns.filter((_, i) => isNumericColumn(data, i));
  const first = columns[0];
  if (!isNumericColumn(data, 0) && numeric.length >= 1) {
    const dateLike = data.rows.every((r) => typeof r[0] === 'string' && /^\d{4}-\d{2}/.test(r[0] as string));
    return { type: dateLike ? 'line' : 'bar', x: first, y: numeric.slice(0, 3) };
  }
  if (numeric.length >= 2) return { type: 'scatter', x: numeric[0], y: numeric[1] };
  return null;
}

interface Props {
  data: Data;
  spec: ChartSpec;
}

export function ChartView({ data, spec }: Props) {
  const xi = data.columns.indexOf(spec.x);
  const ys = (Array.isArray(spec.y) ? spec.y : spec.y ? [spec.y] : []).filter((c) => data.columns.includes(c));
  if (xi === -1) return <p className="text-sm text-slate-500">Column “{spec.x}” is not in the result.</p>;
  if (spec.type === 'histogram') return <Histogram data={data} xi={xi} spec={spec} />;
  if (ys.length === 0) return <p className="text-sm text-slate-500">Pick a numeric column for the y axis.</p>;
  if (spec.type === 'scatter') return <Scatter data={data} xi={xi} yi={data.columns.indexOf(ys[0])} spec={spec} />;
  return <Series data={data} xi={xi} ycols={ys} kind={spec.type} spec={spec} />;
}

function Frame({ title, children, summary, xLabel, yLabel }: { title?: string; children: React.ReactNode; summary: string; xLabel?: string; yLabel?: string }) {
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-3 dark:border-ink-700 dark:bg-ink-850" data-testid="chart">
      {title && <figcaption className="mb-1 px-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="h-auto w-full">
        {children}
        {xLabel && <text x={M.left + (W - M.left - M.right) / 2} y={H - 6} textAnchor="middle" className="fill-slate-500 text-[11px]">{xLabel}</text>}
        {yLabel && <text x={12} y={M.top + (H - M.top - M.bottom) / 2} textAnchor="middle" transform={`rotate(-90 12 ${M.top + (H - M.top - M.bottom) / 2})`} className="fill-slate-500 text-[11px]">{yLabel}</text>}
      </svg>
      <p className="sr-only">{summary}</p>
    </figure>
  );
}

function YAxis({ ticks, y }: { ticks: number[]; y: (v: number) => number }) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} className="stroke-slate-200 dark:stroke-ink-700" />
          <text x={M.left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-500 text-[10px]">{fmt(t)}</text>
        </g>
      ))}
    </g>
  );
}

function Series({ data, xi, ycols, kind, spec }: { data: Data; xi: number; ycols: string[]; kind: 'line' | 'bar'; spec: ChartSpec }) {
  const rows = data.rows;
  const series = ycols.map((c) => ({ name: c, idx: data.columns.indexOf(c) }));
  const all = series.flatMap((s) => rows.map((r) => num(r[s.idx])).filter((v): v is number => v !== null));
  const lo = Math.min(0, ...all);
  const hi = Math.max(...all, 1);
  const ticks = niceTicks(lo, hi, 5);
  const top = Math.max(hi, ticks[ticks.length - 1] ?? hi);
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const y = (v: number) => M.top + plotH - ((v - lo) / (top - lo || 1)) * plotH;
  const step = plotW / Math.max(1, rows.length - (kind === 'line' ? 1 : 0));
  const x = (i: number) => M.left + (kind === 'line' ? i * step : i * step + step / 2);
  const labelEvery = Math.max(1, Math.ceil(rows.length / 8));
  const barW = Math.max(3, Math.min(48, (plotW / rows.length / series.length) * 0.7));

  return (
    <Frame title={spec.title} summary={`${kind === 'line' ? 'Line' : 'Bar'} chart of ${ycols.join(', ')} by ${data.columns[xi]} with ${rows.length} points`} xLabel={data.columns[xi]}>
      <YAxis ticks={ticks} y={y} />
      {kind === 'line' &&
        series.map((s, si) => {
          const pts = rows.map((r, i) => ({ v: num(r[s.idx]), i }));
          const d = pts.reduce((acc, p, k) => (p.v === null ? acc : `${acc}${acc && pts[k - 1]?.v !== null && pts[k - 1] ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`), '');
          return (
            <g key={s.name}>
              <motion.path d={d} fill="none" stroke={PALETTE[si % PALETTE.length]} strokeWidth={2.25} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
              {rows.length <= 40 && pts.map((p) => p.v !== null && <circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={2.5} fill={PALETTE[si % PALETTE.length]}><title>{`${String(rows[p.i][xi])}: ${p.v}`}</title></circle>)}
            </g>
          );
        })}
      {kind === 'bar' &&
        rows.map((r, i) =>
          series.map((s, si) => {
            const v = num(r[s.idx]);
            if (v === null) return null;
            const bx = x(i) - (barW * series.length) / 2 + si * barW;
            return (
              <motion.rect key={`${i}-${si}`} x={bx} width={barW - 1} rx={2} fill={PALETTE[si % PALETTE.length]} initial={{ y: y(0), height: 0 }} animate={{ y: Math.min(y(v), y(0)), height: Math.abs(y(v) - y(0)) }} transition={{ duration: 0.5, delay: Math.min(i, 20) * 0.02 }}>
                <title>{`${String(r[xi])} · ${s.name}: ${v}`}</title>
              </motion.rect>
            );
          }),
        )}
      {rows.map((r, i) => i % labelEvery === 0 && (
        <text key={i} x={x(i)} y={H - M.bottom + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{String(r[xi]).slice(0, 10)}</text>
      ))}
      {series.length > 1 && series.map((s, si) => (
        <g key={s.name} transform={`translate(${M.left + si * 120}, ${H - 26})`}>
          <rect width={10} height={10} rx={2} fill={PALETTE[si % PALETTE.length]} />
          <text x={14} y={9} className="fill-slate-600 text-[10px] dark:fill-slate-300">{s.name}</text>
        </g>
      ))}
    </Frame>
  );
}

function Scatter({ data, xi, yi, spec }: { data: Data; xi: number; yi: number; spec: ChartSpec }) {
  const pts = useMemo(() => data.rows.map((r) => ({ x: num(r[xi]), y: num(r[yi]) })).filter((p): p is { x: number; y: number } => p.x !== null && p.y !== null), [data, xi, yi]);
  const model = useMemo(() => {
    if (pts.length < 3) return null;
    if (spec.fit === 'split') {
      const { train, test } = trainTestSplit(pts, 0.8);
      const fit = linearFit(train.map((p) => p.x), train.map((p) => p.y));
      const testPred = test.map((p) => predict(fit, p.x));
      return { fit, cut: train.length, split: { trainN: train.length, testN: test.length, testR2: rSquared(test.map((p) => p.y), testPred), mae: meanAbsoluteError(test.map((p) => p.y), testPred) } };
    }
    if (spec.fit === 'linear') return { fit: linearFit(pts.map((p) => p.x), pts.map((p) => p.y)), cut: pts.length, split: undefined };
    return null;
  }, [pts, spec.fit]);
  const clusters = useMemo(() => (spec.clusters ? kmeans(pts.map((p) => [p.x, p.y]), spec.clusters) : null), [pts, spec.clusters]);

  const xs = pts.map((p) => p.x);
  const ysv = pts.map((p) => p.y);
  const xTicks = niceTicks(Math.min(...xs), Math.max(...xs), 6);
  const yTicks = niceTicks(Math.min(...ysv), Math.max(...ysv), 5);
  const xmin = Math.min(...xs, xTicks[0] ?? Infinity);
  const xmax = Math.max(...xs, xTicks[xTicks.length - 1] ?? -Infinity);
  const ymin = Math.min(...ysv, yTicks[0] ?? Infinity);
  const ymax = Math.max(...ysv, yTicks[yTicks.length - 1] ?? -Infinity);
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const sx = (v: number) => M.left + ((v - xmin) / (xmax - xmin || 1)) * plotW;
  const sy = (v: number) => M.top + plotH - ((v - ymin) / (ymax - ymin || 1)) * plotH;

  return (
    <div>
      <Frame title={spec.title} xLabel={data.columns[xi]} yLabel={data.columns[yi]} summary={`Scatter plot of ${data.columns[yi]} against ${data.columns[xi]} with ${pts.length} points${model ? `, fitted line R squared ${model.fit.r2.toFixed(2)}` : ''}${clusters ? `, ${spec.clusters} clusters` : ''}`}>
        <YAxis ticks={yTicks} y={sy} />
        {xTicks.map((t) => <text key={t} x={sx(t)} y={H - M.bottom + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{fmt(t)}</text>)}
        {pts.map((p, i) => (
          <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={3.6} fill={clusters ? PALETTE[clusters.labels[i] % PALETTE.length] : model && i >= model.cut && spec.fit === 'split' ? '#f59e0b' : '#6366f1'} fillOpacity={0.72}>
            <title>{`${data.columns[xi]}: ${p.x}, ${data.columns[yi]}: ${p.y}`}</title>
          </circle>
        ))}
        {model && (
          <motion.line x1={sx(xmin)} y1={sy(predict(model.fit, xmin))} x2={sx(xmax)} y2={sy(predict(model.fit, xmax))} stroke="#ef4444" strokeWidth={2} strokeDasharray="6 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
        )}
        {clusters && clusters.centroids.map((c, i) => <circle key={i} cx={sx(c[0])} cy={sy(c[1])} r={8} fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth={3} />)}
      </Frame>
      {model && (
        <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4" data-testid="model-stats">
          <Stat label="Fitted line" value={`y = ${model.fit.slope.toFixed(3)}·x ${model.fit.intercept < 0 ? '−' : '+'} ${Math.abs(model.fit.intercept).toFixed(2)}`} />
          <Stat label={model.split ? 'R² (training)' : 'R²'} value={model.fit.r2.toFixed(3)} />
          {model.split && <Stat label="R² (unseen test rows)" value={model.split.testR2.toFixed(3)} />}
          {model.split && <Stat label="Mean absolute error (test)" value={model.split.mae.toFixed(2)} />}
          {model.split && <Stat label="Train / test rows" value={`${model.split.trainN} / ${model.split.testN}`} />}
        </dl>
      )}
      {clusters && (
        <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3" data-testid="cluster-stats">
          {clusters.centroids.map((c, i) => <Stat key={i} label={`Cluster ${i + 1} · ${clusters.sizes[i]} points`} value={`${data.columns[xi]} ${fmt(c[0])} · ${data.columns[yi]} ${fmt(c[1])}`} color={PALETTE[i % PALETTE.length]} />)}
        </dl>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-ink-700 dark:bg-ink-900">
      <dt className="flex items-center gap-1.5 text-slate-500">{color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}{label}</dt>
      <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">{value}</dd>
    </div>
  );
}

function Histogram({ data, xi, spec }: { data: Data; xi: number; spec: ChartSpec }) {
  const values = data.rows.map((r) => num(r[xi])).filter((v): v is number => v !== null);
  const bins = histogram(values, spec.bins ?? 10);
  const maxC = Math.max(...bins.map((b) => b.count), 1);
  const ticks = niceTicks(0, maxC, 4);
  const plotW = W - M.left - M.right;
  const plotH = H - M.top - M.bottom;
  const y = (v: number) => M.top + plotH - (v / (ticks[ticks.length - 1] || maxC)) * plotH;
  const bw = plotW / bins.length;
  return (
    <Frame title={spec.title} xLabel={data.columns[xi]} yLabel="count" summary={`Histogram of ${data.columns[xi]} in ${bins.length} bins, ${values.length} values`}>
      <YAxis ticks={ticks} y={y} />
      {bins.map((b, i) => (
        <g key={i}>
          <motion.rect x={M.left + i * bw + 1} width={bw - 2} rx={2} fill="#6366f1" fillOpacity={0.85} initial={{ y: y(0), height: 0 }} animate={{ y: y(b.count), height: y(0) - y(b.count) }} transition={{ duration: 0.5, delay: i * 0.03 }}>
            <title>{`${fmt(b.from)} – ${fmt(b.to)}: ${b.count}`}</title>
          </motion.rect>
          {i % Math.ceil(bins.length / 6) === 0 && <text x={M.left + i * bw} y={H - M.bottom + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{fmt(b.from)}</text>}
        </g>
      ))}
    </Frame>
  );
}
