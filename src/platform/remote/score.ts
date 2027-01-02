export type Dir = "left" | "right" | "up" | "down";

export type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

const mid = (box: Box) => ({
  x: (box.left + box.right) / 2,
  y: (box.top + box.bottom) / 2,
});

/** Nearest box in `dir`. Same scoring as the mockup remote. */
export function bestIndex(from: Box, boxes: Box[], dir: Dir): number {
  const origin = mid(from);
  let winner = -1;
  let lowest = Infinity;

  boxes.forEach((box, index) => {
    const point = mid(box);
    const horizontal = dir === "left" || dir === "right";
    const ahead =
      dir === "left"
        ? origin.x - point.x
        : dir === "right"
          ? point.x - origin.x
          : dir === "up"
            ? origin.y - point.y
            : point.y - origin.y;
    const clear =
      dir === "left"
        ? box.right <= from.left + 12
        : dir === "right"
          ? box.left >= from.right - 12
          : dir === "up"
            ? box.bottom <= from.top + 12
            : box.top >= from.bottom - 12;
    if (ahead <= 2 || !clear) return;
    const gap = horizontal
      ? Math.max(0, box.top - from.bottom, from.top - box.bottom)
      : Math.max(0, box.left - from.right, from.left - box.right);
    const side = horizontal ? Math.abs(point.y - origin.y) : Math.abs(point.x - origin.x);
    const score = ahead + gap * 4 + side * 0.25;
    if (score < lowest) {
      lowest = score;
      winner = index;
    }
  });

  return winner;
}

export function isBackKey(key: string, keyCode: number): boolean {
  return key === "Escape" || key === "BrowserBack" || key === "GoBack" || keyCode === 461 || keyCode === 10009;
}
