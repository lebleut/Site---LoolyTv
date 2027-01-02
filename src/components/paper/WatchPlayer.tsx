"use client";

import { useEffect, useRef, useState } from "react";
import { displayTitle } from "@/lib/display-title";
import type { AppVideo } from "@/lib/catalog-types";
import { nextCountdownSeconds, shouldHandleEnded } from "@/platform/player/rules";
import { deviceKey } from "@/platform/guest/store";
import { useGuest } from "./GuestProvider";
import { SaveButton } from "./SaveButton";

type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

type YtNamespace = {
  Player: new (
    element: HTMLElement,
    config: {
      videoId: string;
      host: string;
      playerVars: Record<string, number | string>;
      events: {
        onReady: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => YtPlayer;
};

type YoutubeWindow = Window & {
  YT?: YtNamespace;
  onYouTubeIframeAPIReady?: () => void;
};

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;

export function WatchPlayer({
  playlist,
  videos,
  startIndex = 0,
  country,
  labels,
  leaveHref,
  homeHref,
}: {
  playlist: { id: string; title: string; thumbnail: string | null; videoCount: number };
  videos: AppVideo[];
  startIndex?: number;
  country: string;
  labels: {
    play: string;
    pause: string;
    next: string;
    previous: string;
    leave: string;
    playNow: string;
    stopHere: string;
    nextIn: string;
    theEnd: string;
    again: string;
    backHome: string;
    fullscreen: string;
    queue: string;
    seek: string;
    resting: string;
    restingText: string;
    showControls: string;
  };
  leaveHref: string;
  homeHref: string;
}) {
  const guest = useGuest();
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const endedFor = useRef<string | null>(null);
  const errors = useRef(0);
  const idle = useRef<number | null>(null);
  const playingRef = useRef(false);
  const wantPlay = useRef(false);
  const [index, setIndex] = useState(Math.min(Math.max(startIndex, 0), Math.max(videos.length - 1, 0)));
  const [playing, setPlaying] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [between, setBetween] = useState<"next" | "end" | "rest" | null>(null);
  const [count, setCount] = useState(8);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const video = videos[index];
  const nextVideo = videos[index + 1];

  const remember = () => {
    if (!video) return;
    guest.remember({
      playlistId: playlist.id,
      videoId: video.youtubeId,
      positionSeconds: Math.floor(playerRef.current?.getCurrentTime?.() ?? position),
      durationSeconds: Math.floor(playerRef.current?.getDuration?.() ?? duration),
      updatedAt: Date.now(),
      title: playlist.title,
      thumbnail: playlist.thumbnail,
      videoCount: playlist.videoCount,
    });
  };

  const openControls = () => {
    setCinema(false);
    document.documentElement.dataset.cinema = "0";
  };

  const poke = () => {
    openControls();
    if (idle.current) window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      if (playerRef.current && playingRef.current) {
        setCinema(true);
        document.documentElement.dataset.cinema = "1";
      }
    }, 4500);
  };

  const reportSignal = (videoId: string) => {
    void fetch("/api/kids/playback-signal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        videoId,
        playlistId: playlist.id,
        kind: "unavailable",
        country,
        deviceKey: deviceKey(),
      }),
    }).catch(() => undefined);
  };

  useEffect(() => {
    document.documentElement.dataset.cinema = cinema ? "1" : "0";
  }, [cinema]);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      const ytWindow = window as YoutubeWindow;
      if (cancelled || !hostRef.current || !ytWindow.YT || !video || between) return;
      playerRef.current?.destroy();
      endedFor.current = null;
      playerRef.current = new ytWindow.YT.Player(hostRef.current, {
        videoId: video.youtubeId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            setPlaying(false);
            playingRef.current = false;
            setDuration(Math.floor(playerRef.current?.getDuration() ?? video.duration ?? 0));
            const resume = guest.state.resume.find((item) => item.playlistId === playlist.id && item.videoId === video.youtubeId);
            if (resume && resume.positionSeconds > 5) playerRef.current?.seekTo(resume.positionSeconds, true);
            if (wantPlay.current) {
              wantPlay.current = false;
              playerRef.current?.playVideo();
            }
          },
          onStateChange: (event) => {
            if (event.data === PLAYING) {
              setPlaying(true);
              playingRef.current = true;
              errors.current = 0;
              poke();
            }
            if (event.data === PAUSED) {
              setPlaying(false);
              playingRef.current = false;
              remember();
              openControls();
            }
            if (event.data === ENDED && video && shouldHandleEnded(endedFor.current, video.youtubeId)) {
              endedFor.current = video.youtubeId;
              remember();
              playerRef.current?.stopVideo();
              setPlaying(false);
              playingRef.current = false;
              setBetween(nextVideo ? "next" : "end");
              setCount(nextCountdownSeconds(video.duration));
            }
          },
          onError: () => {
            errors.current += 1;
            if (video) reportSignal(video.youtubeId);
            if (errors.current >= 3) {
              setBetween("rest");
              return;
            }
            if (index < videos.length - 1) setIndex((value) => value + 1);
            else setBetween("rest");
          },
        },
      });
    };

    const ytWindow = window as YoutubeWindow;
    if (ytWindow.YT?.Player) start();
    else {
      const previous = ytWindow.onYouTubeIframeAPIReady;
      ytWindow.onYouTubeIframeAPIReady = () => {
        previous?.();
        start();
      };
      if (!document.querySelector("script[src='https://www.youtube.com/iframe_api']")) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      remember();
      playerRef.current?.destroy();
      playerRef.current = null;
    };
    // Player recreation follows the current video and the between-card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.youtubeId, between]);

  useEffect(() => {
    if (between !== "next") return;
    const timer = window.setInterval(() => {
      setCount((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          setBetween(null);
          setIndex((current) => Math.min(current + 1, videos.length - 1));
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [between, videos.length]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      if (!playerRef.current || !playing) return;
      setPosition(Math.floor(playerRef.current.getCurrentTime() || 0));
      setDuration(Math.floor(playerRef.current.getDuration() || 0));
    }, 500);
    const onHide = () => {
      if (document.hidden) {
        playerRef.current?.pauseVideo();
        remember();
      }
    };
    const onPlayPause = () => {
      if (!playerRef.current) {
        wantPlay.current = true;
        return;
      }
      if (playingRef.current) playerRef.current.pauseVideo();
      else playerRef.current.playVideo();
    };
    const onCinema = (event: Event) => {
      const dir = (event as CustomEvent<string>).detail;
      openControls();
      if (dir === "left") playerRef.current?.seekTo(Math.max(0, (playerRef.current.getCurrentTime() || 0) - 10), true);
      if (dir === "right") playerRef.current?.seekTo((playerRef.current.getCurrentTime() || 0) + 10, true);
      if (dir === "enter") onPlayPause();
    };
    const onPointer = () => poke();
    const reclaim = () => {
      window.setTimeout(() => {
        if (document.activeElement instanceof HTMLIFrameElement) {
          document.querySelector<HTMLElement>("[data-first]")?.focus();
        }
      }, 0);
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("looly-play-pause", onPlayPause);
    window.addEventListener("looly-cinema", onCinema);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("blur", reclaim);
    return () => {
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("looly-play-pause", onPlayPause);
      window.removeEventListener("looly-cinema", onCinema);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("blur", reclaim);
    };
  });

  if (!video) return null;

  if (between) {
    return (
      <div className="paper-player-open paper-between">
        {between === "next" && nextVideo ? (
          <>
            <img src={nextVideo.thumbnail || `https://i.ytimg.com/vi/${nextVideo.youtubeId}/mqdefault.jpg`} alt="" />
            <div>
              <h2 aria-live="polite">{labels.nextIn.replace("{n}", String(count))}</h2>
              <p dir="auto">{displayTitle(nextVideo.title)}</p>
              <div className="paper-controls" data-row="">
                <button
                  className="paper-btn"
                  type="button"
                  data-f=""
                  data-first=""
                  onClick={() => {
                    setBetween(null);
                    setIndex((value) => value + 1);
                  }}
                >
                  {labels.playNow}
                </button>
                <a className="paper-btn paper" href={leaveHref} data-f="">
                  {labels.stopHere}
                </a>
              </div>
            </div>
          </>
        ) : between === "end" ? (
          <>
            <h2>{labels.theEnd}</h2>
            <div className="paper-controls" data-row="">
              <a className="paper-btn" href={homeHref} data-f="" data-first="">
                {labels.backHome}
              </a>
              <button
                className="paper-btn paper"
                type="button"
                data-f=""
                onClick={() => {
                  setIndex(0);
                  setBetween(null);
                }}
              >
                {labels.again}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>{labels.resting}</h2>
            <p>{labels.restingText}</p>
            <a className="paper-btn" href={leaveHref} data-f="" data-first="">
              {labels.backHome}
            </a>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`paper-player-open${cinema ? " cinema" : ""}`}>
      <div className="paper-player-stage">
        <div className="paper-player">
          <div ref={hostRef} className="paper-player-slot" />
        </div>
      </div>
      {cinema ? (
        <button className="paper-ledge" type="button" onClick={openControls} aria-label={labels.showControls}>
          <i style={{ width: `${duration ? (position / duration) * 100 : 0}%` }} />
        </button>
      ) : (
        <>
          <div className="paper-player-bar">
            <p dir="auto">{displayTitle(video.title)}</p>
            <label className="paper-seek">
              <span className="sr-only">{labels.seek}</span>
              <input
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                value={Math.min(position, duration || 0)}
                data-f=""
                onChange={(event) => {
                  const next = Number(event.target.value);
                  playerRef.current?.seekTo(next, true);
                  setPosition(next);
                }}
              />
            </label>
            <div className="paper-controls" data-row="">
              <button
                className="paper-btn paper"
                type="button"
                data-f=""
                onClick={() => setIndex((value) => Math.max(0, value - 1))}
                disabled={index === 0}
              >
                {labels.previous}
              </button>
              <button
                className="paper-btn"
                type="button"
                data-f=""
                data-first=""
                onClick={() => {
                  if (!playerRef.current) {
                    wantPlay.current = true;
                    return;
                  }
                  if (playingRef.current) playerRef.current.pauseVideo();
                  else playerRef.current.playVideo();
                }}
              >
                {playing ? labels.pause : labels.play}
              </button>
              <SaveButton
                item={{
                  id: playlist.id,
                  title: playlist.title,
                  thumbnail: playlist.thumbnail,
                  videoCount: playlist.videoCount,
                }}
              />
              <button
                className="paper-btn paper"
                type="button"
                data-f=""
                onClick={() => setIndex((value) => Math.min(value + 1, videos.length - 1))}
                disabled={index >= videos.length - 1}
              >
                {labels.next}
              </button>
              <button
                className="paper-btn ink"
                type="button"
                data-f=""
                onClick={() => {
                  const root = document.documentElement;
                  if (document.fullscreenElement) void document.exitFullscreen();
                  else if (root.requestFullscreen) void root.requestFullscreen();
                  else setCinema(true);
                }}
              >
                {labels.fullscreen}
              </button>
              <a className="paper-btn ink" href={leaveHref} data-f="">
                {labels.leave}
              </a>
            </div>
          </div>
          <aside className="paper-queue">
            <h2>{labels.queue}</h2>
            <div data-row="">
              {videos.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  data-f=""
                  aria-current={itemIndex === index ? "true" : undefined}
                  onClick={() => setIndex(itemIndex)}
                >
                  <span dir="auto">{displayTitle(item.title)}</span>
                </button>
              ))}
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
