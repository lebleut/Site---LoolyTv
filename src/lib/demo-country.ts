const LANGUAGE_COUNTRY: Record<string, string> = {
  en: "US",
  fr: "FR",
  ar: "SA",
  es: "ES",
};

const ISO_COUNTRY = /^[A-Z]{2}$/;

/** Vercel uses XX when the country is unknown and T1 for Tor. */
function usableCountry(value: string | null | undefined): string | null {
  const country = value?.trim().toUpperCase() ?? "";
  if (!ISO_COUNTRY.test(country) || country === "XX" || country === "T1") return null;
  return country;
}

/** Browser/OS locale region. Used only when the connection country is unknown. */
export function countryFromAcceptLanguage(header: string | null): string {
  const tags = (header ?? "")
    .split(",")
    .map((part) => part.split(";")[0]?.trim())
    .filter((tag): tag is string => !!tag);
  for (const tag of tags) {
    const region = tag.split("-")[1];
    if (region && /^[A-Za-z]{2}$/.test(region)) return region.toUpperCase();
  }
  for (const tag of tags) {
    const language = tag.split("-")[0]?.toLowerCase() ?? "";
    if (LANGUAGE_COUNTRY[language]) return LANGUAGE_COUNTRY[language];
  }
  return "US";
}

/**
 * Country used to hide videos that cannot play in the visitor's country.
 * The connection country wins. A country chosen by the browser is never trusted.
 */
export function visitorCountry(headerList: { get(name: string): string | null }): string {
  return (
    usableCountry(headerList.get("x-vercel-ip-country")) ??
    countryFromAcceptLanguage(headerList.get("accept-language"))
  );
}
