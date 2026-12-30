import type { ChartDatasetPayload } from '@/lib/types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

function isFiniteOrNull(val: unknown): val is number | null {
  return val === null || (typeof val === 'number' && Number.isFinite(val));
}

export function validateChartPayload(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Dataset payload is not an object.' };
  }

  const candidate = input as Record<string, unknown>;
  const kind = candidate.kind;

  if (kind === 'time-series') {
    if (typeof candidate.unit !== 'string' || !Array.isArray(candidate.series)) {
      return { valid: false, error: 'Time-series payload missing unit or series array.' };
    }
    if (candidate.series.length === 0) {
      return { valid: false, error: 'Time-series payload contains no series.' };
    }
    for (const s of candidate.series) {
      if (!s || typeof s !== 'object') {
        return { valid: false, error: 'Time-series entry is invalid.' };
      }
      const series = s as Record<string, unknown>;
      if (typeof series.id !== 'string' || typeof series.label !== 'string' || !Array.isArray(series.points)) {
        return { valid: false, error: 'Time-series entry missing id, label, or points.' };
      }
      for (const p of series.points) {
        if (!p || typeof p !== 'object') {
          return { valid: false, error: 'Time-series point is invalid.' };
        }
        const pt = p as Record<string, unknown>;
        if (typeof pt.year !== 'number' || !Number.isFinite(pt.year) || !isFiniteOrNull(pt.value)) {
          return { valid: false, error: 'Time-series point contains invalid year or value.' };
        }
      }
    }
    return { valid: true };
  }

  if (kind === 'categorical') {
    if (typeof candidate.unit !== 'string' || !Array.isArray(candidate.items)) {
      return { valid: false, error: 'Categorical payload missing unit or items array.' };
    }
    if (candidate.items.length === 0) {
      return { valid: false, error: 'Categorical payload contains no items.' };
    }
    for (const item of candidate.items) {
      if (!item || typeof item !== 'object') {
        return { valid: false, error: 'Categorical item is invalid.' };
      }
      const row = item as Record<string, unknown>;
      if (
        typeof row.id !== 'string' ||
        typeof row.label !== 'string' ||
        typeof row.value !== 'number' ||
        !Number.isFinite(row.value)
      ) {
        return { valid: false, error: 'Categorical item missing valid id, label, or numeric value.' };
      }
    }
    return { valid: true };
  }

  if (kind === 'scatter') {
    if (
      typeof candidate.unitX !== 'string' ||
      typeof candidate.unitY !== 'string' ||
      !Array.isArray(candidate.points)
    ) {
      return { valid: false, error: 'Scatter payload missing units or points array.' };
    }
    if (candidate.points.length === 0) {
      return { valid: false, error: 'Scatter payload contains no points.' };
    }
    for (const point of candidate.points) {
      if (!point || typeof point !== 'object') {
        return { valid: false, error: 'Scatter point is invalid.' };
      }
      const pt = point as Record<string, unknown>;
      if (
        typeof pt.id !== 'string' ||
        typeof pt.label !== 'string' ||
        typeof pt.x !== 'number' ||
        !Number.isFinite(pt.x) ||
        typeof pt.y !== 'number' ||
        !Number.isFinite(pt.y)
      ) {
        return { valid: false, error: 'Scatter point contains invalid coordinates.' };
      }
    }
    return { valid: true };
  }

  return { valid: false, error: `Unknown dataset payload kind: ${String(kind)}` };
}

export function assertValidChartPayload(input: unknown): ChartDatasetPayload {
  const result = validateChartPayload(input);
  if (!result.valid) {
    throw new Error(result.error || 'Invalid dataset payload');
  }
  return input as ChartDatasetPayload;
}
