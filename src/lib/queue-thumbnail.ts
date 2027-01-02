const THUMB_WIDTHS = [
  ["mqdefault.jpg", 320],
  ["hqdefault.jpg", 480],
  ["sddefault.jpg", 640],
] as const;

/** Queue covers stay small, so the browser should pick a file near the drawn size. */
export const QUEUE_THUMB_SIZES =
  "(max-height: 500px) and (orientation: landscape) 5.4rem, 7.2rem";

/** Playlist cover beside the title, or full width when the page stacks. */
export const COVER_THUMB_SIZES =
  "(max-width: 900px) and (orientation: portrait) 92vw, (max-height: 500px) and (orientation: landscape) 38vw, 21rem";

/** Episode cards follow the playlist grid column width. */
export const EPISODE_THUMB_SIZES =
  "(max-width: 900px) and (orientation: portrait) 46vw, (max-height: 500px) and (orientation: landscape) 28vw, 14rem";

/** Playlist cards on rails and grids. */
export const CARD_THUMB_SIZES =
  "(max-width: 900px) and (orientation: portrait) 46vw, (max-height: 500px) and (orientation: landscape) 12.5rem, 16.2rem";

export function coverThumbnail(thumbnail?: string | null) {
  const source = thumbnail?.trim() || "/brand/logo.png";
  const ytimg = source.match(/^(https?:\/\/i\.ytimg\.com\/vi(?:_webp)?\/[\w-]+)\//i);
  if (!ytimg) {
    return { src: source, srcSet: undefined as string | undefined };
  }
  return {
    src: `${ytimg[1]}/hqdefault.jpg`,
    srcSet: THUMB_WIDTHS.map(([file, width]) => `${ytimg[1]}/${file} ${width}w`).join(", "),
  };
}

export function queueThumbnail(youtubeId: string, thumbnail?: string | null) {
  const id = youtubeId.trim();
  const fallback = id ? `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg` : "";
  const source = thumbnail?.trim() || fallback;
  const ytimg = source.match(/^(https?:\/\/i\.ytimg\.com\/vi(?:_webp)?\/[\w-]+)\//i);
  if (!ytimg) {
    return { src: source || fallback, srcSet: undefined as string | undefined };
  }
  return {
    src: `${ytimg[1]}/hqdefault.jpg`,
    srcSet: THUMB_WIDTHS.map(([file, width]) => `${ytimg[1]}/${file} ${width}w`).join(", "),
  };
}
