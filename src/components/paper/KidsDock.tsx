"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useGuest } from "./GuestProvider";

const ITEMS = [
  { key: "home", href: "/watch", icon: "M12 3 2.5 11h3v9.5h5V14h3v6.5h5V11h3z" },
  { key: "explore", href: "/watch/explore", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 5.4-2.9 6.3-6.3 2.9 2.9-6.3z" },
  { key: "shelf", href: "/watch/shelf", icon: "M3 4h4v13H3zM8.5 6h4v11h-4zM14 5.2l3.9-1 3.2 12.4-3.9 1zM2 19h20v2.5H2z" },
  { key: "search", href: "/watch/search", icon: "M10 2.5a7.5 7.5 0 1 0 4.5 13.5l5 5 2-2-5-5A7.5 7.5 0 0 0 10 2.5Zm0 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z" },
  { key: "adults", href: "/watch/parents", icon: "M17 9V7A5 5 0 0 0 7 7v2H5v12h14V9Zm-7 0V7a2 2 0 1 1 4 0v2Zm3.2 7.2V18h-2.4v-1.8a2 2 0 1 1 2.4 0Z" },
] as const;

export function KidsDock() {
  const t = useTranslations("platform");
  const pathname = usePathname();
  const { state } = useGuest();
  const items = ITEMS.filter((item) => !state.shelfOnly || (item.key !== "explore" && item.key !== "search"));

  return (
    <nav className="dock" data-row="" aria-label="LoolyTv">
      <Link className="avatar" href="/watch/parents" data-f="" data-k="avatar" aria-label={t("adults")}>
        <Image src="/brand/logo.png" alt="" width={44} height={44} />
      </Link>
      {items.map((item) => {
        const current =
          item.href === "/watch"
            ? pathname === "/watch"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.key}
            href={item.href}
            data-f=""
            data-k={`nav-${item.key}`}
            aria-current={current ? "page" : undefined}
          >
            <svg className="paper-ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d={item.icon} />
            </svg>
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
