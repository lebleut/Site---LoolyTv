"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useGuest } from "./GuestProvider";

const ITEMS = [
  { key: "home", href: "/watch" },
  { key: "explore", href: "/watch/explore" },
  { key: "shelf", href: "/watch/shelf" },
  { key: "search", href: "/watch/search" },
  { key: "adults", href: "/watch/parents" },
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
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
