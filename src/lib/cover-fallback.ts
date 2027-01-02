/** YouTube returns a 120px placeholder when the requested cover no longer exists. */
export function isMissingCover(image: { naturalWidth: number }, requestedWidth = 320): boolean {
  return requestedWidth >= 320 && image.naturalWidth > 0 && image.naturalWidth <= 120;
}

export function fallbackCoverUrl(videoId: string | undefined): string | null {
  const id = videoId?.trim();
  if (!id) return null;
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`;
}
