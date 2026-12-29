import assert from "node:assert/strict";
import test from "node:test";
import { problems } from "../lib/speech.js";

test("a number heard as a figure is the same number, and a different one is caught", () => {
  const fact = (lang, text, heard) => problems(heard, { text, lang, facts: {} });
  assert.deepEqual(fact("en", "One cup, for one person.", "1 cup for 1 person."), []);
  assert.deepEqual(fact("te", "ఒక టిన్‌లో ఎనిమిది ముక్కలు.", "ఒక టిన్లో 8 ముక్కలు."), []);
  assert.deepEqual(fact("te", "ఒక టిన్‌లో ఎనిమిది ముక్కలు.", "ఒక టిన్లో 6 ముక్కలు."), ["a number"]);
  assert.ok(fact("en", "One cup, for one person.", "Hello there").includes("wording"));
  const offer = (heard) => problems(heard, { text: "Dal makhani, 89 rupees, from Lakshmi Stores.", lang: "en", facts: { price: 89, shop: "Lakshmi Stores", product: "Dal makhani" } });
  assert.deepEqual(offer("Dal makhani, 89 rupees from Lakshmi Stores."), []);
  assert.deepEqual(offer("Dal makhani, 98 rupees from Lakshmi Stores."), ["price", "another number"]);
});
