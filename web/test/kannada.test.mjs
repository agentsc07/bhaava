import assert from "node:assert/strict";
import test from "node:test";
import { allowedLine, allowedTalk, familiar } from "../app/api/check.js";
import { fromLetters } from "../app/api/language.js";
import { MORE } from "../lib/seed-more.js";
import { PRODUCTS, SHOPS, STOCK } from "../lib/seed.js";
import { heardNumbers, plainAnswer, timeHeard } from "../lib/spoken.js";
import { kannadaNumber, problems } from "../lib/speech.js";
import { HOUSE, OPENINGS, REASONS } from "../lib/words.js";
import { UI, NAMES } from "../app/ask/words.js";

const KN = /[\u0c80-\u0cff]/;
test("every line of the ad has a Kannada version", () => {
  for (const line of [...Object.values(OPENINGS).flatMap(Object.values), ...Object.values(HOUSE), ...Object.values(REASONS)]) assert.match(line.kn, KN);
  for (const p of PRODUCTS) { const { kn, facts } = MORE[p.id]; assert.match(kn.offer, /\{price\}.*\{shop\}/); assert.ok(facts.every((f) => KN.test(f.text.kn))); }
  assert.ok(SHOPS.every((s) => KN.test(s.name.kn)) && NAMES.kn);
  assert.deepEqual(Object.keys(UI.kn), Object.keys(UI.ta));
});
test("Namma Darshini speaks Kannada and sells what it should", () => {
  const shop = SHOPS.find((s) => s.id === "namma-darshini");
  assert.equal(shop.lang, "kn"); assert.equal(shop.area, "indiranagar");
  assert.deepEqual(STOCK["namma-darshini"], ["benne-dosa", "idli-vada", "filter-coffee"]);
});
test("Kannada letters are not taken for Telugu", () => { assert.equal(fromLetters("ತುಂಬಾ ಸುಸ್ತಾಗಿದೆ"), "kn"); assert.equal(fromLetters("చాలా అలసిపోయాను"), "te"); });
test("a live Kannada line may not sell, pity or be familiar", () => {
  assert.ok(allowedLine("ಆಫೀಸಲ್ಲಿ ಅಷ್ಟೊಂದು ಕೆಲಸಾನಾ, ಅಬ್ಬಬ್ಬಾ.", "kn"));
  for (const bad of ["ಒಂದು ಚಾಯ್ ಕುಡಿರಿ ಈಗ", "ಅಯ್ಯೋ ಪಾಪ ನೀವು", "ಬೆಲೆ ತುಂಬಾ ಕಡಿಮೆ ಇದೆ"]) assert.ok(!allowedLine(bad, "kn"), bad);
  assert.ok(familiar("ನೀನು ಹೇಗಿದ್ದೀಯಾ", "kn")); assert.ok(!familiar("ನೀವು ಹೇಗಿದ್ದೀರಾ", "kn"));
  assert.ok(!allowedTalk("ಇದು ಆರೋಗ್ಯಕ್ಕೆ ಒಳ್ಳೇದು ನೋಡಿ", "kn"));
});
test("Kannada numbers, times and answers are understood", () => {
  for (const [said, n] of [["ಐವತ್ತೈದು ರೂಪಾಯಿ", 55], ["ಎಪ್ಪತ್ತೊಂಬತ್ತು", 79], ["ಇಪ್ಪತ್ಮೂರು", 23], ["ನೂರ ಇಪ್ಪತ್ತು", 120], ["ಹತ್ತು ರೂಪಾಯಿ", 10], ["ಇನ್ನೂರ ಐವತ್ತು", 250]]) assert.ok(heardNumbers(said).has(n), `${said} ${[...heardNumbers(said)]}`);
  assert.ok(timeHeard("20:00", "ರಾತ್ರಿ ಎಂಟು ಗಂಟೆ ತನಕ")); assert.ok(timeHeard("19:30", "ಸಂಜೆ ಏಳೂವರೆ ತನಕ"));
  assert.equal(heardNumbers("ಹೊಸ ಆರ್ಡರ್ ಬಂದಿದೆ").size, 0);
  assert.equal(plainAnswer("ಹೌದು"), "yes"); assert.equal(plainAnswer("ಬೇಡ"), "no");
});
test("Kannada prices are written in words, and read back as the same number", () => {
  for (const [n, words] of [[230, "ಇನ್ನೂರ ಮೂವತ್ತು"], [79, "ಎಪ್ಪತ್ತೊಂಬತ್ತು"], [105, "ನೂರ ಐದು"], [120, "ನೂರ ಇಪ್ಪತ್ತು"], [500, "ಐನೂರು"]]) assert.equal(kannadaNumber(n), words);
  const wrong = []; for (let n = 1; n < 600; n++) if (!heardNumbers(kannadaNumber(n)).has(n)) wrong.push(`${n} ${kannadaNumber(n)}`);
  assert.deepEqual(wrong, []);
});
test("a shop name may be spelt more plainly, but a wrong shop or price is still wrong", () => {
  const facts = { price: 90, shop: "ಲಾಖ್‌ಮೇಳಾ", product: "ಕೋಲ್ಡ್ ಕಾಫಿ" }, text = "ಕೋಲ್ಡ್ ಕಾಫಿ, ಒಂದು ದೊಡ್ಡ ಗ್ಲಾಸ್, 90 ರೂಪಾಯಿ, ಲಾಖ್‌ಮೇಳಾನಿಂದ.";
  assert.deepEqual(problems("ಕೋಲ್ಡ್ ಕಾಫಿ ಒಂದು ದೊಡ್ಡ ಗ್ಲಾಸ್ 90 ರೂಪಾಯಿ, ಲಾಕ್ಮೆಲಾನಿಂದ", { text, facts, lang: "kn" }), []);
  assert.ok(problems("ಕೋಲ್ಡ್ ಕಾಫಿ ಒಂದು ದೊಡ್ಡ ಗ್ಲಾಸ್ 90 ರೂಪಾಯಿ, ನೂರ್ ಬೇಕರಿಯಿಂದ", { text, facts, lang: "kn" }).includes("shop name"));
  assert.ok(problems("ಕೋಲ್ಡ್ ಕಾಫಿ ಒಂದು ದೊಡ್ಡ ಗ್ಲಾಸ್ 80 ರೂಪಾಯಿ, ಲಾಕ್ಮೆಲಾನಿಂದ", { text, facts, lang: "kn" }).includes("price"));
});
