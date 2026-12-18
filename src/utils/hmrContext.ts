import { createContext, type Context } from 'react';

const HMR_CONTEXT_REGISTRY_KEY = '__CAREERPATH_HMR_CONTEXTS__';

/**
 * Preserves React Context object identity across Vite Fast Refresh / HMR updates
 * so mounted Providers never detach from lazily updated consumers during dev.
 */
export function createHmrSafeContext<T>(key: string, defaultValue: T): Context<T> {
  if (typeof globalThis !== 'undefined' && (import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
    const g = globalThis as unknown as Record<string, Record<string, Context<unknown>> | undefined>;
    const registry = (g[HMR_CONTEXT_REGISTRY_KEY] ??= {});
    if (!registry[key]) {
      registry[key] = createContext<T>(defaultValue) as Context<unknown>;
    }
    return registry[key] as Context<T>;
  }
  return createContext<T>(defaultValue);
}
