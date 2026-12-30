import { CATEGORIES } from '@/config/categories';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';
import type { ChartFilterState, ChartMetadata } from '@/lib/types';

export function getFeaturedCharts(): ChartMetadata[] {
  return CHART_CATALOG.filter((c) => c.isFeatured);
}

export function getLatestCharts(limit = 6): ChartMetadata[] {
  return [...CHART_CATALOG]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export function getRecentlyUpdatedCharts(limit = 6): ChartMetadata[] {
  return [...CHART_CATALOG]
    .sort((a, b) => b.dataUpdatedAt.localeCompare(a.dataUpdatedAt))
    .slice(0, limit);
}

/**
 * Returns charts with verified popularity metrics only.
 * Never fabricates view counts while analytics backend is disconnected.
 */
export function getPopularCharts(limit = 6): ChartMetadata[] {
  return [...CHART_CATALOG]
    .filter((c): c is ChartMetadata & { viewCount: number } => c.viewCount !== null)
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, limit);
}

export function getChartsByCategory(categorySlug: string): ChartMetadata[] {
  return CHART_CATALOG.filter((c) => c.categorySlug === categorySlug);
}

export function getChartsBySubcategory(
  categorySlug: string,
  subcategorySlug: string,
): ChartMetadata[] {
  return CHART_CATALOG.filter(
    (c) => c.categorySlug === categorySlug && c.subcategorySlug === subcategorySlug,
  );
}

export function getRelatedCharts(chart: ChartMetadata, limit = 4): ChartMetadata[] {
  const direct = chart.relatedSlugs
    .map((slug) => CHART_CATALOG.find((c) => c.slug === slug))
    .filter((c): c is ChartMetadata => Boolean(c));

  if (direct.length >= limit) return direct.slice(0, limit);

  const sameCategory = CHART_CATALOG.filter(
    (c) =>
      c.slug !== chart.slug &&
      !direct.some((d) => d.slug === c.slug) &&
      c.categorySlug === chart.categorySlug,
  );

  return [...direct, ...sameCategory].slice(0, limit);
}

export function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const cat of CATEGORIES) counts[cat.slug] = 0;
  for (const chart of CHART_CATALOG) {
    counts[chart.categorySlug] = (counts[chart.categorySlug] ?? 0) + 1;
  }
  return counts;
}

export function matchesChartQuery(chart: ChartMetadata, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const category = CATEGORIES.find((c) => c.slug === chart.categorySlug);
  const subcategory = category?.subcategories.find((s) => s.slug === chart.subcategorySlug);

  const haystack = [
    chart.title,
    chart.shortDescription,
    chart.longDescription,
    chart.datasetName,
    chart.units,
    chart.dataPeriod,
    category?.name ?? '',
    subcategory?.name ?? '',
    ...chart.tags,
    ...chart.countries,
    ...chart.regions,
    ...chart.supportedChartTypes,
  ]
    .join(' ')
    .toLowerCase();

  return q.split(/\s+/).every((term) => haystack.includes(term));
}

export function filterAndSortCharts(
  charts: ChartMetadata[],
  filters: Partial<ChartFilterState>,
): ChartMetadata[] {
  const filtered = charts.filter((chart) => {
    if (filters.query && !matchesChartQuery(chart, filters.query)) return false;
    if (filters.category && filters.category !== 'all' && chart.categorySlug !== filters.category) {
      return false;
    }
    if (
      filters.subcategory &&
      filters.subcategory !== 'all' &&
      chart.subcategorySlug !== filters.subcategory
    ) {
      return false;
    }
    if (
      filters.chartType &&
      filters.chartType !== 'all' &&
      !chart.supportedChartTypes.includes(filters.chartType as never)
    ) {
      return false;
    }
    if (
      filters.region &&
      filters.region !== 'all' &&
      !chart.regions.includes(filters.region)
    ) {
      return false;
    }
    if (filters.period && filters.period !== 'all') {
      const [start, end] = chart.timeRange;
      if (filters.period === 'long-run' && end - start < 30) return false;
      if (filters.period === 'recent' && start < 2000) return false;
      if (filters.period === 'snapshot' && start !== end) return false;
    }
    return true;
  });

  const sort = filters.sort ?? 'latest';
  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'oldest':
        return a.publishedAt.localeCompare(b.publishedAt);
      case 'alpha':
        return a.title.localeCompare(b.title);
      case 'popular': {
        const av = a.viewCount ?? -1;
        const bv = b.viewCount ?? -1;
        if (av !== bv) return bv - av;
        return b.publishedAt.localeCompare(a.publishedAt);
      }
      default:
        return b.publishedAt.localeCompare(a.publishedAt);
    }
  });
}

export function getSearchSuggestions(query: string, limit = 6): string[] {
  const terms = new Set<string>();
  const q = query.trim().toLowerCase();
  for (const chart of CHART_CATALOG) {
    if (!q || chart.title.toLowerCase().includes(q)) terms.add(chart.title);
    for (const tag of chart.tags) {
      if (!q || tag.toLowerCase().includes(q)) terms.add(tag);
    }
    for (const country of chart.countries) {
      if (!q || country.toLowerCase().includes(q)) terms.add(country);
    }
  }
  return Array.from(terms).slice(0, limit);
}
