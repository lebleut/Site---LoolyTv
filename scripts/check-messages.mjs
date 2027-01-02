import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "messages");
const locales = ["en", "fr", "ar", "es"];

function keys(value, prefix = "") {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key));
}

const sets = Object.fromEntries(
  locales.map((locale) => {
    const data = JSON.parse(fs.readFileSync(path.join(dir, `${locale}.json`), "utf8"));
    return [locale, new Set(keys(data))];
  }),
);

const english = sets.en;
let failed = false;
for (const locale of locales) {
  for (const key of english) {
    if (!sets[locale].has(key)) {
      console.error(`${locale} is missing ${key}`);
      failed = true;
    }
  }
  for (const key of sets[locale]) {
    if (!english.has(key)) {
      console.error(`${locale} has extra key ${key}`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log("messages ok");
