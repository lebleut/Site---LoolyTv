/** Short videos get a shorter countdown so the wait never outlasts the clip. */
export function nextCountdownSeconds(durationSeconds: number): number {
  return durationSeconds > 0 && durationSeconds < 60 ? 3 : 8;
}

/** YouTube can emit "ended" more than once for the same video. */
export function shouldHandleEnded(handledVideoId: string | null, videoId: string): boolean {
  return handledVideoId !== videoId;
}
