import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { fromBulk, load } from "../../../lib/bulk.js";
import { batch, india } from "../../../lib/db.js";
import { candidates, clipIn, nearest, offersIn } from "../../../lib/catalogue.js";
import { best, choose, fromLetters, partOfDay, priced, prism, suits } from "../../../lib/choose.js";
import { allowed, count, spend } from "../../../lib/meter.js";
import { charge } from "../../../lib/orders.js";
import { dealText, work } from "../../../lib/recorder.js";
import { webPass } from "../../../lib/places.js";
import { ANSWER, FEELING } from "../../../lib/understand.js";
import { weatherAt } from "../../../lib/weather.js";
import { REASONS, REASON_ASKED_FIRST, REASON_OTHER } from "../../../lib/words.js";
import { TAPS } from "../../ask/words.js";
import { door } from "../../access";
import { fromSpeech, mixed } from "../language";
import { sky, talk } from "../live";
import { LANGS, PLACES } from "../places";
import { dressFor } from "../../../lib/style.js";
import { streetOf } from "../../scene/worlds.js";
import { call, seal, unseal } from "../sarvam";

export const maxDuration = 15;
const DEADLINE_MS = 5000, LIVE_MS = 2100, WEATHER_MS = 400, MAX_BYTES = 1_000_000, CONTEXT_MS = 5 * 60_000, ORDER_MS = 30 * 60_000, MOST_QUESTIONS = 4;
const SITES = PLACES.slice(0, 4);

async function transcribe(audio, signal) {
  const type = audio.type.split(";")[0] || "audio/webm", form = new FormData();
  form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
  for (const [key, value] of Object.entries({ model: "saaras:v4", mode: "transcribe", language_code: "unknown" })) form.set(key, value);
  const heard = await (await call("/speech-to-text", { method: "POST", body: form }, signal)).json();
  spend("ad", "listen", (audio.size * 8) / 32_000).catch(() => {}); // replies are recorded at about 32 kbit/s
  return { heard: heard.transcript?.trim(), spokenIn: heard.transcript ? fromSpeech(heard) : null };
}
// A delivery app has no counter to stand at: it comes to the door.
const placeFor = (look) => (look?.front === "scooter" || look === "delivery" ? "doorstep" : "stall");
const face = (data, shop, plan) => { const dress = dressFor(plan, shop); return { id: shop.id, name: shop.name, look: shop.look, keeper: shop.keeper, street: streetOf(shop.area, shop.street), place: placeFor(dress.look ?? shop.look), brand: data.brands.find((b) => b.id === shop.brand)?.name, ...dress }; };

// One offer, ready to be shown and said: the price it was given, why, and the sealed note the next step needs. The browser can carry that note but not read or change it.
async function offer(data, { pick: { shop, product, campaign }, price, was, rule }, ctx) {
  const { lang, mood } = ctx;
  await Promise.all([batch([["update shops set shown = shown + 1 where id=?", [shop.id]]]), count("suggested", { product: product.id, shop: shop.id, lang, site: ctx.place })]);
  return {
    shop: face(data, shop, campaign), mood, lang,
    product: { id: product.id, icon: product.icon, name: product.name, detail: product.detail, price, was, reason: rule ? dealText(rule, was, lang) : null },
    line: rule ? clipIn(data, shop, "deal", `${product.id}:${rule.id}`, mood, lang) : clipIn(data, shop, "offer", product.id, mood, lang),
    shut: clipIn(data, shop, "house", "shut", null, lang),
    why: (mood === "comfort" ? REASON_ASKED_FIRST : REASONS[ctx.reason] ?? REASON_OTHER)[lang],
    context: seal({ ...ctx, use: "ad", asked: false, shop: shop.id, product: product.id, campaign: campaign.id, price, was, rule: rule?.id ?? "", seen: [...(ctx.seen ?? []), product.id] }, CONTEXT_MS),
  };
}
// What the shop may say about an item: what its owner approved, and nothing else.
const knownOf = (shop, product) => [product.detail.en, ...(product.facts ?? []).map((f) => f.text.en), shop.open === "00:00" && shop.close === "24:00" ? "the shop is open all night" : `the shop is open ${shop.open} to ${shop.close}`].filter(Boolean).join("; ");
// The last few turns, so an answer can follow from the one before. They live only in the sealed note, for as long as this one ad.
const turnsOf = (ctx, ...more) => [...(ctx.talk ?? []), ...more.map(([role, content]) => ({ role, content: content.slice(0, 120) }))].slice(-6);
const helped = async (ctx) => { if (!ctx.helped) await count("helped", { shop: ctx.shop, product: ctx.product, lang: ctx.lang, site: ctx.place }); };

