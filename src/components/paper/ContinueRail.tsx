"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { displayTitle } from "@/lib/display-title";
import { PlaylistThumb } from "./PlaylistThumb";
import { useGuest } from "./GuestProvider";

export function ContinueRail() {
  const t = useTranslations("platform");
  const { state, ready } = useGuest();
  if (!ready || state.resume.length === 0) return null;

  return (
    <section className="paper-rail">
      <h2>{t("continueWatching")}</h2>
      <div className="paper-track" data-row="">
        {state.resume.map((item) => (
          <Link key={item.playlistId} className="paper-card paper-card-show" href={`/watch/play/${item.playlistId}`} data-f="">
            <PlaylistThumb src={item.thumbnail} title={displayTitle(item.title)} />
            <span className="paper-card-meta">{t("resume")}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
