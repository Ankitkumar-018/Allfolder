/**
 * Small, dependency-free statistics and machine-learning helpers used by the live charts.
 * Everything is deterministic: the same data always gives the same model.
 */

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

export interface LinearFit {
  slope: number;
  intercept: number;
  /** Coefficient of determination on the data the fit was evaluated on. */
  r2: number;
}

/** Ordinary least squares for y = slope * x + intercept. */
export function linearFit(xs: number[], ys: number[]): LinearFit {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return { slope: 0, intercept: n ? ys[0] : 0, r2: 0 };
  const mx = mean(xs.slice(0, n));
  const my = mean(ys.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  const intercept = my - slope * mx;
  return { slope, intercept, r2: rSquared(ys.slice(0, n), xs.slice(0, n).map((x) => slope * x + intercept)) };
}

export function rSquared(actual: number[], predicted: number[]): number {
  const m = mean(actual);
  const ssTot = actual.reduce((a, y) => a + (y - m) ** 2, 0);
  const ssRes = actual.reduce((a, y, i) => a + (y - predicted[i]) ** 2, 0);
  return ssTot === 0 ? 0 : 1 - ssRes / ssTot;
}

export const meanAbsoluteError = (actual: number[], predicted: number[]) => mean(actual.map((y, i) => Math.abs(y - predicted[i])));

export const predict = (fit: Pick<LinearFit, 'slope' | 'intercept'>, x: number) => fit.slope * x + fit.intercept;

/** Pearson correlation coefficient. */
export function correlation(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxx === 0 || syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
}

/**
 * Split rows into a training and a test set by position: the first `trainShare` rows train the model,
 * the rest test it. (For time-ordered data this avoids "training on the future".)
 */
export function trainTestSplit<T>(rows: T[], trainShare = 0.8): { train: T[]; test: T[] } {
  const cut = Math.max(1, Math.min(rows.length - 1, Math.round(rows.length * trainShare)));
  return { train: rows.slice(0, cut), test: rows.slice(cut) };
}

export interface KMeansResult {
  /** Cluster index for every input point. */
  labels: number[];
  /** Centroids in the original (un-standardised) units. */
  centroids: number[][];
  sizes: number[];
  iterations: number;
}

/**
 * K-means with deterministic "farthest point" initialisation (first point, then the point furthest
 * from the chosen centres), after standardising each feature to mean 0 / stdev 1.
 */
export function kmeans(points: number[][], k: number, maxIterations = 50): KMeansResult {
  const n = points.length;
  const dims = points[0]?.length ?? 0;
  if (n === 0 || k < 1) return { labels: [], centroids: [], sizes: [], iterations: 0 };
  k = Math.min(k, n);
  const means = Array.from({ length: dims }, (_, d) => mean(points.map((p) => p[d])));
  const sds = Array.from({ length: dims }, (_, d) => stdev(points.map((p) => p[d])) || 1);
  const z = points.map((p) => p.map((v, d) => (v - means[d]) / sds[d]));
  const dist = (a: number[], b: number[]) => a.reduce((s, v, d) => s + (v - b[d]) ** 2, 0);

  const centres: number[][] = [z[0].slice()];
  while (centres.length < k) {
    let best = 0;
    let bestD = -1;
    z.forEach((p, i) => {
      const d = Math.min(...centres.map((c) => dist(p, c)));
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    });
    centres.push(z[best].slice());
  }

  let labels = new Array<number>(n).fill(0);
  let iterations = 0;
  for (; iterations < maxIterations; iterations++) {
    const next = z.map((p) => {
      let bi = 0;
      let bd = Infinity;
      centres.forEach((c, i) => {
        const d = dist(p, c);
        if (d < bd) {
          bd = d;
          bi = i;
        }
      });
      return bi;
    });
    const changed = next.some((l, i) => l !== labels[i]);
    labels = next;
    for (let c = 0; c < k; c++) {
      const members = z.filter((_, i) => labels[i] === c);
      if (members.length) centres[c] = Array.from({ length: dims }, (_, d) => mean(members.map((m) => m[d])));
    }
    if (!changed && iterations > 0) break;
  }

  // Order clusters by their first feature so labels are stable and meaningful.
  const centroids = centres.map((_, c) => {
    const members = points.filter((_, i) => labels[i] === c);
    return Array.from({ length: dims }, (_, d) => (members.length ? mean(members.map((m) => m[d])) : NaN));
  });
  const order = centroids.map((_c, i) => i).sort((a, b) => (centroids[a][0] || 0) - (centroids[b][0] || 0));
  const remap = new Map(order.map((old, idx) => [old, idx]));
  return {
    labels: labels.map((l) => remap.get(l)!),
    centroids: order.map((o) => centroids[o]),
    sizes: order.map((o) => labels.filter((l) => l === o).length),
    iterations: iterations + 1,
  };
}

/** z-score of every value: how many standard deviations from the mean. */
export function zScores(xs: number[]): number[] {
  const m = mean(xs);
  const s = stdev(xs) || 1;
  return xs.map((x) => (x - m) / s);
}

/** Nice axis ticks between min and max. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!isFinite(min) || !isFinite(max)) return [];
  if (min === max) return [min];
  const span = max - min;
  const rawStep = span / count;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Math.round(v / step) * step);
  return ticks;
}

export function histogram(values: number[], bins = 10): { from: number; to: number; count: number }[] {
  if (values.length === 0) return [];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const width = (hi - lo) / bins || 1;
  const out = Array.from({ length: bins }, (_, i) => ({ from: lo + i * width, to: lo + (i + 1) * width, count: 0 }));
  for (const v of values) out[Math.min(bins - 1, Math.floor((v - lo) / width))].count += 1;
  return out;
}
