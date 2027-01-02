import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";
import { characterIntroduction, passesIndexThreshold } from "@/lib/page-copy";
import { loadUniverse, loadUniverses, requestCountry } from "@/lib/public-catalog";
import { routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

async function findUniverse(locale: string, country: string, slug: string) {
  const universes = await loadUniverses(locale, country);
  return universes.find((item) => item.kind === "universe" && item.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const country = await requestCountry();
  const universe = await findUniverse(locale, country, slug);
  if (!universe || universe.kind !== "universe") return { robots: { index: false, follow: true } };
  const detail = await loadUniverse(locale, country, universe.id);
  const intro = characterIntroduction(locale, universe.name);
  const index = passesIndexThreshold(detail?.playlists.length ?? 0, universe.name, slug, intro);
  const languages: Record<string, string> = {};
  for (const other of routing.locales) {
    const otherUniverse = await findUniverse(other, country, slug);
    if (!otherUniverse || otherUniverse.kind !== "universe") continue;
    const otherDetail = await loadUniverse(other, country, otherUniverse.id);
    const otherIntro = characterIntroduction(other, otherUniverse.name);
    if (passesIndexThreshold(otherDetail?.playlists.length ?? 0, otherUniverse.name, slug, otherIntro)) {
      languages[other] = localizedUrl(other, `/characters/${slug}`);
    }
  }
  const title = `${universe.name} | LoolyTv`;
  const url = localizedUrl(locale, `/characters/${slug}`);
  return {
    title,
    description: intro.join(" "),
    robots: { index, follow: true },
    alternates: { canonical: url, languages },
    openGraph: pageOpenGraph(title, intro.join(" "), url),
  };
}

export default async function CharacterPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const country = await requestCountry();
  const universe = await findUniverse(locale, country, slug);
  if (!universe || universe.kind !== "universe") notFound();
  const detail = await loadUniverse(locale, country, universe.id);
  if (!detail) notFound();
  const t = await getTranslations("platform");
  const intro = characterIntroduction(locale, universe.name);

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{universe.name}</h1>
        <p>{intro[0]}</p>
        <p>{intro[1]}</p>
        <div className="paper-grid">
          {detail.playlists.map((playlist) => (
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
                  { "@type": "ListItem", position: 2, name: universe.name, item: localizedUrl(locale, `/characters/${slug}`) },
                ],
              },
              {
                "@type": "ItemList",
                itemListElement: detail.playlists.map((playlist, index) => ({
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
