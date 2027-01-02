import type { ReactNode } from "react";
import { Scene } from "./Scene";

const sheet = (d: string, fill: string, lift = 9) => (
  <>
    <path d={d} fill="rgba(10,16,50,.2)" transform={`translate(0 ${-lift})`} />
    <path d={d} fill={fill} />
  </>
);

function SkyBase({ stars = true }: { stars?: boolean }) {
  return (
    <>
      <g className="orb">
        <circle cx="1180" cy="210" r="118" fill="var(--orb3)" />
        <circle cx="1180" cy="210" r="90" fill="var(--orb2)" />
        <circle cx="1180" cy="210" r="62" fill="var(--orb1)" />
      </g>
      {stars ? (
        <g className="stars" fill="#fff">
          <path d="m790 90 7 16 16 7-16 7-7 16-7-16-16-7 16-7zM900 60l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM930 130l6 14 14 6-14 6-6 14-6-14-14-6 14-6zM1490 300l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
        </g>
      ) : null}
    </>
  );
}

function Ground({ fill = "var(--ground)" }: { fill?: string }) {
  return sheet("M0 650C260 590 520 620 800 636s560 10 800-36V700H0Z", fill);
}

function Motifs({ children }: { children: ReactNode }) {
  return <g transform="translate(-160 10)">{children}</g>;
}

function MusicScene() {
  return (
    <>
      <SkyBase />
      <g className="cloud">{sheet("M980 160c0-28 34-42 56-26 12-34 70-36 82 0 28-12 60 4 56 34Z", "var(--cloud)", 7)}</g>
      {sheet("M0 500C220 430 420 470 680 500s460-20 640 20 220 20 280 10V700H0Z", "var(--hill1)")}
      <Motifs>
        <g fill="var(--sun)">
          <rect x="980" y="280" width="18" height="150" rx="6" />
          <rect x="1014" y="230" width="18" height="200" rx="6" />
          <rect x="1048" y="300" width="18" height="130" rx="6" />
          <rect x="1082" y="210" width="18" height="220" rx="6" />
          <rect x="1116" y="260" width="18" height="170" rx="6" />
        </g>
        <g fill="var(--violet)">
          <ellipse cx="1240" cy="360" rx="28" ry="20" />
          <rect x="1260" y="250" width="10" height="110" />
          <path d="M1270 250c40-18 70-8 78 10v70c-16-10-46-8-78 8z" />
        </g>
      </Motifs>
      {sheet("M0 580C240 530 480 560 760 580s520-10 840 10V700H0Z", "var(--hill2)")}
      <Ground />
    </>
  );
}

function CartoonsScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M860 250 1040 190l180 70v220l-180-50-180 50z", "#fff7e8", 8)}
        {sheet("M1040 190 1220 260v220l-180-50z", "#f3d7a2", 8)}
        <path d="M1040 190v240" stroke="var(--red)" strokeWidth="8" />
        <g fill="var(--red)">
          <circle cx="930" cy="330" r="28" />
          <rect x="902" y="350" width="56" height="70" rx="20" />
        </g>
        <g fill="var(--sun)">
          <circle cx="1148" cy="340" r="26" />
          <rect x="1122" y="358" width="52" height="66" rx="18" />
        </g>
      </Motifs>
      {sheet("M0 540C260 480 520 530 800 550s520-30 800 10V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function LearningScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M820 210h520v280H820z", "#1f4d45", 8)}
        <rect x="850" y="240" width="460" height="220" fill="#2d6b5c" />
        <g fill="#fff" opacity="0.9">
          <path d="M900 300h80v12H900zm0 40h120v12H900zm0 40h70v12H900z" />
          <path d="M1100 290h40l20 70h-18l-6-20h-32l-6 20h-18zm18 18 10 32h-20z" />
        </g>
      </Motifs>
      {sheet("M0 540C240 500 500 540 780 560s540-20 820 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function NatureScene() {
  return (
    <>
      <SkyBase />
      <g className="cloud">{sheet("M900 150c0-28 34-42 56-26 12-34 70-36 82 0 28-12 60 4 56 34Z", "var(--cloud)", 7)}</g>
      {sheet("M0 470C170 350 330 330 520 420S900 470 1080 360s360-70 520 30V700H0Z", "var(--hill1)")}
      <Motifs>
        <g fill="var(--tree)">
          <path d="M1180 400l42-120 42 120zM1246 392l34-96 34 96zM690 438l32-92 32 92zM980 430l48-140 48 140z" />
        </g>
        <g fill="var(--leaf)">
          <ellipse cx="860" cy="470" rx="70" ry="28" />
          <ellipse cx="1420" cy="480" rx="90" ry="30" />
        </g>
      </Motifs>
      {sheet("M0 560C220 470 420 500 640 540s460 20 640-50 240-30 320 0V700H0Z", "var(--hill2)")}
      <Ground />
    </>
  );
}

function ScienceScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        <circle cx="1180" cy="220" r="70" fill="var(--violet)" />
        <ellipse cx="1180" cy="220" rx="120" ry="28" fill="none" stroke="var(--sun)" strokeWidth="10" transform="rotate(-20 1180 220)" />
        <circle cx="980" cy="280" r="28" fill="var(--red)" />
        {sheet("M1280 340h70l30 150h-130z", "#d9ecff", 7)}
        <path d="M1294 340h42l8 40h-58z" fill="var(--leaf)" />
        <g fill="var(--sun)">
          <circle cx="900" cy="360" r="10" />
          <circle cx="940" cy="320" r="8" />
          <circle cx="860" cy="400" r="7" />
        </g>
      </Motifs>
      {sheet("M0 530C260 490 520 530 800 550s540-20 800 10V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function FamilyScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M980 250 1180 140l200 110v230H980z", "#fff4e4", 8)}
        <path d="M980 250 1180 140l200 110" fill="var(--red)" />
        <rect x="1140" y="360" width="80" height="120" fill="var(--ink)" opacity="0.35" />
        <g fill="var(--sun)">
          <circle cx="1060" cy="400" r="22" />
          <circle cx="1300" cy="400" r="22" />
        </g>
      </Motifs>
      {sheet("M0 540C240 500 500 540 780 560s540-20 820 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function WellbeingScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        <path d="M1180 430C1040 330 1000 270 1018 220c16-48 70-50 92-8 22-42 76-40 92 8 18 50-22 110-162 210z" fill="var(--red)" />
        <g fill="var(--leaf)">
          <ellipse cx="920" cy="470" rx="40" ry="16" />
          <ellipse cx="980" cy="490" rx="28" ry="12" />
          <path d="M940 470c0-40 8-70 20-90" stroke="var(--tree)" strokeWidth="8" fill="none" />
        </g>
      </Motifs>
      {sheet("M0 560C260 500 520 540 820 560s500-20 780 10V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function AdventureScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M780 520 980 220l140 180 90-120 220 240H780z", "var(--hill2)", 10)}
        {sheet("M1080 360 1180 220l180 300H1080z", "var(--hill1)", 8)}
        <path d="M980 220 1010 280h-60z" fill="#fff" />
        <path d="M1180 220 1204 270h-48z" fill="#fff" />
        <path d="M900 560c80-80 180-70 260-20" stroke="var(--sun)" strokeWidth="14" fill="none" />
      </Motifs>
      <Ground />
    </>
  );
}

function SportScene() {
  return (
    <>
      <SkyBase />
      {sheet("M0 430h1600v270H0z", "#2f8f4e", 6)}
      <rect x="200" y="500" width="1200" height="8" fill="#fff" opacity="0.7" />
      <circle cx="800" cy="560" r="70" fill="none" stroke="#fff" strokeWidth="8" opacity="0.7" />
      <Motifs>
        <g fill="#fff">
          <rect x="1180" y="300" width="18" height="180" />
          <rect x="1360" y="300" width="18" height="180" />
          <rect x="1180" y="300" width="198" height="16" />
        </g>
        <circle cx="1080" cy="470" r="46" fill="#fff" />
        <path d="M1080 430 1104 456l-8 30h-32l-8-30z" fill="var(--ink)" />
      </Motifs>
      <Ground fill="#246b3c" />
    </>
  );
}

function ReligionScene() {
  return (
    <>
      <g className="orb">
        <circle cx="1120" cy="200" r="90" fill="var(--orb1)" />
        <circle cx="1150" cy="186" r="78" fill="var(--sky)" />
      </g>
      <g className="stars" fill="#fff">
        <path d="m790 90 7 16 16 7-16 7-7 16-7-16-16-7 16-7zM900 60l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM1120 140l6 14 14 6-14 6-6 14-6-14-14-6 14-6zM1490 280l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
      </g>
      <Motifs>
        {sheet("M1080 520V340h160v180", "#f4efe4", 8)}
        <path d="M1080 340h160l-80-70z" fill="var(--sun)" />
        <rect x="1144" y="430" width="32" height="90" fill="var(--ink)" opacity="0.3" />
      </Motifs>
      {sheet("M0 540C260 500 520 540 800 560s540-20 800 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function CalmScene() {
  return (
    <>
      <g className="orb">
        <circle cx="1120" cy="210" r="86" fill="var(--orb1)" />
      </g>
      <g className="stars" fill="#fff">
        <path d="m820 80 6 14 14 6-14 6-6 14-6-14-14-6 14-6zM980 120l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM1400 160l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
      </g>
      {sheet("M0 500c180-40 320 20 500 0s300-60 500-10 360 40 600 0v210H0z", "var(--hill1)", 6)}
      {sheet("M0 560c220-30 400 20 640 0s380-40 560 10 280 20 400 0v130H0z", "var(--hill2)", 6)}
      <Ground />
    </>
  );
}

function CreativityScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        <rect x="980" y="240" width="28" height="220" rx="10" fill="var(--red)" transform="rotate(-18 994 350)" />
        <rect x="1040" y="230" width="28" height="230" rx="10" fill="var(--sun)" transform="rotate(-6 1054 345)" />
        <rect x="1100" y="230" width="28" height="230" rx="10" fill="var(--leaf)" transform="rotate(8 1114 345)" />
        <rect x="1160" y="240" width="28" height="220" rx="10" fill="var(--violet)" transform="rotate(18 1174 350)" />
        <circle cx="1320" cy="280" r="50" fill="var(--sun)" />
        <circle cx="1380" cy="340" r="36" fill="var(--red)" />
        <rect x="860" y="300" width="80" height="80" rx="12" fill="var(--violet)" transform="rotate(16 900 340)" />
      </Motifs>
      {sheet("M0 540C260 500 520 540 800 560s540-20 800 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function EntertainmentScene() {
  return (
    <>
      <SkyBase stars={false} />
      <Motifs>
        {sheet("M860 180h560v40H860z", "var(--sun)", 6)}
        <path d="M900 220c40 80 20 180 0 260h80c-20-80 0-180 40-260z" fill="var(--red)" />
        <path d="M1380 220c-40 80-20 180 0 260h-80c20-80 0-180-40-260z" fill="var(--red)" />
        <g fill="var(--sun)">
          <circle cx="1140" cy="300" r="18" />
          <circle cx="1040" cy="340" r="12" />
          <circle cx="1240" cy="340" r="12" />
        </g>
      </Motifs>
      {sheet("M0 540C260 500 520 540 800 560s540-20 800 8V700H0Z", "var(--hill2)")}
      <Ground />
    </>
  );
}

function InteractiveScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M980 220h180v180H980z", "var(--sun)", 8)}
        {sheet("M1160 220h180v180h-180z", "var(--red)", 8)}
        {sheet("M980 400h180v180H980z", "var(--violet)", 8)}
        {sheet("M1160 400h180v180h-180z", "var(--leaf)", 8)}
        <circle cx="1070" cy="310" r="28" fill="#fff" />
        <circle cx="1250" cy="490" r="28" fill="#fff" />
      </Motifs>
      {sheet("M0 560C260 520 520 550 800 570s540-16 800 6V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function SignLanguageScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        <g fill="#f3d2b3">
          <rect x="980" y="310" width="168" height="176" rx="48" />
          <rect x="996" y="228" width="30" height="108" rx="15" />
          <rect x="1034" y="206" width="30" height="128" rx="15" />
          <rect x="1072" y="214" width="30" height="120" rx="15" />
          <rect x="1110" y="236" width="28" height="98" rx="14" />
          <rect x="1138" y="338" width="78" height="30" rx="15" transform="rotate(28 1138 353)" />
        </g>
        <g fill="#e8c09a">
          <rect x="1188" y="336" width="148" height="156" rx="44" />
          <rect x="1204" y="262" width="26" height="96" rx="13" />
          <rect x="1238" y="244" width="26" height="112" rx="13" />
          <rect x="1272" y="252" width="26" height="104" rx="13" />
          <rect x="1306" y="272" width="24" height="86" rx="12" />
          <rect x="1330" y="360" width="68" height="26" rx="13" transform="rotate(28 1330 373)" />
        </g>
        <g fill="var(--sun)">
          <circle cx="900" cy="300" r="16" />
          <circle cx="940" cy="250" r="12" />
          <circle cx="880" cy="360" r="10" />
        </g>
      </Motifs>
      {sheet("M0 540C260 500 520 540 800 560s540-20 800 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

function TvChannelScene() {
  return (
    <>
      <SkyBase />
      <Motifs>
        {sheet("M980 220h400v250H980z", "var(--ink)", 8)}
        <rect x="1010" y="250" width="340" height="190" rx="16" fill="var(--sky)" />
        <circle cx="1180" cy="345" r="40" fill="var(--sun)" />
        <path d="M1166 345 1198 364v-38z" fill="#fff" />
        <rect x="1140" y="470" width="80" height="24" fill="var(--ink)" />
        <g fill="var(--red)">
          <circle cx="900" cy="300" r="14" />
          <circle cx="940" cy="250" r="10" />
        </g>
      </Motifs>
      {sheet("M0 540C260 500 520 540 800 560s540-20 800 8V700H0Z", "var(--hill1)")}
      <Ground />
    </>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  music: MusicScene,
  "cartoons-stories": CartoonsScene,
  learning: LearningScene,
  nature: NatureScene,
  science: ScienceScene,
  family: FamilyScene,
  wellbeing: WellbeingScene,
  adventure: AdventureScene,
  sport: SportScene,
  religion: ReligionScene,
  calm: CalmScene,
  creativity: CreativityScene,
  entertainment: EntertainmentScene,
  interactive: InteractiveScene,
  "sign-language": SignLanguageScene,
  "tv-channel": TvChannelScene,
};

/** Category paper scene. Day and night keep the shared sky tokens. */
export function TopicScene({ slug }: { slug: string }) {
  const draw = SCENES[slug];
  if (!draw) return <Scene />;
  return (
    <svg className="paper-scene paper-topic-scene" viewBox="0 0 1600 700" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      {draw()}
    </svg>
  );
}
