"use client";

/** YouTube returns a 120 px placeholder when a cover is gone. */
export function CoverImage({
  src,
  srcSet,
  sizes,
  fallback,
  width,
  height,
  className,
}: {
  src: string;
  srcSet?: string;
  sizes?: string;
  fallback?: string | null;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      onLoad={(event) => {
        const image = event.currentTarget;
        if (image.naturalWidth !== 120) return;
        if (fallback && image.src !== fallback) {
          image.src = fallback;
          return;
        }
        const card = image.closest(".paper-card, .paper-char, .paper-stage-card");
        if (card instanceof HTMLElement) card.hidden = true;
      }}
    />
  );
}
