import type { CatalogTopic, CatalogTopicsResponse } from "./catalog-types";

export type TopicTone = {
  background: string;
  color: string;
};

const PARENT_TOPIC_TONES: Record<string, TopicTone> = {
  "cartoons-stories": { background: "#ffe8e6", color: "#b4232a" },
  music: { background: "#ececff", color: "#3f3fb0" },
  learning: { background: "#e2f7f1", color: "#0b6d58" },
  science: { background: "#e5f6fd", color: "#0b6f8c" },
  nature: { background: "#e5f6ea", color: "#1f7a38" },
  creativity: { background: "#fff0e6", color: "#c2410c" },
  sport: { background: "#fff4d6", color: "#9a6700" },
  entertainment: { background: "#f6e8fb", color: "#8a2ea8" },
  wellbeing: { background: "#e3f8f4", color: "#0f766e" },
  adventure: { background: "#e7f1fc", color: "#1d4f91" },
  family: { background: "#fde8f1", color: "#be185d" },
  calm: { background: "#eef1ff", color: "#4338ca" },
  religion: { background: "#f1eafe", color: "#6d28d9" },
  interactive: { background: "#e6f8fb", color: "#0e7490" },
  "tv-channel": { background: "#eef1f6", color: "#475569" },
  "sign-language": { background: "#e8f4ff", color: "#1d4ed8" },
};

const FALLBACK_TONE: TopicTone = {
  background: "#eef1f6",
  color: "#3d4a66",
};

export type ResolvedPlaylistTopic = {
  slug: string;
  label: string;
  parentSlug: string;
  tone: TopicTone;
};

function topicIndex(topics: CatalogTopicsResponse | null): Map<string, CatalogTopic> {
  const index = new Map<string, CatalogTopic>();
  for (const item of topics?.items ?? []) {
    index.set(item.slug, item);
  }
  for (const parent of topics?.tree ?? []) {
    index.set(parent.slug, parent);
    for (const child of parent.children ?? []) {
      index.set(child.slug, child);
    }
  }
  return index;
}

export function resolvePlaylistTopics(
  slugs: string[] | undefined,
  topics: CatalogTopicsResponse | null,
): ResolvedPlaylistTopic[] {
  if (!slugs?.length) return [];
  const index = topicIndex(topics);
  const seen = new Set<string>();
  const resolved: ResolvedPlaylistTopic[] = [];

  for (const slug of slugs) {
    const key = slug.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const topic = index.get(key);
    const parentSlug = topic?.parentSlug || (topic?.isParent ? topic.slug : key);
    resolved.push({
      slug: key,
      label: topic?.label?.trim() || key,
      parentSlug,
      tone: PARENT_TOPIC_TONES[parentSlug] ?? FALLBACK_TONE,
    });
  }

  return resolved;
}
