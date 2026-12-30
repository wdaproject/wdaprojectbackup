import { DATA_CONFIG } from '@/config/data';
import { BackendApiError, fetchFromBackend } from '@/lib/api/backendClient';
import { getCachedDataset, setCachedDataset } from '@/lib/cache/chartCache';
import { fetchFromGithub } from '@/lib/github/githubClient';
import type {
  ChartDataResponse,
  ChartDatasetPayload,
  DataSourceConfig,
} from '@/lib/types';

export interface FetchChartDataInput {
  dataSource: DataSourceConfig;
  unit: string;
  xLabel?: string;
  yLabel?: string;
  demoFixture?: {
    data: ChartDatasetPayload;
    lastUpdated: string;
    version: string;
  };
  /** Optional dependency overrides for unit/integration testing */
  overrides?: {
    nodeApiUrl?: string;
    djangoApiUrl?: string;
    githubDataBaseUrl?: string;
    backendTimeout?: number;
    enableGithubFallback?: boolean;
    enableCacheFallback?: boolean;
    fetchImpl?: typeof fetch;
    silent?: boolean;
  };
}

export class ChartDataUnavailableError extends Error {
  datasetId: string;
  reasons: string[];

  constructor(datasetId: string, reasons: string[]) {
    super(`Unable to retrieve dataset "${datasetId}": ${reasons.join(' | ')}`);
    this.name = 'ChartDataUnavailableError';
    this.datasetId = datasetId;
    this.reasons = reasons;
  }
}

/**
 * Standardized backend-first data retrieval pipeline:
 * 1. Try preferred backend (Node.js or Django) with configurable timeout & circuit breaker.
 *    If the backend returns invalid/corrupted data, abort and surface the error (do NOT mask it).
 * 2. On timeout/network/HTTP/circuit-open/unconfigured failure, try GitHub static dataset fallback.
 * 3. If both fail, try previously validated cached data (marked `stale: true`).
 * 4. During frontend-only development (no backends/GitHub configured), serve explicitly labelled demo fixture.
 * 5. Otherwise throw ChartDataUnavailableError so UI displays an honest error state.
 */
export async function fetchChartData(
  input: FetchChartDataInput,
): Promise<ChartDataResponse<ChartDatasetPayload>> {
  const { dataSource, unit, xLabel, yLabel, demoFixture, overrides = {} } = input;
  const reasons: string[] = [];
  const enableGithub = overrides.enableGithubFallback ?? DATA_CONFIG.enableGithubFallback;
  const enableCache = overrides.enableCacheFallback ?? DATA_CONFIG.enableCacheFallback;
  const backendTimeout = overrides.backendTimeout ?? DATA_CONFIG.backendTimeout;
  const log = (msg: string) => {
    if (!overrides.silent && process.env.NODE_ENV !== 'production') {
      console.info(`[WDA Data] ${dataSource.datasetId}: ${msg}`);
    }
  };

  // 1. Primary backend attempt
  const target = dataSource.preferredBackend;
  const baseUrl =
    target === 'node'
      ? (overrides.nodeApiUrl ?? DATA_CONFIG.nodeApiUrl)
      : (overrides.djangoApiUrl ?? DATA_CONFIG.djangoApiUrl);

  if (baseUrl) {
    try {
      const result = await fetchFromBackend(target, dataSource.endpointPath, {
        baseUrl,
        timeoutMs: backendTimeout,
        fetchImpl: overrides.fetchImpl,
        defaultVersion: dataSource.version,
      });

      setCachedDataset({
        datasetId: dataSource.datasetId,
        version: result.version,
        data: result.data,
        lastUpdated: result.lastUpdated,
        originalSource: target,
      });

      log(`Served from ${target} backend (v${result.version})`);
      return {
        data: result.data,
        datasetId: dataSource.datasetId,
        version: result.version,
        source: target,
        lastUpdated: result.lastUpdated,
        stale: false,
        isDemoData: false,
      };
    } catch (err) {
      if (err instanceof BackendApiError && err.kind === 'invalid-data') {
        // Strict rule: never silently fall back to GitHub on corrupted backend data
        throw err;
      }
      reasons.push(err instanceof Error ? err.message : `${target} backend unavailable`);
    }
  } else {
    reasons.push(`${target} backend not configured`);
  }

  // 2. GitHub raw dataset fallback
  const githubBase = overrides.githubDataBaseUrl ?? DATA_CONFIG.githubDataBaseUrl;
  if (enableGithub && githubBase) {
    try {
      const result = await fetchFromGithub(
        dataSource,
        { unit, xLabel, yLabel },
        {
          baseUrl: githubBase,
          fetchImpl: overrides.fetchImpl,
        },
      );

      setCachedDataset({
        datasetId: dataSource.datasetId,
        version: result.version,
        data: result.data,
        lastUpdated: result.lastUpdated,
        originalSource: 'github',
      });

      log(`Fallback served from GitHub (v${result.version})`);
      return {
        data: result.data,
        datasetId: dataSource.datasetId,
        version: result.version,
        source: 'github',
        lastUpdated: result.lastUpdated,
        stale: false,
        isDemoData: false,
        fallbackReason: reasons.join(' | '),
      };
    } catch (err) {
      reasons.push(err instanceof Error ? err.message : 'GitHub fallback failed');
    }
  } else if (enableGithub) {
    reasons.push('GitHub fallback base URL not configured');
  }

  // 3. Previously validated cached data
  if (enableCache) {
    const { entry } = getCachedDataset(dataSource.datasetId);
    if (entry) {
      const versionChanged = entry.version !== dataSource.version;
      log(`Served stale cached snapshot (v${entry.version})`);
      return {
        data: entry.data,
        datasetId: dataSource.datasetId,
        version: entry.version,
        source: 'cache',
        lastUpdated: entry.lastUpdated,
        stale: true,
        isDemoData: entry.originalSource === 'demo',
        fallbackReason: versionChanged
          ? `Showing cached v${entry.version} (expected v${dataSource.version}). ${reasons.join(' | ')}`
          : reasons.join(' | '),
      };
    }
  }

  // 4. Clearly labelled development demonstration fixture (when provided)
  if (demoFixture) {
    log('Served clearly labelled demonstration fixture');
    return {
      data: demoFixture.data,
      datasetId: dataSource.datasetId,
      version: demoFixture.version,
      source: 'demo',
      lastUpdated: demoFixture.lastUpdated,
      stale: false,
      isDemoData: true,
      fallbackReason: reasons.join(' | '),
    };
  }

  throw new ChartDataUnavailableError(dataSource.datasetId, reasons);
}
