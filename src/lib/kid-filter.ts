import type { AppPlaylist, AppVideo } from "./catalog-types";

/** Kid space and public catalog: only videos marked Made for Kids, and playable here. */
export function isKidVideo(video: AppVideo): boolean {
  return video.madeForKids === true && video.embedBlocked !== true;
}

export function kidVideos(videos: AppVideo[]): AppVideo[] {
  return videos.filter(isKidVideo);
}

/** A playlist with no remaining kid video must not appear as a card. */
export function playlistHasKidVideo(playlist: AppPlaylist, videos: AppVideo[]): boolean {
  if (videos.length > 0) return kidVideos(videos).length > 0;
  // Older catalog payloads omit the count. Keep a playlist that still has playable videos.
  if (playlist.madeForKidsCount == null) return (playlist.playableCount ?? playlist.videoCount) > 0;
  return playlist.madeForKidsCount > 0 && (playlist.playableCount ?? playlist.videoCount) > 0;
}
