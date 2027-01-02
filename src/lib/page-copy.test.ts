import assert from "node:assert/strict";
import test from "node:test";
import { characterIntroduction, passesIndexThreshold, topicIntroduction } from "./page-copy.ts";

test("index threshold accepts a human label that differs from the slug", () => {
  const music = topicIntroduction("en", "music", "Music");
  assert.equal(passesIndexThreshold(12, "Music", "music", music), true);
  assert.equal(passesIndexThreshold(12, "music", "music", music), false);
  assert.equal(passesIndexThreshold(11, "Music", "music", music), false);
  assert.equal(passesIndexThreshold(40, "Bluey", "bluey", characterIntroduction("en", "Bluey")), true);
});
