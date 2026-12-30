import { CHART_CATALOG } from '@/lib/data/chartCatalog';
import type { ChartFamily, ChartMetadata, ChartTypeId, DataSourceConfig } from '@/lib/types';

export interface ChartRegistryEntry {
  id: string;
  slug: string;
  family: ChartFamily;
  defaultChartType: ChartTypeId;
  supportedChartTypes: ChartTypeId[];
  categorySlug: string;
  rendererKey: 'time-series' | 'categorical-bar' | 'donut' | 'scatter-bubble';
  dataSource: DataSourceConfig;
  defaults: {
    scaleMode: 'linear' | 'log';
    regionFilter: string;
    aspectRatio: 'auto' | '16:9' | '4:5' | '1:1' | '9:16';
  };
}

export function resolveRendererKey(
  chartType: ChartTypeId,
): ChartRegistryEntry['rendererKey'] {
  switch (chartType) {
    case 'donut':
      return 'donut';
    case 'scatter':
    case 'bubble':
      return 'scatter-bubble';
    case 'bar':
    case 'horizontal-bar':
    case 'grouped-bar':
    case 'stacked-bar':
      return 'categorical-bar';
    default:
      return 'time-series';
  }
}

/**
 * Central TypeScript Chart Registry mapping every published chart ID/slug
 * to its D3 renderer family, supported visualization types, data source config,
 * and default presentation settings.
 */
export const CHART_REGISTRY: Record<string, ChartRegistryEntry> = Object.fromEntries(
  CHART_CATALOG.map((meta) => [
    meta.slug,
    {
      id: meta.id,
      slug: meta.slug,
      family: meta.family,
      defaultChartType: meta.defaultChartType,
      supportedChartTypes: meta.supportedChartTypes,
      categorySlug: meta.categorySlug,
      rendererKey: resolveRendererKey(meta.defaultChartType),
      dataSource: meta.dataSource,
      defaults: {
        scaleMode: 'linear',
        regionFilter: 'all',
        aspectRatio: 'auto',
      },
    } satisfies ChartRegistryEntry,
  ]),
);

export function getRegistryEntry(slug: string): ChartRegistryEntry | undefined {
  return CHART_REGISTRY[slug];
}

export function registerChartSummary(meta: ChartMetadata): ChartRegistryEntry {
  return {
    id: meta.id,
    slug: meta.slug,
    family: meta.family,
    defaultChartType: meta.defaultChartType,
    supportedChartTypes: meta.supportedChartTypes,
    categorySlug: meta.categorySlug,
    rendererKey: resolveRendererKey(meta.defaultChartType),
    dataSource: meta.dataSource,
    defaults: {
      scaleMode: 'linear',
      regionFilter: 'all',
      aspectRatio: 'auto',
    },
  };
}
