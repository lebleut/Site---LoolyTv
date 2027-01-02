/** Shared Open Graph image until page-type artwork exists. */
export const OG_IMAGE = {
  url: "/brand/og.jpg?v=20260827",
  width: 1200,
  height: 675,
  alt: "LoolyTv",
} as const;

export function pageOpenGraph(title: string, description: string, url: string) {
  return {
    title,
    description,
    url,
    siteName: "LoolyTv",
    type: "website" as const,
    images: [OG_IMAGE],
  };
}
