import { one } from "./db.js";
import { trim } from "./trim.js";
import { PRICE } from "./words.js";

const API = "https://api.sarvam.ai";
export const CODES = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN", kn: "kn-IN", bn: "bn-IN" };
export const HOST = "roopa_hi_narration";
// Chosen by ear for the Chai Adda ad and shared by every shop.
const DELIVERY = {
  gentle: { pace: 1.0, loudness: 0.6, pitch: -0.05 }, cheerful: { tag: "<happy>", pace: 1.12 }, straight: { pace: 1.18 },
  comfort: { pace: 0.95, loudness: 0.8, pitch: -0.08 }, sigh: { tag: "[SIGH] ", pace: 0.96, pitch: -0.08 },
};
// In Kannada the voice drops the end of a number written in figures: 230 is said as 200. In words it is right.
const KN_ONES = " ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು ಹನ್ನೊಂದು ಹನ್ನೆರಡು ಹದಿಮೂರು ಹದಿನಾಲ್ಕು ಹದಿನೈದು ಹದಿನಾರು ಹದಿನೇಳು ಹದಿನೆಂಟು ಹತ್ತೊಂಬತ್ತು".split(" ");
const KN_TENS = "  ಇಪ್ಪತ್ತು ಮೂವತ್ತು ನಲವತ್ತು ಐವತ್ತು ಅರವತ್ತು ಎಪ್ಪತ್ತು ಎಂಬತ್ತು ತೊಂಬತ್ತು".split(" "), KN_HUNDREDS = " ನೂರು ಇನ್ನೂರು ಮುನ್ನೂರು ನಾನೂರು ಐನೂರು ಆರುನೂರು ಏಳುನೂರು ಎಂಟುನೂರು ಒಂಬೈನೂರು".split(" ");
const KN_JOIN = " ೊಂದು ೆರಡು ಮೂರು ನಾಲ್ಕು ೈದು ಾರು ೇಳು ೆಂಟು ೊಂಬತ್ತು".split(" "), cut = (word) => word.slice(0, -1); // the final u goes before another number
export function kannadaNumber(n) {
  if (n < 20) return KN_ONES[n];
  if (n < 100) { const tens = KN_TENS[Math.floor(n / 10)], one = n % 10; return !one ? tens : cut(tens) + KN_JOIN[one]; }
  if (n < 1000) return n % 100 ? `${cut(KN_HUNDREDS[Math.floor(n / 100)])} ${kannadaNumber(n % 100)}` : KN_HUNDREDS[Math.floor(n / 100)];
  return `${n < 2000 ? "ಒಂದು" : kannadaNumber(Math.floor(n / 1000))} ಸಾವಿರ${n % 1000 ? `ದ ${kannadaNumber(n % 1000)}` : ""}`;
}
const plain = (text, lang) => { const said = text.replace(/’/g, "'"); return lang === "kn" ? said.replace(/\d+/g, (n) => (n > 0 && n < 100_000 ? kannadaNumber(Number(n)) : n)) : said; };

export async function sarvam(path, init, signal) {
  const reply = await fetch(API + path, { ...init, signal, headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY } });
  if (!reply.ok) { const error = new Error(`${path.split("?")[0]} answered ${reply.status}`); error.status = reply.status; error.body = await reply.text().catch(() => ""); throw error; }
  return reply;
}
const json = (body) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// How loudly and how fast the viewer spoke may only nudge the volume and the pace of the answer.
const ENERGY = { soft: { loudness: 0.8, pace: 0.96 }, quick: { loudness: 1, pace: 1.1 } };
function speech({ text, lang, mood, sigh, voice, energy, settings: own }, model = process.env.SARVAM_TTS_MODEL) {
  const { tag = "", ...settings } = { ...DELIVERY[sigh ? "sigh" : mood], ...own }, by = ENERGY[energy];
  if (by) { settings.loudness = (settings.loudness ?? 1) * by.loudness; settings.pace *= by.pace; }
  return json({ text: tag + plain(text, lang), language_code: CODES[lang], model, speaker: voice, output_audio_codec: "mp3", ...settings });
}
// If the usual voice model is not available, a second one named in the settings may take over.
async function say(path, line, signal) {
  try { return await sarvam(path, speech(line), signal); }
  catch (error) {
    const spare = process.env.SARVAM_TTS_FALLBACK_MODEL;
    if (!spare || ![400, 401, 403, 404, 410, 422].includes(error.status)) throw error;
    const { tag, ...plainer } = DELIVERY[line.mood] ?? {}; // tags belong to the usual model
    return sarvam(path, json({ text: plain(line.text, line.lang), language_code: CODES[line.lang], model: spare, ...(process.env.SARVAM_TTS_FALLBACK_VOICE && { speaker: process.env.SARVAM_TTS_FALLBACK_VOICE }), output_audio_codec: "mp3", pace: plainer.pace ?? 1 }), signal);
  }
}
function cloned({ text, lang, voiceId }) {
  const body = new FormData();
  for (const [key, value] of Object.entries({ voice_id: voiceId, text: plain(text, lang), language_code: CODES[lang], output_audio_codec: "mp3" })) body.set(key, value);
  return { method: "POST", body };
}
export async function speak(line, signal = AbortSignal.timeout(20_000)) {
  if (line.voiceId) return trim(Buffer.from((await (await sarvam("/voices/clone", cloned(line), signal)).json()).audio_b64, "base64"));
  return trim(Buffer.from((await (await say("/text-to-speech", line, signal)).json()).audios[0], "base64"));
}
// The body of a streaming reply, for a live line that must start at once.
export const stream = (line, signal) => (line.voiceId ? sarvam("/voices/clone/stream", cloned(line), signal) : say("/text-to-speech/stream", line, signal));

