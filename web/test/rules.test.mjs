import test from "node:test";
import assert from "node:assert/strict";
import { lastHour, percentPrice, priceFor, ruleProblems } from "../lib/rules.js";

const shop = { id: "s", open: "09:00", close: "22:00" }, product = { id: "tea", price: 50, lowest: 35 }, campaign = { id: "c", most: 30, money: 100, given: 0 };
const rule = (id, kind, price, more = {}) => ({ id, kind, price, product: "tea", campaign: "c", shop: "", day: "", starts: "", ends: "", units: 0, used: 0, on_: 1, ...more });
const at = (more) => priceFor({ product, stock: {}, campaign, rules: [], shop, now: { day: "2026-12-29", time: "21:30" }, weather: {}, visitor: {}, ...more });

test("the best single rule for the customer applies, never two together", () => {
  const got = at({ rules: [rule("a", "lasthour", 45), rule("b", "rain", 40)], weather: { rain: true } });
  assert.deepEqual([got.price, got.was, got.rule.id], [40, 50, "b"]);
});
test("never below the lowest price, never above the biggest discount", () => {
  assert.equal(at({ rules: [rule("a", "lasthour", 30)] }).price, 50);
  assert.equal(at({ rules: [rule("a", "lasthour", 36)], campaign: { ...campaign, most: 10 } }).price, 50);
});
test("when the discount money runs out the normal price returns", () => {
  assert.equal(at({ rules: [rule("a", "lasthour", 40)], campaign: { ...campaign, given: 90 } }).price, 40);
  assert.equal(at({ rules: [rule("a", "lasthour", 40)], campaign: { ...campaign, given: 91 } }).price, 50);
});
test("a rule stops by itself: stock gone, time over, another day, not recorded", () => {
  assert.equal(at({ rules: [rule("a", "stock", 40, { units: 20, used: 19 })] }).price, 40);
  assert.equal(at({ rules: [rule("a", "stock", 40, { units: 20, used: 20 })] }).price, 50);
  assert.equal(at({ rules: [rule("a", "stock", 40, { units: 20, ends: "20:00" })] }).price, 50);
  assert.equal(at({ rules: [rule("a", "hours", 40, { starts: "16:00", ends: "18:00" })] }).price, 50);
  assert.equal(at({ rules: [rule("a", "lasthour", 40, { day: "2026-12-30" })] }).price, 50);
  assert.equal(at({ rules: [rule("a", "lasthour", 40)], ready: () => false }).price, 50);
});
test("mood can never change a price, up or down", () => {
  const rules = [rule("a", "lasthour", 45), rule("b", "more", 40), rule("c", "first", 38)];
  const plain = at({ rules });
  for (const mood of ["gentle", "cheerful", "straight", "comfort", "grief", "desperate"]) for (const put of [{ mood }, { feeling: mood }, { visitor: { mood } }, { visitor: { sad: true } }, { weather: { mood } }]) assert.deepEqual(at({ rules, ...put }), plain);
});
test("the last hour works past midnight, and an all-night shop has none", () => {
  assert.equal(lastHour({ open: "18:00", close: "02:00" }, "01:15"), true);
  assert.equal(lastHour({ open: "18:00", close: "00:30" }, "23:45"), true);
  assert.equal(lastHour({ open: "00:00", close: "24:00" }, "23:30"), false);
  assert.equal(lastHour(shop, "22:00"), false);
});
test("a rule outside the owner's limits is refused with a reason", () => {
  assert.match(ruleProblems(rule("x", "lasthour", 20), { product, base: 50, campaign })[0], /lowest/);
  assert.equal(ruleProblems(rule("x", "lasthour", 40), { product, base: 50, campaign }).length, 0);
  assert.match(ruleProblems(rule("x", "lasthour", 40), { product, base: 50, campaign, others: ["1", "2", "3"].map((id) => rule(id, "rain", 45)) })[0], /three/);
  assert.equal(percentPrice(79, 15, 60), 68);
});
