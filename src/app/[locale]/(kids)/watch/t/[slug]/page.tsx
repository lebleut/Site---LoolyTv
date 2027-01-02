import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AgeFilter } from "@/components/paper/AgeFilter";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { guestAge } from "@/lib/guest-cookie";
import { loadCatalogPlaylists, loadTopics, requestCountry } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata() {
  return { robots: { index: false, follow: true } };
}

export default async function WatchTopicPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const topics = await loadTopics(locale);
  const label = topics?.items.find((topic) => topic.slug === slug)?.label;
  if (!label) notFound();
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const catalog = await loadCatalogPlaylists(locale, country, { topic: slug, age: await guestAge() });

  return (
    <div className="paper-page">
      <h1>{label}</h1>
      <AgeFilter />
      {catalog.items.length === 0 ? (
        <p>
          {t("catalogUnavailable")}{" "}
          <a className="paper-btn small" href="">
            {t("retry")}
          </a>
        </p>
      ) : (
        <div className="paper-grid" data-row="">
          {catalog.items.map((playlist) => (
            <PublicPlaylistCard
              key={playlist.id}
              playlist={playlist}
              videosLabel={t("videos", { n: playlist.videoCount })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
