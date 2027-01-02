import "server-only";
import { headers } from "next/headers";
import { catalogFetch } from "./api-server";
import type {
  AppPlaylist,
  AppVideo,
  CatalogTopicsResponse,
  ExploreHomeResponse,
  ExploreUniverseItem,
  PlaylistSearchResponse,
  PlaylistVideosResponse,
  UniverseDetailResponse,
} from "./catalog-types";
import { visitorCountry } from "./demo-country";
import {
  demoFavoriteLanguagesQuery,
  demoLangForLocale,
  isDemoContentLang,
} from "./demo-locale";
import { playlistHasKidVideo, kidVideos } from "./kid-filter";

export async function requestCountry(): Promise<string> {
  return visitorCountry(await headers());
}

function catalogQuery(
  locale: string,
  country: string,
  extra: Record<string, string | undefined> = {},
  contentLang?: string,
): string {
  const uiLang = demoLangForLocale(locale);
  const lang =
    contentLang === ""
      ? uiLang
      : contentLang && isDemoContentLang(contentLang)
        ? contentLang
        : uiLang;
  const favorite =
    contentLang === "" ? demoFavoriteLanguagesQuery("") : demoFavoriteLanguagesQuery(lang);
  const params = new URLSearchParams({
    country,
    lang,
    prefLang: lang,
    favoriteLanguages: favorite,
  });
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  return params.toString();
}

async function readJson<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const response = await catalogFetch(path, { revalidate });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function visiblePlaylists(playlists: AppPlaylist[]): AppPlaylist[] {
  return playlists.filter((playlist) => playlistHasKidVideo(playlist, []));
}

export async function loadHome(locale: string, country: string, age?: string, contentLang?: string) {
  const query = catalogQuery(locale, country, { ageBand: age, variant: "0" }, contentLang);
  const home = await readJson<ExploreHomeResponse>(`/v1/explore/home?${query}`, 1800);
  if (!home) return null;
  return {
    ...home,
    recommendations: visiblePlaylists(home.recommendations ?? []),
    mostRequested: visiblePlaylists(home.mostRequested ?? []),
    topicRows: (home.topicRows ?? []).map((row) => ({
      ...row,
      playlists: visiblePlaylists(row.playlists ?? []),
    })),
  };
}

export async function loadTopics(locale: string) {
  const lang = demoLangForLocale(locale);
  return readJson<CatalogTopicsResponse>(`/v1/topics?lang=${encodeURIComponent(lang)}`, 86400);
}

/** Catalog grid built from the cached home feed, so a public page does not spend the search quota. */
export async function loadCatalogPlaylists(
  locale: string,
  country: string,
  filters: { age?: string; topic?: string; lang?: string },
) {
  const home = await loadHome(locale, country, filters.age, filters.lang);
  const rows = home?.topicRows ?? [];
  const source = filters.topic
    ? rows.filter((row) => row.slug === filters.topic).flatMap((row) => row.playlists)
    : [
        ...(home?.recommendations ?? []),
        ...(home?.mostRequested ?? []),
        ...rows.flatMap((row) => row.playlists),
      ];
  const seen = new Set<string>();
  const items = [];
  for (const playlist of source) {
    if (seen.has(playlist.id)) continue;
    seen.add(playlist.id);
    items.push(playlist);
  }
  return { items, total: items.length };
}

export async function searchPlaylists(
  locale: string,
  country: string,
  filters: { age?: string; topic?: string; q?: string; page?: number; pageSize?: number; lang?: string },
) {
  const query = catalogQuery(
    locale,
    country,
    {
      ageBands: filters.age,
      topic: filters.topic,
      q: filters.q,
      page: String(filters.page ?? 1),
      pageSize: String(filters.pageSize ?? 48),
      sort: "views",
    },
    filters.lang,
  );
  const result = await readJson<PlaylistSearchResponse>(`/v1/playlists/search?${query}`, 300);
  return {
    items: visiblePlaylists(result?.items ?? []),
    total: result?.total ?? 0,
  };
}

export async function loadUniverses(locale: string, country: string) {
  const query = catalogQuery(locale, country, { limit: "24", offset: "0" });
  const result = await readJson<{ items: ExploreUniverseItem[] }>(`/v1/explore/universes?${query}`, 3600);
  return (result?.items ?? []).filter((item) => item.kind === "universe");
}

export async function loadUniverse(locale: string, country: string, id: string) {
  const query = catalogQuery(locale, country, { playlistLimit: "48" });
  const detail = await readJson<UniverseDetailResponse>(
    `/v1/universes/${encodeURIComponent(id)}?${query}`,
    3600,
  );
  if (!detail) return null;
  return { ...detail, playlists: visiblePlaylists(detail.playlists ?? []) };
}

export async function loadPlaylist(country: string, id: string) {
  return readJson<AppPlaylist>(
    `/v1/playlists/${encodeURIComponent(id)}?country=${encodeURIComponent(country)}`,
    3600,
  );
}

export async function loadKidVideos(country: string, id: string): Promise<AppVideo[]> {
  const result = await readJson<PlaylistVideosResponse>(
    `/v1/playlists/${encodeURIComponent(id)}/videos?country=${encodeURIComponent(country)}&maxResults=50`,
    900,
  );
  return kidVideos(result?.items ?? []);
}

export function parentTopics(catalog: CatalogTopicsResponse | null) {
  const tree = catalog?.tree ?? [];
  if (tree.length > 0) return tree.filter((topic) => topic.isParent !== false);
  return (catalog?.items ?? []).filter((topic) => !topic.parentSlug);
}
