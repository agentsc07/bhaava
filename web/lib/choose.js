import { besides, stockOf } from "./recorder.js";
import { candidates, clipIn, dealReady, nearest, offersIn } from "./catalogue.js";
import { fromBulk } from "./bulk.js";
import { priceFor } from "./rules.js";
import { FEELING, unsafe } from "./understand.js";
import { NEEDS, REASONS, WISHES } from "./words.js";
import { straight } from "./metres.js";
import { areaOf, standsAt } from "./street.js";
import { spend } from "./meter.js";
import { THINGS } from "../app/scene/things.js";
import { TYPED, fromLetters, fromTyped } from "../app/api/language.js";
import { call, json } from "../app/api/sarvam.js";

// How one reply becomes one offer, or none. The live ad, the console's “Try a customer” and the “How it chose” panel all use this.
export const FINAL = 8, SMALL = 24; // a small catalogue is judged whole, in one question. From a big one, Prism only ever sees the best eight
const options = (instructions, group, other) => ({ type: "choice", instructions, criteria: { ...Object.fromEntries(Object.entries(group).map(([key, v]) => [key, v.when ?? v])), none: other } });
const REASON = options("Which of these did the person actually say?", REASONS, "None of these was said");
const WISH = options("Does the person ask for one of these things?", WISHES, "Asks for nothing in particular, or for something not listed");
const THING = options("Which one of these does the person clearly mention or describe?", THINGS, "None of these is clearly mentioned");
export const NEED = options("What would suit this person right now, judging only by what they said?", NEEDS, "Nothing they said points to any of these");
const HEALTH = { type: "choice", instructions: "Does the person mention an allergy, a diet they must follow, or a health condition?", criteria: { yes: "Mentions an allergy, diabetes, a medical condition, or a food they must avoid", no: "Mentions none of these" } };
// A shopkeeper knows what goes with nine at night.
export const partOfDay = (hour) => (hour < 5 ? "very late at night" : hour < 11 ? "morning" : hour < 16 ? "afternoon" : hour < 20 ? "evening" : "night");
export const suits = (products, weather, now) => ({
  type: "choice",
  instructions: `A neighbourhood shop may suggest one item to this person. Which one best suits what they said about their day? Judge only by their words, never by guessing who they are, and never by their health or religion. Never pick an item that contains something they say they are allergic to or cannot have.${weather?.rain ? " It is raining there." : weather?.hot ? " It is a hot day there." : weather?.cold ? " It is cold there." : ""}${now ? ` It is ${partOfDay(Number(now.time.slice(0, 2)))}.` : ""}`,
  criteria: { ...Object.fromEntries(products.map((p) => [p.id, `${p.name.en}, ${p.detail.en.toLowerCase()}. Suits: ${p.fits}`])), none: "They want one particular thing that is not on this list, such as ice cream or medicine, or say they do not want anything" },
});
// A product clearly fits only when one, or two alike, stand out from the rest. On vague replies the weight spreads over everything.
// Our own tap lines already say how someone feels, so there the best fit only has to lead.
// A tie between things that all suit is still a fit. It is only not one when "none of these" has a real chance.
export const best = ({ probabilities: p }, tapped) => {
  const [first, second] = Object.keys(p).filter((id) => id !== "none").sort((a, b) => p[b] - p[a]);
  return first && p.none < 0.3 && (tapped ? p[first] >= 0.35 : p[first] + (p[second] ?? 0) >= 0.7 || (p.none < 0.1 && p[first] >= 0.25)) ? first : null;
};
// In a big catalogue many items are alike, so none of them can stand out alone. When the need itself is clear, the items that serve it count as one, and the closest of them is taken.
export const alike = ({ probabilities: p }, products, need, clearly) => {
  const same = products.filter((x) => x.needs.includes(need)).map((x) => x.id).sort((a, b) => (p[b] ?? 0) - (p[a] ?? 0));
  return clearly >= 0.5 && same.length && p.none < 0.3 && same.reduce((sum, id) => sum + (p[id] ?? 0), 0) >= 0.7 ? same[0] : null;
};
// What they need is plain, but many things would do, as for “I'm hungry”: the closest one that serves the need.
export const likely = ({ probabilities: p }, products, needs) => (p.none < 0.3 ? products.filter((x) => x.needs.some((n) => needs.includes(n))).sort((a, b) => (p[b.id] ?? 0) - (p[a.id] ?? 0)).find((x) => p[x.id] >= 0.1)?.id ?? null : null);
export const sure = (answer, least) => (answer && answer.choice !== "none" && answer.probabilities[answer.choice] >= least ? answer.choice : null);

