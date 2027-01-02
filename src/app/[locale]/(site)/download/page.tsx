import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { languageAlternates, localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  const url = localizedUrl(locale, "/download");
  return {
    title: t("downloadTitle"),
    description: t("downloadLead"),
    alternates: {
      canonical: url,
      languages: languageAlternates("/download"),
    },
    openGraph: pageOpenGraph(t("downloadTitle"), t("downloadLead"), url),
  };
}

export default async function DownloadPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{t("downloadTitle")}</h1>
        <p>{t("downloadLead")}</p>
        <p>{t("downloadPending")}</p>
        <ol>
          <li>{t("dlP1")}</li>
          <li>{t("dlP2")}</li>
          <li>{t("dlP3")}</li>
        </ol>
        <Link className="paper-btn" href="/watch">
          {t("watchNow")}
        </Link>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "LoolyTv",
            applicationCategory: "EntertainmentApplication",
            operatingSystem: "Android 7.0+",
            description: t("downloadLead"),
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </section>
  );
}
