import { GOALS, SITES, goalOf, planFor } from "../app/console/patterns.js";
import { lowestOf, percentPrice } from "./rules.js";

// The sample console: what a visitor is shown, and the campaign they make up on their own screen. Safe in the browser and on the server.
export const NOTHING_SAVED = "This is the sample console, so nothing is saved.";
const LANGS = ["en", "hi", "te", "ta", "kn", "bn"], MOODS = ["gentle", "cheerful", "straight", "comfort"], TIME = /^([01]\d|2[0-4]):[0-5]\d$/, DAY = /^\d{4}-\d\d-\d\d$/;
const sold = (c, products) => products.filter((p) => p.brand === c.brand && p.active && (!c.products.length || c.products.includes(p.id)));

// The discount a goal comes with, at the price the real console would give it.
export function rulesOf(c, products) {
  const { kind, percent, starts = "", ends = "", units = 0 } = goalOf(c.goal).offer;
  return sold(c, products).flatMap((p) => { const price = percentPrice(p.price, percent, lowestOf(p)); return price < p.price ? [{ id: `${c.id}-${p.id}`, campaign: c.id, shop: "", product: p.id, kind, price, starts, ends, units, used: 0, day: "", on_: 1 }] : []; });
}
export function draftOf({ id, brand, goal, look, day }, { areas, shops, products }) {
  const mine = products.filter((p) => p.brand === brand && p.active), g = GOALS.some((x) => x.id === goal) ? goal : GOALS[1].id;
  return { id, brand, key: "", spent: 0, given: 0, today: 0, paused: 0, launched: 0, direction: "", style: look ? { look } : {}, ...planFor(g, { day, areas: areas.map((a) => a.id), shops: shops.map((s) => s.id), products: mine }) };
}
// What a visitor changed on their screen, checked piece by piece. Anything odd falls back to what was there.
export function changed(c, sent, { areas, shops, products }) {
  const some = (v, from, was) => { const kept = Array.isArray(v) ? from.filter((x) => v.includes(x)) : []; return kept.length ? kept : was; }, amount = (v, low, high, was) => { const n = Number(v); return v !== null && v !== "" && Number.isInteger(n) && n >= low && n <= high ? n : was; };
  const mine = products.filter((p) => p.brand === c.brand).map((p) => p.id), hours = Array.isArray(sent.hours) && sent.hours.length === 2 && sent.hours.every((t) => TIME.test(t)) && sent.hours[0] !== sent.hours[1] ? sent.hours : c.hours, date = (v, was) => (DAY.test(v ?? "") ? v : was), starts = date(sent.starts, c.starts), ends = date(sent.ends, c.ends);
  return {
    ...c, areas: some(sent.areas, areas.map((a) => a.id), c.areas), shops: some(sent.shops, shops.map((s) => s.id), c.shops), sites: some(sent.sites, Object.keys(SITES), c.sites), langs: some(sent.langs, LANGS, c.langs), moods: some(sent.moods, MOODS, c.moods),
    products: some(sent.products, mine, Array.isArray(sent.products) && !sent.products.length ? [] : c.products), hours, ...(starts <= ends && { starts, ends }), reach: sent.reach === null ? null : amount(sent.reach, 100, 20_000, c.reach),
    budget: amount(sent.budget, 1, 1e7, c.budget), money: amount(sent.money, 0, 1e7, c.money), most: amount(sent.most, 0, 90, c.most),
  };
}
