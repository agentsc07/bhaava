import { one } from "./db.js";
import { PRICE } from "./words.js";

const API = "https://api.sarvam.ai";
export const CODES = { en: "en-IN", hi: "hi-IN", te: "te-IN" };
export const HOST = "roopa_hi_narration";
// Chosen by ear for the Chai Adda ad and shared by every shop.
const DELIVERY = {
  gentle: { pace: 0.86, loudness: 0.6, pitch: -0.05 }, cheerful: { tag: "<happy>", pace: 1.05 }, straight: { pace: 1.15 },
  comfort: { pace: 0.85, loudness: 0.85, pitch: -0.08 }, sigh: { tag: "[SIGH] ", pace: 0.88, pitch: -0.08 },
};
const plain = (text) => text.replace(/’/g, "'");

export async function sarvam(path, init, signal) {
  const reply = await fetch(API + path, { ...init, signal, headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY } });
  if (!reply.ok) { const error = new Error(`${path.split("?")[0]} answered ${reply.status}`); error.status = reply.status; error.body = await reply.text().catch(() => ""); throw error; }
  return reply;
}
const json = (body) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

function speech({ text, lang, mood, sigh, voice }) {
  const { tag = "", ...settings } = DELIVERY[sigh ? "sigh" : mood];
  return json({ text: tag + plain(text), language_code: CODES[lang], model: process.env.SARVAM_TTS_MODEL, speaker: voice, output_audio_codec: "mp3", ...settings });
}
function cloned({ text, lang, voiceId }) {
  const body = new FormData();
  for (const [key, value] of Object.entries({ voice_id: voiceId, text: plain(text), language_code: CODES[lang], output_audio_codec: "mp3" })) body.set(key, value);
  return { method: "POST", body };
}
export async function speak(line, signal = AbortSignal.timeout(20_000)) {
  if (line.voiceId) return Buffer.from((await (await sarvam("/voices/clone", cloned(line), signal)).json()).audio_b64, "base64");
  return Buffer.from((await (await sarvam("/text-to-speech", speech(line), signal)).json()).audios[0], "base64");
}
// The body of a streaming reply, for a live line that must start at once.
export const stream = (line, signal) => (line.voiceId ? sarvam("/voices/clone/stream", cloned(line), signal) : sarvam("/text-to-speech/stream", speech(line), signal));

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
export const flat = (text) => ` ${text.normalize("NFC").replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x966).replace(/[౦-౯]/g, (d) => d.charCodeAt(0) - 0xc66).replace(/[\u093c\u200c\u200d]/g, "").toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim()} `;

// How much of `want` is found in `heard`, by pairs of letters: forgiving of spelling, not of missing words.
export function likeness(want, heard) {
  const pairs = (text) => { const t = flat(text).replace(/ /g, ""); return Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2)); };
  const pool = pairs(heard), wanted = pairs(want);
  let found = 0;
  for (const pair of wanted) { const at = pool.indexOf(pair); if (at >= 0) { found += 1; pool.splice(at, 1); } }
  return wanted.length ? found / wanted.length : 1;
}
export function problems(heard, { text, facts, lang }) {
  const said = flat(heard), wrong = [];
  if (facts?.price) {
    const words = flat(inWords(facts.price)), numbers = said.match(/\d+/g) ?? [];
    if (!said.includes(` ${facts.price} `) && !said.includes(words) && !(facts.price > 99 && said.includes(words.replace("hundred ", "hundred and ")))) wrong.push("price");
    // A second amount would be a different price.
    if (numbers.some((n) => Number(n) > facts.price && !flat(text).includes(` ${n} `))) wrong.push("another number");
  }
  for (const name of ["shop", "product"]) if (facts?.[name] && likeness(facts[name], heard) < 0.6) wrong.push(name === "shop" ? "shop name" : "product name");
  if (likeness(text.replace(PRICE[lang](facts?.price ?? 0), ""), heard) < 0.62) wrong.push("wording");
  return wrong;
}
export const cloneFor = async (shop, mood) => (await one("select voice_id from voices where shop=? and mood=?", [shop, mood]))?.voice_id;
