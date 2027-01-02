"use client";

import { useEffect, useRef } from "react";
import { KidsLoader } from "./KidsLoader";

export function LastRowLoader({
  enabled,
  loading,
  label,
  onVisible,
}: {
  enabled: boolean;
  loading: boolean;
  label: string;
  onVisible: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useRef(onVisible);
  visible.current = onVisible;

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;
    const root = node.closest(".paper-view");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) visible.current();
      },
      { root: root instanceof Element ? root : null, rootMargin: "96px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, loading]);

  if (!enabled && !loading) return null;

  return (
    <div ref={ref} className="paper-more-row">
      {loading ? <KidsLoader label={label} /> : <span className="sr-only">{label}</span>}
    </div>
  );
}
