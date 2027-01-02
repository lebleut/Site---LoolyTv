import { bestIndex, isBackKey, type Box, type Dir } from "./score";

const DIR: Record<string, Dir> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};
const DIR_CODE: Record<number, Dir> = { 37: "left", 38: "up", 39: "right", 40: "down" };

export type RemoteOptions = {
  root: HTMLElement;
  /** Called for play/pause media keys while a player is open. */
  onPlayPause?: () => void;
  /** True while the kids player is on screen. */
  playerOpen?: () => boolean;
  /** Cinema mode: arrows reopen controls instead of moving focus. */
  cinema?: () => boolean;
  onCinemaInput?: (dir: Dir | "enter") => void;
};

function boxOf(el: Element): Box {
  const rect = el.getBoundingClientRect();
  return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
}

function visible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== "hidden";
}

function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>("[data-f]")].filter(visible);
}

function reveal(el: HTMLElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({
    block: el.closest(".stage") ? "end" : "center",
    inline: "center",
    behavior: reduce ? "auto" : "smooth",
  });
}

/** Move focus in `dir`. Returns the element that received focus. */
export function moveFocus(root: HTMLElement, dir: Dir, memory: { view: HTMLElement | null }): HTMLElement | null {
  const list = focusables(root);
  const current = document.activeElement;
  if (!(current instanceof HTMLElement) || !list.includes(current)) {
    const first = list.find((el) => el.hasAttribute("data-first")) || list[0] || null;
    first?.focus({ preventScroll: true });
    if (first) reveal(first);
    return first;
  }

  const horizontal = dir === "left" || dir === "right";
  const row = current.closest("[data-row]");
  const inRow = row ? list.filter((el) => row.contains(el)) : [];
  const pick = (candidates: HTMLElement[]) => {
    const index = bestIndex(boxOf(current), candidates.map(boxOf), dir);
    return index >= 0 ? candidates[index] : null;
  };

  let next = pick(inRow.filter((el) => el !== current));
  if (!next) {
    const outside = list.filter(
      (el) =>
        el !== current &&
        !inRow.includes(el) &&
        (horizontal || !el.closest(".dock")) &&
        !(horizontal && el.closest(".track")),
    );
    next = pick(outside);
    if (next?.closest(".dock") && !current.closest(".dock")) {
      next = root.querySelector<HTMLElement>(".dock [aria-current]") || next;
    }
    if (next?.closest(".view") && current.closest(".dock")) {
      const saved = memory.view;
      if (saved && document.contains(saved) && visible(saved)) next = saved;
    }
  }
  if (!next) return null;
  if (current.closest(".view")) memory.view = current;
  next.focus({ preventScroll: true });
  reveal(next);
  return next;
}

export function attachRemote(options: RemoteOptions): () => void {
  const memory = { view: null as HTMLElement | null };
  const html = document.documentElement;

  const onKey = (event: KeyboardEvent) => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.id === "q" || target.tagName === "INPUT" || target.tagName === "TEXTAREA");
    const dir = DIR[event.key] || DIR_CODE[event.keyCode];
    const player = options.playerOpen?.() === true;

    if (
      isBackKey(event.key, event.keyCode) ||
      (event.key === "Backspace" && !typing)
    ) {
      if (document.fullscreenElement && event.key === "Escape") return;
      event.preventDefault();
      history.back();
      return;
    }

    if (player) {
      if (
        event.key === "MediaPlayPause" ||
        [415, 19, 10252].includes(event.keyCode) ||
        (event.key === " " && !(target instanceof HTMLElement && target.tagName === "BUTTON"))
      ) {
        event.preventDefault();
        options.onPlayPause?.();
        return;
      }
      if (options.cinema?.() && (dir || event.key === "Enter")) {
        event.preventDefault();
        html.dataset.input = "remote";
        options.onCinemaInput?.(dir || "enter");
        return;
      }
    }

    if (!dir) return;
    if (typing && (dir === "left" || dir === "right")) return;
    if (target instanceof HTMLInputElement && target.type === "range" && (dir === "left" || dir === "right")) return;
    if (target instanceof HTMLSelectElement && (dir === "up" || dir === "down")) return;
    event.preventDefault();
    html.dataset.input = "remote";
    moveFocus(options.root, dir, memory);
  };

  const onPointer = (event: PointerEvent) => {
    if (event.movementX || event.movementY) html.dataset.input = "pointer";
  };

  const onFocus = (event: FocusEvent) => {
    const el = event.target;
    if (el instanceof HTMLElement && el.dataset.k) {
      memory.view = el.closest(".view") ? el : memory.view;
    }
  };

  window.addEventListener("keydown", onKey);
  window.addEventListener("pointermove", onPointer);
  options.root.addEventListener("focusin", onFocus);
  return () => {
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointermove", onPointer);
    options.root.removeEventListener("focusin", onFocus);
  };
}

/** Restore the last focused control for this page, or the default target. */
export function restoreFocus(root: HTMLElement, key: string | null): HTMLElement | null {
  const list = focusables(root);
  const saved = key ? list.find((el) => el.dataset.k === key) : undefined;
  const next = saved || list.find((el) => el.hasAttribute("data-first")) || list[0] || null;
  next?.focus({ preventScroll: true });
  if (next) reveal(next);
  return next;
}
