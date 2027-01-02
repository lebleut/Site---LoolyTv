"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PlayerIcon } from "./PlayerIcon";
import { useGuest } from "./GuestProvider";

export function PlaylistPlayButton({
  playlistId,
  videoIds,
}: {
  playlistId: string;
  videoIds: string[];
}) {
  const t = useTranslations("platform");
  const { state, ready } = useGuest();
  const resume = ready ? state.resume.find((item) => item.playlistId === playlistId) : undefined;
  const found = resume ? videoIds.indexOf(resume.videoId) : -1;
  const index = found >= 0 ? found : 0;
  const label = found >= 0 ? t("resume") : t("play");

  return (
    <Link
      className="paper-btn"
      href={`/watch/play/${playlistId}?i=${index}`}
      data-f=""
      data-first=""
      data-k="play"
    >
      <PlayerIcon name="play" />
      {label}
    </Link>
  );
}
