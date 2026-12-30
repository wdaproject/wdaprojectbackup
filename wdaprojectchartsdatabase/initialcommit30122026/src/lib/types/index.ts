export type BrandPillar = 'green' | 'brown' | 'blue';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export type BackendTarget = 'node' | 'django';

export type DataSourceOrigin = 'node' | 'django' | 'github' | 'cache' | 'demo';

export type PublicationStatus = 'published' | 'development' | 'planned';

export type AspectRatioPreset = 'auto' | '16:9' | '4:5' | '1:1' | '9:16';

export type ChartFamily =
  | 'basic'
  | 'statistical'
  | 'geographic'
  | 'time-series'
  | 'advanced';

export type ChartTypeId =
  | 'line'
  | 'multi-line'
  | 'area'
  | 'stacked-area'
  | 'indexed-line'
  | 'bar'
  | 'grouped-bar'
  | 'stacked-bar'
  | 'horizontal-bar'
  | 'donut'
  | 'scatter'
  | 'bubble'
  | 'choropleth';

export interface Subcategory {
  slug: string;
  name: string;
  description: string;
}

export interface ChartCategory {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  pillar: BrandPillar;
  iconName: string;
  subcategories: Subcategory[];
}

export interface TimeSeriesPoint {
  year: number;
  value: number | null;
}

export interface ChartSeries {
  id: string;
  label: string;
  color?: string;
  region?: string;
  dashArray?: string;
  points: TimeSeriesPoint[];
}

export interface CategoryBarDatum {
  id: string;
  label: string;
  value: number;
  group?: string;
  region?: string;
  color?: string;
  secondaryValue?: number;
}

export interface ScatterDatum {
  id: string;
  label: string;
  x: number;
  y: number;
  size?: number;
  region?: string;
  color?: string;
}

/**
 * Standardized data shapes stored inside a ChartDatasetPayload.
 * Every chart component reads one of these validated structures.
 */
export type ChartDatasetPayload =
  | {
      kind: 'time-series';
      unit: string;
      xLabel: string;
      yLabel: string;
      series: ChartSeries[];
    }
  | {
      kind: 'categorical';
      unit: string;
      categoryLabel: string;
      valueLabel: string;
      items: CategoryBarDatum[];
      /** Optional multi-series breakdown keyed by series ID */
      groups?: string[];
      groupedItems?: Array<{
        category: string;
        region?: string;
        values: Record<string, number>;
      }>;
    }
  | {
      kind: 'scatter';
      unitX: string;
      unitY: string;
      xLabel: string;
      yLabel: string;
      sizeLabel?: string;
      points: ScatterDatum[];
    };

export interface DataSourceConfig {
  datasetId: string;
  preferredBackend: BackendTarget;
  /** Configurable API path appended to NODE_API_URL or DJANGO_API_URL */
  endpointPath: string;
  /** Relative path within GITHUB_DATA_BASE_URL (supports .json or .csv) */
  githubPath: string;
  /** Optional CSV column mapping when githubPath points to a CSV file */
  csvFormat?: 'wide-time-series' | 'long-time-series' | 'categorical';
  version: string;
}

export interface ChartMetadata {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  categorySlug: string;
  subcategorySlug: string;
  pillar: BrandPillar;
  family: ChartFamily;
  defaultChartType: ChartTypeId;
  supportedChartTypes: ChartTypeId[];
  tags: string[];
  regions: string[];
  countries: string[];
  dataPeriod: string;
  timeRange: [number, number];
  publishedAt: string;
  dataUpdatedAt: string;
  publicationStatus: PublicationStatus;
  isFeatured: boolean;
  isDemoData: boolean;
  /**
   * Actual popularity view count from analytics backend when connected.
   * Remains null while analytics is disconnected — never fabricated.
   */
  viewCount: number | null;
  sourceName: string;
  sourceUrl?: string;
  datasetName: string;
  licenseNote: string;
  units: string;
  geographicCoverage: string;
  datasetVersion: string;
  methodology: string;
  interpretationNotes: string[];
  limitations: string[];
  supportsLogScale: boolean;
  supportsIndexedMode?: boolean;
  supportsRegionFilter?: boolean;
  supportsSeriesToggle?: boolean;
  supportsTimeFilter?: boolean;
  allowDataDownload: boolean;
  relatedSlugs: string[];
  dataSource: DataSourceConfig;
  /** Sparkline/preview points used for lightweight cards without full chart render */
  previewPoints: number[];
  previewKind: 'line' | 'bar' | 'donut' | 'area' | 'scatter';
}

export interface ChartDataResponse<T = ChartDatasetPayload> {
  data: T;
  datasetId: string;
  version: string;
  source: DataSourceOrigin;
  lastUpdated: string;
  stale: boolean;
  isDemoData: boolean;
  fallbackReason?: string;
}

export interface ChartFilterState {
  query: string;
  category: string;
  subcategory: string;
  chartType: string;
  region: string;
  period: string;
  sort: 'latest' | 'oldest' | 'popular' | 'alpha';
  view: 'grid' | 'list';
}
