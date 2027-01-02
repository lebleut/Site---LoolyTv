import { getTranslations, setRequestLocale } from "next-intl/server";
import { KidsSearch } from "@/components/paper/KidsSearch";
import { guestAge } from "@/lib/guest-cookie";
import { loadHome, requestCountry } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return { robots: { index: false, follow: true }, title: `${t("search")} · LoolyTv` };
}

export default async function SearchPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  const country = await requestCountry();
  const age = await guestAge();
  const home = await loadHome(locale, country, age);

  return (
    <div className="paper-page paper-search-page">
      <h1 className="sr-only">{t("search")}</h1>
      {home ? (
        <KidsSearch country={country} age={age} initial={home.recommendations ?? []} />
      ) : (
        <p>
          {t("catalogUnavailable")}{" "}
          <a className="paper-btn small" href="">
            {t("retry")}
          </a>
        </p>
      )}
    </div>
  );
}
