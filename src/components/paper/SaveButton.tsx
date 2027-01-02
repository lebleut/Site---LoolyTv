"use client";

import { useTranslations } from "next-intl";
import { useGuest } from "./GuestProvider";
import { PlayerIcon } from "./PlayerIcon";
import type { ShelfItem } from "@/platform/guest/store";

export function SaveButton({ item, icon = false }: { item: ShelfItem; icon?: boolean }) {
  const t = useTranslations("platform");
  const { save, saved } = useGuest();
  const on = saved(item.id);
  const label = on ? t("saved") : t("save");
  return (
    <button
      className={icon ? "paper-round" : "paper-btn paper"}
      type="button"
      data-f=""
      data-k="save"
      aria-pressed={on}
      aria-label={icon ? label : undefined}
      onClick={() => save(item)}
    >
      <PlayerIcon name={on ? "check" : "plus"} />
      {icon ? null : label}
    </button>
  );
}
