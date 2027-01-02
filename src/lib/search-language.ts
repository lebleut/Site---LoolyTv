import type { AppPlaylist } from "./catalog-types";

const SEARCH_LANGS = ["en", "fr", "ar", "es"] as const;

function searchLang(locale: string): string {
  return locale === "ar" || locale === "fr" || locale === "es" || locale === "en" ? locale : "en";
}

/** All catalog languages, with the interface language first so ranking prefers it. */
export function searchFavoriteLanguages(locale: string): string {
  const pref = searchLang(locale);
  return [pref, ...SEARCH_LANGS.filter((lang) => lang !== pref)].join(",");
}

function languageRank(language: string | null | undefined, locale: string): number {
  const tag = language?.trim().toLowerCase().slice(0, 2) ?? "";
  if (tag === searchLang(locale)) return 0;
  if (!tag) return 1;
  return 2;
}

/** Keep interface-language playlists first, then universal ones, then the rest. */
export function rankPlaylistsByLocale(items: AppPlaylist[], locale: string): AppPlaylist[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (left, right) =>
        languageRank(left.item.language, locale) - languageRank(right.item.language, locale) ||
        left.index - right.index,
    )
    .map((entry) => entry.item);
}
