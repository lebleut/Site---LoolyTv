const ALLOWED = new Set([
  "lang",
  "age",
  "topic",
  "q",
  "page",
  "pageSize",
  "sort",
  "country",
]);

/** Equal catalog requests must share one cache key: sorted keys, trimmed values, upper-case country. */
export function normalizeCatalogQuery(input: URLSearchParams | Record<string, string | undefined>): string {
  const source = input instanceof URLSearchParams ? input : new URLSearchParams(
    Object.entries(input).flatMap(([key, value]) => (value == null ? [] : [[key, value]])),
  );
  const pairs: Array<[string, string]> = [];
  for (const key of [...source.keys()].sort()) {
    if (!ALLOWED.has(key)) continue;
    const raw = source.get(key)?.trim() ?? "";
    if (!raw) continue;
    const value = key === "country" ? raw.toUpperCase() : key === "lang" ? raw.toLowerCase() : raw;
    pairs.push([key, value]);
  }
  return pairs.map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join("&");
}

export function catalogCacheKey(country: string, path: string, query: string): string {
  const code = country.trim().toUpperCase();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return query ? `/api/catalog/${code}${cleanPath}?${query}` : `/api/catalog/${code}${cleanPath}`;
}
