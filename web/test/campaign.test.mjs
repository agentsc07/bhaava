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
