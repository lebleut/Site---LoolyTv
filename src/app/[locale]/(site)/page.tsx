import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Scene } from "@/components/paper/Scene";
import { Edge } from "@/components/paper/Edge";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { TopicTile } from "@/components/paper/TopicTile";
import { languageAlternates, localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";
import { loadHome, loadTopics, parentTopics, requestCountry } from "@/lib/public-catalog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const url = localizedUrl(locale);
  return {
    title: t("title"),
    description: t("description"),
    alternates: { canonical: url, languages: languageAlternates() },
    openGraph: pageOpenGraph(t("title"), t("description"), url),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const [home, topics] = await Promise.all([loadHome(locale, country), loadTopics(locale)]);
  const picks = home?.recommendations ?? [];
  const rail = [...picks.slice(3), ...(home?.topicRows[0]?.playlists ?? [])].slice(0, 12);
  const tiles = parentTopics(topics).slice(0, 10);

  return (
    <>
      <section className="paper-hero">
        <Scene />
        <div className="paper-hero-copy">
          <h1>{t("heroTitle")}</h1>
          <p>{t("heroLead")}</p>
          <div className="paper-actions">
            <Link className="paper-btn" href="/watch" data-f="" data-first="">
              {t("watchNow")}
            </Link>
            <a className="paper-btn paper" href="#tv">
              {t("onTv")}
            </a>
          </div>
        </div>
        <div className="paper-popup">
          {picks.slice(0, 3).map((playlist, index) => (
            <PublicPlaylistCard
              key={playlist.id}
              playlist={playlist}
              videosLabel={t("videos", { n: playlist.videoCount })}
              first={index === 0}
            />
          ))}
        </div>
      </section>

      <section className="paper-sec ground">
        <div className="paper-wrap">
          {rail.length > 0 ? (
            <section className="paper-rail">
              <h2>{t("forYou")}</h2>
              <div className="paper-track">
                {rail.map((playlist) => (
                  <PublicPlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    videosLabel={t("videos", { n: playlist.videoCount })}
                  />
                ))}
              </div>
            </section>
          ) : (
            <p>{t("catalogUnavailable")}</p>
          )}
          <h2>{t("topicsTitle")}</h2>
          <div className="paper-topics">
            {tiles.map((topic, index) => (
              <TopicTile
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                label={topic.label}
                slug={topic.slug}
                tone={(index % 5) as 0 | 1 | 2 | 3 | 4}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="paper-sec sun" id="tv">
        <Edge kind="scallop" fill="var(--sun)" />
        <div className="paper-wrap">
          <h2>{t("tvTitle")}</h2>
          <ol>
            <li>{t("tv1")}</li>
            <li>{t("tv2")}</li>
            <li>{t("tv3")}</li>
          </ol>
          <p>{t("tvNote")}</p>
        </div>
      </section>

      <section className="paper-sec paper" id="parents">
        <Edge kind="hills" fill="var(--paper)" />
        <div className="paper-wrap">
          <h2>{t("parTitle")}</h2>
          <p>{t("parLead")}</p>
          <p>{t("parA")}</p>
          <p>{t("parB")}</p>
          <p>{t("adsNote")}</p>
        </div>
      </section>

      <section className="paper-sec red" id="waitlist">
        <Edge kind="zigzag" fill="var(--red)" />
        <div className="paper-wrap">
          <h2>{t("appTitle")}</h2>
          <p>{t("appLead")}</p>
          <Link className="paper-btn paper" href="/watch">
            {t("appBtn")}
          </Link>
        </div>
      </section>
    </>
  );
}
