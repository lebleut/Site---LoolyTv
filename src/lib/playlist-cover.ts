import type { AppPlaylist, AppVideo, PlaylistVideosResponse } from "./catalog-types";
import { fetchDemoPlaylistVideos } from "./demo-api";

const COVER_FETCH_LIMIT = 16;
const MAX_CONCURRENT = 4;
const FALLBACK_COVER = "/brand/logo.png";

const poolCache = new Map<string, string[]>();
const chosenCache = new Map<string, string>();
const inflight = new Map<string, Promise<string[]>>();

let activeFetches = 0;
const waiters: Array<() => void> = [];

function youtubeVideoId(url: string): string | null {
  const match = url.match(/\/vi(?:_webp)?\/([\w-]+)\//i);
  return match?.[1] ?? null;
}

function uniqueUrls(urls: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const url of urls) {
    const value = url?.trim();
    if (!value) continue;
    const key = youtubeVideoId(value) ?? value;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

function pickRandom(urls: string[]): string | null {
  if (urls.length === 0) return null;
  return urls[Math.floor(Math.random() * urls.length)] ?? null;
}

async function withFetchSlot<T>(work: () => Promise<T>): Promise<T> {
  if (activeFetches >= MAX_CONCURRENT) {
    await new Promise<void>((resolve) => waiters.push(resolve));
  }
  activeFetches += 1;
  try {
    return await work();
  } finally {
    activeFetches -= 1;
    waiters.shift()?.();
  }
}

export function playlistCoverFallback(playlist: AppPlaylist): string {
  return playlist.thumbnail?.trim() || FALLBACK_COVER;
}

export function playlistCoverPool(playlist: AppPlaylist, videoThumbs: string[] = []): string[] {
  return uniqueUrls([
    ...(playlist.coverThumbnails ?? []),
    ...videoThumbs,
    playlist.thumbnail,
  ]);
}

export function chosenPlaylistCover(playlist: AppPlaylist): string {
  return chosenCache.get(playlist.id) ?? playlistCoverFallback(playlist);
}

export async function resolvePlaylistCover(playlist: AppPlaylist): Promise<string> {
  const cached = chosenCache.get(playlist.id);
  if (cached) return cached;

  const fromPayload = playlistCoverPool(playlist);
  if ((playlist.coverThumbnails?.length ?? 0) > 1) {
    const chosen = pickRandom(fromPayload) ?? playlistCoverFallback(playlist);
    chosenCache.set(playlist.id, chosen);
    return chosen;
  }

  let pool = poolCache.get(playlist.id);
  if (!pool) {
    let pending = inflight.get(playlist.id);
    if (!pending) {
      pending = withFetchSlot(async () => {
        const data = (await fetchDemoPlaylistVideos(
          playlist.id,
          `maxResults=${COVER_FETCH_LIMIT}`,
        )) as PlaylistVideosResponse;
        const thumbs = (data.items ?? [])
          .map((video: AppVideo) => video.thumbnail)
          .filter((url): url is string => Boolean(url?.trim()));
        const next = playlistCoverPool(playlist, thumbs);
        poolCache.set(playlist.id, next);
        return next;
      }).finally(() => {
        inflight.delete(playlist.id);
      });
      inflight.set(playlist.id, pending);
    }
    pool = await pending;
  }

  const chosen = pickRandom(pool) ?? playlistCoverFallback(playlist);
  chosenCache.set(playlist.id, chosen);
  return chosen;
}
