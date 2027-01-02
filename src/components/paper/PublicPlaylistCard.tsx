import { displayTitle } from "@/lib/display-title";
import type { AppPlaylist } from "@/lib/catalog-types";
import { Link } from "@/i18n/navigation";
import { CoverImage } from "./CoverImage";

export function PublicPlaylistCard({
  playlist,
  videosLabel,
  first = false,
}: {
  playlist: AppPlaylist;
  videosLabel: string;
  first?: boolean;
}) {
  const cover = playlist.thumbnail?.trim() || "/brand/logo.png";
  return (
    <Link
      className="paper-card"
      href={`/watch/p/${playlist.id}`}
      data-f=""
      data-first={first ? "" : undefined}
    >
      <span className="paper-thumb">
        <CoverImage src={cover} width={320} height={180} />
      </span>
      <span className="paper-card-title" dir="auto">
        {displayTitle(playlist.title)}
      </span>
      <span className="paper-card-meta">{videosLabel}</span>
    </Link>
  );
}
