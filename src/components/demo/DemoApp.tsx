"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import type {
  AppPlaylist,
  CatalogTopicsResponse,
  ExploreBrowsePage,
  ExploreHomeResponse,
  ExploreUniverseItem,
  PlaylistSearchResponse,
  PlaylistSort,
} from "@/lib/catalog-types";
import {
  DemoApiError,
  fetchDemoHome,
  fetchDemoSearch,
  fetchDemoTopicEntries,
  fetchDemoTopics,
  fetchDemoUniverses,
  fetchDemoCountry,
} from "@/lib/demo-api";
import {
  ALL_DEMO_CONTENT_LANG,
  DEFAULT_DEMO_AGE_BAND,
  DEMO_AGE_BANDS,
  demoContentLangFromParam,
  demoFavoriteLanguagesQuery,
  demoLangForLocale,
  isDemoAgeBand,
  isDemoContentLang,
} from "@/lib/demo-locale";
import { topicIconForSlug, withTopicIcon } from "@/lib/demo-topic-icons";
import { trackEvent } from "@/lib/analytics";
import type { AppLocale } from "@/i18n/routing";
import { Flag } from "@/components/Flags";
import { DemoSlider } from "./DemoSlider";
import { DemoLanguageFilter } from "./DemoLanguageFilter";
import { HorizontalRow } from "./HorizontalRow";
import { PlaylistCard } from "./PlaylistCard";
import { PlaylistDialog } from "./PlaylistDialog";
import { PreviewPlayer } from "./PreviewPlayer";
import { UniverseCard } from "./UniverseCard";
import { DemoCta } from "./DemoCta";
import { DemoIntro } from "./DemoIntro";
import styles from "./demo.module.css";

const SEARCH_DEBOUNCE_MS = 350;
const MIN_SEARCH_LENGTH = 2;
const SEARCH_PAGE_SIZE = 16;

function mergePlaylists(prev: AppPlaylist[], next: AppPlaylist[]): AppPlaylist[] {
  const seen = new Set(prev.map((playlist) => playlist.id));
  const merged = [...prev];
  for (const playlist of next) {
    if (seen.has(playlist.id)) continue;
    seen.add(playlist.id);
    merged.push(playlist);
  }
  return merged;
}

function buildBaseQuery(
  locale: string,
  ageBand: string,
  contentLang: string,
  country: string,
  options?: { forSearch?: boolean },
) {
  const uiLang = demoLangForLocale(locale);
  const params = new URLSearchParams({
    prefLang: uiLang,
    // Content eligibility follows the catalog language filter (site locale by default).
    favoriteLanguages: demoFavoriteLanguagesQuery(contentLang),
    // Part of the URL so the CDN cannot reuse another country's catalog.
    ...(country === "ZZ" ? {} : { country }),
  });

  if (!options?.forSearch) {
    // Browse home uses UI lang for topic labels; Redis layout is ageBand × favorites.
    // Search omits `lang` so it does not intersect favorites (all langs / other UI locale).
    params.set("lang", uiLang);
    params.set("variant", "0");
  }

  if (ageBand) {
    if (options?.forSearch) {
      params.set("ageBands", ageBand);
    } else {
      params.set("ageBand", ageBand);
    }
  }
  return params;
}

