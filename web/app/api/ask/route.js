import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { fromBulk, load } from "../../../lib/bulk.js";
import { batch, india } from "../../../lib/db.js";
import { candidates, clipIn, nearest, offersIn } from "../../../lib/catalogue.js";
import { NEED, best, choose, fromLetters, likely, partOfDay, priced, prism, suits } from "../../../lib/choose.js";
import { allowed, count, spend } from "../../../lib/meter.js";
import { charge } from "../../../lib/orders.js";
import { dealText, work } from "../../../lib/recorder.js";
import { webPass } from "../../../lib/places.js";
import { ANSWER, FEELING, unsafe } from "../../../lib/understand.js";
import { weatherAt } from "../../../lib/weather.js";
import { REASONS, REASON_ASKED_FIRST, REASON_OTHER } from "../../../lib/words.js";
import { TAPS } from "../../ask/words.js";
import { door } from "../../access";
import { fromSpeech, mixed } from "../language";
import { sky, talk } from "../live";
import { LANGS, PLACES } from "../places";
import { face } from "../../../lib/face.js";
import { SAMPLE } from "../../../lib/street.js";
import { call, seal, unseal } from "../sarvam";

export const maxDuration = 15;
const DEADLINE_MS = 5000, LIVE_MS = 2100, WEATHER_MS = 400, MAX_BYTES = 1_000_000, CONTEXT_MS = 5 * 60_000, ORDER_MS = 30 * 60_000, MOST_QUESTIONS = 4, MOST_ASKED = 5, MOST_JUDGED = 30;
const SITES = PLACES.slice(0, 4);

