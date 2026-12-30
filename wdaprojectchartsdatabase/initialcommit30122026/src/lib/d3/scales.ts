import { scaleLinear, scaleLog, type ScaleLinear, type ScaleLogarithmic } from 'd3-scale';
import type { ChartSeries } from '@/lib/types';

export type NumericScale =
  | ScaleLinear<number, number, never>
  | ScaleLogarithmic<number, number, never>;

export function createNumericScale(
  domain: [number, number],
  range: [number, number],
  mode: 'linear' | 'log' = 'linear',
): { scale: NumericScale; usedLog: boolean } {
  if (mode === 'log' && domain[0] > 0 && domain[1] > 0) {
    return {
      scale: scaleLog().domain([domain[0], domain[1]]).nice().range(range),
      usedLog: true,
    };
  }
  return {
    scale: scaleLinear().domain([domain[0], domain[1]]).nice(5).range(range),
    usedLog: false,
  };
}

/**
 * Indexes every series to 100 at the first non-null observation in range.
 */
export function indexSeriesTo100(series: ChartSeries[]): ChartSeries[] {
  return series.map((s) => {
    const basePoint = s.points.find((p) => p.value !== null && p.value !== 0);
    if (!basePoint || basePoint.value === null) return s;
    const base = basePoint.value;
    return {
      ...s,
      points: s.points.map((p) => ({
        year: p.year,
        value: p.value === null ? null : (p.value / base) * 100,
      })),
    };
  });
}

export function getTickStepCount(width: number, axis: 'x' | 'y'): number {
  if (axis === 'y') return width < 420 ? 4 : 5;
  if (width < 360) return 3;
  if (width < 560) return 5;
  return 7;
}

export const DASH_PATTERNS = [
  undefined,
  '6,3',
  '2,2',
  '8,3,2,3',
  '10,4',
  '4,2,2,2',
] as const;
