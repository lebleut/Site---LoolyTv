"use client";

import { useCallback, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LastRowLoader } from "./LastRowLoader";
import { PublicPlaylistCard } from "./PublicPlaylistCard";
import type { AppPlaylist } from "@/lib/catalog-types";
import { playlistHasKidVideo } from "@/lib/kid-filter";

const PAGE_SIZE = 24;

export function TopicCatalog({
  initial,
  total,
  topic,
  country,
  age,
}: {
  initial: AppPlaylist[];
  total: number;
  topic: string;
  country: string;
  age: string;
}) {
  const t = useTranslations("platform");
  const locale = useLocale();
  const [hits, setHits] = useState(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(total > PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const seen = useRef(new Set(initial.map((playlist) => playlist.id)));

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError(false);
    try {
      const nextPage = page + 1;
      const params = new URLSearchParams({
        topic,
        country,
        lang: locale,
        prefLang: locale,
        favoriteLanguages: locale,
        page: String(nextPage),
        pageSize: String(PAGE_SIZE),
        sort: "views",
      });
      if (age) params.set("ageBands", age);
      const response = await fetch(`/api/demo/search?${params.toString()}`);
      if (!response.ok) throw new Error("topic");
      const body = (await response.json()) as { items?: AppPlaylist[]; total?: number };
      const added = (body.items ?? []).filter((playlist) => {
        if (!playlistHasKidVideo(playlist, []) || seen.current.has(playlist.id)) return false;
        seen.current.add(playlist.id);
        return true;
      });
      if (added.length > 0) setHits((current) => [...current, ...added]);
      setPage(nextPage);
      setHasMore((body.total ?? total) > nextPage * PAGE_SIZE && (body.items?.length ?? 0) > 0);
    } catch {
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  }, [age, country, hasMore, loadingMore, locale, page, topic, total]);

  return (
    <>
      <div className="paper-grid" data-row="">
        {hits.map((playlist, index) => (
          <PublicPlaylistCard
            key={playlist.id}
            playlist={playlist}
            videosLabel={t("videos", { n: playlist.videoCount })}
            first={index === 0}
          />
        ))}
        <LastRowLoader
          enabled={hasMore && !error}
          loading={loadingMore}
          label={t("loadingMore")}
          onVisible={() => {
            void loadMore();
          }}
        />
      </div>
      {error ? (
        <p className="paper-none">
          {t("offline")}{" "}
          <button className="paper-btn small" type="button" data-f="" onClick={() => void loadMore()}>
            {t("retry")}
          </button>
        </p>
      ) : null}
    </>
  );
}
