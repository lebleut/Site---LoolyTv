import assert from "node:assert/strict";
import test from "node:test";
import { displayTitle } from "./display-title.ts";
import { isKidVideo } from "./kid-filter.ts";
import { fallbackCoverUrl, isMissingCover } from "./cover-fallback.ts";
import { bestIndex, isBackKey } from "../platform/remote/score.ts";
import { catalogCacheKey, normalizeCatalogQuery } from "../platform/catalog/normalize.ts";
import { createCatalogCache } from "../platform/catalog/cache.ts";
import { timeOfDay } from "../platform/paper/time.ts";

test("display titles drop emoji, hashtags and keyword tails", () => {
  assert.equal(displayTitle("At Home #shorts #teletubbies"), "At Home");
  assert.equal(displayTitle("Ben and Holly's Little Kingdom 🏰 Triple Episodes"), "Ben and Holly's Little Kingdom Triple Episodes");
  assert.equal(displayTitle("Learn Colors | CoComelon | Nursery Rhymes"), "Learn Colors");
  assert.equal(displayTitle("كلمات الطفل الاولى | المرحلة الاولى"), "كلمات الطفل الاولى");
  assert.equal(displayTitle("🎵🎵🎵"), "🎵🎵🎵");
  assert.equal(displayTitle("تعلم الألوان | كوكوميلون | أغاني"), "تعلم الألوان");
});

test("kid filter keeps only Made for Kids videos that can play", () => {
  assert.equal(isKidVideo({ id: "a", youtubeId: "a", title: "A", duration: 10, madeForKids: true }), true);
  assert.equal(isKidVideo({ id: "b", youtubeId: "b", title: "B", duration: 10, madeForKids: false }), false);
  assert.equal(isKidVideo({ id: "c", youtubeId: "c", title: "C", duration: 10, madeForKids: true, embedBlocked: true }), false);
});

test("missing covers are the 120px YouTube placeholder", () => {
  assert.equal(isMissingCover({ naturalWidth: 120 }), true);
  assert.equal(isMissingCover({ naturalWidth: 320 }), false);
  assert.equal(fallbackCoverUrl("abc"), "https://i.ytimg.com/vi/abc/mqdefault.jpg");
});

test("remote scoring moves to the nearest box in that direction", () => {
  const from = { left: 0, right: 40, top: 0, bottom: 40 };
  const boxes = [
    from,
    { left: 60, right: 100, top: 0, bottom: 40 },
    { left: 60, right: 100, top: 80, bottom: 120 },
  ];
  assert.equal(bestIndex(from, boxes, "right"), 1);
  assert.equal(bestIndex(from, boxes, "down"), 2);
  assert.equal(bestIndex(from, boxes, "left"), -1);
  assert.equal(isBackKey("Escape", 27), true);
  assert.equal(isBackKey("Unidentified", 10009), true);
});

test("remote scoring mirrors in right-to-left boxes", () => {
  const from = { left: 200, right: 240, top: 0, bottom: 40 };
  const boxes = [
    { left: 140, right: 180, top: 0, bottom: 40 },
    { left: 260, right: 300, top: 0, bottom: 40 },
  ];
  assert.equal(bestIndex(from, boxes, "left"), 0);
  assert.equal(bestIndex(from, boxes, "right"), 1);
});

test("catalog cache keys ignore parameter order and case", () => {
  const left = normalizeCatalogQuery({ lang: "FR", country: "tn", age: "AGE_2_4" });
  const right = normalizeCatalogQuery({ age: "AGE_2_4", country: "TN", lang: "fr" });
  assert.equal(left, right);
  assert.equal(catalogCacheKey("tn", "/home", left), `/api/catalog/TN/home?${left}`);
});

test("catalog cache returns a fresh value, then a stale one", () => {
  let now = 1_000;
  const cache = createCatalogCache(() => now);
  cache.set("home", { ok: true }, 100, 100);
  assert.deepEqual(cache.get("home"), { value: { ok: true }, stale: false });
  now = 1_150;
  assert.deepEqual(cache.get("home"), { value: { ok: true }, stale: true });
  now = 1_300;
  assert.equal(cache.get("home"), null);
});

test("night starts at 19:00 local time", () => {
  assert.equal(timeOfDay(new Date("2027-01-02T18:59:00")), "day");
  assert.equal(timeOfDay(new Date("2027-01-02T19:00:00")), "night");
  assert.equal(timeOfDay(new Date("2027-01-02T06:59:00")), "night");
  assert.equal(timeOfDay(new Date("2027-01-02T07:00:00")), "day");
});
