// A clear need is enough without a feeling. A loss, a danger or a wish to be left alone is never read more lightly because of it.
import assert from "node:assert/strict";
import test from "node:test";
import { FEELING } from "../lib/understand.js";
import { SAMPLE, STREET, areaOf, onStreet, spotOf } from "../lib/street.js";
import { straight } from "../lib/metres.js";

const p = (o) => ({ cheerful: 0, straight: 0, gentle: 0, comfort: 0, grief: 0, no_ads: 0, danger: 0, unclear: 0, ...o });
test("hungry, with no feeling said, is enough to act on", () => {
  assert.equal(FEELING.light(p({ unclear: 0.62, straight: 0.18, gentle: 0.1 }), true), "straight");
  assert.equal(FEELING.light(p({ unclear: 0.95 }), true), "straight"); // no mood leads: the plain manner
  assert.equal(FEELING.light(p({ unclear: 0.95 }), false), null); // gibberish stays unclear
  assert.equal(FEELING.light(p({ unclear: 0.4, gentle: 0.35, comfort: 0.13 }), true, true), "gentle"); // a trace of sadness in one bare word
});
test("signs of a loss, danger or wanting peace always stop it", () => {
  for (const heavy of [{ grief: 0.12 }, { danger: 0.12 }, { no_ads: 0.12 }, { comfort: 0.3 }]) for (const everyday of [true, false]) assert.equal(FEELING.light(p({ straight: 0.6, ...heavy }), true, everyday), null);
  assert.equal(FEELING.decide(p({ grief: 0.3, cheerful: 0.7 }), "cheerful"), "leave");
  assert.equal(FEELING.decide(p({ danger: 0.3, cheerful: 0.7 }), "cheerful"), "danger");
});
test("the sample street holds only our own shops, each a round number of metres away", () => {
  assert.equal(areaOf([], SAMPLE), STREET);
  assert.equal(onStreet({ id: "gulab", brand: "" }), true);
  assert.equal(onStreet({ id: "gulab", brand: "someone" }), false);
  assert.equal(onStreet({ id: "a-new-shop", brand: "" }), false);
  assert.equal(Math.round(straight(STREET, spotOf({ id: "gulab" }))), 700);
});
