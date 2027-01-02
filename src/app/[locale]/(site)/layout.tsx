import { getTranslations } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { PaperFooter } from "@/components/paper/PaperFooter";
import { PaperHeader } from "@/components/paper/PaperHeader";
import { PaperRoot } from "@/components/paper/PaperRoot";
import { TIME_SCRIPT } from "@/platform/paper/time";

type Props = {
  children: React.ReactNode;
};

/** Public pages. Analytics stays here so the kids area can load none. */
export default async function SiteLayout({ children }: Props) {
  const t = await getTranslations("nav");

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TIME_SCRIPT }} />
      <script
        dangerouslySetInnerHTML={{
          __html: "(function(){try{document.documentElement.setAttribute('data-kind','site');document.body.style.overflow='';}catch(e){}})();",
        }}
      />
      <script async src="https://www.googletagmanager.com/gtag/js?id=G-F8KFN1XGK9"></script>
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'G-F8KFN1XGK9');`,
        }}
      />
      <PaperRoot>
        <a className="skip-link" href="#main">
          {t("skip")}
        </a>
        <PaperHeader />
        <main id="main">{children}</main>
        <PaperFooter />
      </PaperRoot>
      <Analytics />
    </>
  );
}
