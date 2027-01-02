"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { displayTitle } from "@/lib/display-title";
import { CoverImage } from "./CoverImage";
import { useGuest } from "./GuestProvider";

export function ShelfGrid() {
  const t = useTranslations("platform");
  const { state, ready } = useGuest();

  if (!ready) return <p>{t("shelf")}</p>;

  if (state.shelf.length === 0) {
    return (
      <div className="paper-empty">
        <h2>{t("shelfEmpty")}</h2>
        <p>{t("shelfEmptyText")}</p>
        {state.shelfOnly ? null : (
          <Link className="paper-btn" href="/watch/explore" data-f="" data-first="">
            {t("findOne")}
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="paper-page-h">
        <Link className="paper-btn" href={`/watch/play/${state.shelf[0]?.id}`} data-f="" data-first="">
          {t("shelfPlay")}
        </Link>
        <p>{t("shelfCount", { n: state.shelf.length })}</p>
      </div>
      <div className="paper-grid" data-row="">
        {state.shelf.map((playlist) => (
          <Link key={playlist.id} className="paper-card" href={`/watch/p/${playlist.id}`} data-f="">
            <span className="paper-thumb">
              <CoverImage src={playlist.thumbnail || "/brand/logo.png"} width={320} height={180} />
            </span>
            <span className="paper-card-title" dir="auto">
              {displayTitle(playlist.title)}
            </span>
            <span className="paper-card-meta">{t("videos", { n: playlist.videoCount })}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
