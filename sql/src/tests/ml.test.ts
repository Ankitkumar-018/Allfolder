import { describe, expect, it } from 'vitest';
import { correlation, histogram, kmeans, linearFit, meanAbsoluteError, mean, niceTicks, predict, rSquared, stdev, trainTestSplit, zScores } from '@/analytics/ml';

describe('statistics', () => {
  it('mean, sample standard deviation and z-scores', () => {
    expect(mean([1, 2, 3, 4])).toBe(2.5);
    expect(stdev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
    const z = zScores([10, 12, 14]);
    expect(z[0]).toBeCloseTo(-1, 6);
    expect(z[1]).toBeCloseTo(0, 6);
    expect(z[2]).toBeCloseTo(1, 6);
    expect(stdev([5])).toBe(0);
  });
  it('correlation of a perfect line is 1, of an inverse line -1, of a constant 0', () => {
    expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 10);
    expect(correlation([1, 2, 3], [6, 4, 2])).toBeCloseTo(-1, 10);
    expect(correlation([1, 2, 3], [5, 5, 5])).toBe(0);
  });
});

describe('linear regression', () => {
  it('recovers slope and intercept of an exact line with R² = 1', () => {
    const xs = [0, 1, 2, 3, 4];
    const ys = xs.map((x) => 3 * x + 2);
    const fit = linearFit(xs, ys);
    expect(fit.slope).toBeCloseTo(3, 10);
    expect(fit.intercept).toBeCloseTo(2, 10);
    expect(fit.r2).toBeCloseTo(1, 10);
    expect(predict(fit, 10)).toBeCloseTo(32, 8);
  });
  it('gives R² below 1 for noisy data and 0 for a model no better than the mean', () => {
    const fit = linearFit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]);
    expect(fit.slope).toBeCloseTo(0.6, 6);
    expect(fit.r2).toBeGreaterThan(0.3);
    expect(fit.r2).toBeLessThan(1);
    expect(rSquared([1, 2, 3], [2, 2, 2])).toBeCloseTo(0, 10);
  });
  it('measures error and splits train/test by position', () => {
    expect(meanAbsoluteError([1, 2, 3], [2, 2, 5])).toBeCloseTo(1, 10);
    const { train, test } = trainTestSplit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.8);
    expect(train).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(test).toEqual([9, 10]);
  });
});

describe('k-means', () => {
  const blob = (cx: number, cy: number) => [[cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1], [cx + 0.5, cy + 0.5]];
  const pts = [...blob(0, 0), ...blob(50, 50), ...blob(100, 0)];
  it('separates well-spaced groups and is deterministic', () => {
    const a = kmeans(pts, 3);
    const b = kmeans(pts, 3);
    expect(a.labels).toEqual(b.labels);
    expect(a.sizes).toEqual([5, 5, 5]);
    expect(new Set(a.labels.slice(0, 5)).size).toBe(1);
    expect(new Set(a.labels.slice(5, 10)).size).toBe(1);
    expect(new Set(a.labels.slice(10)).size).toBe(1);
    expect(a.centroids[0][0]).toBeLessThan(a.centroids[2][0]);
  });
  it('handles edge cases', () => {
    expect(kmeans([], 3).labels).toEqual([]);
    expect(kmeans([[1, 1]], 3).sizes).toEqual([1]);
  });
});

describe('helpers', () => {
  it('niceTicks and histogram', () => {
    expect(niceTicks(0, 100, 5)).toEqual([0, 20, 40, 60, 80, 100]);
    const h = histogram([1, 2, 2, 3, 9], 4);
    expect(h.reduce((n, b) => n + b.count, 0)).toBe(5);
    expect(h).toHaveLength(4);
  });
});
