import type { ReactNode } from "react";
import { lalezar, readex } from "./fonts";
import "./paper.css";

export function PaperRoot({
  children,
  time = "day",
}: {
  children: ReactNode;
  time?: "day" | "night";
}) {
  return (
    <div className={`paper-root ${lalezar.variable} ${readex.variable}`} data-time={time}>
      {children}
    </div>
  );
}
