import type { ChartDatasetPayload } from '@/lib/types';

function triggerDownload(filename: string, content: BlobPart, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function rowsToCsv(
  columns: string[],
  rows: Array<Record<string, string | number | null | undefined>>,
): string {
  const header = columns.map(escapeCsvCell).join(',');
  const body = rows.map((row) => columns.map((col) => escapeCsvCell(row[col])).join(','));
  return [header, ...body].join('\n');
}

export function payloadToTable(payload: ChartDatasetPayload): {
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
} {
  if (payload.kind === 'time-series') {
    const yearsSet = new Set<number>();
    for (const s of payload.series) {
      for (const p of s.points) yearsSet.add(p.year);
    }
    const years = Array.from(yearsSet).sort((a, b) => a - b);
    const columns = ['year', ...payload.series.map((s) => s.label)];
    const rows = years.map((year) => {
      const row: Record<string, string | number | null> = { year };
      for (const s of payload.series) {
        const match = s.points.find((p) => p.year === year);
        row[s.label] = match ? match.value : null;
      }
      return row;
    });
    return { columns, rows };
  }

  if (payload.kind === 'categorical') {
    if (payload.groupedItems?.length && payload.groups?.length) {
      const columns = ['category', ...payload.groups];
      const rows = payload.groupedItems.map((item) => {
        const row: Record<string, string | number | null> = { category: item.category };
        for (const group of payload.groups!) {
          row[group] = item.values[group] ?? null;
        }
        return row;
      });
      return { columns, rows };
    }
    const columns = ['category', 'group', 'value'];
    const rows = payload.items.map((item) => ({
      category: item.label,
      group: item.group ?? item.region ?? '',
      value: item.value,
    }));
    return { columns, rows };
  }

  const columns = ['label', 'region', payload.xLabel, payload.yLabel, 'size'];
  const rows = payload.points.map((pt) => ({
    label: pt.label,
    region: pt.region ?? '',
    [payload.xLabel]: pt.x,
    [payload.yLabel]: pt.y,
    size: pt.size ?? null,
  }));
  return { columns, rows };
}

export function exportDatasetAsCsv(filename: string, payload: ChartDatasetPayload): void {
  const { columns, rows } = payloadToTable(payload);
  const csv = rowsToCsv(columns, rows);
  triggerDownload(
    filename.endsWith('.csv') ? filename : `${filename}.csv`,
    csv,
    'text/csv;charset=utf-8;',
  );
}

export function exportDatasetAsJson(filename: string, data: unknown): void {
  triggerDownload(
    filename.endsWith('.json') ? filename : `${filename}.json`,
    JSON.stringify(data, null, 2),
    'application/json;charset=utf-8;',
  );
}

/**
 * Inlines computed CSS custom properties so exported SVG/PNG files
 * preserve exact active light/dark theme colors outside the DOM.
 */
function serializeSvgWithTheme(svgElement: SVGSVGElement, title?: string): {
  markup: string;
  width: number;
  height: number;
} {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  const rect = svgElement.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || Number(svgElement.getAttribute('width')) || 800));
  const height = Math.max(1, Math.round(rect.height || Number(svgElement.getAttribute('height')) || 450));

  const rootStyle = getComputedStyle(document.documentElement);
  const resolveVars = (input: string) =>
    input.replace(/var\((--[a-zA-Z0-9-]+)\)/g, (_, name: string) => {
      const value = rootStyle.getPropertyValue(name).trim();
      return value || '#888888';
    });

  const walk = (el: Element) => {
    for (const attr of ['fill', 'stroke', 'color']) {
      const val = el.getAttribute(attr);
      if (val && val.includes('var(')) {
        el.setAttribute(attr, resolveVars(val));
      }
    }
    const styleAttr = el.getAttribute('style');
    if (styleAttr && styleAttr.includes('var(')) {
      el.setAttribute('style', resolveVars(styleAttr));
    }
    for (const child of Array.from(el.children)) {
      walk(child);
    }
  };

  walk(clone);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  const bg = rootStyle.getPropertyValue('--surface').trim() || '#ffffff';
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('width', '100%');
  bgRect.setAttribute('height', '100%');
  bgRect.setAttribute('fill', bg);
  clone.insertBefore(bgRect, clone.firstChild);

  if (title) {
    const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    titleEl.textContent = title;
    clone.insertBefore(titleEl, clone.firstChild);
  }

  const serializer = new XMLSerializer();
  return { markup: serializer.serializeToString(clone), width, height };
}

export function exportSvgElement(
  svgElement: SVGSVGElement | null,
  filename: string,
  title?: string,
): boolean {
  if (!svgElement) return false;
  const { markup } = serializeSvgWithTheme(svgElement, title);
  triggerDownload(
    filename.endsWith('.svg') ? filename : `${filename}.svg`,
    markup,
    'image/svg+xml;charset=utf-8;',
  );
  return true;
}

export async function exportSvgAsPng(
  svgElement: SVGSVGElement | null,
  filename: string,
  options: { title?: string; subtitle?: string; source?: string; scale?: number } = {},
): Promise<boolean> {
  if (!svgElement) return false;
  const { markup, width, height } = serializeSvgWithTheme(svgElement, options.title);
  const scale = options.scale ?? 2;
  const rootStyle = getComputedStyle(document.documentElement);
  const bg = rootStyle.getPropertyValue('--surface').trim() || '#ffffff';
  const ink = rootStyle.getPropertyValue('--ink').trim() || '#131a21';
  const muted = rootStyle.getPropertyValue('--ink-muted').trim() || '#5a6672';

  const headerPad = options.title ? 58 : 16;
  const footerPad = options.source ? 36 : 16;
  const totalW = width + 40;
  const totalH = height + headerPad + footerPad;

  const svgBlob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render SVG image'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = totalW * scale;
    canvas.height = totalH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.scale(scale, scale);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, totalW, totalH);

    // Subtle WDA Earth-triad top bar
    ctx.fillStyle = rootStyle.getPropertyValue('--wda-green').trim() || '#1b6b45';
    ctx.fillRect(0, 0, totalW / 3, 4);
    ctx.fillStyle = rootStyle.getPropertyValue('--wda-brown').trim() || '#7c4d2b';
    ctx.fillRect(totalW / 3, 0, totalW / 3, 4);
    ctx.fillStyle = rootStyle.getPropertyValue('--wda-blue').trim() || '#145c8e';
    ctx.fillRect((totalW / 3) * 2, 0, totalW / 3 + 1, 4);

    if (options.title) {
      ctx.fillStyle = ink;
      ctx.font = '700 16px Georgia, serif';
      ctx.fillText(options.title, 20, 32, totalW - 40);
      if (options.subtitle) {
        ctx.fillStyle = muted;
        ctx.font = '400 12px system-ui, sans-serif';
        ctx.fillText(options.subtitle, 20, 50, totalW - 40);
      }
    }

    ctx.drawImage(img, 20, headerPad, width, height);

    if (options.source) {
      ctx.fillStyle = muted;
      ctx.font = '400 10px system-ui, sans-serif';
      ctx.fillText(`Source: ${options.source}  ·  WDA Charts Database`, 20, totalH - 14, totalW - 40);
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) return false;
    triggerDownload(
      filename.endsWith('.png') ? filename : `${filename}.png`,
      blob,
      'image/png',
    );
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}
