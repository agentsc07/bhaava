import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { allowedLine } from "../app/api/check.js";

const campaign = JSON.parse(readFileSync(new URL("../app/campaign.json", import.meta.url)));
const { en, ...others } = campaign.languages;
const shape = (value) => (Array.isArray(value) ? "list" : value && typeof value === "object" ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])])) : typeof value);
const around = (l) => [...Object.values(l.leads), ...Object.values(l.cup).flat(), ...Object.values(l.topics).map((t) => t.cup), ...Object.values(l.moods).flatMap((m) => [...m.openings, ...m.asks, ...m.closings])].join("\n");

test("every language has every line", () => {
  for (const other of Object.values(others)) assert.deepEqual(shape(other), shape(en));
});
test("the price is spoken in one line only, the locked offer", () => {
  const spoken = { en: "seventy-nine", hi: "उन्यासी", te: "డెబ్బై తొమ్మిది" };
  for (const [lang, l] of Object.entries(campaign.languages)) {
    assert.ok(l.offer.includes(spoken[lang]));
    assert.ok(!around(l).includes(spoken[lang]) && !/79|₹/.test(around(l)));
  }
});
test("no line around the offer changes it", () => {
  assert.doesNotMatch(around(en), /\b(gang|treat|just for you|near you|free|refill|round|discount|extra|deal|special|people|hurry|last chance)\b/i);
  assert.doesNotMatch(around(others.hi), /मुफ़्त|फ़्री|छूट|ख़ास|सिर्फ़ आप/);
  assert.doesNotMatch(around(others.te), /ఉచిత|ఫ్రీ|తగ్గింపు|ప్రత్యేక|మీ కోసమే/);
});
test("the examples shown to the writing model obey its own rules", () => {
  for (const [lang, l] of Object.entries(campaign.languages)) for (const [, line] of l.examples) assert.ok(allowedLine(line, lang), line);
});

test("everyday Hindi words are not mistaken for nicknames, and familiar verbs are caught", async () => {
  const { ADDRESS } = await import("../lib/words.js"), { allowedTalk, familiar } = await import("../app/api/check.js");
  assert.equal("बस पाँच मिनट में तैयार।".match(ADDRESS), null);
  assert.deepEqual("अरे यार, सुनिए".match(ADDRESS), ["यार"]);
  assert.ok(familiar("रुको, देखो।", "hi")); assert.ok(!familiar("रुकिए, देखिए।", "hi"));
  assert.ok(allowedTalk("Rice again? This one goes with roti also.", "en"));
  assert.ok(!allowedTalk("Only forty for you, boss.", "en")); assert.ok(!allowedTalk("About 12 pieces in one plate.", "en", { known: "Eight pieces" }));
  for (const line of ["It is fresh enough, in sugar syrup.", "Just now from my oven, still hot.", "Arre, ours is the real thing!"]) assert.ok(!allowedTalk(line, "en", { known: "Hot from the oven" }), line);
  assert.ok(allowedTalk("Yes, fresh every morning.", "en", { known: "Made fresh every morning" })); assert.ok(!allowedTalk("हाँ, बिल्कुल ताज़ा है।", "hi"));
  assert.ok(allowedTalk("Yes, about 8 pieces in one plate.", "en", { known: "about 8 pieces" }));
});
