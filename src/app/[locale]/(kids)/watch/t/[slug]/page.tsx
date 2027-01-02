import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AgeFilter } from "@/components/paper/AgeFilter";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { TopicFilterRow } from "@/components/paper/TopicFilterRow";
import { TopicScene } from "@/components/paper/TopicScene";
import { guestAge } from "@/lib/guest-cookie";
import { loadTopics, requestCountry, searchPlaylists } from "@/lib/public-catalog";
import { topicFamily } from "@/lib/topic-filters";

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
  const age = await guestAge();
  const family = topicFamily(topics, slug);
  const catalog = await searchPlaylists(locale, country, { topic: slug, age, pageSize: 24 });

  return (
    <div className="paper-topic-page" data-topic={slug}>
      <section className="paper-topic-hero">
        <TopicScene slug={family?.parent.slug ?? slug} />
        <div className="paper-topic-hero-copy">
          <h1>{label}</h1>
          <AgeFilter />
        </div>
      </section>
      <div className="paper-page">
        {family ? (
          <TopicFilterRow
            chips={family.chips}
            current={slug}
            allLabel={t("topicAll")}
            label={t("topic")}
          />
        ) : null}
        {catalog.items.length === 0 ? (
          <p>
            {t("catalogUnavailable")}{" "}
            <a className="paper-btn small" href="">
              {t("retry")}
            </a>
          </p>
        ) : (
          <div className="paper-grid" data-row="">
            {catalog.items.map((playlist, index) => (
              <PublicPlaylistCard
                key={playlist.id}
                playlist={playlist}
                videosLabel={t("videos", { n: playlist.videoCount })}
                first={index === 0}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
