import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Link as LocaleLink } from "@/i18n/navigation";
import { Edge } from "./Edge";

export async function PaperFooter() {
  const t = await getTranslations("platform");
  const year = new Date().getFullYear();
  return (
    <footer className="paper-foot">
      <Edge kind="torn" fill="var(--ink-sheet)" />
      <div>
        <LocaleLink className="paper-brand" href="/">
          LoolyTv
        </LocaleLink>
        <nav>
          <LocaleLink href="/faq">{t("faq")}</LocaleLink>
          <LocaleLink href="/contact">{t("contact")}</LocaleLink>
          <Link href="/legal/privacy">{t("privacy")}</Link>
          <Link href="/legal/terms">{t("terms")}</Link>
          <Link href="/legal/data-deletion">{t("deletion")}</Link>
        </nav>
        <p>{t("rights", { year })}</p>
      </div>
    </footer>
  );
}
