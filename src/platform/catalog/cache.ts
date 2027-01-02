type Entry<T> = { value: T; expiresAt: number; staleUntil: number };

/** In-memory cache. Fresh hits are reused; stale hits are returned while a refresh runs. */
export function createCatalogCache(now: () => number = Date.now) {
  const store = new Map<string, Entry<unknown>>();

  return {
    get<T>(key: string): { value: T; stale: boolean } | null {
      const entry = store.get(key);
      if (!entry) return null;
      const time = now();
      if (time > entry.staleUntil) {
        store.delete(key);
        return null;
      }
      return { value: entry.value as T, stale: time > entry.expiresAt };
    },
    set<T>(key: string, value: T, ttlMs: number, staleMs: number) {
      const time = now();
      store.set(key, { value, expiresAt: time + ttlMs, staleUntil: time + ttlMs + staleMs });
    },
    clear() {
      store.clear();
    },
  };
}

export const CATALOG_TTL = {
  home: { ttlMs: 30 * 60_000, staleMs: 24 * 60 * 60_000 },
  topics: { ttlMs: 24 * 60 * 60_000, staleMs: 24 * 60 * 60_000 },
  playlist: { ttlMs: 60 * 60_000, staleMs: 6 * 60 * 60_000 },
  videos: { ttlMs: 15 * 60_000, staleMs: 60 * 60_000 },
  search: { ttlMs: 5 * 60_000, staleMs: 15 * 60_000 },
} as const;
