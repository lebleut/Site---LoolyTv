import { Lalezar, Readex_Pro } from "next/font/google";

export const lalezar = Lalezar({
  weight: "400",
  subsets: ["latin", "latin-ext", "arabic"],
  variable: "--font-lalezar",
  display: "swap",
});

export const readex = Readex_Pro({
  subsets: ["latin", "latin-ext", "arabic"],
  variable: "--font-readex",
  display: "swap",
});
