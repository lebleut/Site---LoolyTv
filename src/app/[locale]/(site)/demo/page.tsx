import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicPlaylistCard } from "@/components/paper/PublicPlaylistCard";
import { languageAlternates, localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";
import {
  ALL_DEMO_CONTENT_LANG,
  demoLangForLocale,
  isDemoAgeBand,
  isDemoContentLang,
} from "@/lib/demo-locale";
import { loadCatalogPlaylists, loadTopics, parentTopics, requestCountry } from "@/lib/public-catalog";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ age?: string; topic?: string; lang?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props) {
  const { locale } = await params;
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: "platform" });
  const onlyTopic = Boolean(query.topic) && !query.age && !query.lang;
  const path = onlyTopic ? `/topics/${query.topic}` : "/demo";
  const url = localizedUrl(locale, path);
  return {
    title: t("catalogTitle"),
    description: t("catalogLead"),
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: pageOpenGraph(t("catalogTitle"), t("catalogLead"), url),
  };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const age = query.age && isDemoAgeBand(query.age) ? query.age : "";
  const topic = query.topic?.trim() ?? "";
  const lang =
    query.lang === ALL_DEMO_CONTENT_LANG
      ? ""
      : query.lang && isDemoContentLang(query.lang)
        ? query.lang
        : demoLangForLocale(locale);
  const [catalog, topics] = await Promise.all([
    loadCatalogPlaylists(locale, country, { age, topic, lang }),
    loadTopics(locale),
  ]);
  const tiles = parentTopics(topics);

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{t("catalogHeading")}</h1>
        <p>{t("catalogLead")}</p>
        <form className="paper-filters" method="get">
          <label>
            {t("age")}
            <select name="age" defaultValue={age}>
              <option value="">{t("allAges")}</option>
              <option value="AGE_2_4">{t("age24")}</option>
              <option value="AGE_5_8">{t("age58")}</option>
              <option value="AGE_9_12">{t("age912")}</option>
            </select>
          </label>
          <label>
            {t("topic")}
            <select name="topic" defaultValue={topic}>
              <option value="">{t("allTopics")}</option>
              {tiles.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("language")}
            <select name="lang" defaultValue={query.lang === ALL_DEMO_CONTENT_LANG ? ALL_DEMO_CONTENT_LANG : lang}>
              <option value={ALL_DEMO_CONTENT_LANG}>{t("allLanguages")}</option>
              <option value="en">{t("langEn")}</option>
              <option value="fr">{t("langFr")}</option>
              <option value="ar">{t("langAr")}</option>
              <option value="es">{t("langEs")}</option>
            </select>
          </label>
          <button className="paper-btn small" type="submit">
            {t("applyFilters")}
          </button>
        </form>
        <p>{t("catalogCount", { n: catalog.items.length })}</p>
        {catalog.items.length === 0 ? (
          <p>
            {t("catalogUnavailable")}{" "}
            <a className="paper-btn small" href={onlyTopicHref(topic, age, query.lang)}>
              {t("retry")}
            </a>
          </p>
        ) : (
          <div className="paper-grid">
            {catalog.items.map((playlist) => (
              <PublicPlaylistCard
                key={playlist.id}
                playlist={playlist}
                videosLabel={t("videos", { n: playlist.videoCount })}
              />
            ))}
          </div>
        )}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "LoolyTv", item: localizedUrl(locale) },
                  { "@type": "ListItem", position: 2, name: t("catalog"), item: localizedUrl(locale, "/demo") },
                ],
              },
              {
                "@type": "ItemList",
                itemListElement: catalog.items.slice(0, 48).map((playlist, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: playlist.title,
                  url: localizedUrl(locale, `/watch/p/${playlist.id}`),
                })),
              },
            ],
          }),
        }}
      />
    </section>
  );
}

function onlyTopicHref(topic: string, age: string, lang?: string) {
  const params = new URLSearchParams();
  if (age) params.set("age", age);
  if (topic) params.set("topic", topic);
  if (lang) params.set("lang", lang);
  const query = params.toString();
  return query ? `/demo?${query}` : "/demo";
}
