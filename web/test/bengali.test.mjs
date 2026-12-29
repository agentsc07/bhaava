import assert from "node:assert/strict";
import { test } from "node:test";
import { HOUSE, OPENINGS, REASONS } from "../lib/words.js";
import { MORE } from "../lib/seed-more.js";
import { PRODUCTS, SHOPS } from "../lib/seed.js";
import { UI } from "../app/ask/words.js";
import { WORDS } from "../app/market/words.js";
import { fromLetters, fromSpeech } from "../app/api/language.js";
import { allowedLine, allowedTalk, familiar } from "../app/api/check.js";
import { unsafe } from "../lib/understand.js";
import { problems } from "../lib/speech.js";

const BN = /[\u0980-\u09ff]/;
test("every line of the ad has a Bengali version", () => {
  for (const line of [...Object.values(OPENINGS).flatMap(Object.values), ...Object.values(HOUSE), ...Object.values(REASONS)]) assert.match(line.bn, BN);
  for (const p of PRODUCTS) { const { bn, facts } = MORE[p.id]; assert.match(bn.offer, /\{price\}.*\{shop\}/); assert.ok(facts.every((f) => BN.test(f.text.bn))); }
  assert.ok(SHOPS.every((s) => BN.test(s.name.bn)));
  assert.deepEqual(Object.keys(UI.bn), Object.keys(UI.kn)); assert.deepEqual(Object.keys(WORDS.bn), Object.keys(WORDS.kn));
});
test("Bengali is told apart from Hindi, even with the full stop they share, and from Assamese", () => {
  assert.equal(fromLetters("খুব ক্লান্ত লাগছে।"), "bn"); assert.equal(fromLetters("बहुत थक गया।"), "hi");
  assert.equal(fromSpeech({ transcript: "আজ দিনটা ভালো ছিল", language_code: "bn-IN", language_probability: 0.95 }), "bn");
  assert.equal(fromSpeech({ transcript: "আজি দিনটো ভাল আছিল", language_code: "as-IN", language_probability: 0.95 }), "en");
});
test("a live Bengali line may not sell, pity or be familiar", () => {
  assert.ok(allowedLine("অফিসে আজ এত কাজ ছিল, বাপ রে।", "bn")); assert.ok(allowedLine("আজকের দিনটা কেমন কাটছে?", "bn"));
  for (const bad of ["এক কাপ চা খেয়ে নিন", "বেচারা আপনি, কত কষ্ট", "দাম আজ খুব কম", "চিন্তা করবেন না একদম"]) assert.ok(!allowedLine(bad, "bn"), bad);
  assert.ok(familiar("তুমি কেমন আছো", "bn")); assert.ok(!familiar("আপনি কেমন আছেন", "bn"));
  assert.ok(!allowedTalk("এটা স্বাস্থ্যের জন্য ভালো", "bn")); assert.ok(!allowedTalk("এটা একদম টাটকা, দেখুন", "bn"));
});
test("Bengali prices and shop names are checked in what was heard", () => {
  const facts = { price: 230, shop: "লক্ষ্মী স্টোর্স", product: "ডাল মাখানি" }, text = "ডাল মাখানি, পাঁচ মিনিটে তৈরি, 230 টাকা, লক্ষ্মী স্টোর্স থেকে।";
  assert.deepEqual(problems("ডাল মাখানি, ৫ মিনিটে তৈরি, ২৩০ টাকা, লক্ষ্মী স্টোরস থেকে", { text, facts, lang: "bn" }), []);
  assert.ok(problems("ডাল মাখানি, পাঁচ মিনিটে তৈরি, ₹200, লক্ষ্মী স্টোরস থেকে", { text, facts, lang: "bn" }).includes("price"));
  assert.ok(problems("ডাল মাখানি, পাঁচ মিনিটে তৈরি, 230 টাকা, নূর বেকারি থেকে", { text, facts, lang: "bn" }).includes("shop name"));
});
test("plain words for not wanting to live always reach the help numbers, and sayings do not", () => {
  for (const said of ["ami more jete chai", "ar bachte icche korche na", "নিজেকে শেষ করে দিতে ইচ্ছে করছে", "আর বাঁচতে চাই না", "naan sethu poren", "nenu brathakanu inka", "main marna chahta hoon", "मैं मरना चाहता हूँ", "I don't want to live", "naanu saayteeni"]) assert.ok(unsafe(said), said);
  for (const said of ["ghume more jacchi", "bhukh se mar raha hoon", "aakali tho chachipothunna", "pasi uyir pogudhu", "I'm dying to eat something", "khub khide peyeche", "আজ খুব গরম", "leave me alone"]) assert.ok(!unsafe(said), said);
});
test("a word half in one script and half in another is not said", () => {
  assert.ok(!allowedTalk("না, একদম জhal নয়, দেখুন", "bn", { mix: true })); assert.ok(allowedTalk("না, খুব spicy নয়, দেখুন", "bn", { mix: true })); assert.ok(allowedTalk("officeలో ఈ రోజు పని ఎక్కువా", "te", { mix: true }));
});
