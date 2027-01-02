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

const LATIN_VARIANTS: Record<string, string[]> = {
  a: ["à", "â", "ä", "á"],
  c: ["ç"],
  e: ["é", "è", "ê", "ë"],
  i: ["î", "ï", "í"],
  n: ["ñ"],
  o: ["ô", "ö", "œ", "ó"],
  u: ["ù", "û", "ü", "ú"],
  y: ["ÿ"],
};

const SPANISH_VARIANTS: Record<string, string[]> = {
  a: ["á"],
  e: ["é"],
  i: ["í"],
  n: ["ñ"],
  o: ["ó"],
  u: ["ú", "ü"],
};

const ARABIC_VARIANTS: Record<string, string[]> = {
  ا: ["أ", "إ", "آ"],
  ه: ["ة"],
  و: ["ؤ"],
  ي: ["ى", "ئ"],
};

const VARIANTS: Record<SearchKeyboard, Record<string, string[]>> = {
  latin: LATIN_VARIANTS,
  arabic: ARABIC_VARIANTS,
  spanish: SPANISH_VARIANTS,
};

export const SEARCH_KEY_HOLD_MS = 450;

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

/** One or two characters of the selected keyboard language. */
export function searchKeyboardMark(layout: SearchKeyboard, locale: string): string {
  if (layout === "arabic") return "ع";
  if (layout === "spanish") return "ES";
  return locale === "fr" ? "FR" : "EN";
}

export function searchKeyboardVariants(layout: SearchKeyboard, letter: string): string[] {
  return VARIANTS[layout][letter] ?? [];
}
