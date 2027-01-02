"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
  const [keyboard, setKeyboard] = useState<SearchKeyboard>(() => defaultSearchKeyboard(locale));
  const letters = searchKeyboardLetters(keyboard);
  const nextKeyboard = nextSearchKeyboard(keyboard);
  const timer = useRef<number | null>(null);
  const requestId = useRef(0);

  const run = async (next: string) => {
    const id = ++requestId.current;
    setError(false);
    if (!next.trim()) {
      setHits(initial);
      setBusy(false);
      return;
    }
    setBusy(true);
    const params = new URLSearchParams({
      q: next.trim(),
      country,
      prefLang: locale,
      favoriteLanguages: searchFavoriteLanguages(locale),
      pageSize: "24",
    });
    if (age) params.set("ageBands", age);
    try {
      const response = await fetch(`/api/demo/search?${params.toString()}`);
      if (!response.ok) throw new Error("search");
      const body = (await response.json()) as { items?: AppPlaylist[] };
      if (id !== requestId.current) return;
      setHits(
        rankPlaylistsByLocale(
          (body.items ?? []).filter((playlist) => playlistHasKidVideo(playlist, [])),
          locale,
        ),
      );
    } catch {
      if (id !== requestId.current) return;
      setError(true);
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  };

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
        ) : (
          hits.map((playlist) => (
            <PublicPlaylistCard
              key={playlist.id}
              playlist={playlist}
              videosLabel={t("videos", { n: playlist.videoCount })}
            />
          ))
        )}
      </div>
    </div>
  );
}
