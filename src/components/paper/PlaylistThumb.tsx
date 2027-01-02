import { CARD_THUMB_SIZES, coverThumbnail } from "@/lib/queue-thumbnail";
import { CoverImage } from "./CoverImage";
import { PlayerIcon } from "./PlayerIcon";

/** Playlist artwork with a short lower shade for the playlist title. */
export function PlaylistThumb({ src, title }: { src?: string | null; title: string }) {
  const cover = coverThumbnail(src);
  return (
    <span className="paper-thumb paper-thumb-show">
      <CoverImage
        src={cover.src}
        srcSet={cover.srcSet}
        sizes={CARD_THUMB_SIZES}
        width={480}
        height={270}
      />
      <span className="paper-thumb-shade" aria-hidden="true" />
      <span className="paper-thumb-play" aria-hidden="true">
        <PlayerIcon name="play" />
      </span>
      <span className="paper-thumb-copy">
        <span className="paper-card-title" dir="auto">
          {title}
        </span>
      </span>
    </span>
  );
}
