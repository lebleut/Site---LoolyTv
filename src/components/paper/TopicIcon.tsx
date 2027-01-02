const PATHS: Record<string, string> = {
  music: "M17 8 41 4v28a7 6 0 1 1-5-5.7V15l-14 2.5V37a7 6 0 1 1-5-5.7z",
  "cartoons-stories": "M4 9c8-3 14-2 20 2 6-4 12-5 20-2v29c-8-3-14-2-20 2-6-4-12-5-20-2z",
  learning: "M24 6 2 17l22 11 17-8.5V32h4V17ZM11 26v9c7 7 19 7 26 0v-9l-13 6.5z",
  nature: "M42 5C18 5 6 17 8 34l-4 8 4 2 4-7c18 3 30-8 30-32ZM14 32c4-9 11-15 20-19-7 6-13 12-16 20z",
  science: "M24 11a13 13 0 0 1 12.5 9.5C44 17 48 13 46 11c-2-3-10-1-18 3l-4-3ZM11 24a13 13 0 0 0 25.8 2.3C28 32 8 40 3 36c-3-3 2-9 8-14z",
  family: "M24 4 3 22h6v21h11V31h8v12h11V22h6z",
  wellbeing: "M24 43C8 31 3 23 5 14 8 4 20 4 24 13 28 4 40 4 43 14c2 9-3 17-19 29z",
  adventure: "m24 3 6 14 15 1-11.5 10L37 43 24 35 11 43l3.5-15L3 18l15-1z",
  sport: "M24 4a20 20 0 1 0 0 40 20 20 0 0 0 0-40Zm0 12 8 6-3 9H19l-3-9z",
  religion: "M30 5a19 19 0 1 0 13 27A16 16 0 0 1 30 5Z",
  creativity: "M24 6c-8 0-14 6-14 13 0 4 2 8 6 10v5h16v-5c4-2 6-6 6-10 0-7-6-13-14-13zM18 38h12v4H18z",
  entertainment: "M6 14h36v24H6zm8-8h8l4 8h-8zm12 0h8l4 8h-8z",
  calm: "M30 8a16 16 0 1 0 10 28 13 13 0 1 1-10-28zM8 34c5-6 12-6 17 0H8z",
  interactive: "M18 8h12v8h8v12h-8v8H18v-8H10V16h8z",
  "sign-language": "M16 40V22c0-3 2-5 4-5s4 2 4 5v-8c0-3 2-5 4-5s4 2 4 5v-4c0-3 2-5 4-5s4 2 4 5v16c0 8-6 14-12 14h-2c-6 0-10-4-10-10z",
  "tv-channel": "M4 10h40v24H4zm16 24h8v6h-8zM12 40h24v4H12z",
};

const FALLBACK = "M8 10h32v28H8zm6 6h20v4H14zm0 8h14v4H14z";

export function TopicIcon({ slug }: { slug: string }) {
  return (
    <svg className="paper-ico paper-topic-ico" viewBox="0 0 48 48" aria-hidden="true">
      <path d={PATHS[slug] ?? FALLBACK} />
    </svg>
  );
}
