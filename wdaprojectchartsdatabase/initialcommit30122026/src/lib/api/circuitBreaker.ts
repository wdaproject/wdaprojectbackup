import { DATA_CONFIG } from '@/config/data';
import type { BackendTarget } from '@/lib/types';

interface BreakerState {
  failures: number;
  openedAt: number | null;
}

const states: Record<BackendTarget, BreakerState> = {
  node: { failures: 0, openedAt: null },
  django: { failures: 0, openedAt: null },
};

/**
 * Lightweight circuit breaker preventing repeated slow requests
 * to a sleeping or failing backend (e.g., Render free-tier cold starts).
 */
export function isCircuitOpen(
  target: BackendTarget,
  resetMs = DATA_CONFIG.circuitBreakerResetMs,
): boolean {
  const state = states[target];
  if (state.openedAt === null) return false;
  if (Date.now() - state.openedAt >= resetMs) {
    // Half-open: allow next probe request
    state.openedAt = null;
    state.failures = 0;
    return false;
  }
  return true;
}

export function recordBackendSuccess(target: BackendTarget): void {
  states[target].failures = 0;
  states[target].openedAt = null;
}

export function recordBackendFailure(
  target: BackendTarget,
  threshold = DATA_CONFIG.circuitBreakerThreshold,
): void {
  const state = states[target];
  state.failures += 1;
  if (state.failures >= threshold) {
    state.openedAt = Date.now();
  }
}

export function getCircuitState(target: BackendTarget): Readonly<BreakerState> {
  return { ...states[target] };
}

export function resetCircuitBreakers(): void {
  states.node = { failures: 0, openedAt: null };
  states.django = { failures: 0, openedAt: null };
}
