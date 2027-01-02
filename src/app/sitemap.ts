import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { localizedUrl } from "@/lib/locale-url";
import { characterIntroduction, passesIndexThreshold, topicIntroduction } from "@/lib/page-copy";
import { loadHome, loadTopics, loadUniverse, loadUniverses } from "@/lib/public-catalog";

/**
 * Stable content dates. A rebuild must not look like a content change.
 * Bump the matching date when that page's public content actually changes.
 */
const PAGE_UPDATED = {
  home: new Date("2027-01-02T00:00:00.000Z"),
  faq: new Date("2027-01-02T00:00:00.000Z"),
  contact: new Date("2026-12-28T00:00:00.000Z"),
  demo: new Date("2027-01-02T00:00:00.000Z"),
  download: new Date("2027-01-02T00:00:00.000Z"),
  legal: new Date("2026-09-09T00:00:00.000Z"),
} as const;

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = routing.locales;

  const localized = locales.flatMap((locale) => [
    { url: localizedUrl(locale), lastModified: PAGE_UPDATED.home, changeFrequency: "weekly" as const, priority: 1 },
    { url: localizedUrl(locale, "/faq"), lastModified: PAGE_UPDATED.faq, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: localizedUrl(locale, "/contact"), lastModified: PAGE_UPDATED.contact, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: localizedUrl(locale, "/demo"), lastModified: PAGE_UPDATED.demo, changeFrequency: "weekly" as const, priority: 0.85 },
    { url: localizedUrl(locale, "/download"), lastModified: PAGE_UPDATED.download, changeFrequency: "monthly" as const, priority: 0.6 },
    { url: localizedUrl(locale, "/watch"), lastModified: PAGE_UPDATED.home, changeFrequency: "weekly" as const, priority: 0.9 },
  ]);

  const generated: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    const [catalog, home, universes] = await Promise.all([
      loadTopics(locale),
      loadHome(locale, "US"),
      loadUniverses(locale, "US"),
    ]);
    const counts = new Map((home?.topicRows ?? []).map((row) => [row.slug, row.playlists.length]));
    for (const topic of catalog?.items ?? []) {
      if (topic.parentSlug) continue;
      const intro = topicIntroduction(locale, topic.slug, topic.label);
      if (!passesIndexThreshold(counts.get(topic.slug) ?? 0, topic.label, topic.slug, intro)) continue;
      generated.push({
        url: localizedUrl(locale, `/topics/${topic.slug}`),
        lastModified: PAGE_UPDATED.demo,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
    for (const universe of universes) {
      if (universe.kind !== "universe") continue;
      const detail = await loadUniverse(locale, "US", universe.id);
      const intro = characterIntroduction(locale, universe.name);
      if (!passesIndexThreshold(detail?.playlists.length ?? 0, universe.name, universe.slug, intro)) continue;
      generated.push({
        url: localizedUrl(locale, `/characters/${universe.slug}`),
        lastModified: PAGE_UPDATED.demo,
        changeFrequency: "weekly",
        priority: 0.65,
      });
    }
  }

  const legal = ["", "/privacy", "/terms", "/data-deletion"].map((path) => ({
    url: `${SITE_URL}/legal${path}`,
    lastModified: PAGE_UPDATED.legal,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...localized, ...generated, ...legal];
}
