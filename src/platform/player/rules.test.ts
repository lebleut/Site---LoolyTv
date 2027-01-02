import assert from "node:assert/strict";
import test from "node:test";
import { nextCountdownSeconds, shouldHandleEnded } from "./rules.ts";

test("countdown is 3 seconds under one minute, otherwise 8", () => {
  assert.equal(nextCountdownSeconds(12), 3);
  assert.equal(nextCountdownSeconds(60), 8);
  assert.equal(nextCountdownSeconds(0), 8);
});

test("ended runs once per video", () => {
  assert.equal(shouldHandleEnded(null, "abc"), true);
  assert.equal(shouldHandleEnded("abc", "abc"), false);
  assert.equal(shouldHandleEnded("abc", "def"), true);
});
