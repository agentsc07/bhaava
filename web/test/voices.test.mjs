import assert from "node:assert/strict";
import test from "node:test";
import { ownWords, pieces, readWav, saidYes, writeWav } from "../lib/voices.js";

test("a clear yes is heard in all three languages, in any letters", () => {
  for (const said of ["Yes.", "Yes, I agree.", "Yeah", "हाँ", "हां जी।", "जी हाँ, मंज़ूर है।", "यस", "అవును.", "అవునండి", "ఔను, ఒప్పుకుంటున్నాను", "haan ji", "avunu"]) assert.equal(saidYes(said), true, said);
});
test("a no, a maybe, silence or something else is not a yes", () => {
  for (const said of ["", null, "No.", "Yes but not now", "I don't agree", "yesterday", "नहीं", "हाँ, लेकिन बाद में", "वहाँ", "కాదు", "వద్దు", "అవును కానీ తర్వాత", "hello", "hand", "ledu"]) assert.equal(saidYes(said), false, String(said));
});
test("only words that were really said come through, whole", () => {
  const said = "अरे भैया, आइए आइए! Boss, what to say. ఏం అన్నా, బాగున్నారా? Annapurna is here.";
  assert.deepEqual(ownWords(["भैया", "आइए आइए", "boss", "అన్నా", "బాగున్నారా", "दीदी", "Anna", "friend"], said), ["भैया", "आइए आइए", "boss", "అన్నా", "బాగున్నారా"]);
  assert.deepEqual(ownWords(["what to say", "What to say!", "say what"], said), ["what to say"]);
});
test("prices, claims, rude words and nonsense are dropped", () => {
  const said = "only 20 rupees boss, best in town, guaranteed fresh, chutiya, idiot, साला, बीस रुपये, one two three four five six, cures cough medicine";
  assert.deepEqual(ownWords(["20 rupees", "only 20", "best in town", "guaranteed fresh", "chutiya", "idiot", "साला", "बीस रुपये", "one two three four five six", "medicine", "", "...", null, { a: 1 }, "boss"], said), ["boss"]);
  assert.deepEqual(ownWords("boss", said), []);
  assert.equal(ownWords(["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], "a b c d e f g h i j").length, 8);
});
test("recordings are read, checked and cut at a pause", () => {
  const rate = 8000, talk = Int16Array.from({ length: 60 * rate }, (_, i) => (Math.floor(i / rate) === 24 ? 0 : 8000 * Math.sin(i / 3)));
  const wav = readWav(writeWav(talk, rate));
  assert.equal(wav.seconds, 60); assert.deepEqual(wav.samples.slice(0, 50), talk.slice(0, 50));
  const parts = pieces(wav);
  assert.equal(parts.reduce((n, p) => n + p.length, 0), talk.length);
  assert.ok(parts.every((p) => p.length <= 28 * rate)); assert.equal(Math.floor(parts[0].length / rate), 24);
  assert.equal(readWav(Buffer.from("not a recording")), null); assert.equal(readWav(Buffer.alloc(100)), null);
});
