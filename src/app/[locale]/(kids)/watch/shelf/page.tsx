import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShelfGrid } from "@/components/paper/ShelfGrid";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "platform" });
  return { robots: { index: false, follow: true }, title: `${t("shelf")} · LoolyTv` };
}

export default async function ShelfPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("platform");
  return (
    <div className="paper-page">
      <h1>{t("shelf")}</h1>
      <ShelfGrid />
    </div>
  );
}
