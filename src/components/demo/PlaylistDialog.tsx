"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppPlaylist, AppVideo, CatalogTopicsResponse } from "@/lib/catalog-types";
import {
  DemoApiError,
  fetchDemoPlaylist,
  fetchDemoPlaylistVideos,
  fetchDemoTopics,
} from "@/lib/demo-api";
import { displayTitle } from "@/lib/display-title";
import { demoLangForLocale } from "@/lib/demo-locale";
import { topicIconForSlug } from "@/lib/demo-topic-icons";
import { resolvePlaylistTopics } from "@/lib/demo-topic-style";
import { formatDuration } from "@/lib/demo-format";
import { trackEvent } from "@/lib/analytics";
import { PreviewPlayer } from "./PreviewPlayer";
import { PlaylistDialogSkeleton } from "./PlaylistDialogSkeleton";
import styles from "./demo.module.css";

type Props = {
  playlistId: string;
  country: string;
  onClose: () => void;
};

const WEB_PREVIEW_VIDEO_LIMIT = 10;

function topicBrowseHref(
  pathname: string,
  searchParams: { toString(): string },
  slug: string,
): string {
  const params = new URLSearchParams(searchParams.toString());
  params.delete("playlist");
  params.delete("q");
  params.delete("page");
  params.set("topic", slug);
  return `${pathname}?${params.toString()}`;
}

function isPlayableVideo(video: AppVideo): boolean {
  return !video.embedBlocked;
}

