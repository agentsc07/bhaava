import assert from "node:assert/strict";
import test from "node:test";
import { clock, describe, percentOf, sentence } from "../lib/plain.js";

const products = ["Tea", "Bun", "Pakoda", "Soda"].map((n, i) => ({ id: `p${i}`, brand: "b", active: 1, name: { en: n }, price: 100, lowest: 80 }));
const campaign = { id: "c", brand: "b", reach: 1000, areas: ["a"], shops: [], hours: ["16:00", "22:00"], langs: ["te", "hi"], most: 20, daily: 200, budget: 1000, products: [] };
const rules = [{ campaign: "c", product: "p0", kind: "lasthour", price: 85, on_: 1 }], areas = [{ id: "a", name: { en: "Koramangala", hi: "कोरमंगला", te: "కోరమంగల" } }];

test("the whole campaign reads as one plain sentence", () => {
  assert.equal(sentence({ campaign, products, rules, areas }), "Selling 4 things within 1 km, 4 pm to 10 pm, in Telugu and Hindi. Up to 15% off in the last hour. ₹200 a day.");
  assert.equal(sentence({ campaign, products, rules, areas, lang: "hi" }), "4 चीज़ें, 1 किमी के अंदर, शाम 4 बजे से रात 10 बजे तक, तेलुगु और हिन्दी में। आख़िरी घंटे में 15% तक की छूट। रोज़ ₹200।");
  assert.equal(sentence({ campaign, products, rules, areas, lang: "te" }), "4 వస్తువులు, 1 కి.మీ లోపు, సాయంత్రం 4 నుంచి రాత్రి 10 వరకు, తెలుగు, హిందీ భాషల్లో. చివరి గంటలో 15% వరకు తగ్గింపు. రోజుకి ₹200.");
});
test("every piece names the question that changes it, in every language", () => {
  for (const lang of ["en", "hi", "te"]) assert.deepEqual(describe({ campaign, products, rules, areas, lang }).map((p) => p.part), ["what", "where", "when", "sound", "offers", "money"]);
});
test("a discount outside the owner's limits, switched off, or of another campaign is never promised", () => {
  const off = (rule, change = {}) => describe({ campaign: { ...campaign, ...change }, products, rules: [{ ...rules[0], ...rule }] })[4].text;
  assert.equal(off({ price: 70 }), "No discounts.");
  assert.equal(off({}, { most: 10 }), "No discounts.");
  assert.equal(off({ on_: 0 }), "No discounts.");
  assert.equal(off({ campaign: "other" }), "No discounts.");
});
test("an empty campaign still makes sense", () => {
  assert.equal(sentence({ campaign: { id: "c", brand: "b", areas: [], langs: [] }, products: [] }), "Selling nothing yet, nowhere yet, all day, in no language yet. No discounts. No budget yet.");
  assert.equal(sentence({ campaign: { ...campaign, reach: null, products: ["p1"], daily: null }, products, areas }), "Selling Bun around Koramangala, 4 pm to 10 pm, in Telugu and Hindi. No discounts. ₹1,000 in all.");
});
test("times are said the way people say them", () => {
  assert.deepEqual(["00:00", "12:00", "09:30", "24:00", "23:00"].map((t) => clock(t)), ["midnight", "noon", "9:30 am", "midnight", "11 pm"]);
});
test("a price rounded to whole rupees still reads as the percent the owner set", () => {
  assert.deepEqual([[79, 68], [49, 42], [100, 85], [35, 32], [50, 50], [100, 87]].map(([was, now]) => percentOf(was, now)), [15, 15, 15, 10, 0, 13]);
});
