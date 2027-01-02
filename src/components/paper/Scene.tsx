const sheet = (d: string, fill: string, lift = 9) => (
  <>
    <path d={d} fill="rgba(10,16,50,.2)" transform={`translate(0 ${-lift})`} />
    <path d={d} fill={fill} />
  </>
);

/** Paper sky, hills and trees. Decoration stays off the reading side; RTL mirrors the drawing. */
export function Scene({ ground = "var(--ground)" }: { ground?: string }) {
  return (
    <svg className="paper-scene" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="orb">
        <circle cx="1350" cy="225" r="118" fill="var(--orb3)" />
        <circle cx="1350" cy="225" r="90" fill="var(--orb2)" />
        <circle cx="1350" cy="225" r="62" fill="var(--orb1)" />
      </g>
      <g className="stars" fill="#fff">
        <path d="m790 90 7 16 16 7-16 7-7 16-7-16-16-7 16-7zM900 60l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM930 130l6 14 14 6-14 6-6 14-6-14-14-6 14-6zM1490 300l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM1120 290l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" />
      </g>
      <g className="cloud">{sheet("M790 275c0-34 40-50 66-32 14-40 84-42 98 0 34-14 72 6 66 40Z", "var(--cloud)", 7)}</g>
      <g className="cloud">{sheet("M1010 150c0-28 34-42 56-26 12-34 70-36 82 0 28-12 60 4 56 34Z", "var(--cloud)", 7)}</g>
      {sheet("M0 470C170 350 330 330 520 420S900 470 1080 360s360-70 520 30V700H0Z", "var(--hill1)")}
      <g fill="var(--tree)">
        <path d="M1180 400l42-120 42 120zM1246 392l34-96 34 96zM690 438l32-92 32 92z" />
      </g>
      {sheet("M0 560C220 470 420 500 640 540s460 20 640-50 240-30 320 0V700H0Z", "var(--hill2)")}
      {sheet("M0 650C260 590 520 620 800 636s560 10 800-36V700H0Z", ground)}
    </svg>
  );
}