export async function hear(audio, lang, type = "audio/mpeg", signal = AbortSignal.timeout(20_000)) {
  const form = new FormData();
  form.set("file", new Blob([audio], { type }), `clip.${type.split("/")[1].replace("mpeg", "mp3")}`);
  for (const [key, value] of Object.entries({ model: "saaras:v4", mode: "transcribe", language_code: lang ? CODES[lang] : "unknown" })) form.set(key, value);
  return (await sarvam("/speech-to-text", { method: "POST", body: form }, signal)).json();
}
export const seconds = (bytes) => (bytes * 8) / 128_000; // our clips are 128 kbit/s

// ---- Checking what was said ----
const ONES = " one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const inWords = (n) => (n < 20 ? ONES[n] : n < 100 ? `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}` : `${ONES[Math.floor(n / 100)]} hundred ${n % 100 ? inWords(n % 100) : ""}`).trim();
export const flat = (text) => ` ${text.normalize("NFC").replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966).replace(/[౦-౯]/g, (d) => d.charCodeAt(0) - 0xc66).replace(/[௦-௯]/g, (d) => d.charCodeAt(0) - 0xbe6).replace(/[೦-೯]/g, (d) => d.charCodeAt(0) - 0xce6).replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x9e6).replace(/[\u093c\u200c\u200d]/g, "").toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()} `;

// How much of `want` is found in `heard`, by pairs of letters: forgiving of spelling, not of missing words.
export function likeness(want, heard) {
  const pairs = (text) => { const t = flat(text).replace(/ /g, ""); return Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2)); };
  const pool = pairs(heard), wanted = pairs(want);
  let found = 0;
  for (const pair of wanted) { const at = pool.indexOf(pair); if (at >= 0) { found += 1; pool.splice(at, 1); } }
  return wanted.length ? found / wanted.length : 1;
}
// Speech recognition may write a small number as a figure. "One cup" and "1 cup" are the same words.
const COUNTS = ["one two three four five six seven eight nine ten eleven twelve", "एक दो तीन चार पाँच छह सात आठ नौ दस", "ఒక రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది పది", "ஒரு ரெண்டு மூணு நாலு அஞ்சு ஆறு ஏழு எட்டு ஒன்பது பத்து", "ಒಂದು ಎರಡು ಮೂರು ನಾಲ್ಕು ಐದು ಆರು ಏಳು ಎಂಟು ಒಂಬತ್ತು ಹತ್ತು", "এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ", "একটা দুটো তিনটে চারটে পাঁচটা ছটা সাতটা আটটা নটা দশটা"];
const FIGURE = new Map(COUNTS.flatMap((line) => line.normalize("NFC").split(" ").map((word, i) => [word, String(i + 1)])));
export const figures = (text) => flat(text).trim().split(" ").map((word) => FIGURE.get(word) ?? word).join(" ");
// Names have no one spelling: speech recognition may write a plain letter for a breathy or a heavy one, or a short vowel for a long one.
const PLAINER = { "ఖ": "క", "ఘ": "గ", "ఠ": "ట", "థ": "త", "ధ": "ద", "భ": "బ", "ళ": "ల", "ణ": "న", "ే": "ె", "ో": "ొ", "ಖ": "ಕ", "ಘ": "ಗ", "ಠ": "ಟ", "ಥ": "ತ", "ಧ": "ದ", "ಭ": "ಬ", "ಳ": "ಲ", "ಣ": "ನ", "ೇ": "ೆ", "ೋ": "ೊ", "ঘ": "গ", "ণ": "ন", "শ": "স", "ষ": "স", "য": "জ", "ী": "ি", "ূ": "ু" };
const simply = (text) => text.normalize("NFC").replace(/./gu, (c) => PLAINER[c] ?? c);
export function problems(heard, { text, facts, lang }) {
  const said = flat(heard), wrong = [];
  if (facts?.price) {
    const words = flat(lang === "kn" ? kannadaNumber(facts.price) : inWords(facts.price)), numbers = said.match(/\d+/g) ?? [];
    if (!said.includes(` ${facts.price} `) && !said.includes(words) && !(facts.price > 99 && said.includes(words.replace("hundred ", "hundred and ")))) wrong.push("price");
    // A second amount would be a different price.
    if (numbers.some((n) => Number(n) > facts.price && !flat(text).includes(` ${n} `))) wrong.push("another number");
  }
  for (const name of ["shop", "product"]) if (facts?.[name] && Math.max(likeness(facts[name], heard), likeness(simply(facts[name]), simply(heard))) < 0.6) wrong.push(name === "shop" ? "shop name" : "product name");
  const rest = text.replace(PRICE[lang](facts?.price ?? 0), "");
  if (Math.max(likeness(rest, heard), likeness(figures(rest), figures(heard))) < 0.62) wrong.push("wording");
  // A fact such as "eight pieces" must be heard with the same number.
  if (!facts?.price) { const got = figures(heard).split(" "); if (figures(rest).split(" ").some((word) => /^\d+$/.test(word) && word !== "1" && !got.includes(word) && !flat(heard).includes(word))) wrong.push("a number"); }
  return wrong;
}
export const cloneFor = async (shop, mood) => (await one("select voice_id from voices where shop=? and mood=?", [shop, mood]))?.voice_id;
