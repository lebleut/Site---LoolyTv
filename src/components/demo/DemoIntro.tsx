"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import styles from "./demo.module.css";

export function DemoIntro() {
  const t = useTranslations("demo");
  const tooltipId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const leaveTimer = useRef<number | null>(null);
  const open = hovered || focused || pinned;

  const clearLeave = () => {
    if (leaveTimer.current != null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
  };
  const onEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    clearLeave();
    setHovered(true);
  };
  const onLeave = () => {
    clearLeave();
    leaveTimer.current = window.setTimeout(() => setHovered(false), 150);
  };
  useEffect(() => clearLeave, []);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setHovered(false);
      setFocused(false);
      setPinned(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className={styles.intro}>
      <p className="eyebrow">{t("eyebrow")}</p>
      <div className={styles.introTitleRow} ref={rootRef}>
        <h1>{t("title")}</h1>
        <button
          type="button"
          className={styles.introHelp}
          aria-label={t("aboutCatalog")}
          aria-describedby={tooltipId}
          aria-expanded={open}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          onClick={() => {
            if (pinned) {
              setPinned(false);
              setHovered(false);
              setFocused(false);
            } else {
              setPinned(true);
            }
          }}
        >
          <span aria-hidden="true">?</span>
        </button>
        <div
          id={tooltipId}
          role="tooltip"
          className={`${styles.introTooltip} ${open ? styles.introTooltipOpen : ""}`}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
        >
          <p>{t("subtitle")}</p>
          <p>{t("curationNote")}</p>
          <p>{t("parentNote")}</p>
        </div>
      </div>
    </div>
  );
}
