import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "red" | "paper" | "ink";
  small?: boolean;
  children: ReactNode;
};

export function PaperButton({ tone = "red", small = false, className = "", children, ...rest }: Props) {
  const classes = ["paper-btn", tone === "red" ? "" : tone, small ? "small" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
