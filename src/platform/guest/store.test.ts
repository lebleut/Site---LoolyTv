import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_GUEST, rememberResume, toggleShelf, type ShelfItem } from "./store.ts";

const item = (id: string): ShelfItem => ({ id, title: id, thumbnail: null, videoCount: 3 });

test("shelf keeps at most 20 playlists and can remove one", () => {
  let state = { ...EMPTY_GUEST, shelf: [], resume: [] };
  for (let i = 0; i < 22; i += 1) state = toggleShelf(state, item(`p${i}`));
  assert.equal(state.shelf.length, 20);
  state = toggleShelf(state, item("p0"));
  assert.equal(state.shelf.some((entry) => entry.id === "p0"), false);
});

test("resume keeps the latest point per playlist, 50 at most", () => {
  let state = { ...EMPTY_GUEST, shelf: [], resume: [] };
  for (let i = 0; i < 52; i += 1) {
    state = rememberResume(state, {
      playlistId: `p${i}`,
      videoId: `v${i}`,
      positionSeconds: i,
      durationSeconds: 100,
      updatedAt: i,
      title: `p${i}`,
      thumbnail: null,
      videoCount: 2,
    });
  }
  assert.equal(state.resume.length, 50);
  assert.equal(state.resume[0]?.playlistId, "p51");
  state = rememberResume(state, {
    playlistId: "p51",
    videoId: "v51b",
    positionSeconds: 12,
    durationSeconds: 100,
    updatedAt: 99,
    title: "p51",
    thumbnail: null,
    videoCount: 2,
  });
  assert.equal(state.resume.filter((entry) => entry.playlistId === "p51").length, 1);
  assert.equal(state.resume[0]?.videoId, "v51b");
});
