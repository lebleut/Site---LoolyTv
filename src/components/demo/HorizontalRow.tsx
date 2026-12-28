"use client";

import Image from "next/image";
import type { AppPlaylist, CatalogTopicsResponse, ExploreRailItem } from "@/lib/catalog-types";
import { DemoSlider } from "./DemoSlider";
import { PlaylistCard } from "./PlaylistCard";
import styles from "./demo.module.css";

type Props = {
  title: string;
  playlists?: AppPlaylist[];
  items?: ExploreRailItem[];
  actionLabel?: string;
  onAction?: () => void;
  onOpenPlaylist: (playlist: AppPlaylist) => void;
  onOpenVideo?: (video: { id: string; title: string; thumbnail?: string | null }) => void;
  topicCatalog?: CatalogTopicsResponse | null;
};

export function HorizontalRow({
  title,
  playlists = [],
  items,
  actionLabel,
  onAction,
  onOpenPlaylist,
  onOpenVideo,
  topicCatalog = null,
}: Props) {
  const rail: ExploreRailItem[] =
    items && items.length > 0
      ? items
      : playlists.map((playlist) => ({ kind: "playlist" as const, playlist }));
  if (rail.length === 0) return null;

  return (
    <DemoSlider title={title} actionLabel={actionLabel} onAction={onAction}>
      {rail.map((item) => {
        if (item.kind === "playlist") {
          return (
            <li key={`pl-${item.playlist.id}`} className={styles.sliderItem}>
              <PlaylistCard
                playlist={item.playlist}
                topicCatalog={topicCatalog}
                onOpen={onOpenPlaylist}
              />
            </li>
          );
        }
        const thumb = item.thumbnail || "/brand/logo.png";
        const key = `${item.kind}-${item.id}`;
        const body = (
          <>
            <div className={styles.cardMedia}>
              <Image
                src={thumb}
                alt=""
                width={640}
                height={360}
                sizes="(max-width: 720px) 72vw, 16rem"
                className={styles.cardMediaImg}
                unoptimized
                draggable={false}
              />
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardMeta}>
                {item.kind === "universe" ? "Universe" : item.kind === "video" ? "Video" : "Channel"}
              </p>
            </div>
          </>
        );
        if (item.kind === "video") {
          return (
            <li key={key} className={styles.sliderItem}>
              <button
                type="button"
                className={`${styles.card} ${styles.playlistCard}`}
                onClick={() => onOpenVideo?.(item)}
              >
                {body}
              </button>
            </li>
          );
        }
        return (
          <li key={key} className={styles.sliderItem}>
            <article className={`${styles.card} ${styles.playlistCard}`}>{body}</article>
          </li>
        );
      })}
    </DemoSlider>
  );
}
