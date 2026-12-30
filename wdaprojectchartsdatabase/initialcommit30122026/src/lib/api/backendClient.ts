import { DATA_CONFIG } from '@/config/data';
import {
  isCircuitOpen,
  recordBackendFailure,
  recordBackendSuccess,
} from '@/lib/api/circuitBreaker';
import { validateChartPayload } from '@/lib/api/validator';
import type { BackendTarget, ChartDatasetPayload } from '@/lib/types';

export type BackendErrorKind = 'unconfigured' | 'circuit-open' | 'timeout' | 'network' | 'http' | 'invalid-data';

export class BackendApiError extends Error {
  target: BackendTarget;
  kind: BackendErrorKind;
  status?: number;

  constructor(message: string, target: BackendTarget, kind: BackendErrorKind, status?: number) {
    super(message);
    this.name = 'BackendApiError';
    this.target = target;
    this.kind = kind;
    this.status = status;
  }
}

export function getBackendBaseUrl(target: BackendTarget): string {
  return target === 'node' ? DATA_CONFIG.nodeApiUrl : DATA_CONFIG.djangoApiUrl;
}

export function getServerApiKey(target: BackendTarget): string | undefined {
  if (typeof window !== 'undefined') return undefined;
  return target === 'node' ? process.env.NODE_API_KEY : process.env.DJANGO_API_KEY;
}

export interface BackendDatasetResult {
  data: ChartDatasetPayload;
  version: string;
  lastUpdated: string;
}

/**
 * Fetches a validated chart dataset from the designated WDA backend (Node.js or Django).
 * Enforces configured timeout and circuit breaker protection.
 * Throws BackendApiError with `kind: 'invalid-data'` when the server returns corrupted data
 * so the orchestrator refuses to silently mask schema bugs with GitHub fallback.
 */
export async function fetchFromBackend(
  target: BackendTarget,
  endpointPath: string,
  options: {
    timeoutMs?: number;
    baseUrl?: string;
    fetchImpl?: typeof fetch;
    defaultVersion?: string;
  } = {},
): Promise<BackendDatasetResult> {
  const baseUrl = (options.baseUrl ?? getBackendBaseUrl(target)).replace(/\/$/, '');
  if (!baseUrl) {
    throw new BackendApiError(
      `${target.toUpperCase()} backend URL is not configured.`,
      target,
      'unconfigured',
    );
  }

  if (isCircuitOpen(target)) {
    throw new BackendApiError(
      `${target.toUpperCase()} backend circuit breaker is open.`,
      target,
      'circuit-open',
    );
  }

  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DATA_CONFIG.backendTimeout;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const fetcher = options.fetchImpl ?? fetch;

  const headers: Record<string, string> = { Accept: 'application/json' };
  const apiKey = getServerApiKey(target);
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  try {
    const res = await fetcher(`${baseUrl}${normalizedPath}`, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!res.ok) {
      recordBackendFailure(target);
      throw new BackendApiError(
        `${target.toUpperCase()} backend returned HTTP ${res.status}`,
        target,
        'http',
        res.status,
      );
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      recordBackendFailure(target);
      throw new BackendApiError(
        `${target.toUpperCase()} backend returned invalid JSON.`,
        target,
        'invalid-data',
      );
    }

    const envelope = (json && typeof json === 'object' ? json : {}) as Record<string, unknown>;
    const payload = 'data' in envelope ? envelope.data : json;
    const validation = validateChartPayload(payload);
    if (!validation.valid) {
      // Do NOT silently fall back to GitHub on invalid/corrupted backend payloads
      throw new BackendApiError(
        `${target.toUpperCase()} backend returned invalid dataset schema: ${validation.error}`,
        target,
        'invalid-data',
      );
    }

    recordBackendSuccess(target);
    return {
      data: payload as ChartDatasetPayload,
      version: typeof envelope.version === 'string' ? envelope.version : (options.defaultVersion ?? '1.0.0'),
      lastUpdated:
        typeof envelope.lastUpdated === 'string'
          ? envelope.lastUpdated
          : new Date().toISOString().slice(0, 10),
    };
  } catch (err) {
    if (err instanceof BackendApiError) throw err;
    recordBackendFailure(target);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new BackendApiError(
        `${target.toUpperCase()} backend timed out after ${timeoutMs}ms.`,
        target,
        'timeout',
      );
    }
    throw new BackendApiError(
      `${target.toUpperCase()} backend network error: ${err instanceof Error ? err.message : 'Unknown error'}`,
      target,
      'network',
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
