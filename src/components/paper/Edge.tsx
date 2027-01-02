const EDGES = {
  hills: "M0 60C180 10 330 8 520 46S900 90 1120 44s330-40 480 4V120H0Z",
  scallop:
    "M0 120V50" + Array.from({ length: 16 }, () => "a50 40 0 0 1 100 0").join("") + "V120Z",
  zigzag:
    "M0 120V70" +
    Array.from({ length: 20 }, (_, i) => `L${i * 80 + 40} 24L${i * 80 + 80} 70`).join("") +
    "V120Z",
  torn: "M0 120V52L90 40 210 58 340 34 470 56 610 38 740 60 880 36 1010 54 1150 32 1290 58 1420 40 1520 54 1600 42V120Z",
} as const;

export type EdgeKind = keyof typeof EDGES;

export function Edge({ kind, fill }: { kind: EdgeKind; fill: string }) {
  const d = EDGES[kind];
  return (
    <svg className="paper-edge" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="rgba(10,16,50,.2)" transform="translate(0 -9)" />
      <path d={d} fill={fill} />
    </svg>
  );
}
