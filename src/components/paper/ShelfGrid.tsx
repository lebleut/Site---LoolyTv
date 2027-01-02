"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { displayTitle } from "@/lib/display-title";
import { CoverImage } from "./CoverImage";
import { ExploreMoreCard } from "./ExploreMoreCard";
import { PlayerIcon } from "./PlayerIcon";
import { PlaylistThumb } from "./PlaylistThumb";
import { useGuest } from "./GuestProvider";

export function ShelfGrid({ showTitle = false }: { showTitle?: boolean }) {
  const t = useTranslations("platform");
  const { state, ready } = useGuest();

  if (!ready) return <p className="sr-only">{t("shelf")}</p>;

  if (state.shelf.length === 0) {
    return (
      <>
        {showTitle ? <h1>{t("shelf")}</h1> : null}
        <div className="paper-empty">
          <CoverImage src="/brand/mascot.png" width={220} height={230} />
          <div>
            <h2>{t("shelfEmpty")}</h2>
            <p>{t("shelfEmptyText")}</p>
            {state.shelfOnly ? null : (
              <Link className="paper-btn" href="/watch/explore" data-f="" data-first="">
                {t("findOne")}
              </Link>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="paper-page-h">
        {showTitle ? <h1>{t("shelf")}</h1> : null}
        <Link className="paper-btn" href={`/watch/play/${state.shelf[0]?.id}`} data-f="" data-first="">
          <PlayerIcon name="play" />
          {t("shelfPlay")}
        </Link>
        <p>{t("shelfCount", { n: state.shelf.length })}</p>
      </header>
      <div className="paper-grid" data-row="">
        {state.shelf.map((playlist) => (
          <Link key={playlist.id} className="paper-card paper-card-show" href={`/watch/p/${playlist.id}`} data-f="">
            <PlaylistThumb src={playlist.thumbnail} title={displayTitle(playlist.title)} />
            <span className="paper-card-meta">{t("videos", { n: playlist.videoCount })}</span>
          </Link>
        ))}
        {state.shelfOnly ? null : <ExploreMoreCard label={t("exploreMore")} />}
      </div>
    </>
  );
}
