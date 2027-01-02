import { displayTitle } from "@/lib/display-title";
import type { AppPlaylist } from "@/lib/catalog-types";
import { Link } from "@/i18n/navigation";
import { PlaylistThumb } from "./PlaylistThumb";

export function PublicPlaylistCard({
  playlist,
  videosLabel,
  first = false,
}: {
  playlist: AppPlaylist;
  videosLabel: string;
  first?: boolean;
}) {
  return (
    <Link
      className="paper-card paper-card-show"
      href={`/watch/p/${playlist.id}`}
      data-f=""
      data-first={first ? "" : undefined}
    >
      <PlaylistThumb src={playlist.thumbnail} title={displayTitle(playlist.title)} />
      <span className="paper-card-meta">{videosLabel}</span>
    </Link>
  );
}
