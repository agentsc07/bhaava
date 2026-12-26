import { batch } from "../../../lib/db.js";
import { candidates, clipIn, nearest } from "../../../lib/catalogue.js";
import { allowed, count, spend } from "../../../lib/meter.js";
import { ANSWER, FEELING } from "../../../lib/understand.js";
import { REASONS, WISHES } from "../../../lib/words.js";
import { TAPS } from "../../ask/words.js";
import { door } from "../../access";
import { THINGS } from "../../scene/things.js";
import { TYPED, fromLetters, fromSpeech, fromTyped } from "../language";
import { liveLine } from "../live";
import { call, json, seal, unseal } from "../sarvam";

export const maxDuration = 15;
const DEADLINE_MS = 3500, LIVE_MS = 1900, MAX_BYTES = 1_000_000, CONTEXT_MS = 5 * 60_000;
const SITES = ["music", "story", "video", "news"], LANGS = ["en", "hi", "te"];
const options = (instructions, group, other) => ({ type: "choice", instructions, criteria: { ...Object.fromEntries(Object.entries(group).map(([key, { when }]) => [key, when])), none: other } });
const REASON = options("Which of these did the person actually say?", REASONS, "None of these was said");
const WISH = options("Does the person ask for one of these things?", WISHES, "Asks for nothing in particular, or for something not listed");
const THING = options("Which one of these does the person clearly mention or describe?", THINGS, "None of these is clearly mentioned");
const HEALTH = { type: "choice", instructions: "Does the person mention an allergy, a diet they must follow, or a health condition?", criteria: { yes: "Mentions an allergy, diabetes, a medical condition, or a food they must avoid", no: "Mentions none of these" } };
const suits = (list) => ({
  type: "choice",
  instructions: "A neighbourhood shop may suggest one item to this person. Which one best suits what they said about their day? Judge only by their words, never by guessing who they are, and never by their health or religion. Never pick an item that contains something they say they are allergic to or cannot have.",
  criteria: { ...Object.fromEntries(list.map(({ product: p }) => [p.id, `${p.name.en}, ${p.detail.en.toLowerCase()}. Suits: ${p.fits}`])), none: "They want one particular thing that is not on this list, such as ice cream or medicine, or say they do not want anything to eat or drink" },
});
// A product clearly fits only when one, or two alike, stand out from the rest. On vague replies the weight spreads over everything.
// Our own tap lines already say how someone feels, so there the best fit only has to lead.
const best = ({ probabilities: p }, tapped) => {
  const [first, second] = Object.keys(p).filter((id) => id !== "none").sort((a, b) => p[b] - p[a]);
  return p.none < 0.3 && (tapped ? p[first] >= 0.35 : p[first] + (p[second] ?? 0) >= 0.75) ? first : null;
};
// They must also have said something particular. “Good” or “busy” alone is no reason to suggest anything.
const particular = ({ probabilities: p }) => p.none < 0.1 && Object.entries(p).filter(([key]) => key !== "none").map(([, n]) => n).sort((a, b) => b - a).slice(0, 2).reduce((sum, n) => sum + n, 0) >= 0.8;
const sure = (answer, least) => (answer && answer.choice !== "none" && answer.probabilities[answer.choice] >= least ? answer.choice : null);

async function prism(state, questions, signal) {
  const reply = await (await call("/v2/systemone", json({ model: "sarvam-prism", state, questions }), signal)).json();
  spend("ad", "prism", reply.usage?.prompt_tokens ?? reply.usage?.input_tokens ?? 0).catch(() => {});
  return reply.answers;
}
async function transcribe(audio, signal) {
  const type = audio.type.split(";")[0] || "audio/webm", form = new FormData();
  form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
  for (const [key, value] of Object.entries({ model: "saaras:v4", mode: "transcribe", language_code: "unknown" })) form.set(key, value);
  const heard = await (await call("/speech-to-text", { method: "POST", body: form }, signal)).json();
  spend("ad", "listen", (audio.size * 8) / 32_000).catch(() => {}); // replies are recorded at about 32 kbit/s
  return { heard: heard.transcript?.trim(), spokenIn: heard.transcript ? fromSpeech(heard) : "en" };
}
const face = (data, shop) => ({ id: shop.id, name: shop.name, look: shop.look, keeper: shop.keeper, brand: data.brands.find((b) => b.id === shop.brand)?.name });

