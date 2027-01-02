import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/ContactForm";
import { languageAlternates, localizedUrl } from "@/lib/locale-url";
import { pageOpenGraph } from "@/lib/og";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contactPage" });
  const title = `${t("title")} · LoolyTv`;
  const url = localizedUrl(locale, "/contact");
  return {
    title,
    description: t("subtitle"),
    alternates: {
      canonical: url,
      languages: languageAlternates("/contact"),
    },
    openGraph: pageOpenGraph(title, t("subtitle"), url),
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contactPage");

  return (
    <section className="paper-sec paper">
      <div className="paper-wrap paper-contact">
        <h1>{t("title")}</h1>
        <p>{t("subtitle")}</p>
        <ContactForm />
      </div>
    </section>
  );
}
