import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";
import { passesIndexThreshold, topicIntroduction } from "@/lib/page-copy";
import { loadCatalogPlaylists, loadTopics, requestCountry } from "@/lib/public-catalog";
import { routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function topicLabel(locale: string, slug: string) {
  const topics = await loadTopics(locale);
  return topics?.items.find((topic) => topic.slug === slug)?.label ?? null;
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const label = await topicLabel(locale, slug);
  if (!label) return { robots: { index: false, follow: true } };
  const country = await requestCountry();
  const catalog = await loadCatalogPlaylists(locale, country, { topic: slug });
  const intro = topicIntroduction(locale, slug, label);
  const index = passesIndexThreshold(catalog.items.length, label, slug, intro);
  const languages: Record<string, string> = {};
  for (const other of routing.locales) {
    const otherLabel = (await topicLabel(other, slug)) ?? label;
    const otherCatalog = await loadCatalogPlaylists(other, country, { topic: slug });
    const otherIntro = topicIntroduction(other, slug, otherLabel);
    if (passesIndexThreshold(otherCatalog.items.length, otherLabel, slug, otherIntro)) {
      languages[other] = localizedUrl(other, `/topics/${slug}`);
    }
  }
  const t = await getTranslations({ locale, namespace: "platform" });
  const title = t("topicTitle", { label });
  const url = localizedUrl(locale, `/topics/${slug}`);
  return {
    title,
    description: intro.join(" "),
    robots: { index, follow: true },
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: pageOpenGraph(title, intro.join(" "), url),
  };
}

export default async function TopicPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const label = await topicLabel(locale, slug);
  if (!label) notFound();
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const catalog = await loadCatalogPlaylists(locale, country, { topic: slug });
  const intro = topicIntroduction(locale, slug, label);

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{label}</h1>
        <p>{intro[0]}</p>
        <p>{intro[1]}</p>
        <div className="paper-grid">
          {catalog.items.map((playlist) => (
            <PublicPlaylistCard
              key={playlist.id}
              playlist={playlist}
              videosLabel={t("videos", { n: playlist.videoCount })}
            />
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "LoolyTv", item: localizedUrl(locale) },
                  { "@type": "ListItem", position: 2, name: t("catalog"), item: localizedUrl(locale, "/demo") },
                  { "@type": "ListItem", position: 3, name: label, item: localizedUrl(locale, `/topics/${slug}`) },
                ],
              },
              {
                "@type": "ItemList",
                itemListElement: catalog.items.map((playlist, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: playlist.title,
                  url: localizedUrl(locale, `/watch/p/${playlist.id}`),
                })),
              },
            ],
          }),
        }}
      />
    </section>
  );
}