// One call answers everything: how they feel, which product and shop fit, at what price, and what to draw. Nothing they say is stored or logged.
// The answer comes in two lines of JSON: the choice at once, so the picture can change, then the live reaction if it passed its checks.
export async function POST(request) {
  if (door(request) !== "open") return Response.json({ result: null, reason: "locked" }, { status: 401 });
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_BYTES) return Response.json({ result: null, reason: size ? "too large" : "size missing" }, { status: size ? 413 : 411 });
  if (!(await allowed(request))) return Response.json({ result: null, reason: "too many" }, { status: 429 });
  const sent = await request.formData().catch(() => new FormData()), get = (key) => String(sent.get(key) ?? "");
  const audio = sent.get("audio"), tap = Object.hasOwn(TAPS, get("tap")) ? TAPS[get("tap")] : null, step = get("step"), energy = ["soft", "quick"].includes(get("energy")) ? get("energy") : "normal";
  const place = PLACES.includes(get("site")) ? get("site") : "music", site = SITES.includes(place) ? place : null, was = LANGS.includes(get("lang")) ? get("lang") : "en", area = get("area").slice(0, 40), typed = tap ? tap.en : get("text").trim().slice(0, 200);
  // An ad on somebody's website must have been opened from one on the list.
  if (place === "web" && !webPass(request)) return Response.json({ result: null, reason: "site not allowed" }, { status: 403 });
  const campaign = get("c").slice(0, 40) || undefined, entry = get("shop").slice(0, 60) || undefined;
  let order = [], ctx = null, before = null, known = {};
  try { order = JSON.parse(get("order")).filter(Array.isArray).slice(0, 50); } catch {}
  try { known = JSON.parse(get("known")) ?? {}; } catch {}
  try { ctx = unseal(get("context")); if (ctx.use !== "ad") ctx = null; } catch {}
  try { before = unseal(get("again")); if (before.use !== "again") before = null; } catch {}
  // Only what this browser was asked to remember, or was not: a shop it has ordered from, and nothing else.
  const visitor = (shop) => ({ first: Array.isArray(known.shops) && !known.shops.includes(shop), regular: Array.isArray(known.shops) && known.shops.includes(shop) });
  const spoken = audio instanceof Blob && audio.size > 0, wantsHow = get("how") === "1";
  if (step === "usual" ? !(known.usual?.product && known.usual?.shop) : step === "else" || step === "answer" ? !ctx || (step === "answer" && !spoken && !typed) : !spoken && !typed) return Response.json({ result: null, reason: "bad reply" }, { status: 400 });

  const stream = new ReadableStream({
    async start(out) {
      const started = Date.now(), send = (value) => !request.signal.aborted && out.enqueue(new TextEncoder().encode(JSON.stringify(value) + "\n"));
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]), now = india(), weather = Promise.race([weatherAt(ctx?.area ?? area).catch(() => ({})), new Promise((r) => setTimeout(r, WEATHER_MS, {}))]);
      const live = (job, turns, l, more = {}) => weather.then((w) => talk(job, { turns, lang: l, energy, now: [partOfDay(Number(now.time.slice(0, 2))), sky(w)].filter(Boolean).join(", "), signal: AbortSignal.any([request.signal, AbortSignal.timeout(LIVE_MS)]), ...more })).catch((error) => { if (process.env.ANDAAZ_DEBUG) console.log("no live line:", error.message); return null; });
      const token = (text, l, mood, shop) => text && { text, token: seal({ text, mood, lang: l, shop: shop?.id ?? "", energy }) };
      // Something different, once. Then the shop stops offering.
      const another = async (said) => {
        const { data, list } = await candidates({ area: ctx.area, site: ctx.site, campaign: ctx.c }), shop = data.shops.find((s) => s.id === ctx.shop);
        const large = ctx.needs?.length && ctx.mood !== "comfort" ? await fromBulk.pick({ data, needs: ctx.needs, area: ctx.area, lang: ctx.lang, mood: ctx.mood, order, now, site: ctx.site, campaign: ctx.c, entry: ctx.entry }) : [];
        const left = [...offersIn(data, list, ctx.lang, ctx.mood), ...large].filter((c) => !ctx.seen.includes(c.product.id) && (!ctx.entry || c.shop.id === ctx.shop)), stop = () => send({ result: "last", lang: ctx.lang, line: clipIn(data, shop, "house", "last", null, ctx.lang) });
        if (ctx.seen.length >= 2 || !left.length || ctx.mood === "comfort") return stop();
        const products = left.filter((c, i) => left.findIndex((d) => d.product.id === c.product.id) === i).map((c) => c.product).slice(0, 8);
        const { product } = await prism({ question: FEELING.asked, reply: [ctx.heard, said].filter(Boolean).join(". ") }, { product: suits(products, await weather, now) }, signal);
        const next = best(product, Boolean(said)), pick = next && nearest(left, next, order);
        if (!pick) return stop();
        const lead = said ? live("change", turnsOf(ctx, ["user", said]), ctx.lang, { mix: mixed(said, ctx.lang), shop: pick.shop, item: pick.product.name.en }) : null;
        send({ result: "offer", lively: Boolean(lead), ...(await offer(data, { pick, ...priced(data, pick, { now, weather: await weather, visitor: { ...visitor(pick.shop.id), more: ctx.more } }) }, { ...ctx, talk: said ? turnsOf(ctx, ["user", said]) : ctx.talk })) });
        if (lead) send({ live: token(await lead, ctx.lang, ctx.mood, pick.shop) });
      };
      try {
        if (step === "else") return await another("");
        if (step === "usual") {
          // Someone who chose to be remembered. The shopkeeper asks before offering anything.
          const { data, list } = await candidates({ area, site, campaign }), pick = offersIn(data, list, was, "cheerful").find((c) => c.product.id === known.usual.product && c.shop.id === known.usual.shop);
          if (!pick) return send({ result: null, reason: "not today" });
          const note = { use: "ad", asked: true, heard: "", mood: "cheerful", lang: was, place, site, area, c: campaign, reason: "asked", shop: pick.shop.id, product: pick.product.id, campaign: pick.campaign.id, seen: [], questions: 0, more: false };
          return send({ result: "ask", mood: "cheerful", lang: was, shop: face(data, pick.shop, pick.campaign), line: clipIn(data, pick.shop, "house", "usual", null, was), shut: clipIn(data, pick.shop, "house", "shut", null, was), context: seal(note, CONTEXT_MS) });
        }
        const { heard, spokenIn } = spoken ? await transcribe(audio, signal) : { heard: typed, spokenIn: null };
        if (step === "answer") {
          if (!heard) return send({ result: null, reason: "nothing heard" });
          const { data } = await candidates({ area: ctx.area, site: ctx.site, campaign: ctx.c }); await load(data, [{ shop: ctx.shop, product: ctx.product }]);
          const shop = data.shops.find((s) => s.id === ctx.shop), product = data.products.find((p) => p.id === ctx.product), plan = data.campaigns.find((c) => c.id === ctx.campaign), facts = ctx.asked ? [] : (product?.facts ?? []).filter((f) => f.text[ctx.lang]);
          const answers = await prism({ question: ctx.asked ? ANSWER.asked : ANSWER.offered, reply: heard }, {
            reply: { type: "choice", instructions: ANSWER.instructions, criteria: ANSWER.criteria },
            turned: ANSWER.turned, price: ANSWER.price,
            health: { type: "choice", instructions: "Is this about an allergy, a health condition, or whether something is safe for someone to have?", criteria: { yes: "Mentions an allergy, diabetes, blood pressure, pregnancy, a diet, or asks if it is safe or healthy", no: "None of these" } },
            ...(facts.length && { fact: { type: "choice", instructions: `The shop knows only these facts about ${product.name.en}. Which one answers what the person asked?`, criteria: { ...Object.fromEntries(facts.map((f) => [f.id, f.text.en ?? f.text[ctx.lang]])), none: "None of these facts answers it" } } }),
          }, signal);
          const p = answers.reply.probabilities, costs = answers.price.probabilities.yes >= 0.6, turned = answers.turned.probabilities;
          // Not a clear answer, but still talking to us: then it is a conversation. It can never become an order this way.
          const result = ANSWER.decide(p, answers.reply.choice) ?? (!ctx.asked && (costs || (p.no < 0.45 && p.unclear < 0.8)) ? "chat" : null);
          if (result === "danger") return send({ result });
          if (turned.loss >= 0.3 || (turned.hurt >= 0.5 && result !== "yes")) return send({ result: "leave" });
          if (result === "yes" && ctx.asked) {
            const pick = { shop, product, campaign: plan };
            return send({ result: "offer", ...(await offer(data, { pick, ...priced(data, pick, { now, weather: await weather, visitor: { ...visitor(shop.id), more: false } }) }, ctx)) });
          }
          if (result === "yes") {
            await Promise.all([charge(ctx), count("yes", { product: ctx.product, shop: ctx.shop, lang: ctx.lang, site: ctx.place }), helped(ctx)]);
            return send({ result: "yes", line: clipIn(data, shop, "house", "yes", null, ctx.lang), go: seal({ use: "order", once: randomBytes(9).toString("base64url"), shop: ctx.shop, product: ctx.product, price: ctx.price, was: ctx.was, rule: ctx.rule, lang: ctx.lang, place: ctx.place, via: ctx.via ?? "", campaign: ctx.campaign }, ORDER_MS) });
          }
          const questions = (ctx.questions ?? 0) + (costs ? 0 : 1);
          if ((result === "question" || result === "chat") && !ctx.asked) {
            if (questions > MOST_QUESTIONS) return send({ result: "no" }); // enough said: the shopkeeper closes kindly
            // The answer may only be a fact the owner approved. Health always goes to the shop, even when a fact exists.
            const fact = result === "question" && answers.fact && answers.fact.choice !== "none" && answers.fact.probabilities[answers.fact.choice] >= 0.6 ? answers.fact.choice : null, health = answers.health.probabilities.yes >= 0.4;
            const cost = !health && costs;
            // A price is only ever said in its approved, checked line. So is anything about health, and any fact the owner recorded.
            const line = health ? clipIn(data, shop, "house", "health", null, ctx.lang) : cost ? (ctx.rule ? clipIn(data, shop, "deal", `${ctx.product}:${ctx.rule}`, ctx.mood, ctx.lang) : clipIn(data, shop, "offer", ctx.product, ctx.mood, ctx.lang)) : fact ? clipIn(data, shop, "fact", `${ctx.product}:${fact}`, null, ctx.lang) : clipIn(data, shop, "house", "ask", null, ctx.lang);
            const known = !health && (cost || Boolean(fact));
            // Everything else is a conversation: answered live, from what the owner approved, or with “I’d have to check”.
            const text = health || cost || fact ? null : await live("chat", turnsOf(ctx, ["user", heard]), ctx.lang, { mix: mixed(heard, ctx.lang), shop, item: product.name.en, known: knownOf(shop, product), asked: result === "question" });
            if (result === "chat" && !text && !health && !cost && !fact) return send({ result: null, reason: "no words" });
            if (known) await helped(ctx);
            return send({ result: "told", line, live: token(text, ctx.lang, ctx.mood, shop), context: seal({ ...ctx, questions, talk: turnsOf(ctx, ["user", heard], ["assistant", text ?? line?.text ?? ""]), helped: ctx.helped || known }, CONTEXT_MS) });
          }
          if (result === "else" && !ctx.asked) return await another(heard);
          return send({ result: result === "else" ? "no" : ["question", "chat"].includes(result) ? null : result });
        }

        const said = [before?.heard, heard].filter(Boolean).join(". ");
        let lang = tap || was !== "en" ? was : spoken ? spokenIn : heard ? fromLetters(heard) : null;
        // Unclear once: ask again. Unclear twice: close kindly. Asking for something nobody sells is not unclear: they are told so at once. Nothing is ever suggested on a guess.
        const unsure = (data, l, line = "bye", how, sure, text) => send(before || sure ? { result: "none", lang: l, how, line: clipIn(data, null, "house", line, null, l) }
          : { result: "again", lang: l, how, line: clipIn(data, null, "house", "again", null, l), live: token(text, l, "gentle"), again: seal({ use: "again", heard: said }, CONTEXT_MS) });
        if (!heard) return unsure((await candidates({ area, site, campaign })).data, was);
        const likely = entry ?? order[0]?.[0], got = await choose({ said, latest: heard, lang, tap, again: Boolean(before), area, site, campaign, entry, order, now, weather: await weather, visitor: likely ? visitor(likely) : {}, signal });
        ({ lang } = got);
        const { data, mood } = got, how = wantsHow ? { heard, ...got.how, ms: Date.now() - started } : undefined;
        if (!before) await count("answered", { lang, site: place }); // one ad, one answer, however many tries it took
        if (data.wanted) after(() => work(10_000, { bulk: true }).catch((error) => console.error("work:", error.message))); // items of a big catalogue that were wanted but have no recording yet
        if (got.result === "danger" || got.result === "leave") return send({ result: got.result, lang, how });
        const note = { heard: said, mood, lang, place, site, area, c: campaign, entry, reason: got.reason ?? "other", needs: got.needs, seen: [], questions: 0, more: false, helped: false };
        if (got.result === "comfort") {
          const { shop, product, campaign: plan } = got.pick;
          return send({ result: "ask", mood, lang, how, shop: face(data, shop, plan), react: clipIn(data, shop, "house", "comfort", null, lang), line: clipIn(data, shop, "house", "offerHelp", null, lang), shut: clipIn(data, shop, "house", "shut", null, lang), context: seal({ ...note, use: "ad", asked: true, heard: "", reason: "comfort", shop: shop.id, product: product.id, campaign: plan.id }, CONTEXT_MS) });
        }
        if (got.result === "unsure") {
          // They asked for something nobody here sells: count only which kind of thing it was, and in which area.
          if (!before && got.wish) await batch([["insert into wishes values(?, 0, 1) on conflict do update set n = n + 1", [got.wish]], ["insert into wants values(?, ?, ?, 1) on conflict do update set n = n + 1", [now.day, got.wish, area]]]);
          return unsure(data, lang, got.noFit ? "none" : "bye", how, got.gone, !before && !got.gone && got.calm ? await live("again", [{ role: "user", content: said.slice(0, 200) }], lang, { mix: mixed(heard, lang) }) : null);
        }
        // The price is worked out again for the shop that was really chosen, in case it is not the nearest one.
        const price = priced(data, got.pick, { now, weather: await weather, visitor: { ...visitor(got.pick.shop.id), more: got.visitor.more } });
        const reaction = got.from ? Promise.resolve(null) : live("lead", [{ role: "user", content: said.slice(0, 200) }], lang, { mix: mixed(heard, lang), shop: got.pick.shop });
        const via = got.from?.shop.id ?? "", ready = await offer(data, { pick: got.pick, ...price }, { ...note, talk: turnsOf({}, ["user", said]), more: got.visitor.more, via, helped: Boolean(via) });
        if (via) await count("helped", { shop: got.pick.shop.id, product: got.pick.product.id, lang, site: place });
        send({ result: "offer", label: got.label, thing: got.thing, how: how && { ...how, price: price.price, was: price.was, rule: price.rule?.kind ?? null }, ...(got.from && { from: { shop: face(data, got.from.shop), line: got.from.line } }), react: got.from ? null : clipIn(data, got.pick.shop, "house", mood, null, lang), ...ready });
        const text = await reaction;
        send({ live: token(text, lang, mood, got.pick.shop) });
      } catch (error) {
        if (error.name !== "TimeoutError" && error.name !== "AbortError") console.error("ask:", error.message);
        send({ result: null, reason: error.name === "TimeoutError" ? "too slow" : "failed" });
      } finally { try { out.close(); } catch {} }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
