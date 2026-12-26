import type { AgeBand } from "./catalog-types";
import type { AppLocale } from "@/i18n/routing";

const LOCALE_COUNTRY: Record<AppLocale, string> = {
  en: "US",
  fr: "FR",
  ar: "SA",
  es: "ES",
};

export function demoCountryForLocale(locale: string): string {
  return LOCALE_COUNTRY[locale as AppLocale] ?? "US";
}

export function demoLangForLocale(locale: string): string {
  return locale === "ar" || locale === "fr" || locale === "es" || locale === "en"
    ? locale
    : "en";
}

export const DEMO_AGE_BANDS: AgeBand[] = ["AGE_2_4", "AGE_5_8", "AGE_9_12"];

/** Empty string = all ages (no ageBand / ageBands filter). */
export const DEFAULT_DEMO_AGE_BAND = "";

export const DEMO_CONTENT_LANGS = ["en", "fr", "ar", "es"] as const;
export type DemoContentLang = (typeof DEMO_CONTENT_LANGS)[number];

/** URL value for the catalog language filter when every language is allowed. */
export const ALL_DEMO_CONTENT_LANG = "all";

/** Empty string = all languages (no single-language hard filter). */
export const ALL_DEMO_CONTENT_LANGS = "";

export function isDemoAgeBand(value: string): value is AgeBand {
  return (DEMO_AGE_BANDS as readonly string[]).includes(value);
}

export function isDemoContentLang(value: string): value is DemoContentLang {
  return (DEMO_CONTENT_LANGS as readonly string[]).includes(value);
}

/** Missing URL param defaults to the site language. `all` means every language. */
export function demoContentLangFromParam(
  raw: string | null | undefined,
  locale: string,
): string {
  if (raw === ALL_DEMO_CONTENT_LANG) return ALL_DEMO_CONTENT_LANGS;
  if (raw && isDemoContentLang(raw)) return raw;
  return demoLangForLocale(locale);
}

/** CSV sent as `favoriteLanguages` for the selected catalog language filter. */
export function demoFavoriteLanguagesQuery(contentLang: string): string {
  return contentLang || DEMO_CONTENT_LANGS.join(",");
}
