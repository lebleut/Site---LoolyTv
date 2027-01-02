import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultSearchKeyboard,
  nextSearchKeyboard,
  searchKeyboardLetters,
  searchKeyboardMark,
  searchKeyboardVariants,
} from "./search-keyboard.ts";

test("search keyboard follows the interface language by default", () => {
  assert.equal(defaultSearchKeyboard("ar"), "arabic");
  assert.equal(defaultSearchKeyboard("es"), "spanish");
  assert.equal(defaultSearchKeyboard("fr"), "latin");
  assert.equal(defaultSearchKeyboard("en"), "latin");
});

test("search keyboard cycles latin, arabic, then spanish", () => {
  assert.equal(nextSearchKeyboard("latin"), "arabic");
  assert.equal(nextSearchKeyboard("arabic"), "spanish");
  assert.equal(nextSearchKeyboard("spanish"), "latin");
});

test("spanish keyboard includes enye and arabic stays in arabic letters", () => {
  assert.equal(searchKeyboardLetters("spanish").includes("ñ"), true);
  assert.equal(searchKeyboardLetters("arabic").includes("ب"), true);
  assert.equal(searchKeyboardLetters("latin").includes("a"), true);
});

test("keyboard mark uses one or two characters of the selected language", () => {
  assert.equal(searchKeyboardMark("latin", "fr"), "FR");
  assert.equal(searchKeyboardMark("latin", "en"), "EN");
  assert.equal(searchKeyboardMark("arabic", "fr"), "ع");
  assert.equal(searchKeyboardMark("spanish", "fr"), "ES");
});

test("long press offers accented and language-specific letters", () => {
  assert.deepEqual(searchKeyboardVariants("latin", "e"), ["é", "è", "ê", "ë"]);
  assert.deepEqual(searchKeyboardVariants("spanish", "n"), ["ñ"]);
  assert.deepEqual(searchKeyboardVariants("arabic", "ا"), ["أ", "إ", "آ"]);
  assert.deepEqual(searchKeyboardVariants("latin", "b"), []);
});
