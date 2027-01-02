import type { ReactNode } from "react";

export function Rail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="paper-rail">
      <h2>{title}</h2>
      <div className="paper-track" data-row="">
        {children}
      </div>
    </section>
  );
}
