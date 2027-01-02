import { PaperRoot } from "@/components/paper/PaperRoot";
import { GuestProvider } from "@/components/paper/GuestProvider";
import { KidsChrome } from "@/components/paper/KidsChrome";
import { TIME_SCRIPT } from "@/platform/paper/time";

const KIND_SCRIPT =
  "(function(){try{document.documentElement.setAttribute('data-kind','app');}catch(e){}})();";

/** Kids area. No analytics and no third-party script except the player opened later. */
export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TIME_SCRIPT }} />
      <script dangerouslySetInnerHTML={{ __html: KIND_SCRIPT }} />
      <PaperRoot>
        <GuestProvider>
          <KidsChrome>
            <main id="main">{children}</main>
          </KidsChrome>
        </GuestProvider>
      </PaperRoot>
    </>
  );
}
