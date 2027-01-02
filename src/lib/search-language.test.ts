import assert from "node:assert/strict";
import test from "node:test";
import type { AppPlaylist } from "./catalog-types.ts";
import { rankPlaylistsByLocale, searchFavoriteLanguages } from "./search-language.ts";

function playlist(id: string, language: string | null): AppPlaylist {
  return { id, title: id, videoCount: 1, language };
}

test("search favorites put the interface language first", () => {
  assert.equal(searchFavoriteLanguages("fr"), "fr,en,ar,es");
  assert.equal(searchFavoriteLanguages("ar"), "ar,en,fr,es");
});

test("search results keep the interface language ahead of other languages", () => {
  const ranked = rankPlaylistsByLocale(
    [playlist("en1", "en"), playlist("fr1", "fr"), playlist("any", null), playlist("fr2", "fr"), playlist("ar1", "ar")],
    "fr",
  );
  assert.deepEqual(
    ranked.map((item) => item.id),
    ["fr1", "fr2", "any", "en1", "ar1"],
  );
});
