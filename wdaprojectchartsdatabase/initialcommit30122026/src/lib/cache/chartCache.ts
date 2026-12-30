import { DATA_CONFIG } from '@/config/data';
import type { ChartDatasetPayload } from '@/lib/types';

export interface CachedDatasetEntry {
  datasetId: string;
  version: string;
  data: ChartDatasetPayload;
  cachedAt: number;
  lastUpdated: string;
  originalSource: 'node' | 'django' | 'github' | 'demo';
}

const memoryCache = new Map<string, CachedDatasetEntry>();

const STORAGE_PREFIX = 'wda-chart-cache:';

function readFromStorage(key: string): CachedDatasetEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as CachedDatasetEntry;
  } catch {
    return null;
  }
}

function writeToStorage(key: string, entry: CachedDatasetEntry): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota or storage errors in restricted browsers
  }
}

export function getCachedDataset(datasetId: string): {
  entry: CachedDatasetEntry | null;
  isExpired: boolean;
} {
  const mem = memoryCache.get(datasetId) ?? readFromStorage(datasetId);
  if (!mem) return { entry: null, isExpired: true };
  memoryCache.set(datasetId, mem);
  const isExpired = Date.now() - mem.cachedAt > DATA_CONFIG.cacheTtlMs;
  return { entry: mem, isExpired };
}

export function setCachedDataset(entry: Omit<CachedDatasetEntry, 'cachedAt'>): void {
  const stored: CachedDatasetEntry = {
    ...entry,
    cachedAt: Date.now(),
  };
  memoryCache.set(entry.datasetId, stored);
  writeToStorage(entry.datasetId, stored);
}

export function clearDatasetCache(datasetId?: string): void {
  if (datasetId) {
    memoryCache.delete(datasetId);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(`${STORAGE_PREFIX}${datasetId}`);
      } catch {
        // Ignore
      }
    }
    return;
  }
  memoryCache.clear();
  if (typeof window !== 'undefined') {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) keysToRemove.push(k);
      }
      for (const k of keysToRemove) window.localStorage.removeItem(k);
    } catch {
      // Ignore
    }
  }
}
