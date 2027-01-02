import type { CatalogTopic, CatalogTopicsResponse } from "./catalog-types";

export type TopicFilterChip = {
  slug: string;
  label: string;
};

export function topicFamily(
  catalog: CatalogTopicsResponse | null,
  slug: string,
): { parent: CatalogTopic; chips: TopicFilterChip[] } | null {
  const tree = catalog?.tree ?? [];
  const parent =
    tree.find((topic) => topic.slug === slug) ??
    tree.find((topic) => (topic.children ?? []).some((child) => child.slug === slug));
  if (!parent || !(parent.children ?? []).length) return null;
  return {
    parent,
    chips: [
      { slug: parent.slug, label: parent.label },
      ...(parent.children ?? []).map((child) => ({ slug: child.slug, label: child.label })),
    ],
  };
}