export function DemoApp() {
  const t = useTranslations("demo");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [country, setCountry] = useState("");

  const qParam = searchParams.get("q") ?? "";
  const topicParam = searchParams.get("topic") ?? "";
  const ageRaw = searchParams.get("age") ?? DEFAULT_DEMO_AGE_BAND;
  const ageParam = isDemoAgeBand(ageRaw) ? ageRaw : DEFAULT_DEMO_AGE_BAND;
  const languageParam = demoContentLangFromParam(searchParams.get("language"), locale);
  const defaultLanguage = demoLangForLocale(locale);
  const sortParam = (searchParams.get("sort") as PlaylistSort | null) ?? "relevance";
  const pageParam = Math.max(1, Math.floor(Number(searchParams.get("page") ?? "1")) || 1);
  const playlistParam = searchParams.get("playlist") ?? "";
  const [openPlaylistId, setOpenPlaylistId] = useState(playlistParam);

  const [queryInput, setQueryInput] = useState(qParam);
  const [home, setHome] = useState<ExploreHomeResponse | null>(null);
  const [universes, setUniverses] = useState<ExploreUniverseItem[]>([]);
  const [topicEntries, setTopicEntries] = useState<ExploreUniverseItem[]>([]);
  const [topics, setTopics] = useState<CatalogTopicsResponse | null>(null);
  const [searchResults, setSearchResults] = useState<AppPlaylist[]>([]);
  const [hasMoreResults, setHasMoreResults] = useState(false);
  const [searchRetry, setSearchRetry] = useState(0);
  const [loadingHome, setLoadingHome] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultsAnnouncement, setResultsAnnouncement] = useState("");
  const [previewVideo, setPreviewVideo] = useState<{
    id: string;
    title: string;
    thumbnail?: string | null;
  } | null>(null);

  const searchAbortRef = useRef<AbortController | null>(null);
  const loadedSearchRef = useRef<{ key: string; page: number } | null>(null);
  const loadMorePendingRef = useRef(false);
  const debounceRef = useRef<number | null>(null);
  const openedRef = useRef(false);
  const playlistPushedRef = useRef(false);

  const isSearching =
    qParam.trim().length >= MIN_SEARCH_LENGTH || topicParam.trim().length > 0;
  const parentTopics = useMemo(
    () => (topics?.tree ?? []).filter((topic) => topic.isParent !== false),
    [topics],
  );
  const selectedParentTopic = useMemo(() => {
    if (!topicParam) return null;
    return (
      parentTopics.find(
        (topic) =>
          topic.slug === topicParam ||
          topic.children?.some((child) => child.slug === topicParam),
      ) ?? null
    );
  }, [parentTopics, topicParam]);
  const childTopics = selectedParentTopic?.children ?? [];
  const selectedChildTopic = useMemo(() => {
    if (!topicParam || !selectedParentTopic) return null;
    if (selectedParentTopic.slug === topicParam) return null;
    return selectedParentTopic.children?.find((child) => child.slug === topicParam) ?? null;
  }, [selectedParentTopic, topicParam]);

  const hasActiveFilters = Boolean(
    languageParam !== defaultLanguage ||
      ageParam ||
      topicParam ||
      qParam.trim() ||
      (isSearching && sortParam !== "relevance"),
  );

  const replaceParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value == null || value === "") params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const playlistHref = useCallback((playlistId: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (playlistId) params.set("playlist", playlistId);
    else params.delete("playlist");
    const qs = params.toString();
    return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  }, []);

  // Update the URL without a Next navigation so the catalog behind the dialog stays mounted.
  const openPlaylist = useCallback(
    (playlist: AppPlaylist) => {
      playlistPushedRef.current = true;
      setOpenPlaylistId(playlist.id);
      window.history.pushState({ loolyPlaylist: playlist.id }, "", playlistHref(playlist.id));
    },
    [playlistHref],
  );

  const closePlaylist = useCallback(() => {
    setOpenPlaylistId("");
    if (playlistPushedRef.current) {
      playlistPushedRef.current = false;
      window.history.back();
      return;
    }
    window.history.replaceState(window.history.state, "", playlistHref(null));
  }, [playlistHref]);

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    trackEvent("demo_open", { locale });
  }, [locale]);

  useEffect(() => {
    setOpenPlaylistId(playlistParam);
  }, [playlistParam]);

  useEffect(() => {
    const onPopState = () => {
      playlistPushedRef.current = false;
      setOpenPlaylistId(new URLSearchParams(window.location.search).get("playlist") ?? "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    setQueryInput(qParam);
  }, [qParam]);

  useEffect(() => {
    const controller = new AbortController();
    fetchDemoCountry({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setCountry(data.country);
      })
      .catch(() => {
        // Omit the country: the catalog route redirects to the visitor's country.
        if (!controller.signal.aborted) setCountry("ZZ");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!country) return;
    const controller = new AbortController();

    async function loadBrowseData() {
      setLoadingHome(true);
      setError(null);

      const base = buildBaseQuery(locale, ageParam, languageParam, country);
      // Shared Redis layout: ageBand × favorite languages × variant=0.

      try {
        const [homeData, universeData, topicsData] = await Promise.all([
          fetchDemoHome(base.toString(), { signal: controller.signal }),
          fetchDemoUniverses(`${base.toString()}&limit=24`, { signal: controller.signal }),
          fetchDemoTopics(`lang=${demoLangForLocale(locale)}`, { signal: controller.signal }),
        ]);

        setHome(homeData as ExploreHomeResponse);
        setUniverses((universeData as ExploreBrowsePage).items);
        setTopics(topicsData as CatalogTopicsResponse);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DemoApiError && err.status === 429) {
          setError(t("errors.rateLimit"));
        } else {
          setError(t("errors.loadHome"));
        }
      } finally {
        if (!controller.signal.aborted) setLoadingHome(false);
      }
    }

    loadBrowseData();
    return () => controller.abort();
  }, [ageParam, country, languageParam, locale, t]);

  useEffect(() => {
    if (!topicParam.trim()) {
      setTopicEntries([]);
      return;
    }
    if (!country) return;
    const controller = new AbortController();
    async function loadTopicEntries() {
      const params = buildBaseQuery(locale, ageParam, languageParam, country);
      params.set("topic", topicParam);
      params.set("limit", "24");
      try {
        const data = (await fetchDemoTopicEntries(params.toString(), {
          signal: controller.signal,
        })) as ExploreBrowsePage;
        setTopicEntries(data.items ?? []);
      } catch {
        if (!controller.signal.aborted) setTopicEntries([]);
      }
    }
    loadTopicEntries();
    return () => controller.abort();
  }, [ageParam, country, languageParam, locale, topicParam]);

  useEffect(() => {
    loadMorePendingRef.current = false;
    if (!isSearching) {
      loadedSearchRef.current = null;
      setSearchResults([]);
      setHasMoreResults(false);
      setLoadingSearch(false);
      setResultsAnnouncement("");
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    async function runSearch() {
      if (!country) return;
      setLoadingSearch(true);
      setError(null);

      const params = buildBaseQuery(locale, ageParam, languageParam, country, {
        forSearch: true,
      });
      params.set("q", qParam.trim());
      params.set("sort", sortParam);
      params.set("pageSize", String(SEARCH_PAGE_SIZE));
      if (topicParam) {
        params.set("topic", topicParam);
        params.set("topicMatch", "own");
      }

      const key = params.toString();
      const loaded = loadedSearchRef.current;
      const append = loaded?.key === key && loaded.page < pageParam;
      const startPage = append ? loaded.page + 1 : 1;

      try {
        let fetched: AppPlaylist[] = [];
        let data: PlaylistSearchResponse;
        let page = startPage;
        for (;;) {
          params.set("page", String(page));
          data = (await fetchDemoSearch(params.toString(), {
            signal: controller.signal,
          })) as PlaylistSearchResponse;
          fetched = mergePlaylists(fetched, data.items);
          const exhausted =
            data.items.length === 0 || page * SEARCH_PAGE_SIZE >= data.total;
          if (page >= pageParam || exhausted) break;
          page += 1;
        }
        if (controller.signal.aborted) return;

        loadedSearchRef.current = { key, page: pageParam };
        setSearchResults((prev) => (append ? mergePlaylists(prev, fetched) : fetched));
        setHasMoreResults(
          data.items.length > 0 && pageParam * SEARCH_PAGE_SIZE < data.total,
        );
        setResultsAnnouncement(t("resultsCount", { count: data.total }));
        trackEvent("demo_search", {
          query_length: qParam.trim().length,
          has_topic: Boolean(topicParam),
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof DemoApiError && err.status === 429) {
          setError(t("errors.rateLimit"));
        } else {
          setError(t("errors.search"));
        }
      } finally {
        if (!controller.signal.aborted) setLoadingSearch(false);
      }
    }

    runSearch();
    return () => controller.abort();
  }, [
    ageParam,
    country,
    isSearching,
    languageParam,
    locale,
    pageParam,
    qParam,
    searchRetry,
    sortParam,
    t,
    topicParam,
  ]);

  const onQueryChange = (value: string) => {
    setQueryInput(value);

    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }

    debounceRef.current = window.setTimeout(() => {
      replaceParams({ q: value.trim() || null, page: null });
    }, SEARCH_DEBOUNCE_MS);
  };

  const onFilterChange = (key: string, value: string) => {
    trackEvent("demo_filter_apply", { filter: key, value });
    const updates: Record<string, string | null> = { page: null };
    if (key === "language") {
      if (!value) updates.language = ALL_DEMO_CONTENT_LANG;
      else if (value === defaultLanguage) updates.language = null;
      else updates.language = value;
    } else {
      updates[key] = value || null;
    }
    if (key === "topic") updates.page = null;
    replaceParams(updates);
  };

  const resetFilters = () => {
    trackEvent("demo_filter_apply", { filter: "reset", value: "all" });
    setQueryInput("");
    replaceParams({
      q: null,
      age: null,
      topic: null,
      language: null,
      sort: null,
      page: null,
    });
  };

  return (
    <div className={styles.wrap}>
      <div className="container">
        <DemoIntro />

        <div className={styles.toolbar}>
          <div className={styles.searchRow}>
            <label className={`field ${styles.searchInput}`}>
              <span className="sr-only">{t("searchLabel")}</span>
              <input
                type="search"
                name="q"
                value={queryInput}
                placeholder={t("searchPlaceholder")}
                autoComplete="off"
                onChange={(event) => onQueryChange(event.target.value)}
              />
            </label>
          </div>

          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <label htmlFor="demo-language">{t("filters.language")}</label>
              <DemoLanguageFilter
                value={languageParam}
                onChange={(next) => onFilterChange("language", next)}
              />
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="demo-age">{t("filters.age")}</label>
              <select
                id="demo-age"
                value={ageParam}
                onChange={(event) => onFilterChange("age", event.target.value)}
              >
                <option value="">{t("filters.allAges")}</option>
                {DEMO_AGE_BANDS.map((band) => (
                  <option key={band} value={band}>
                    {t(`ageBands.${band}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="demo-topic">{t("filters.mainTopic")}</label>
              <select
                id="demo-topic"
                value={selectedParentTopic?.slug ?? ""}
                onChange={(event) => onFilterChange("topic", event.target.value)}
              >
                <option value="">{t("filters.allTopics")}</option>
                {parentTopics.map((topic) => (
                  <option key={topic.slug} value={topic.slug}>
                    {withTopicIcon(topic.label, topicIconForSlug(topic.slug))}
                  </option>
                ))}
              </select>
            </div>

            {childTopics.length > 0 ? (
              <div className={styles.filterGroup}>
                <label htmlFor="demo-subtopic">{t("filters.subtopic")}</label>
                <select
                  id="demo-subtopic"
                  value={selectedChildTopic?.slug ?? ""}
                  onChange={(event) =>
                    onFilterChange(
                      "topic",
                      event.target.value || selectedParentTopic?.slug || "",
                    )
                  }
                >
                  <option value="">{t("filters.allSubtopics")}</option>
                  {childTopics.map((topic) => (
                    <option key={topic.slug} value={topic.slug}>
                      {withTopicIcon(
                        topic.label,
                        topicIconForSlug(topic.slug, selectedParentTopic?.slug),
                      )}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {isSearching ? (
              <div className={styles.filterGroup}>
                <label htmlFor="demo-sort">{t("filters.sort")}</label>
                <select
                  id="demo-sort"
                  value={sortParam}
                  onChange={(event) => onFilterChange("sort", event.target.value)}
                >
                  <option value="relevance">{t("sort.relevance")}</option>
                  <option value="views">{t("sort.views")}</option>
                  <option value="videos">{t("sort.videos")}</option>
                  <option value="avgDuration">{t("sort.avgDuration")}</option>
                </select>
              </div>
            ) : null}
          </div>

          {hasActiveFilters ? (
            <div className={styles.filterTags} aria-label={t("filters.activeFilters")}>
              {qParam.trim() ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${qParam.trim()}`}
                  onClick={() => {
                    setQueryInput("");
                    onFilterChange("q", "");
                  }}
                >
                  <span className={styles.filterTagText}>
                    {t("filters.searchTag", { query: qParam.trim() })}
                  </span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              {languageParam !== defaultLanguage ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${
                    languageParam && isDemoContentLang(languageParam)
                      ? `${t(`languages.${languageParam}`)} ${languageParam.toUpperCase()}`
                      : t("filters.allLanguages")
                  }`}
                  onClick={() => onFilterChange("language", defaultLanguage)}
                >
                  {languageParam && isDemoContentLang(languageParam) ? (
                    <span className={styles.filterTagFlag} aria-hidden="true">
                      <Flag locale={languageParam as AppLocale} />
                    </span>
                  ) : null}
                  <span className={styles.filterTagText}>
                    {languageParam && isDemoContentLang(languageParam)
                      ? `${t(`languages.${languageParam}`)} · ${languageParam.toUpperCase()}`
                      : t("filters.allLanguages")}
                  </span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              {ageParam ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${t(`ageBands.${ageParam}`)}`}
                  onClick={() => onFilterChange("age", "")}
                >
                  <span className={styles.filterTagText}>{t(`ageBands.${ageParam}`)}</span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              {selectedParentTopic ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${selectedParentTopic.label}`}
                  onClick={() => onFilterChange("topic", "")}
                >
                  <span className={styles.filterTagIcon} aria-hidden="true">
                    {topicIconForSlug(selectedParentTopic.slug)}
                  </span>
                  <span className={styles.filterTagText}>{selectedParentTopic.label}</span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              {selectedChildTopic ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${selectedChildTopic.label}`}
                  onClick={() => onFilterChange("topic", selectedParentTopic?.slug ?? "")}
                >
                  <span className={styles.filterTagIcon} aria-hidden="true">
                    {topicIconForSlug(selectedChildTopic.slug, selectedParentTopic?.slug)}
                  </span>
                  <span className={styles.filterTagText}>{selectedChildTopic.label}</span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              {isSearching && sortParam !== "relevance" ? (
                <button
                  type="button"
                  className={styles.filterTag}
                  aria-label={`${t("filters.removeFilter")}: ${t(`sort.${sortParam}`)}`}
                  onClick={() => onFilterChange("sort", "relevance")}
                >
                  <span className={styles.filterTagText}>{t(`sort.${sortParam}`)}</span>
                  <span className={styles.filterTagClose} aria-hidden="true">
                    ×
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                className={styles.resetFilters}
                onClick={resetFilters}
              >
                {t("filters.reset")}
              </button>
            </div>
          ) : null}

          <div className={styles.status} aria-live="polite">
            {loadingSearch ? t("searching") : null}
            {!loadingSearch && resultsAnnouncement ? (
              <span className={styles.statusLive}>{resultsAnnouncement}</span>
            ) : null}
            {error ? <span className={styles.statusError}>{error}</span> : null}
          </div>
        </div>

        {isSearching ? (
          <>
            {topicEntries.length > 0 ? (
              <DemoSlider title={t("sections.linkedCatalog")}>
                {topicEntries.map((item) => (
                  <li key={`${item.kind}-${item.id}`} className={styles.universeSliderItem}>
                    <UniverseCard item={item} />
                  </li>
                ))}
              </DemoSlider>
            ) : null}

            {loadingSearch && searchResults.length === 0 ? (
              <div className={styles.skeletonGrid} aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className={styles.skeletonCard} />
                ))}
              </div>
            ) : null}

            {!loadingSearch && searchResults.length === 0 ? (
              <div className={styles.empty}>{t("emptySearch")}</div>
            ) : (
              <div className={styles.grid}>
                {searchResults.map((playlist) => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    topicCatalog={topics}
                    onOpen={openPlaylist}
                  />
                ))}
              </div>
            )}

            {hasMoreResults ? (
              <div className={styles.loadMore}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={loadingSearch}
                  onClick={() => {
                    if (loadMorePendingRef.current) return;
                    loadMorePendingRef.current = true;
                    // Retry the current page when its previous request failed.
                    const loadedPage = loadedSearchRef.current?.page ?? 0;
                    if (loadedPage < pageParam) {
                      loadMorePendingRef.current = false;
                      setSearchRetry((n) => n + 1);
                      return;
                    }
                    replaceParams({ page: String(pageParam + 1) });
                  }}
                >
                  {loadingSearch ? t("loadingMore") : t("loadMore")}
                </button>
              </div>
            ) : null}
          </>
        ) : loadingHome ? (
          <div className={styles.skeletonGrid} aria-hidden="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className={styles.skeletonCard} />
            ))}
          </div>
        ) : (
          <>
            {home?.recommendations?.length ? (
              <HorizontalRow
                title={t("sections.recommendations")}
                playlists={home.recommendations}
                topicCatalog={topics}
                onOpenPlaylist={openPlaylist}
              />
            ) : null}

            {home?.topicRows?.map((row) => (
              <HorizontalRow
                key={row.slug}
                title={row.title}
                playlists={row.playlists}
                items={row.items}
                actionLabel={t("viewAll")}
                onAction={() => onFilterChange("topic", row.slug)}
                topicCatalog={topics}
                onOpenPlaylist={openPlaylist}
                onOpenVideo={setPreviewVideo}
              />
            ))}

            {universes.length > 0 ? (
              <DemoSlider title={t("sections.universes")}>
                {universes.map((item) => (
                  <li key={`${item.kind}-${item.id}`} className={styles.universeSliderItem}>
                    <UniverseCard item={item} />
                  </li>
                ))}
              </DemoSlider>
            ) : null}
          </>
        )}

        <DemoCta />
      </div>

      {previewVideo ? (
        <div className={styles.overlay} role="dialog" aria-modal="true">
          <div className={styles.dialog}>
            <button type="button" className="btn btn-secondary" onClick={() => setPreviewVideo(null)}>
              {t("close")}
            </button>
            <PreviewPlayer
              playlistId={previewVideo.id}
              video={{
                id: previewVideo.id,
                youtubeId: previewVideo.id,
                title: previewVideo.title,
                duration: 0,
                thumbnail: previewVideo.thumbnail,
              }}
            />
          </div>
        </div>
      ) : null}
      {openPlaylistId ? (
        <PlaylistDialog
          playlistId={openPlaylistId}
          country={country}
          onClose={closePlaylist}
        />
      ) : null}
    </div>
  );
}
