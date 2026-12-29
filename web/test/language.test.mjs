import assert from "node:assert/strict";
import test from "node:test";
import { allowedLine } from "../app/api/check.js";
import { fromLetters, fromSpeech } from "../app/api/language.js";

test("letters settle the language, and English letters need a second look", () => {
  assert.equal(fromLetters("बहुत थक गया हूँ"), "hi");
  assert.equal(fromLetters("office में बहुत काम था"), "hi");
  assert.equal(fromLetters("చాలా అలసిపోయాను"), "te");
  assert.equal(fromLetters("bahut thak gaya"), null);
  assert.equal(fromLetters("👍"), "en");
});
test("a spoken reply switches only when speech recognition agrees", () => {
  const said = (transcript, language_code, language_probability) => fromSpeech({ transcript, language_code, language_probability });
  assert.equal(said("हाँ बताओ", "hi-IN", 0.95), "hi");
  assert.equal(said("మంచి రోజు", "te-IN", null), "te");
  assert.equal(said("खूप दमलो", "mr-IN", 0.95), "en");
  assert.equal(said("हाँ", "hi-IN", 0.4), "en");
  assert.equal(said("நல்ல நாள்", "ta-IN", 0.99), "ta");
  assert.equal(said("ಒಳ್ಳೆ ದಿನ", "kn-IN", 0.99), "kn");
  assert.equal(said("I am tired", "en-IN", 0.99), "en");
});
test("live lines cannot sell, pity or advise in any language", () => {
  const no = {
    en: ["Poor thing, long day.", "Have some chai now."],
    hi: ["एक चाय हो जाए?", "मुफ़्त में मिलेगा!", "बेचारे आप, थक गए।", "अब चिंता मत कीजिए।", "क़ीमत वही है।", "Exams ख़त्म हो गए!", "मीटिंग की टेंशन! जल्दी पहुँचो।"],
    te: ["ఒక చాయ్ తాగండి.", "ధర చాలా తక్కువ.", "పాపం, అలసిపోయారు.", "బాధపడకండి, సరేనా.", "ఇప్పుడే కొనండి.", "exams అయిపోయాయా?"],
  };
  const yes = {
    en: ["Silk Board. Say no more."],
    hi: ["जीत गए! क्या बात है!", "थकान तो बनती है।", "बारिश ने छोड़ा नहीं।"],
    te: ["కొన్ని రోజులు అంతే.", "అమ్మ గుర్తొచ్చిందా.", "గెలిచారా! అదిరింది!"],
  };
  for (const [lang, lines] of Object.entries(no)) for (const line of lines) assert.equal(allowedLine(line, lang), false, line);
  for (const [lang, lines] of Object.entries(yes)) for (const line of lines) assert.equal(allowedLine(line, lang), true, line);
});
