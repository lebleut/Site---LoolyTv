export const SEARCH_KEYBOARDS = ["latin", "arabic", "spanish"] as const;

export type SearchKeyboard = (typeof SEARCH_KEYBOARDS)[number];

const LATIN = "abcdefghijklmnopqrstuvwxyz".split("");
const ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
const SPANISH = "abcdefghijklmnñopqrstuvwxyz".split("");

const LETTERS: Record<SearchKeyboard, string[]> = {
  latin: LATIN,
  arabic: ARABIC,
  spanish: SPANISH,
};

/** Short names stay in the script of the keyboard itself. */
export const SEARCH_KEYBOARD_MARK: Record<SearchKeyboard, string> = {
  latin: "ABC",
  arabic: "عربي",
  spanish: "ES",
};

export function defaultSearchKeyboard(locale: string): SearchKeyboard {
  if (locale === "ar") return "arabic";
  if (locale === "es") return "spanish";
  return "latin";
}

export function nextSearchKeyboard(current: SearchKeyboard): SearchKeyboard {
  const index = SEARCH_KEYBOARDS.indexOf(current);
  return SEARCH_KEYBOARDS[(index + 1) % SEARCH_KEYBOARDS.length] ?? "latin";
}

export function searchKeyboardLetters(layout: SearchKeyboard): string[] {
  return LETTERS[layout];
}
