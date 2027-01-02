type IconName = "back" | "prev" | "next" | "play" | "pause" | "plus" | "check" | "full";

const PATHS: Record<IconName, string> = {
  back: "m11 4 2.3 2.3L9.2 10.4H21v3.2H9.2l4.1 4.1L11 20l-8-8z",
  prev: "M20 4v16L9 12zM4 4h4v16H4z",
  next: "M4 4v16l11-8zM16 4h4v16h-4z",
  play: "M6 3.2v17.6L21 12z",
  pause: "M5 3.5h5v17H5zM14 3.5h5v17h-5z",
  plus: "M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z",
  check: "m9.3 19.5-7-7L5 9.8l4.3 4.3L19 4.5l2.7 2.7z",
  full: "M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z",
};

const FLIP = new Set<IconName>(["back", "prev", "next"]);

export function PlayerIcon({ name }: { name: IconName }) {
  return (
    <svg className={FLIP.has(name) ? "paper-ico flip" : "paper-ico"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
