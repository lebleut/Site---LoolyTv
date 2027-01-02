import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return {
    title: `${t("signIn")} · LoolyTv`,
    robots: { index: false, follow: true },
  };
}

export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  return (
    <section className="paper-sec paper">
      <div className="paper-wrap">
        <h1>{t("signIn")}</h1>
        <p>{t("signInLater")}</p>
        <Link className="paper-btn" href="/watch">
          {t("watchNow")}
        </Link>
      </div>
    </section>
  );
}
