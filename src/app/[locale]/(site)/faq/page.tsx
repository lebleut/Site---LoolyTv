import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { languageAlternates, localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";

const FAQ_KEYS = [
  "what",
  "purpose",
  "how",
  "whoChooses",
  "vsYoutube",
  "howWeChoose",
  "reportContent",
  "devices",
  "androidTv",
  "ads",
] as const;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faqPage" });
  const title = `${t("title")} · LoolyTv`;
  const url = localizedUrl(locale, "/faq");
  return {
    title,
    description: t("subtitle"),
    alternates: {
      canonical: url,
      languages: languageAlternates("/faq"),
    },
    openGraph: pageOpenGraph(title, t("subtitle"), url),
  };
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("faqPage");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_KEYS.map((key) => ({
      "@type": "Question",
      name: t(`items.${key}.q`),
      acceptedAnswer: {
        "@type": "Answer",
        text: t(`items.${key}.a`),
      },
    })),
  };

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{t("title")}</h1>
        <p>{t("subtitle")}</p>
        <div className="paper-faq">
          {FAQ_KEYS.map((key, index) => (
            <details key={key} open={index === 0} id={`faq-${key}`}>
              <summary>{t(`items.${key}.q`)}</summary>
              <p>{t(`items.${key}.a`)}</p>
            </details>
          ))}
        </div>
        <p>
          {t("contactPrompt")} <Link href="/contact">{t("contactLink")}</Link>
        </p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