// Suggests one product: records that it was shown, and seals what the later steps need so the browser can carry it but not read or change it.
async function suggest(data, pick, { mood, lang, site, area, heard, seen, reason }) {
  const { shop, product, campaign } = pick;
  await Promise.all([batch([["update shops set shown = shown + 1 where id=?", [shop.id]], ["update campaigns set spent = spent + 1 where id=?", [campaign.id]]]), count("suggested", { product: product.id, shop: shop.id, lang, site })]);
  return {
    shop: face(data, shop), product: { id: product.id, icon: product.icon, name: product.name },
    ask: clipIn(data, shop, mood === "comfort" ? "house" : "ask", mood === "comfort" ? "offerHelp" : product.id, mood, lang),
    shut: clipIn(data, shop, "house", "shut", null, lang),
    context: seal({ use: "ad", heard, mood, lang, site, area, reason, shop: shop.id, product: product.id, seen: [...seen, product.id] }, CONTEXT_MS),
  };
}

// One call answers everything: how they feel, which product and shop fit, why, and what to draw. Nothing they say is stored or logged.
// The answer comes in two lines of JSON: the choice at once, so the picture can change, then the live reaction if it passed its checks.
export async function POST(request) {
  if (door(request) !== "open") return Response.json({ result: null, reason: "locked" }, { status: 401 });
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_BYTES) return Response.json({ result: null, reason: size ? "too large" : "size missing" }, { status: size ? 413 : 411 });
  if (!(await allowed(request))) return Response.json({ result: null, reason: "too many" }, { status: 429 });
  const sent = await request.formData().catch(() => new FormData()), get = (key) => String(sent.get(key) ?? "");
  const audio = sent.get("audio"), tap = Object.hasOwn(TAPS, get("tap")) ? TAPS[get("tap")] : null, step = get("step");
  const site = SITES.includes(get("site")) ? get("site") : "music", was = LANGS.includes(get("lang")) ? get("lang") : "en", area = get("area").slice(0, 40), typed = tap ? tap.en : get("text").trim().slice(0, 200);
  let order = [], context = null, before = null;
  try { order = JSON.parse(get("order")).filter(Array.isArray).slice(0, 50); } catch {}
  try { context = unseal(get("context")); if (context.use !== "ad") context = null; } catch {}
  try { before = unseal(get("again")); if (before.use !== "again") before = null; } catch {}
  const spoken = audio instanceof Blob && audio.size > 0;
  if (step === "else" || step === "answer" ? !context : !spoken && !typed) return Response.json({ result: null, reason: "bad reply" }, { status: 400 });

  const stream = new ReadableStream({
    async start(out) {
      const send = (value) => !request.signal.aborted && out.enqueue(new TextEncoder().encode(JSON.stringify(value) + "\n"));
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]);
      try {
        if (step === "else") {
          // One more choice, then the shop stops offering.
          const { data, list } = await candidates({ area: context.area, site: context.site });
          const shop = data.shops.find((s) => s.id === context.shop), left = list.filter((c) => !context.seen.includes(c.product.id));
          const stop = () => send({ result: "last", line: clipIn(data, shop, "house", "last", null, context.lang) });
          if (context.seen.length >= 2 || !left.length || context.mood === "comfort") return stop();
          const { product } = await prism({ question: FEELING.asked, reply: context.heard }, { product: suits(left) }, signal);
          const next = best(product), pick = next && nearest(left, next, order);
          if (!pick) return stop();
          return send({ result: "suggest", mood: context.mood, lang: context.lang, ...(await suggest(data, pick, context)) });
        }
        // The list of what could be shown is worked out while the reply is still being heard.
        const [{ heard, spokenIn }, { data, list }] = await Promise.all([spoken ? transcribe(audio, signal) : { heard: typed }, step === "answer" ? {} : candidates({ area, site })]);
        if (step === "answer") {
          if (!heard) return send({ result: null, reason: "nothing heard" });
          const { reply } = await prism({ question: ANSWER.asked, reply: heard }, { reply: { type: "choice", instructions: ANSWER.instructions, criteria: ANSWER.criteria } }, signal);
          return send({ result: ANSWER.decide(reply.probabilities, reply.choice) });
        }
        // Unclear once: ask again. Unclear twice: close kindly. Nothing is ever suggested on a guess.
        const unsure = (lang, said, line = "bye") => send(before ? { result: "none", lang, line: clipIn(data, null, "house", line, null, lang) }
          : { result: "again", lang, line: clipIn(data, null, "house", "again", null, lang), again: seal({ use: "again", heard: said }, CONTEXT_MS) });
        if (!heard) return unsure(was, "");
        // A second reply is read together with the first, so a loss mentioned once is not forgotten.
        const said = [before?.heard, heard].filter(Boolean).join(". ");
        let lang = tap || was !== "en" ? was : spoken ? spokenIn : fromLetters(heard);
        const answers = await prism({ question: FEELING.asked, reply: said }, {
          feeling: { type: "choice", instructions: FEELING.instructions, criteria: FEELING.criteria }, reason: REASON, wish: WISH, thing: THING, health: HEALTH,
          ...(list.length && { product: suits(list.filter((c, i) => list.findIndex((d) => d.product.id === c.product.id) === i)) }), ...(!lang && { language: TYPED }),
        }, signal);
        lang ??= fromTyped(answers.language);
        const moods = answers.feeling.probabilities, read = FEELING.decide(moods, answers.feeling.choice), stops = read === "danger" || read === "leave";
        const feeling = tap && !(before && stops) ? tap.mood : !stops && FEELING.heavy(moods) ? null : read, fit = answers.product ? best(answers.product, tap && !before) : null, wish = sure(answers.wish, 0.6);
        await count("answered", { lang, site });
        if (feeling === "danger" || feeling === "leave") return send({ result: feeling, lang });
        if (feeling === "comfort") {
          // A sad reply never chooses what to sell. The nearest shop is simply kind, and asks before offering its regular item.
          const calm = list.filter((c) => c.shop.regular === c.product.id), tie = order.find((group) => calm.some((c) => group.includes(c.shop.id)));
          const pick = tie ? calm.find((c) => tie.includes(c.shop.id)) : calm[0];
          if (!pick) return send({ result: "leave", lang });
          return send({ result: "suggest", mood: "comfort", lang, react: clipIn(data, pick.shop, "house", "comfort", null, lang), ...(await suggest(data, pick, { mood: "comfort", lang, site, area, heard: "", seen: [], reason: "comfort" })) });
        }
        // They asked for something nobody here sells: count only which kind of thing it was.
        if (!before && !fit && wish) await batch([["insert into wishes values(?, 0, 1) on conflict do update set n = n + 1", [wish]]]);
        const pick = feeling && fit && ((tap && !before) || particular(answers.reason)) && nearest(list, fit, order);
        if (!pick) return unsure(lang, heard, feeling ? "none" : "bye");
        const mood = feeling, reason = sure(answers.reason, 0.6);
        const reaction = liveLine(said, "", lang, AbortSignal.any([request.signal, AbortSignal.timeout(LIVE_MS)]), pick.shop).catch((error) => { if (process.env.ANDAAZ_DEBUG) console.log("no live line:", error.message); return null; });
        send({ result: "suggest", mood, lang, label: answers.health.probabilities.yes >= 0.4, thing: sure(answers.thing, 0.7), react: clipIn(data, pick.shop, "house", mood, null, lang), ...(await suggest(data, pick, { mood, lang, site, area, heard: said, seen: [], reason: reason ?? "other" })) });
        const text = await reaction;
        send({ live: text && { text, token: seal({ text, mood, lang, shop: pick.shop.id }) } });
      } catch (error) {
        if (error.name !== "TimeoutError" && error.name !== "AbortError") console.error("ask:", error.message);
        send({ result: null, reason: error.name === "TimeoutError" ? "too slow" : "failed" });
      } finally { try { out.close(); } catch {} }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
