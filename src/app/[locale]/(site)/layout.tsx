import { getTranslations } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

type Props = {
  children: React.ReactNode;
};

/** Public pages. Analytics stays here so a future kids area can load none. */
export default async function SiteLayout({ children }: Props) {
  const t = await getTranslations("nav");

  return (
    <>
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-F8KFN1XGK9"></script>
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-F8KFN1XGK9');`,
        }}
      />
      <a className="skip-link" href="#main">
        {t("skip")}
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <Analytics />
    </>
  );
}
