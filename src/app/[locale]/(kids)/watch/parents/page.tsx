import { getTranslations, setRequestLocale } from "next-intl/server";
import { ParentsPanel } from "@/components/paper/ParentsPanel";
import { requestCountry } from "@/lib/public-catalog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return { robots: { index: false, follow: true }, title: `${t("adults")} · LoolyTv` };
}

export default async function ParentsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const country = await requestCountry();
  return <ParentsPanel country={country} />;
}
