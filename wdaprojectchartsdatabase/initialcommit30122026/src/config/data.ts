function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Centralized data retrieval and resilience configuration.
 * All backend timeouts, fallback switches, and circuit breaker thresholds
 * are controlled here via environment variables (no hardcoded magic numbers).
 */
export const DATA_CONFIG = {
  backendTimeout: parsePositiveInt(process.env.BACKEND_TIMEOUT, 3000),
  enableGithubFallback: parseBoolean(process.env.ENABLE_GITHUB_FALLBACK, true),
  enableCacheFallback: parseBoolean(process.env.ENABLE_CACHE_FALLBACK, true),
  cacheTtlMs: parsePositiveInt(process.env.CACHE_TTL_MS, 5 * 60 * 1000),
  circuitBreakerThreshold: parsePositiveInt(process.env.CIRCUIT_BREAKER_THRESHOLD, 3),
  circuitBreakerResetMs: parsePositiveInt(process.env.CIRCUIT_BREAKER_RESET_MS, 30_000),
  nodeApiUrl: (process.env.NODE_API_URL || '').replace(/\/$/, ''),
  djangoApiUrl: (process.env.DJANGO_API_URL || '').replace(/\/$/, ''),
  githubDataBaseUrl: (process.env.GITHUB_DATA_BASE_URL || '').replace(/\/$/, ''),
  endpoints: {
    node: {
      chartCatalog: '/api/charts',
      chartDetail: (slug: string) => `/api/charts/${encodeURIComponent(slug)}`,
      featuredCharts: '/api/charts/featured',
      popularCharts: '/api/charts/popular',
      searchCharts: '/api/charts/search',
    },
    django: {
      datasetDetail: (datasetId: string) => `/api/datasets/${encodeURIComponent(datasetId)}/`,
      indicators: '/api/indicators/',
    },
  },
} as const;

export type DataConfig = typeof DATA_CONFIG;
