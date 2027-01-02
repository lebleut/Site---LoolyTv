import { getTranslations, setRequestLocale } from "next-intl/server";
import { AgeFilter } from "@/components/paper/AgeFilter";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { TopicTile } from "@/components/paper/TopicTile";
import { guestAge } from "@/lib/guest-cookie";
import { loadHome, loadTopics, parentTopics, requestCountry } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return { robots: { index: false, follow: true }, title: `${t("explore")} · LoolyTv` };
}

export default async function ExplorePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const age = await guestAge();
  const [home, topics] = await Promise.all([loadHome(locale, country, age), loadTopics(locale)]);
  const tiles = parentTopics(topics);

  return (
    <>
      <div className="paper-page">
        <h1>{t("explore")}</h1>
        <AgeFilter />
        <div className="paper-topics">
          {tiles.map((topic, index) => (
            <TopicTile
              key={topic.slug}
              href={`/watch/t/${topic.slug}`}
              label={topic.label}
              slug={topic.slug}
              tone={(index % 5) as 0 | 1 | 2 | 3 | 4}
              focusKey={`topic-${topic.slug}`}
            />
          ))}
        </div>
      </div>
      {!home ? (
        <p className="paper-page">
          {t("catalogUnavailable")}{" "}
          <a className="paper-btn small" href="">
            {t("retry")}
          </a>
        </p>
      ) : null}
      <div className="paper-rails">
        {(home?.topicRows ?? []).map((row) => (
          <section className="paper-rail" key={row.slug}>
            <h2>{row.title || row.slug}</h2>
            <div className="paper-track" data-row="">
              {row.playlists.slice(0, 20).map((playlist) => (
                <PublicPlaylistCard
                  key={playlist.id}
                  playlist={playlist}
                  videosLabel={t("videos", { n: playlist.videoCount })}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