async function transcribe(audio, signal) {
  const type = audio.type.split(";")[0] || "audio/webm", form = new FormData();
  form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
  for (const [key, value] of Object.entries({ model: "saaras:v4", mode: "transcribe", language_code: "unknown" })) form.set(key, value);
  const heard = await (await call("/speech-to-text", { method: "POST", body: form }, signal)).json();
  spend("ad", "listen", (audio.size * 8) / 32_000).catch(() => {}); // replies are recorded at about 32 kbit/s
  return { heard: heard.transcript?.trim(), spokenIn: heard.transcript ? fromSpeech(heard) : null };
}
// When nothing clearly fits, nothing is pushed: a few things that are really on sale nearby are shown, each from another shop where there is one, and the person may tap one.
const SHELF = 3;
function shelfOf(data, list, { lang, mood, scores = {}, seen = [], allergic = false }) {
  const might = (c) => scores[c.product.id] ?? 0, luck = new Map(), any = (c) => { if (!luck.has(c)) luck.set(c, Math.random()); return luck.get(c); };
  // Someone with an allergy is only shown what was judged with their words in mind.
  const left = offersIn(data, list, lang, mood).filter((c) => !seen.includes(c.product.id) && (!allergic || might(c) >= 0.05)).sort((a, b) => (might(b) >= 0.05 ? might(b) : 0) - (might(a) >= 0.05 ? might(a) : 0) || any(a) - any(b)), out = [];
  for (const rule of [(c) => !out.some((o) => o.shop.id === c.shop.id || o.product.needs.some((n) => c.product.needs.includes(n))), (c) => !out.some((o) => o.shop.id === c.shop.id), () => true]) for (const c of left) if (out.length < SHELF && !out.some((o) => o.product.id === c.product.id) && rule(c)) out.push(c);
  return out;
}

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
const fromHere = (products) => ({ type: "choice", instructions: "Someone at a shop asks for something else. The shop has only these other items. Which one is what they asked for?", criteria: { ...Object.fromEntries(products.map((p) => [p.id, `${p.name.en}, ${p.detail.en.toLowerCase()}`])), none: "None of these is the thing, or the kind of thing, they asked for" } });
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
  const campaign = get("c").slice(0, 40) || undefined, entry = get("shop").slice(0, 60) || undefined, host = get("host").slice(0, 60) || null;
  let order = [], ctx = null, before = null, known = {};
  try { order = JSON.parse(get("order")).filter(Array.isArray).slice(0, 50); } catch {}
  try { known = JSON.parse(get("known")) ?? {}; } catch {}
  try { ctx = unseal(get("context")); if (ctx.use !== "ad") ctx = null; } catch {}
  try { before = unseal(get("again")); if (before.use !== "again") before = null; } catch {}
  // Only what this browser was asked to remember, or was not: a shop it has ordered from, and nothing else.
  const visitor = (shop) => ({ first: Array.isArray(known.shops) && !known.shops.includes(shop), regular: Array.isArray(known.shops) && known.shops.includes(shop) });
  const spoken = audio instanceof Blob && audio.size > 0, wantsHow = get("how") === "1";
  if (step === "pick" ? !before?.items : step === "usual" ? !(known.usual?.product && known.usual?.shop) : step === "else" || step === "answer" ? !ctx || (step === "answer" && !spoken && !typed) : !spoken && !typed) return Response.json({ result: null, reason: "bad reply" }, { status: 400 });

  const stream = new ReadableStream({
    async start(out) {
      const started = Date.now(), send = (value) => !request.signal.aborted && out.enqueue(new TextEncoder().encode(JSON.stringify(value) + "\n"));
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]), now = india(), weather = Promise.race([weatherAt(ctx?.area ?? area).catch(() => ({})), new Promise((r) => setTimeout(r, WEATHER_MS, {}))]);
      const live = (job, turns, l, more = {}) => weather.then((w) => talk(job, { turns, lang: l, energy, now: [partOfDay(Number(now.time.slice(0, 2))), sky(w)].filter(Boolean).join(", "), signal: AbortSignal.any([request.signal, AbortSignal.timeout(LIVE_MS)]), ...more })).catch((error) => { if (process.env.ANDAAZ_DEBUG) console.log("no live line:", error.message); return null; });
      const token = (text, l, mood, shop) => text && { text, token: seal({ text, mood, lang: l, shop: shop?.id ?? "", energy }) };
      // Three things to tap, with the prices this person would really be given.
      const shelf = async (data, list, { heard, reason = "other", ...about }) => {
        const some = shelfOf(data, list, about), w = await weather;
        const things = some.map((c) => ({ name: c.product.name[about.lang], shop: c.shop.name[about.lang], price: priced(data, c, { now, weather: w, visitor: { ...visitor(c.shop.id), more: false } }).price }));
        return { result: "shelf", lang: about.lang, line: clipIn(data, null, "house", "none", null, about.lang), things, again: seal({ use: "again", heard, mood: about.mood, lang: about.lang, reason, items: some.map((c) => [c.shop.id, c.product.id]) }, CONTEXT_MS) };
      };
      // Something different. Not asked for in words: once, then the shop stops offering. Someone who asks for a thing is answered each time, up to a point.
      const another = async (said, needs = ctx.needs) => {
        const { data, list } = await candidates({ area: ctx.area, site: ctx.site, campaign: ctx.c }), shop = data.shops.find((s) => s.id === ctx.shop);
        const large = needs?.length && ctx.mood !== "comfort" ? await fromBulk.pick({ data, needs, area: ctx.area, lang: ctx.lang, mood: ctx.mood, order, now, site: ctx.site, campaign: ctx.c, entry: ctx.entry }) : [];
        const left = [...offersIn(data, list, ctx.lang, ctx.mood), ...large].filter((c) => !ctx.seen.includes(c.product.id) && (!ctx.entry || c.shop.id === ctx.shop)), stop = () => send({ result: "last", lang: ctx.lang, line: clipIn(data, shop, "house", "last", null, ctx.lang) });
        if (ctx.seen.length >= (said ? MOST_ASKED : 2) || !left.length || ctx.mood === "comfort") return stop();
        const products = left.filter((c, i) => left.findIndex((d) => d.product.id === c.product.id) === i).map((c) => c.product).slice(0, MOST_JUDGED);
        // What they ask for now decides. What they said before is only there to make sense of it.
        const ours = said ? products.filter((x) => left.some((c) => c.shop.id === ctx.shop && c.product.id === x.id)) : [];
        const { product, here } = await prism(said ? { question: "What would you like instead?", reply: said, earlier: ctx.heard } : { question: FEELING.asked, reply: ctx.heard }, { product: suits(products, await weather, now), ...(ours.length && { here: fromHere(ours) }) }, signal);
        const next = best(product, Boolean(said)) ?? (said && needs?.length ? likely(product, products, needs) : null);
        // The shop they are talking to goes first, if it has the kind of thing they asked for: a bakery shows its own sweet things.
        const mine = here && here.choice !== "none" && here.choice, own = mine && left.find((c) => c.shop.id === ctx.shop && c.product.id === mine);
        const pick = own || (next && nearest(left, next, order));
        if (!pick) return send(await shelf(data, list.filter((c) => !ctx.entry || c.shop.id === ctx.shop), { heard: said || ctx.heard, lang: ctx.lang, mood: ctx.mood, seen: ctx.seen, scores: product.probabilities, allergic: ctx.allergic }));
        const lead = said ? live("change", turnsOf(ctx, ["user", said]), ctx.lang, { mix: mixed(said, ctx.lang), shop: pick.shop, item: pick.product.name.en }) : null;
        send({ result: "offer", lively: Boolean(lead), ...(await offer(data, { pick, ...priced(data, pick, { now, weather: await weather, visitor: { ...visitor(pick.shop.id), more: ctx.more } }) }, { ...ctx, needs, talk: said ? turnsOf(ctx, ["user", said]) : ctx.talk })) });
        if (lead) send({ live: token(await lead, ctx.lang, ctx.mood, pick.shop) });
      };
      try {
        if (step === "else") return await another("");
        if (step === "pick") {
          // They tapped something on the shelf. It is offered in full, at the price worked out now.
          const { data, list } = await candidates({ area, site, campaign }), [shop, product] = before.items[Number.parseInt(get("pick"), 10)] ?? [], pick = offersIn(data, list, before.lang, before.mood).find((c) => c.shop.id === shop && c.product.id === product);
          if (!pick) return send({ result: null, reason: "not on sale" });
          const price = priced(data, pick, { now, weather: await weather, visitor: { ...visitor(shop), more: false } });
          const ready = await offer(data, { pick, ...price }, { heard: before.heard, mood: before.mood, lang: before.lang, place, site, area, c: campaign, entry, reason: "asked", seen: [], questions: 0, more: false, helped: false });
          return send({ result: "offer", react: null, ...ready, ...(wantsHow && { how: { shop: pick.shop.name.en, price: price.price, was: price.was, rule: price.rule?.kind ?? null, metres: null, why: `They picked ${pick.product.name.en} themselves, from three things on sale here.` } }) });
        }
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
          const so_far = turnsOf(ctx).map((t) => `${t.role === "user" ? "Customer" : "Shopkeeper"}: ${t.content}`).join("\n");
          const answers = await prism({ question: ctx.asked ? ANSWER.asked : ANSWER.offered, reply: heard, ...(!ctx.asked && { offered: product.name.en, ...(so_far && { so_far }) }) }, {
            ...(!ctx.asked && { other: ANSWER.other, need: NEED }),
            reply: { type: "choice", instructions: ANSWER.instructions, criteria: ANSWER.criteria },
            turned: ANSWER.turned, price: ANSWER.price,
            health: { type: "choice", instructions: "Is this about an allergy, a health condition, or whether something is safe for someone to have?", criteria: { yes: "Mentions an allergy, diabetes, blood pressure, pregnancy, a diet, or asks if it is safe or healthy", no: "None of these" } },
            ...(facts.length && { fact: { type: "choice", instructions: `The shop knows only these facts about ${product.name.en}. Which one answers what the person asked?`, criteria: { ...Object.fromEntries(facts.map((f) => [f.id, f.text.en ?? f.text[ctx.lang]])), none: "None of these facts answers it" } } }),
          }, signal);
          const p = answers.reply.probabilities, costs = answers.price.probabilities.yes >= 0.6, turned = answers.turned.probabilities;
          // Not a clear answer, but still talking to us: then it is a conversation. It can never become an order this way.
          const reads = ANSWER.decide(p, answers.reply.choice), other = !ctx.asked && answers.other.probabilities.yes >= 0.6 && answers.health.probabilities.yes < 0.4 && !costs && p.no < 0.6;
          const result = unsafe(heard) ? "danger" : other && !["danger", "yes"].includes(reads) ? "else" : reads ?? (!ctx.asked && (costs || (p.no < 0.45 && p.unclear < 0.8)) ? "chat" : null);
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
            const line = health ? clipIn(data, shop, "house", "health", null, ctx.lang) : cost ? (ctx.rule ? clipIn(data, shop, "deal", `${ctx.product}:${ctx.rule}`, ctx.mood, ctx.lang) : clipIn(data, shop, "offer", ctx.product, ctx.mood, ctx.lang)) : fact ? clipIn(data, shop, "fact", `${ctx.product}:${fact}`, null, ctx.lang) : clipIn(data, result === "chat" ? null : shop, "house", result === "chat" ? "hint" : "ask", null, ctx.lang); // never silence: small talk with no live line gets the recorded question
            const known = !health && (cost || Boolean(fact));
            // Everything else is a conversation: answered live, from what the owner approved, or with “I’d have to check”.
            const text = health || cost || fact ? null : await live("chat", turnsOf(ctx, ["user", heard]), ctx.lang, { mix: mixed(heard, ctx.lang), shop, item: product.name.en, known: knownOf(shop, product), asked: result === "question" });
                        if (known) await helped(ctx);
            return send({ result: "told", line, live: token(text, ctx.lang, ctx.mood, shop), context: seal({ ...ctx, questions, talk: turnsOf(ctx, ["user", heard], ["assistant", text ?? line?.text ?? ""]), helped: ctx.helped || known }, CONTEXT_MS) });
          }
          if (result === "else" && !ctx.asked) {
            const spoke = spoken ? spokenIn : fromLetters(heard); // they may ask in another language than before
            if (spoke && LANGS.includes(spoke)) ctx = { ...ctx, lang: spoke };
            return await another(heard, Object.entries(answers.need.probabilities).filter(([key, n]) => key !== "none" && n >= 0.12).sort(([, a], [, b]) => b - a).slice(0, 3).map(([key]) => key));
          }
          return send({ result: result === "else" ? "no" : ["question", "chat"].includes(result) ? null : result });
        }

        const said = [before?.heard, heard].filter(Boolean).join(". ").slice(-400);
        let lang = tap || was !== "en" ? was : spoken ? spokenIn : heard ? fromLetters(heard) : null;
        if (!heard) return send({ result: null, reason: "nothing heard" });
        const likely = entry ?? order[0]?.[0], got = await choose({ said, latest: heard, lang, tap, again: Boolean(before), area, site, campaign, entry, host, order, now, weather: await weather, visitor: likely ? visitor(likely) : {}, signal });
        ({ lang } = got);
        const { data, mood } = got, how = wantsHow ? { heard, ...got.how, ms: Date.now() - started } : undefined;
        if (!before) await count("answered", { lang, site: place }); // one ad, one answer, however many tries it took
        if (data.wanted) after(() => work(10_000, { bulk: true }).catch((error) => console.error("work:", error.message))); // items of a big catalogue that were wanted but have no recording yet
        if (got.result === "danger" || got.result === "leave") return send({ result: got.result, lang, how });
        const note = { heard: said, mood, lang, place, site, area, c: campaign, entry, reason: got.reason ?? "other", needs: got.needs, allergic: got.allergic, seen: [], questions: 0, more: false, helped: false };
        if (got.result === "comfort") {
          const { shop, product, campaign: plan } = got.pick;
          return send({ result: "ask", mood, lang, how, shop: face(data, shop, plan), react: clipIn(data, shop, "house", "comfort", null, lang), line: clipIn(data, shop, "house", "offerHelp", null, lang), shut: clipIn(data, shop, "house", "shut", null, lang), context: seal({ ...note, use: "ad", asked: true, heard: "", reason: "comfort", shop: shop.id, product: product.id, campaign: plan.id }, CONTEXT_MS) });
        }
        if (got.result === "unsure") {
          // They asked for something nobody here sells: count only which kind of thing it was, and in which area.
          if (!before && got.wish && area !== SAMPLE) await batch([["insert into wishes values(?, 0, 1) on conflict do update set n = n + 1", [got.wish]], ["insert into wants values(?, ?, ?, 1) on conflict do update set n = n + 1", [now.day, got.wish, area]]]);
          const again = (line, live = null) => ({ result: "again", lang, how, line: clipIn(data, null, "house", line, null, lang), live, again: seal({ use: "again", heard: said }, CONTEXT_MS) });
          // It may be about something that hurts. Nothing is shown to buy: ask once more, then leave them in peace.
          if (!got.calm) return send(before ? { result: "leave", lang, how: how && { ...how, why: "It might have been about something that hurts, so nothing is sold." } } : again("again"));
          // They asked for something nobody here has, or this is the second try: say so, and show what there is.
          if (got.gone || got.plain || before) return send({ ...(await shelf(data, got.list.filter((c) => !entry || c.shop.id === entry), { heard: said, lang, mood: mood ?? "straight", reason: got.reason ?? "other", scores: got.scores, allergic: got.allergic })), how });
          // Fine, but nothing to go on: ask what they feel like. Not understood at all: ask about their day.
          return send(mood ? again("hint") : again("again", token(await live("again", [{ role: "user", content: said.slice(0, 200) }], lang, { mix: mixed(heard, lang) }), lang, "gentle")));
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