export async function prism(state, questions, signal, job = "ad") {
  const reply = await (await call("/v2/systemone", json({ model: "sarvam-prism", state, questions }), signal)).json();
  spend(job, "prism", reply.usage?.prompt_tokens ?? reply.usage?.input_tokens ?? 0).catch(() => {});
  return reply.answers;
}
const unique = (list) => list.filter((c, i) => list.findIndex((d) => d.product.id === c.product.id) === i).map((c) => c.product);
const top = (answer, products, names = 3) => (answer ? Object.entries(answer.probabilities).filter(([id]) => id !== "none").sort(([, a], [, b]) => b - a).slice(0, names).map(([id, score]) => ({ id, name: products.find((p) => p.id === id)?.name.en ?? id, score: Math.round(score * 100) / 100 })) : []);

// The price is worked out here and nowhere else, and it is never told how anyone feels.
export function priced(data, { shop, product, campaign }, { now, weather, visitor }) {
  return priceFor({ product, stock: stockOf(data, shop, product), campaign, rules: data.rules, shop, now, weather, visitor, ready: (rule) => dealReady(data, shop, product, rule) });
}

// `said` is everything the person said so far. Returns what to do and a plain account of why.
//   result: danger, leave, unsure, comfort, offer
export async function choose({ said, latest = said, lang = null, tap = null, again = false, area, site, campaign, entry, order = [], host = null, now, weather = {}, visitor = {}, signal, job = "ad", data: given }) {
  const { data, list } = await candidates({ area, site, campaign, now, data: given }), few = unique(list), bulk = await fromBulk.any(area, { data, site, campaign, entry, order, now });
  const direct = few.length <= SMALL && !bulk;
  const answers = await prism({ question: FEELING.asked, reply: said }, {
    feeling: { type: "choice", instructions: FEELING.instructions, criteria: FEELING.criteria }, reason: REASON, wish: WISH, thing: THING, health: HEALTH,
    ...(direct && few.length && { product: suits(few, weather, now) }), need: NEED, ...(!lang && { language: TYPED }),
  }, signal, job);
  lang ??= fromTyped(answers.language);
  const moods = answers.feeling.probabilities, read = unsafe(said) || unsafe(latest) ? "danger" : FEELING.decide(moods, answers.feeling.choice), stops = read === "danger" || read === "leave";
  const wish = sure(answers.wish, 0.6), reason = sure(answers.reason, 0.6), need = sure(answers.need, 0.5);
  // A clear reason or need counts even when nothing was said about a feeling: “I'm a bit hungry”.
  // A good day is not good news, and “hmm” is not tiredness: those two need more behind them than one guess.
  const told = reason && (reason !== "tired" || moods.gentle >= 0.3), needed = need && (need !== "celebrate" || reason === "good_news");
  const plain = Boolean(told || needed || wish);
  // One bare word such as “hungry” often carries a trace of sadness that is not there. With a plain, everyday reason it takes more than a trace.
  const everyday = Boolean(reason) && reason !== "tired";
  const mood = tap && !(again && stops) ? tap.mood : !stops && FEELING.heavy(moods) ? null : read ?? FEELING.light(moods, plain, everyday), clear = Boolean(tap && !again);
  const how = { mood: mood ?? "unclear", sure: Math.round((moods[answers.feeling.choice] ?? 0) * 100) / 100, reason, lang, weather, need: null, top: [], shop: null, metres: null, rule: null, price: null, was: null, voice: null, why: null };
  const needs = Object.entries(answers.need.probabilities).filter(([key, n]) => key !== "none" && n >= 0.12).sort(([, a], [, b]) => b - a).slice(0, 3).map(([key]) => key);
  how.need = needs[0] ?? null;
  const base = { data, list, needs, plain, allergic: answers.health.probabilities.yes >= 0.4, lang, mood, reason, wish, thing: sure(answers.thing, 0.7), label: answers.health.probabilities.yes >= 0.4, how, said, latest, calm: !FEELING.heavy(moods) && !FEELING.hurt(moods, everyday) };
  if (mood === "danger" || mood === "leave") return { ...base, result: mood, how: { ...how, why: mood === "danger" ? "They may not be safe, so nothing is sold and help is shown." : "It sounded like a loss, or they asked to be left alone. Nothing is sold." } };
  if (mood === "comfort") {
    // A sad reply never chooses what to sell. The nearest shop is simply kind, and asks before offering its regular item.
    const calm = offersIn(data, list, lang, "comfort").filter((c) => c.shop.regular === c.product.id), tie = order.find((group) => calm.some((c) => group.includes(c.shop.id)));
    const pick = calm.find((c) => c.shop.id === (entry ?? host)) ?? (tie ? calm.find((c) => tie.includes(c.shop.id)) : calm[0]);
    return pick ? { ...base, result: "comfort", pick, how: { ...how, shop: pick.shop.name.en, why: "A sad reply never chooses a product. The shopkeeper is kind first and asks." } } : { ...base, result: "leave", how: { ...how, why: "A sad reply, and no shop to be kind. Nothing is sold." } };
  }
  let fit = null, open = mood ? offersIn(data, list, lang, mood) : [], final = answers.product;
  if (mood && !direct) {
    // A big catalogue is narrowed in steps: what they need, then what is near, open and ready, then the best few.
    const small = open.filter((c) => c.product.needs.some((n) => needs.includes(n))), large = needs.length && bulk ? await fromBulk.pick({ data, needs, area, lang, mood, order, now, site, campaign, entry }) : [];
    const rank = (c) => (c.shop.first === c.product.id ? 4 : c.product.push ?? 0) * 10 - order.findIndex((g) => g.includes(c.shop.id));
    open = [...small, ...large].sort((a, b) => rank(b) - rank(a));
    const eight = unique(open).slice(0, FINAL);
    open = open.filter((c) => eight.some((p) => p.id === c.product.id));
    final = eight.length ? (await prism({ question: FEELING.asked, reply: said }, { product: suits(eight, weather, now) }, signal, job)).product : null;
  }
  const names = unique([...list, ...open]);
  if (final) { how.top = top(final, names); fit = best(final, clear) ?? (how.need ? alike(final, unique(open), how.need, answers.need.probabilities[how.need]) : null) ?? (plain ? likely(final, unique(open), needs) : null); }
  if (fit && !open.some((c) => c.product.id === fit)) fit = null; // it fits, but is not recorded in this language or not for this mood
  let pick = mood && fit && (clear || plain) ? nearest(open, fit, order) : null;
  // The shop that said hello keeps its customer when it sells something that fits about as well.
  const p = final?.probabilities ?? {}, own = pick && host && !entry && open.filter((c) => c.shop.id === host && (c.product.id === fit || (reason !== "asked" && p[c.product.id] >= Math.max(0.1, p[fit] * 0.5)))).sort((a, b) => p[b.product.id] - p[a.product.id])[0];
  if (own) { pick = own; fit = own.product.id; }
  base.scores = p;
  if (!pick) return { ...base, result: "unsure", noFit: Boolean(mood), gone: Boolean(mood) && !fit && (reason === "asked" || (final?.probabilities.none ?? 0) >= 0.6), how: { ...how, why: !mood ? "Their feeling was not clear enough to act on." : "Nothing on sale clearly fits what they said, so nothing is pushed." } };
  // The shop they are already at, or the nearest one when they named a thing. If it has nothing that fits, it may send them next door, once.
  const first = data.shops.find((s) => s.id === (entry ?? (reason === "asked" ? host ?? order.flat().find((id) => list.some((c) => c.shop.id === id)) : null)));
  let from = null, chosen = pick;
  if (first && !open.some((c) => c.shop.id === first.id && c.product.id === fit)) {
    const beside = open.filter((c) => c.product.id === fit && besides(data, first).some((s) => s.id === c.shop.id))[0];
    const line = beside && clipIn(data, first, "pair", beside.shop.id, null, lang);
    if (line?.clip) { from = { shop: first, line }; chosen = beside; }
    else if (entry) return { ...base, result: "unsure", noFit: true, how: { ...how, why: `${first.name.en} has nothing that fits, and nor does a shop beside it.` } };
  } else if (first) chosen = open.find((c) => c.shop.id === first.id && c.product.id === fit);
  const area_ = areaOf(data.areas, area), kind = { ...visitor, more: visitor.more === true || answers.reason.probabilities.people >= 0.6 };
  const price = priced(data, chosen, { now, weather, visitor: kind });
  return {
    ...base, result: "offer", pick: chosen, from, ...price, visitor: kind,
    how: { ...how, shop: chosen.shop.name.en, metres: chosen.shop.lat === null ? null : Math.round(straight(area_, standsAt(chosen.shop, area))), rule: price.rule?.kind ?? null, price: price.price, was: price.was, voice: chosen.shop.own ? "the shopkeeper’s own" : "ready-made", from: from?.shop.name.en ?? null, why: `${chosen.product.name.en} fits best, and ${chosen.shop.name.en} is the ${from ? "shop next door that has it" : chosen.shop.id === host ? "shop they were already talking to" : "nearest open shop that has it"}.` },
  };
}
export { fromLetters };
