import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CoverImage } from "@/components/paper/CoverImage";
import { ContinueRail } from "@/components/paper/ContinueRail";
import { ExploreMoreCard } from "@/components/paper/ExploreMoreCard";
import { PlayerIcon } from "@/components/paper/PlayerIcon";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { SaveButton } from "@/components/paper/SaveButton";
import { Scene } from "@/components/paper/Scene";
import { ShelfGrid } from "@/components/paper/ShelfGrid";
import { displayTitle } from "@/lib/display-title";
import { guestAge, guestShelfOnly } from "@/lib/guest-cookie";
import { loadHome, loadUniverses, requestCountry } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return { robots: { index: true, follow: true }, title: `${t("watchNow")} · LoolyTv` };
}

export default async function WatchHomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  if (await guestShelfOnly()) {
    return (
      <div className="paper-page">
        <h1>{t("shelf")}</h1>
        <ShelfGrid />
      </div>
    );
  }

  const country = await requestCountry();
  const age = await guestAge();
  const [home, universes] = await Promise.all([loadHome(locale, country, age), loadUniverses(locale, country)]);
  const picks = home?.recommendations ?? [];
  const star = picks[0];
  const starChannel = star?.channelTitle?.trim();
  const starCount = star ? t("videos", { n: star.videoCount }) : "";
  const starMeta = starChannel ? `${starChannel}, ${starCount}` : starCount;

  return (
    <>
      <section className="paper-stage">
        <Scene />
        <div className="paper-stage-copy">
          {star ? (
            <>
              <h1 dir="auto">{displayTitle(star.title)}</h1>
              <p dir="auto">{starMeta}</p>
              <div className="paper-actions" data-row="">
                <Link className="paper-btn" href={`/watch/play/${star.id}`} data-f="" data-first="" data-k="star">
                  <PlayerIcon name="play" />
                  {t("play")}
                </Link>
                <SaveButton
                  item={{
                    id: star.id,
                    title: star.title,
                    thumbnail: star.thumbnail ?? null,
                    videoCount: star.videoCount,
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <h1>{t("watchNow")}</h1>
              <p>{t("catalogUnavailable")}</p>
            </>
          )}
        </div>
        {star ? (
          <Link className="paper-stage-card" href={`/watch/p/${star.id}`} tabIndex={-1} aria-hidden="true">
            <CoverImage src={star.thumbnail || "/brand/logo.png"} width={640} height={360} />
          </Link>
        ) : null}
      </section>
      <div className="paper-rails">
        <ContinueRail />
        <section className="paper-rail">
          <h2>{t("forYou")}</h2>
          <div className="paper-track" data-row="">
            {picks.slice(1, 20).map((playlist) => (
              <PublicPlaylistCard
                key={playlist.id}
                playlist={playlist}
                videosLabel={t("videos", { n: playlist.videoCount })}
              />
            ))}
            <ExploreMoreCard label={t("exploreMore")} />
          </div>
        </section>
        {universes.length > 0 ? (
          <section className="paper-rail">
            <h2>{t("characters")}</h2>
            <div className="paper-track paper-chars" data-row="">
              {universes.slice(0, 20).map((universe) =>
                universe.kind === "universe" ? (
                  <Link key={universe.id} className="paper-char" href={`/characters/${universe.slug}`} data-f="">
                    <CoverImage src={universe.thumbnail || "/brand/logo.png"} width={112} height={112} />
                    <span dir="auto">{universe.name}</span>
                  </Link>
                ) : null,
              )}
            </div>
          </section>
        ) : null}
        {(home?.topicRows ?? []).slice(0, 8).map((row) => (
          <section className="paper-rail" key={row.slug}>
            <header>
              <h2>{row.title || row.slug}</h2>
              <Link className="paper-more" href={`/watch/t/${row.slug}`} data-f="">
                {t("seeAll")}
              </Link>
            </header>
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
