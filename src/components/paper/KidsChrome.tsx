"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useGuest } from "./GuestProvider";
import { KidsDock } from "./KidsDock";
import { RemoteHost } from "./RemoteHost";

function shelfLocked(pathname: string, shelfIds: string[]): boolean {
  if (pathname.startsWith("/watch/explore") || pathname.startsWith("/watch/search") || pathname.startsWith("/watch/t/")) {
    return true;
  }
  const playlist = pathname.match(/^\/watch\/(?:p|play)\/([^/]+)/);
  return Boolean(playlist && !shelfIds.includes(playlist[1] ?? ""));
}

export function KidsChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, ready } = useGuest();
  const playing = pathname.startsWith("/watch/play/");

  useEffect(() => {
    document.documentElement.dataset.kind = "app";
    return () => {
      delete document.documentElement.dataset.kind;
    };
  }, []);

  useEffect(() => {
    if (!ready || !state.shelfOnly) return;
    if (shelfLocked(pathname, state.shelf.map((item) => item.id))) {
      router.replace("/watch/shelf");
    }
  }, [pathname, ready, router, state.shelf, state.shelfOnly]);

  if (playing) {
    return <RemoteHost>{children}</RemoteHost>;
  }

  return (
    <RemoteHost>
      <div className="paper-app">
        <KidsDock />
        <div className="view paper-view">{children}</div>
      </div>
    </RemoteHost>
  );
}
