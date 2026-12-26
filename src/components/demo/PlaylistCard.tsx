"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { AppPlaylist, CatalogTopicsResponse } from "@/lib/catalog-types";
import { resolvePlaylistTopics } from "@/lib/demo-topic-style";
import { upgradeThumbnail } from "@/lib/demo-thumbnail";
import {
  chosenPlaylistCover,
  playlistCoverFallback,
  resolvePlaylistCover,
} from "@/lib/playlist-cover";
import styles from "./demo.module.css";

type Props = {
  playlist: AppPlaylist;
  meta?: string;
  topicCatalog?: CatalogTopicsResponse | null;
  onOpen: (playlist: AppPlaylist) => void;
};

const CARD_TOPIC_LIMIT = 2;

function PlaylistGlyph() {
  return (
    <svg
      className={styles.cardCoverCountIcon}
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M3.5 6.25A.75.75 0 0 1 4.25 5.5h11.5a.75.75 0 0 1 0 1.5H4.25a.75.75 0 0 1-.75-.75Zm0 4.5A.75.75 0 0 1 4.25 10h11.5a.75.75 0 0 1 0 1.5H4.25a.75.75 0 0 1-.75-.75Zm0 4.5a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75Zm13.1-1.7 4.4 2.7a.75.75 0 0 1 0 1.28l-4.4 2.7A.75.75 0 0 1 15.5 19.6v-5.4a.75.75 0 0 1 1.1-.65Z"
      />
    </svg>
  );
}

export function PlaylistCard({ playlist, meta, topicCatalog = null, onOpen }: Props) {
  const t = useTranslations("demo");
  const mediaRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState(() => chosenPlaylistCover(playlist));
  const videoLabel = t("meta.videos", { count: playlist.videoCount });
  const channelName = (meta ?? playlist.channelTitle)?.trim() || null;
  const channelAvatar = upgradeThumbnail(playlist.channelThumbnail, "hq");
  const ownTopics = resolvePlaylistTopics(playlist.ownTopics, topicCatalog);
  const visibleTopics = ownTopics.slice(0, CARD_TOPIC_LIMIT);
  const extraTopics = ownTopics.length - visibleTopics.length;
  const topicLabel = ownTopics.map((topic) => topic.label).join(", ");
  const ariaLabel = [playlist.title, channelName, videoLabel, topicLabel]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    setThumb(chosenPlaylistCover(playlist));
    const node = mediaRef.current;
    if (!node) return;

    let cancelled = false;
    const load = () => {
      resolvePlaylistCover(playlist)
        .then((next) => {
          if (!cancelled) setThumb(next);
        })
        .catch(() => {
          if (!cancelled) setThumb(playlistCoverFallback(playlist));
        });
    };

    if (typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [playlist.id, playlist.thumbnail, playlist.coverThumbnails]);

  return (
    <button
      type="button"
      className={`${styles.card} ${styles.playlistCard}`}
      onClick={() => onOpen(playlist)}
      aria-label={ariaLabel}
    >
      <div ref={mediaRef} className={styles.cardMedia}>
        <Image
          src={thumb}
          alt=""
          width={640}
          height={360}
          sizes="(max-width: 720px) 72vw, (max-width: 1024px) 32vw, 16rem"
          className={styles.cardMediaImg}
          unoptimized
        />
        <div className={styles.cardCoverScrim} aria-hidden="true" />
        <span className={styles.cardCoverCount} aria-hidden="true">
          <PlaylistGlyph />
          <span>{playlist.videoCount}</span>
        </span>
        {visibleTopics.length > 0 ? (
          <span className={styles.cardCoverTopics} aria-hidden="true">
            {visibleTopics.map((topic) => (
              <span
                key={topic.slug}
                className={styles.cardCoverTopic}
                style={{
                  background: topic.tone.background,
                  color: topic.tone.color,
                }}
              >
                {topic.label}
              </span>
            ))}
            {extraTopics > 0 ? (
              <span className={styles.cardCoverTopicMore}>+{extraTopics}</span>
            ) : null}
          </span>
        ) : null}
        <p className={styles.cardCoverTitle} dir="auto" aria-hidden="true">
          {playlist.title}
        </p>
      </div>
      {channelName ? (
        <div className={`${styles.cardBody} ${styles.playlistCardBody}`}>
          {channelAvatar ? (
            <Image
              src={channelAvatar}
              alt=""
              width={48}
              height={48}
              className={styles.playlistCardAvatar}
              unoptimized
            />
          ) : null}
          <p className={styles.playlistCardChannel} dir="auto">
            {channelName}
          </p>
        </div>
      ) : null}
    </button>
  );
}
