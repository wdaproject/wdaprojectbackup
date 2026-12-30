import type { ChartDatasetPayload, ChartSeries } from '@/lib/types';

/**
 * Lightweight CSV parser supporting quoted fields and escaped quotes.
 */
export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function toNumberOrNull(raw: string | undefined): number | null {
  if (raw === undefined || raw === '' || raw.toLowerCase() === 'null' || raw.toLowerCase() === 'na') {
    return null;
  }
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export function csvToChartPayload(
  csvText: string,
  format: 'wide-time-series' | 'long-time-series' | 'categorical',
  meta: { unit: string; xLabel?: string; yLabel?: string },
): ChartDatasetPayload {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error('CSV dataset must contain a header row and at least one data row.');
  }
  const headers = rows[0];
  const body = rows.slice(1);

  if (format === 'wide-time-series') {
    const seriesList: ChartSeries[] = headers.slice(1).map((label) => ({
      id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label,
      points: [],
    }));
    for (const r of body) {
      const year = toNumberOrNull(r[0]);
      if (year === null) continue;
      for (let c = 1; c < headers.length; c += 1) {
        seriesList[c - 1].points.push({ year, value: toNumberOrNull(r[c]) });
      }
    }
    return {
      kind: 'time-series',
      unit: meta.unit,
      xLabel: meta.xLabel || headers[0] || 'Year',
      yLabel: meta.yLabel || meta.unit,
      series: seriesList,
    };
  }

  if (format === 'long-time-series') {
    const map = new Map<string, ChartSeries>();
    for (const r of body) {
      const label = r[0];
      const year = toNumberOrNull(r[1]);
      const value = toNumberOrNull(r[2]);
      if (!label || year === null) continue;
      if (!map.has(label)) {
        map.set(label, {
          id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label,
          points: [],
        });
      }
      map.get(label)!.points.push({ year, value });
    }
    return {
      kind: 'time-series',
      unit: meta.unit,
      xLabel: meta.xLabel || 'Year',
      yLabel: meta.yLabel || meta.unit,
      series: Array.from(map.values()),
    };
  }

  return {
    kind: 'categorical',
    unit: meta.unit,
    categoryLabel: meta.xLabel || headers[0] || 'Category',
    valueLabel: meta.yLabel || headers[1] || 'Value',
    items: body
      .map((r) => {
        const value = toNumberOrNull(r[1]);
        if (!r[0] || value === null) return null;
        return {
          id: r[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          label: r[0],
          value,
          group: r[2] || undefined,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  };
}
