/**
 * YouTube titles carry emojis, hashtags and "| channel | keywords" tails.
 * Display only: search and storage keep the original title.
 */
export function displayTitle(title: string): string {
  const flat = title
    .replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}|\uFE0F|\u200D/gu, (char) =>
      char === "™" || char === "®" || char === "©" ? char : " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  const plain = flat.replace(/#[^ #]+/g, "").replace(/\s+/g, " ").trim() || flat;
  const head = plain.split(/\s*[|•]\s*/).find((part) => part.length >= 8) || plain;
  return head.replace(/^[\s\-–!.,]+|[\s\-–|+,.]+$/g, "") || flat || title.trim();
}
