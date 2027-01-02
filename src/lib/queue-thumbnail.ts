const THUMB_WIDTHS = [
  ["mqdefault.jpg", 320],
  ["hqdefault.jpg", 480],
  ["sddefault.jpg", 640],
] as const;

/** Queue covers stay small, so the browser should pick a file near the drawn size. */
export const QUEUE_THUMB_SIZES =
  "(max-height: 500px) and (orientation: landscape) 5.4rem, 7.2rem";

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
