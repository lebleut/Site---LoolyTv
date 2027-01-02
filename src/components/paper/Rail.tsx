import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

export function Rail({
  title,
  moreHref,
  moreLabel,
  children,
}: {
  title: string;
  moreHref?: string;
  moreLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="paper-rail">
      <header>
        <h2>{title}</h2>
        {moreHref && moreLabel ? (
          <Link className="paper-more" href={moreHref} data-f="">
            {moreLabel}
          </Link>
        ) : null}
      </header>
      <div className="paper-track" data-row="">
        {children}
      </div>
    </section>
  );
}
