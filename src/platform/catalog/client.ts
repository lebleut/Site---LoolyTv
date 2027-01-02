import { createCatalogCache, CATALOG_TTL } from "./cache";
import { catalogCacheKey, normalizeCatalogQuery } from "./normalize";

const cache = createCatalogCache();

type Kind = keyof typeof CATALOG_TTL;

/**
 * Read a catalog JSON document through the shared cache.
 * The public demo routes stay in place until pages move to /api/catalog.
 */
export async function readCatalog<T>(
  country: string,
  path: string,
  query: Record<string, string | undefined>,
  kind: Kind,
  fetcher: (url: string) => Promise<T> = defaultFetch,
): Promise<T> {
  const normalized = normalizeCatalogQuery({ ...query, country });
  const key = catalogCacheKey(country, path, normalized);
  const hit = cache.get<T>(key);
  if (hit && !hit.stale) return hit.value;

  try {
    const value = await fetcher(key);
    const ttl = CATALOG_TTL[kind];
    cache.set(key, value, ttl.ttlMs, ttl.staleMs);
    return value;
  } catch (error) {
    if (hit) return hit.value;
    throw error;
  }
}

async function defaultFetch<T>(url: string): Promise<T> {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
  return response.json() as Promise<T>;
}

export function clearCatalogCache() {
  cache.clear();
}
