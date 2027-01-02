"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { displayTitle } from "@/lib/display-title";
import { CoverImage } from "./CoverImage";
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
          <Link key={item.playlistId} className="paper-card" href={`/watch/play/${item.playlistId}`} data-f="">
            <span className="paper-thumb">
              <CoverImage src={item.thumbnail || "/brand/logo.png"} width={320} height={180} />
            </span>
            <span className="paper-card-title" dir="auto">
              {displayTitle(item.title)}
            </span>
            <span className="paper-card-meta">{t("resume")}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
