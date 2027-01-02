"use client";

import { useState } from "react";
import { displayTitle } from "@/lib/display-title";
import { fallbackCoverUrl, isMissingCover } from "@/lib/cover-fallback";

type Props = {
  href: string;
  title: string;
  cover: string;
  videoId?: string;
  meta?: string;
  focusKey?: string;
  first?: boolean;
};

export function Card({ href, title, cover, videoId, meta, focusKey, first }: Props) {
  const [src, setSrc] = useState(cover);
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  return (
    <a
      className="paper-card"
      href={href}
      data-f=""
      data-k={focusKey}
      data-first={first ? "" : undefined}
    >
      <span className="paper-thumb">
        <img
          src={src}
          alt=""
          width={320}
          height={180}
          loading="lazy"
          onLoad={(event) => {
            if (!isMissingCover(event.currentTarget)) return;
            const next = fallbackCoverUrl(videoId);
            if (next && next !== src) setSrc(next);
            else setHidden(true);
          }}
        />
      </span>
      <span className="paper-card-title" dir="auto">
        {displayTitle(title)}
      </span>
      {meta ? <span className="paper-card-meta">{meta}</span> : null}
    </a>
  );
}
