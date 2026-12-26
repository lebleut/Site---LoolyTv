"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { AppPlaylist } from "@/lib/catalog-types";
import {
  chosenPlaylistCover,
  playlistCoverFallback,
  resolvePlaylistCover,
} from "@/lib/playlist-cover";
import styles from "./demo.module.css";

type Props = {
  playlist: AppPlaylist;
  meta?: string;
  onOpen: (playlist: AppPlaylist) => void;
};

export function PlaylistCard({ playlist, meta, onOpen }: Props) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState(() => chosenPlaylistCover(playlist));
  const subtitle =
    meta ??
    [playlist.channelTitle, `${playlist.videoCount} videos`].filter(Boolean).join(" · ");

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
      aria-label={playlist.title}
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
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{playlist.title}</h3>
        <p className={styles.cardMeta}>{subtitle}</p>
      </div>
    </button>
  );
}