export function PlaylistDialog({ playlistId, country, onClose }: Props) {
  const t = useTranslations("demo");
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const dialogHeadRef = useRef<HTMLDivElement>(null);
  const playerAnchorRef = useRef<HTMLDivElement>(null);
  const [playlist, setPlaylist] = useState<AppPlaylist | null>(null);
  const [topicCatalog, setTopicCatalog] = useState<CatalogTopicsResponse | null>(null);
  const [videos, setVideos] = useState<AppVideo[]>([]);
  const [activeVideo, setActiveVideo] = useState<AppVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const viewport = window.visualViewport;
    if (!overlay || !viewport) return;

    // Chrome Android can lay out a fixed overlay against the large viewport,
    // which clips the top of the dialog while the browser bar is visible.
    const syncOverlayToVisualViewport = () => {
      overlay.style.top = `${viewport.offsetTop}px`;
      overlay.style.height = `${viewport.height}px`;
    };

    syncOverlayToVisualViewport();
    viewport.addEventListener("resize", syncOverlayToVisualViewport);
    viewport.addEventListener("scroll", syncOverlayToVisualViewport);
    return () => {
      viewport.removeEventListener("resize", syncOverlayToVisualViewport);
      viewport.removeEventListener("scroll", syncOverlayToVisualViewport);
    };
  }, []);

  useEffect(() => {
    closeRef.current?.focus();

    const controller = new AbortController();

    async function load() {
      if (!country) return;
      setLoading(true);
      setError(null);

      try {
        const query = new URLSearchParams(country === "ZZ" ? {} : { country }).toString();
        const [playlistData, videosData, topicsData] = await Promise.all([
          fetchDemoPlaylist(playlistId, query, { signal: controller.signal }),
          fetchDemoPlaylistVideos(playlistId, `${query}&maxResults=${WEB_PREVIEW_VIDEO_LIMIT}`, {
            signal: controller.signal,
          }),
          fetchDemoTopics(`lang=${demoLangForLocale(locale)}`, {
            signal: controller.signal,
          }).catch((err) => {
            if (controller.signal.aborted) throw err;
            return null;
          }),
        ]);

        setPlaylist(playlistData as AppPlaylist);
        setTopicCatalog((topicsData as CatalogTopicsResponse | null) ?? null);
        const playable = (videosData as { items: AppVideo[] }).items.filter(isPlayableVideo);
        setVideos(playable);
        setActiveVideo(null);
        trackEvent("demo_playlist_open", { playlist_id: playlistId });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DemoApiError && err.status === 429) {
          setError(t("errors.rateLimit"));
        } else {
          setError(t("errors.loadPlaylist"));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [country, locale, playlistId, t]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const node = dialogRef.current;
    if (!node) return;

    const focusables = node.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || focusables.length === 0) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    node.addEventListener("keydown", trapFocus);
    return () => node.removeEventListener("keydown", trapFocus);
  }, [loading, videos.length, activeVideo]);

  const meta = playlist
    ? [
        playlist.channelTitle,
        t("meta.videos", { count: playlist.videoCount }),
        playlist.avgDurationSeconds
          ? t("meta.avgDuration", {
              duration: formatDuration(playlist.avgDurationSeconds),
            })
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  const playlistTopics = useMemo(
    () => resolvePlaylistTopics(playlist?.ownTopics, topicCatalog),
    [playlist?.ownTopics, topicCatalog],
  );

  const visibleVideos = videos.slice(0, WEB_PREVIEW_VIDEO_LIMIT);
  const totalVideos = playlist?.videoCount ?? videos.length;
  const hasHiddenVideos = totalVideos > visibleVideos.length;

  const selectVideo = (video: AppVideo) => {
    setActiveVideo(video);
  };

  useEffect(() => {
    if (!activeVideo) return;

    const dialog = dialogRef.current;
    const head = dialogHeadRef.current;
    const anchor = playerAnchorRef.current;
    if (!dialog || !anchor) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scrollPlayerIntoView = () => {
      const headHeight = head?.offsetHeight ?? 0;
      const top =
        anchor.getBoundingClientRect().top -
        dialog.getBoundingClientRect().top +
        dialog.scrollTop -
        headHeight -
        8;

      dialog.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };

    // Wait for the player to mount/layout under the sticky header.
    let innerFrame = 0;
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(scrollPlayerIntoView);
    });

    return () => {
      window.cancelAnimationFrame(outerFrame);
      window.cancelAnimationFrame(innerFrame);
    };
  }, [activeVideo]);

  return (
    <div ref={overlayRef} className={styles.overlay} role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-playlist-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div ref={dialogHeadRef} className={styles.dialogHead}>
          {!loading && playlist?.thumbnail ? (
            <div className={styles.dialogThumb}>
              <Image
                src={playlist.thumbnail}
                alt=""
                width={240}
                height={135}
                unoptimized
              />
            </div>
          ) : null}

          {!loading ? (
            <div className={styles.dialogTitle}>
              <h2 id="demo-playlist-title">{playlist?.title ? displayTitle(playlist.title) : ""}</h2>
              {meta ? <p>{meta}</p> : null}
              {playlistTopics.length > 0 ? (
                <ul className={styles.dialogTopics} aria-label={t("playlistTopics")}>
                  {playlistTopics.map((topic) => (
                    <li key={topic.slug}>
                      <Link
                        href={topicBrowseHref(pathname, searchParams, topic.slug)}
                        className={styles.dialogTopicTag}
                        style={{
                          background: topic.tone.background,
                          color: topic.tone.color,
                        }}
                        aria-label={t("browseTopic", { topic: topic.label })}
                        onClick={() =>
                          trackEvent("demo_filter_apply", {
                            filter: "topic",
                            value: topic.slug,
                          })
                        }
                      >
                        <span aria-hidden="true">
                          {topicIconForSlug(topic.slug, topic.parentSlug)}
                        </span>
                        <span>{topic.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <div className={styles.dialogTitle} aria-hidden="true" />
          )}

          <button
            ref={closeRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t("close")}
          >
            ×
          </button>
        </div>

        {loading ? <PlaylistDialogSkeleton /> : null}
        {error ? <p className={`${styles.status} ${styles.statusError}`}>{error}</p> : null}

        <div ref={playerAnchorRef} className={styles.playerAnchor}>
          {activeVideo ? (
            <PreviewPlayer
              key={activeVideo.youtubeId}
              video={activeVideo}
              playlistId={playlistId}
            />
          ) : null}
        </div>

        {!loading && !error ? (
          <ul className={styles.videoList}>
            {visibleVideos.length === 0 ? (
              <li className={styles.empty}>{t("noVideos")}</li>
            ) : (
              visibleVideos.map((video) => (
                <li key={video.id}>
                  <button
                    type="button"
                    className={styles.videoItem}
                    onClick={() => selectVideo(video)}
                  >
                    <div className={styles.videoThumb}>
                      {video.thumbnail ? (
                        <Image
                          src={video.thumbnail}
                          alt=""
                          width={160}
                          height={90}
                          unoptimized
                        />
                      ) : null}
                    </div>
                    <div className={styles.videoCopy}>
                      <strong>{displayTitle(video.title)}</strong>
                      <span className={styles.videoMeta}>
                        {video.isShort ? (
                          <em className={styles.shortTag}>{t("videoTagShort")}</em>
                        ) : null}
                        {video.madeForKids === false ? (
                          <em className={styles.mfkTag}>{t("videoTagNotMfk")}</em>
                        ) : null}
                        {formatDuration(video.duration)}
                      </span>
                    </div>
                  </button>
                </li>
              ))
            )}
            {hasHiddenVideos ? (
              <li className={styles.previewNote}>
                {t("playlistPreviewLimit", {
                  shown: visibleVideos.length,
                  total: totalVideos,
                })}
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
