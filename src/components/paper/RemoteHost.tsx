"use client";

import { useEffect, useRef } from "react";
import { attachRemote } from "@/platform/remote/engine";

export function RemoteHost({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return attachRemote({
      root,
      playerOpen: () => Boolean(document.querySelector(".paper-player-open")),
      cinema: () => document.documentElement.dataset.cinema === "1",
      onPlayPause: () => {
        window.dispatchEvent(new Event("looly-play-pause"));
      },
      onCinemaInput: (dir) => {
        window.dispatchEvent(new CustomEvent("looly-cinema", { detail: dir }));
      },
    });
  }, []);

  return (
    <div ref={rootRef} className="paper-remote-root">
      {children}
    </div>
  );
}
