import { DATA_CONFIG } from '@/config/data';
import { validateChartPayload } from '@/lib/api/validator';
import { csvToChartPayload } from '@/lib/github/csvParser';
import type { ChartDatasetPayload, DataSourceConfig } from '@/lib/types';

export class GithubFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GithubFetchError';
  }
}

export interface GithubDatasetResult {
  data: ChartDatasetPayload;
  version: string;
  lastUpdated: string;
}

/**
 * Centralized GitHub raw dataset retrieval service.
 * Supports JSON and CSV fallback datasets without exposing private tokens.
 */
export async function fetchFromGithub(
  source: DataSourceConfig,
  meta: { unit: string; xLabel?: string; yLabel?: string },
  options: { timeoutMs?: number; baseUrl?: string; fetchImpl?: typeof fetch } = {},
): Promise<GithubDatasetResult> {
  const baseUrl = (options.baseUrl ?? DATA_CONFIG.githubDataBaseUrl).replace(/\/$/, '');
  if (!baseUrl) {
    throw new GithubFetchError('GitHub data base URL is not configured.');
  }

  const normalizedPath = source.githubPath.replace(/^\//, '');
  const url = `${baseUrl}/${normalizedPath}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? Math.max(DATA_CONFIG.backendTimeout, 4000),
  );

  const fetcher = options.fetchImpl ?? fetch;

  try {
    const res = await fetcher(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json, text/csv, text/plain' },
    });

    if (!res.ok) {
      throw new GithubFetchError(`GitHub responded with status ${res.status} for ${normalizedPath}`);
    }

    const lastModified = res.headers.get('last-modified') || new Date().toISOString().slice(0, 10);

    let payload: unknown;
    if (normalizedPath.toLowerCase().endsWith('.csv')) {
      const text = await res.text();
      payload = csvToChartPayload(text, source.csvFormat ?? 'wide-time-series', meta);
    } else {
      const json = (await res.json()) as Record<string, unknown>;
      payload = 'data' in json && json.data ? json.data : json;
      const version = typeof json.version === 'string' ? json.version : source.version;
      const updated = typeof json.lastUpdated === 'string' ? json.lastUpdated : lastModified;
      const check = validateChartPayload(payload);
      if (!check.valid) {
        throw new GithubFetchError(`Invalid GitHub JSON dataset: ${check.error}`);
      }
      return { data: payload as ChartDatasetPayload, version, lastUpdated: updated };
    }

    const check = validateChartPayload(payload);
    if (!check.valid) {
      throw new GithubFetchError(`Invalid GitHub CSV dataset: ${check.error}`);
    }

    return {
      data: payload as ChartDatasetPayload,
      version: source.version,
      lastUpdated: lastModified,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
