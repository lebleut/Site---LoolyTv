"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { LastRowLoader } from "./LastRowLoader";
import { PublicPlaylistCard } from "./PublicPlaylistCard";
import type { AppPlaylist } from "@/lib/catalog-types";
import { playlistHasKidVideo } from "@/lib/kid-filter";
import { rankPlaylistsByLocale, searchFavoriteLanguages } from "@/lib/search-language";
import {
  defaultSearchKeyboard,
  nextSearchKeyboard,
  SEARCH_KEYBOARD_MARK,
  searchKeyboardLetters,
  type SearchKeyboard,
} from "@/lib/search-keyboard";

const PAGE_SIZE = 24;

type SearchPage = {
  items: AppPlaylist[];
  total: number;
};

export function KidsSearch({
  country,
  age,
  initial,
}: {
  country: string;
  age: string;
  initial: AppPlaylist[];
}) {
  const t = useTranslations("platform");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<AppPlaylist[]>(initial);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [keyboard, setKeyboard] = useState<SearchKeyboard>(() => defaultSearchKeyboard(locale));
  const letters = searchKeyboardLetters(keyboard);
  const nextKeyboard = nextSearchKeyboard(keyboard);
  const timer = useRef<number | null>(null);
  const requestId = useRef(0);
  const phase = useRef<"pref" | "all">("pref");
  const page = useRef(1);
  const seen = useRef(new Set<string>());

  const fetchPage = useCallback(async (text: string, nextPhase: "pref" | "all", nextPage: number): Promise<SearchPage> => {
    const params = new URLSearchParams({
      q: text,
      country,
      prefLang: locale,
      page: String(nextPage),
      pageSize: String(PAGE_SIZE),
    });
    if (nextPhase === "pref") {
      params.set("lang", locale);
      params.set("favoriteLanguages", locale);
    } else {
      params.set("favoriteLanguages", searchFavoriteLanguages(locale));
    }
    if (age) params.set("ageBands", age);
    const response = await fetch(`/api/demo/search?${params.toString()}`);
    if (!response.ok) throw new Error("search");
    const body = (await response.json()) as { items?: AppPlaylist[]; total?: number };
    return {
      items: rankPlaylistsByLocale(
        (body.items ?? []).filter((playlist) => playlistHasKidVideo(playlist, [])),
        locale,
      ),
      total: body.total ?? 0,
    };
  }, [age, country, locale]);

  const takeNew = (items: AppPlaylist[]) => {
    const next: AppPlaylist[] = [];
    for (const playlist of items) {
      if (seen.current.has(playlist.id)) continue;
      seen.current.add(playlist.id);
      next.push(playlist);
    }
    return next;
  };

  const run = async (next: string) => {
    const id = ++requestId.current;
    setError(false);
    setLoadingMore(false);
    if (!next.trim()) {
      setHits(initial);
      setHasMore(false);
      setBusy(false);
      return;
    }
    setBusy(true);
    phase.current = "pref";
    page.current = 1;
    seen.current = new Set();
    try {
      const preferred = await fetchPage(next.trim(), "pref", 1);
      if (id !== requestId.current) return;
      let collected = takeNew(preferred.items);
      let more = preferred.total > PAGE_SIZE;
      if (collected.length === 0) {
        phase.current = "all";
        const fallback = await fetchPage(next.trim(), "all", 1);
        if (id !== requestId.current) return;
        collected = takeNew(fallback.items);
        more = fallback.total > PAGE_SIZE;
      } else if (!more) {
        more = true;
      }
      setHits(collected);
      setHasMore(more || collected.length > 0);
    } catch {
      if (id !== requestId.current) return;
      setError(true);
      setHasMore(false);
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  };

  const loadMore = useCallback(async () => {
    const text = query.trim();
    if (!text || busy || loadingMore || !hasMore) return;
    const id = requestId.current;
    setLoadingMore(true);
    try {
      let added: AppPlaylist[] = [];
      let more = hasMore;
      for (let attempt = 0; attempt < 4 && added.length === 0 && more; attempt += 1) {
        if (phase.current === "pref") {
          const nextPage = page.current + 1;
          const preferred = await fetchPage(text, "pref", nextPage);
          if (id !== requestId.current) return;
          added = takeNew(preferred.items);
          page.current = nextPage;
          if (preferred.total <= nextPage * PAGE_SIZE || preferred.items.length === 0) {
            phase.current = "all";
            page.current = 0;
          }
          more = true;
        } else {
          const nextPage = page.current + 1;
          const extra = await fetchPage(text, "all", nextPage);
          if (id !== requestId.current) return;
          added = takeNew(extra.items);
          page.current = nextPage;
          more = extra.total > nextPage * PAGE_SIZE && extra.items.length > 0;
        }
      }
      if (added.length > 0) setHits((current) => [...current, ...added]);
      setHasMore(more);
    } catch {
      if (id !== requestId.current) return;
      setError(true);
    } finally {
      if (id === requestId.current) setLoadingMore(false);
    }
  }, [busy, fetchPage, hasMore, loadingMore, query]);

  const search = (next: string) => {
    setQuery(next);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void run(next);
    }, 350);
  };

  useEffect(() => {
    setKeyboard(defaultSearchKeyboard(locale));
  }, [locale]);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const empty = useMemo(
    () => query.trim() && hits.length === 0 && !error && !busy,
    [busy, error, hits.length, query],
  );

  return (
    <div className="paper-search">
      <div className="paper-keys">
        <input
          id="q"
          type="search"
          data-f=""
          value={query}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          autoComplete="off"
          onChange={(event) => search(event.target.value)}
        />
        <div className="paper-kb" data-row="" dir={keyboard === "arabic" ? "rtl" : "ltr"}>
          {letters.map((letter, index) => (
            <button
              key={`${keyboard}-${letter}`}
              type="button"
              data-f=""
              data-first={index === 0 ? "" : undefined}
              onClick={() => search(query + letter)}
            >
              {letter}
            </button>
          ))}
          <button className="w" type="button" data-f="" onClick={() => search(`${query} `)}>
            {t("space")}
          </button>
          <button className="w" type="button" data-f="" onClick={() => search(query.slice(0, -1))}>
            {t("erase")}
          </button>
          <button
            className="w paper-kb-switch"
            type="button"
            data-f=""
            aria-label={t("keyboardSwitch")}
            onClick={() => setKeyboard(nextKeyboard)}
          >
            {SEARCH_KEYBOARD_MARK[nextKeyboard]}
          </button>
        </div>
      </div>
      <div className="paper-grid" data-row="" aria-live="polite">
        {busy ? <p className="paper-none">{t("searching")}</p> : null}
        {error ? (
          <p className="paper-none">
            {t("offline")}{" "}
            <button className="paper-btn small" type="button" data-f="" onClick={() => void run(query)}>
              {t("retry")}
            </button>
          </p>
        ) : empty ? (
          <p className="paper-none">{t("noResults", { q: query })}</p>
        ) : busy ? null : (
          hits.map((playlist) => (
            <PublicPlaylistCard
              key={playlist.id}
              playlist={playlist}
              videosLabel={t("videos", { n: playlist.videoCount })}
            />
          ))
        )}
        {!busy && !error && query.trim() ? (
          <LastRowLoader
            enabled={hasMore}
            loading={loadingMore}
            label={t("loadingMore")}
            onVisible={() => {
              void loadMore();
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
