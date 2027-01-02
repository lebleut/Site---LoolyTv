import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { localizedUrl } from "@/lib/locale-url";

/**
 * Stable content dates. A rebuild must not look like a content change.
 * Bump the matching date when that page's public content actually changes.
 */
const PAGE_UPDATED = {
  home: new Date("2026-12-28T00:00:00.000Z"),
  faq: new Date("2026-12-28T00:00:00.000Z"),
  contact: new Date("2026-12-28T00:00:00.000Z"),
  demo: new Date("2026-12-28T00:00:00.000Z"),
  legal: new Date("2026-09-09T00:00:00.000Z"),
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const locales = routing.locales;

  const localized = locales.flatMap((locale) => [
    {
      url: localizedUrl(locale),
      lastModified: PAGE_UPDATED.home,
      changeFrequency: "weekly" as const,
      priority: 1,
    },
    {
      url: localizedUrl(locale, "/faq"),
      lastModified: PAGE_UPDATED.faq,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: localizedUrl(locale, "/contact"),
      lastModified: PAGE_UPDATED.contact,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
    {
      url: localizedUrl(locale, "/demo"),
      lastModified: PAGE_UPDATED.demo,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
  ]);

  const legal = ["", "/privacy", "/terms", "/data-deletion"].map((path) => ({
    url: `${SITE_URL}/legal${path}`,
    lastModified: PAGE_UPDATED.legal,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...localized, ...legal];
}
