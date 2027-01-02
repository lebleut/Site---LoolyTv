import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export async function PaperHeader() {
  const t = await getTranslations("platform");
  return (
    <header className="paper-head">
      <Link className="paper-brand" href="/">
        <Image src="/brand/logo.png" alt="" width={44} height={44} />
        LoolyTv
      </Link>
      <nav aria-label="Primary">
        <Link href="/demo">{t("catalog")}</Link>
        <Link href="/#parents">{t("parents")}</Link>
        <Link href="/download">{t("getApp")}</Link>
        <Link href="/faq">{t("faq")}</Link>
      </nav>
      <LanguageSwitcher />
      <Link className="paper-btn small ink" href="/signin">
        {t("signIn")}
      </Link>
    </header>
  );
}
