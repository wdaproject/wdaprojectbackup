export function formatNumber(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: maxDecimals }).format(value);
}

export function formatCompact(value: number, maxDecimals = 1): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatByUnit(value: number | null, unit: string): string {
  if (value === null || !Number.isFinite(value)) return 'No data';
  const normalized = unit.toLowerCase();
  if (normalized.includes('%') || normalized.includes('percent')) {
    return `${formatNumber(value, 1)}%`;
  }
  if (normalized.includes('usd') && normalized.includes('trillion')) {
    return `$${formatNumber(value, 1)}T`;
  }
  if (normalized.includes('usd') && normalized.includes('billion')) {
    return `$${formatNumber(value, 1)}B`;
  }
  if (normalized.includes('usd')) {
    return `$${formatCompact(value, 1)}`;
  }
  if (normalized.includes('billion')) {
    return `${formatNumber(value, 2)}B`;
  }
  if (normalized.includes('million')) {
    return `${formatNumber(value, 1)}M`;
  }
  if (Math.abs(value) >= 1_000_000) {
    return formatCompact(value, 2);
  }
  return formatNumber(value, 1);
}

export function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
