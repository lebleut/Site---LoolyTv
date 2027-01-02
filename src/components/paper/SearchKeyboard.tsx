"use client";

import { useEffect, useRef, useState } from "react";
import {
  SEARCH_KEY_HOLD_MS,
  searchKeyboardLetters,
  searchKeyboardVariants,
  type SearchKeyboard as SearchKeyboardLayout,
} from "@/lib/search-keyboard";

function GlobeIcon() {
  return (
    <svg className="paper-ico paper-kb-globe" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3.2 12h17.6M5.2 7.2h13.6M5.2 16.8h13.6" />
    </svg>
  );
}

function SearchKey({
  letter,
  variants,
  first,
  drop,
  moreLabel,
  onInsert,
}: {
  letter: string;
  variants: string[];
  first: boolean;
  drop: boolean;
  moreLabel: string;
  onInsert: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const held = useRef(false);
  const suppressClick = useRef(false);
  const slotRef = useRef<HTMLDivElement>(null);

  const clearHold = () => {
    if (holdTimer.current != null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const startHold = () => {
    held.current = false;
    clearHold();
    if (variants.length === 0) return;
    holdTimer.current = window.setTimeout(() => {
      held.current = true;
      setOpen(true);
    }, SEARCH_KEY_HOLD_MS);
  };

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!slotRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => () => clearHold(), []);

  return (
    <div className={drop ? "paper-kb-slot drop" : "paper-kb-slot"} ref={slotRef}>
      <button
        type="button"
        data-f=""
        data-first={first ? "" : undefined}
        data-more={variants[0]}
        aria-label={variants.length > 0 ? `${letter}, ${moreLabel}` : letter}
        onContextMenu={(event) => {
          if (variants.length > 0) event.preventDefault();
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          startHold();
        }}
        onPointerUp={(event) => {
          clearHold();
          if (!held.current) return;
          suppressClick.current = true;
          const hit = document.elementFromPoint(event.clientX, event.clientY);
          const alt = hit instanceof Element ? hit.closest<HTMLElement>("[data-alt]") : null;
          if (alt?.dataset.alt) {
            onInsert(alt.dataset.alt);
            setOpen(false);
          }
          held.current = false;
        }}
        onPointerCancel={() => {
          clearHold();
          held.current = false;
          suppressClick.current = false;
        }}
        onKeyDown={(event) => {
          if (variants.length === 0) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (event.repeat) return;
          startHold();
        }}
        onKeyUp={(event) => {
          if (variants.length === 0) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          clearHold();
          if (held.current) {
            held.current = false;
            return;
          }
          onInsert(letter);
        }}
        onClick={() => {
          if (suppressClick.current || held.current) {
            suppressClick.current = false;
            held.current = false;
            return;
          }
          setOpen(false);
          onInsert(letter);
        }}
      >
        {letter}
      </button>
      {open ? (
        <div className="paper-kb-alts" data-row="" role="listbox" aria-label={moreLabel}>
          {variants.map((variant, index) => (
            <button
              key={variant}
              type="button"
              data-f=""
              data-first={index === 0 ? "" : undefined}
              data-alt={variant}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => {
                onInsert(variant);
                setOpen(false);
              }}
            >
              {variant}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SearchKeyboard({
  layout,
  mark,
  spaceLabel,
  eraseLabel,
  switchLabel,
  moreLabel,
  onInsert,
  onSpace,
  onErase,
  onSwitch,
}: {
  layout: SearchKeyboardLayout;
  mark: string;
  spaceLabel: string;
  eraseLabel: string;
  switchLabel: string;
  moreLabel: string;
  onInsert: (value: string) => void;
  onSpace: () => void;
  onErase: () => void;
  onSwitch: () => void;
}) {
  const letters = searchKeyboardLetters(layout);

  return (
    <div className="paper-kb" data-row="" dir={layout === "arabic" ? "rtl" : "ltr"}>
      {letters.map((letter, index) => (
        <SearchKey
          key={`${layout}-${letter}`}
          letter={letter}
          variants={searchKeyboardVariants(layout, letter)}
          first={index === 0}
          drop={index < 6}
          moreLabel={moreLabel}
          onInsert={onInsert}
        />
      ))}
      <button className="w" type="button" data-f="" onClick={onSpace}>
        {spaceLabel}
      </button>
      <button className="w" type="button" data-f="" onClick={onErase}>
        {eraseLabel}
      </button>
      <button
        className="w paper-kb-switch"
        type="button"
        data-f=""
        dir="ltr"
        aria-label={`${switchLabel} ${mark}`}
        onClick={onSwitch}
      >
        <GlobeIcon />
        <span>{mark}</span>
      </button>
    </div>
  );
}
