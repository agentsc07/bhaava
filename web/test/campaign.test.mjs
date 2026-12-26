import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const campaign = JSON.parse(readFileSync(new URL("../app/campaign.json", import.meta.url)));
const stall = readFileSync(new URL("../app/scene/Stall.js", import.meta.url), "utf8");

test("the locked offer appears once in the whole campaign", () => {
  assert.equal(JSON.stringify(campaign).split("seventy-nine").length - 1, 1 + campaign.facts.price.filter((x) => x.includes("seventy-nine")).length);
});
test("no line around the offer changes it", () => {
  const around = [...Object.values(campaign.leads), ...Object.values(campaign.topics).map((t) => t.cup), ...Object.values(campaign.moods).flatMap((m) => [...m.asks, ...m.closings])].join("\n");
  assert.doesNotMatch(around, /\b(gang|treat|just for you|near you|free|refill|round|discount|extra|deal|special|people|hurry|last chance)\b/i);
  assert.doesNotMatch(stall, /one more round/i);
});
test("every kind of viewer has a lead-in", () => {
  assert.deepEqual(Object.keys(campaign.leads).sort(), [...Object.keys(campaign.lives), "none"].sort());
});
