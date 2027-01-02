"use client";

import { useTranslations } from "next-intl";
import { useGuest } from "./GuestProvider";
import type { ShelfItem } from "@/platform/guest/store";

export function SaveButton({ item }: { item: ShelfItem }) {
  const t = useTranslations("platform");
  const { save, saved } = useGuest();
  const on = saved(item.id);
  return (
    <button
      className="paper-btn paper"
      type="button"
      data-f=""
      data-k="save"
      aria-pressed={on}
      onClick={() => save(item)}
    >
      {on ? t("saved") : t("save")}
    </button>
  );
}
