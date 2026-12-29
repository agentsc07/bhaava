import { all, batch, india, one, run, setting } from "./db.js";
import { randomBytes } from "node:crypto";
import { LANGS, MOODS, clipsFor, houseClips, mayRecord, ownVoices, refresh, snapshot, stockOf } from "./recorder.js";
import { paused } from "./meter.js";
import { standing } from "./join.js";
import { basePrice, lowestOf, percentPrice, ruleProblems, within } from "./rules.js";
import { likeness } from "./speech.js";
import { SAMPLE, onStreet } from "./street.js";

// ---- What may play ----
// A product is on air in one language when its price is confirmed, its offer line is approved, and that offer has passed its check in every mood.
// A language that is not ready never holds back the others.
const isReady = (data, clip) => data.status.get(clip.id) === "ready";
export function onAirIn(data, shop, product, lang) {
  if (shop.off || !mayRecord(data, product)) return false;
  const offers = clipsFor(data, shop, product).filter((c) => c.kind === "offer" && c.lang === lang);
  // A shop that joined a brand also waits for its own small talk. An item of a big catalogue is recorded mood by mood, as it is needed.
  return offers.length > 0 && (product.bulk ? offers.some((c) => isReady(data, c)) : offers.every((c) => isReady(data, c))) && (!shop.brand || houseClips(data, shop).filter((c) => c.lang === lang && c.kind === "house").every((c) => isReady(data, c)));
}
export const onAir = (data, shop, product) => LANGS.some((lang) => onAirIn(data, shop, product, lang));
// A discount counts only once it can be said in every mood and every language the product is sold in, so neither can ever decide who gets it.
export function dealReady(data, shop, product, rule) {
  const clips = clipsFor(data, shop, product), langs = LANGS.filter((l) => clips.some((c) => c.kind === "offer" && c.lang === l && isReady(data, c)));
  const deals = clips.filter((c) => c.ref === `${product.id}:${rule.id}` && c.kind === "deal" && langs.includes(c.lang));
  return deals.length > 0 && deals.every((c) => isReady(data, c));
}
export const mayApprove = mayRecord;
// Finds the clip for a line: the shopkeeper's own voice if that clip passed, otherwise the default voice.
const OF_PRODUCT = ["offer", "deal", "fact"];
export function clipIn(data, shop, kind, ref, mood, lang) {
  const product = data.products.find((p) => p.id === String(ref).split(":")[0]), set = (own) => (OF_PRODUCT.includes(kind) ? (product ? clipsFor(data, shop, product, own) : []) : houseClips(data, shop, own));
  const own = shop ? ownVoices(data, shop) : {}, match = (c) => c.kind === kind && c.ref === ref && c.lang === lang && (!mood || c.mood === mood);
  const mine = Object.keys(own).length ? set(own).find(match) : null, usual = set({}).find(match);
  const best = mine && isReady(data, mine) ? mine : usual;
  return best && { text: best.text, clip: isReady(data, best) ? best.id : null, ref: best.ref };
}
// Some shops close after midnight. Open all night is 00:00 to 24:00.
export const isOpen = ({ open, close }, time) => within(open, close, time);
export const running = (c, { site, area, shop, day, time }) => Boolean(c.launched) && !c.paused && c.starts <= day && day <= c.ends && within(c.hours[0], c.hours[1], time) && c.spent < c.budget && (c.daily === null || c.today < c.daily) && (!site || c.sites.includes(site)) && c.areas.includes(area) && c.shops.includes(shop);
export const sells = (c, product) => c.brand === product.brand && (!c.products.length || c.products.includes(product.id));

// What could be shown to someone in this area, on this kind of site, right now. Money only decides whether something is on this list.
// `campaign` is the key of one launch's own link: then only that campaign's products are on it.
export async function candidates({ area, site, campaign: key, now, data: given }) {
  const data = given ?? await snapshot(), { day, time } = now ?? india(), list = [];
  if (!given && await paused()) return { data, list };
  const sample = area === SAMPLE; // the sample street keeps no closing time, so it is never empty
  for (const shop of data.shops) {
    if ((sample ? !onStreet(shop) : shop.area !== area) || shop.off || shop.state !== "live" || shop.closed === day || (!sample && !isOpen(shop, time)) || (shop.daily !== null && !shop.free && shop.today >= shop.daily)) continue;
    for (const s of data.stock.filter((s) => s.shop === shop.id && (s.available || (s.back && s.back <= day)) && s.units !== 0)) {
      const product = data.products.find((p) => p.id === s.product), campaign = product && data.campaigns.find((c) => (!key || c.key === key) && sells(c, product) && running(c, { site: key ? null : site, area: sample ? shop.area : area, shop: shop.id, day, time }));
      if (campaign && onAir(data, shop, product)) list.push({ shop, product, campaign });
    }
  }
  return { data, list };
}
// Which of those can be spoken in this language, in this mood, as the owner allows.
export const offersIn = (data, list, lang, mood) => list.filter((c) => c.campaign.langs.includes(lang) && c.shop.langs.includes(lang) && c.campaign.moods.includes(mood) && onAirIn(data, c.shop, c.product, lang) && clipIn(data, c.shop, "offer", c.product.id, mood, lang)?.clip);
// `order` comes from the viewer's browser: shop ids from nearest to farthest, with ties grouped, and shops out of reach left out. No location is ever sent.
export function nearest(list, product, order) {
  const has = list.filter((c) => c.product.id === product);
  for (const tie of order) { const here = has.filter((c) => tie.includes(c.shop.id)); if (here.length) return here.sort((a, b) => a.shop.shown - b.shop.shown)[0]; }
  return order.length ? null : has.sort((a, b) => a.shop.shown - b.shop.shown)[0] ?? null;
}

// ---- What a brand may change ----
const CLAIMS = /\b(cure|heal|healthy|medicine|doctor|guarantee\w*|promise|no\.? ?1|number one|best in|cheapest|immunity|weight loss)\b|इलाज|दवा|गारंटी|सबसे सस्त|మందు|గ్యారంటీ|చికిత్స|மருந்து|குணமா|கேரண்டி|நோய்|ওষুধ|চিকিৎসা|গ্যারান্টি|সবচেয়ে সস্তা/i;
const FORBIDDEN = /\b(alcohol|beer|wine|whisky|rum|vodka|cigarette\w*|tobacco|gutk[ah]a|pan masala|bidi|vape|medicine|tablet|syrup|loan|emi|credit card)\b|शराब|सिगरेट|तंबाकू|गुटखा|लोन|మద్యం|సిగరెట్|పొగాకు|రుణం|மது|சிகரெட்|புகையிலை|கடன்|(?<![\u0980-\u09ff])মদ|সিগারেট|তামাক|গুটখা|ঋণ/i;
export function lineProblems(kind, text, { brand, name }) {
  const wrong = [], low = text.toLowerCase();
  if (!text.trim() || text.length > 160) wrong.push("Keep the line between 1 and 160 characters.");
  if (kind === "offer") for (const blank of ["{price}", "{shop}"]) if (text.split(blank).length !== 2) wrong.push(`The offer needs ${blank} exactly once, so the right one is always filled in.`);
  if (kind !== "offer" && /[\d₹{}]|rupee|रुप|రూపాయ|ரூபா|ರೂಪಾ|টাকা/i.test(text)) wrong.push("Leave the price out of this line. It is only said after a yes.");
  if (kind === "offer" && /₹|rupee|रुप|రూపాయ|ரூபா|ರೂಪಾ|টাকা/i.test(text.replace("{price}", ""))) wrong.push("Use {price} instead of typing an amount.");
  if (CLAIMS.test(text)) wrong.push("Health claims, guarantees and “best” claims can’t go on air.");
  if (FORBIDDEN.test(`${text} ${name ?? ""}`)) wrong.push("Alcohol, tobacco, medicines and loans can’t be advertised here.");
  for (const word of brand?.never ?? []) if (word && low.includes(word.toLowerCase())) wrong.push(`“${word}” is on your never-say list.`);
  return wrong;
}
const script = (text) => (/[\u0900-\u0963\u0966-\u097f]/.test(text) ? "hi" : /[ఀ-౿]/.test(text) ? "te" : /[஀-௿]/.test(text) ? "ta" : /[ಀ-೿]/.test(text) ? "kn" : /[\u0980-\u09ff]/.test(text) ? "bn" : "en");
export const mustMissing = (kind, lang, text, must = []) => (kind === "offer" ? must.filter((m) => m && script(m) === lang && !text.toLowerCase().includes(m.toLowerCase())) : []);
export function extraProblems(kind, lang, text, brand, product) {
  const wrong = mustMissing(kind, lang, text, brand.must).map((m) => `Your must-say words are missing: “${m}”.`);
  // The recording is checked for the product's name, so an offer that never says it could never go on air.
  if (kind === "offer" && likeness(product.name[lang], text) < 0.6) wrong.push(`Say the product’s name the way it is listed: “${product.name[lang]}”.`);
  return wrong;
}
const brandOf = async (product) => { const b = await one("select b.* from brands b join products p on p.brand=b.id where p.id=?", [product]); return b && { ...b, never: JSON.parse(b.never), must: JSON.parse(b.must) }; };

export async function editLine(product, kind, lang, text) {
  const wrong = lineProblems(kind, text, { brand: await brandOf(product) });
  if (wrong.length) return { wrong };
  await run("insert into lines values(?1, ?2, ?3, ?4, 'draft', 0, ?5) on conflict do update set text=?4, status='draft', fluent=0, updated=?5", [product, kind, lang, text.trim(), Date.now()]);
  await refresh();
  return { wrong: [] };
}
// Approval is refused, not trusted, if a line breaks a rule. Returns the lines that could not be approved.
export async function approve(product, which = null) {
  const brand = await brandOf(product), name = JSON.parse((await one("select name from products where id=?", [product]))?.name ?? "{}"), lines = (await all("select * from lines where product=? and status='draft'", [product])).filter((l) => !which || which.some((w) => w.kind === l.kind && w.lang === l.lang));
  const refused = lines.map((l) => ({ kind: l.kind, lang: l.lang, wrong: [...lineProblems(l.kind, l.text, { brand }), ...extraProblems(l.kind, l.lang, l.text, brand, { name })] })).filter((l) => l.wrong.length);
  const good = lines.filter((l) => !refused.some((r) => r.kind === l.kind && r.lang === l.lang));
  if (good.length) await batch(good.map((l) => ["update lines set status='approved', updated=? where product=? and kind=? and lang=? and text=?", [Date.now(), l.product, l.kind, l.lang, l.text]]));
  await refresh();
  return { approved: good.length, refused };
}
export async function setFluent(product, kind, lang, fluent) { await run("update lines set fluent=? where product=? and kind=? and lang=?", [fluent ? 1 : 0, product, kind, lang]); }

const MOST_PRICE = 99_999;
// A new price is only a proposal until a person confirms it. Until then the product is off air.
export async function setPrice(product, price) {
  if (!Number.isInteger(price) || price < 1 || price > MOST_PRICE) return { wrong: ["Enter a whole price from ₹1 to ₹99,999."] };
  await run("update products set price=?1, priced=0, lowest=min(coalesce(lowest, ?1), ?1) where id=?2", [price, product]);
  await refresh();
  return { wrong: [] };
}
export async function confirmPrice(product, price) {
  const changed = await run("update products set priced=1 where id=? and price=?", [product, price]);
  await refresh();
  return { wrong: changed ? [] : ["The price changed while you were looking. Check it again."] };
}
const slug = (text) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
export async function addProduct({ brand, icon, name, detail, fits, price, lowest, needs = [], facts = [], push = 0 }) {
  const wrong = [];
  if (!name?.en?.trim()) wrong.push("Give the product a name in English letters.");
  if (FORBIDDEN.test(`${Object.values(name ?? {}).join(" ")} ${Object.values(detail ?? {}).join(" ")} ${fits ?? ""}`)) wrong.push("Alcohol, tobacco, medicines and loans can’t be advertised here.");
  if (!fits?.trim()) wrong.push("Say when this product suits someone.");
  if (!Number.isInteger(price) || price < 1 || price > MOST_PRICE) wrong.push("Enter a whole price from ₹1 to ₹99,999.");
  const id = slug(name?.en ?? "");
  if (id && (await one("select 1 from products where id=?", [id]))) wrong.push("There is already a product with this name.");
  if (wrong.length || !id) return { wrong: wrong.length ? wrong : ["Use English letters for the English name."] };
  const clean = (o) => JSON.stringify(Object.fromEntries(LANGS.filter((l) => o?.[l]?.trim() || l === "en").map((l) => [l, String(o?.[l] ?? "").trim().slice(0, 60)])));
  await run("insert into products(id, brand, icon, name, detail, fits, price, priced, active, lowest, needs, facts, push) values(?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?, ?)", [id, brand, icon || "parcel", clean(name), clean(detail), fits.trim().slice(0, 200), price, Number.isInteger(lowest) && lowest > 0 ? Math.min(lowest, price) : price, JSON.stringify(needs), JSON.stringify(facts), push]);
  await refresh();
  return { id, wrong: [] };
}
export async function setStock(shop, product, available) {
  await run("insert into stock(shop, product, available) values(?1, ?2, ?3) on conflict do update set available=?3, back=''", [shop, product, available ? 1 : 0]);
  await refresh();
}
export const GOALS = ["new", "today", "stock", "slow", "festival", "back"];
const PLAIN = { goal: "today", hours: ["00:00", "24:00"], reach: null, langs: LANGS, moods: MOODS, daily: null, per_yes: 2, most: 20, money: 0, direction: "", products: [], launched: 1, paused: 0, spent: 0, given: 0 };
// One launch. Whatever is not sent keeps its old value, so a page may save one answer at a time.
export async function saveCampaign(sent) {
  const row = sent.id && (await snapshot()).campaigns.find((c) => c.id === sent.id && c.brand === sent.brand), c = { ...PLAIN, ...row, ...sent }, wrong = [], money = (n) => typeof n === "number" && n >= 0 && n <= 1e7;
  if (!c.name?.trim()) wrong.push("Give the campaign a name.");
  if (!/^\d{4}-\d\d-\d\d$/.test(c.starts) || !/^\d{4}-\d\d-\d\d$/.test(c.ends) || c.ends < c.starts) wrong.push("Choose an end date on or after the start date.");
  if (!money(c.budget)) wrong.push("Enter a budget in rupees.");
  if (c.daily !== null && !money(c.daily)) wrong.push("Enter a daily limit in rupees, or leave it empty.");
  if (!(money(c.per_yes) && c.per_yes >= 1 && c.per_yes <= 1000)) wrong.push("The most to pay for one yes is between ₹1 and ₹1,000.");
  if (!(Number.isInteger(c.most) && c.most >= 0 && c.most <= 90)) wrong.push("The biggest discount is between 0 and 90 percent.");
  if (!money(c.money)) wrong.push("Enter the money set aside for discounts.");
  if (!c.hours?.every((t) => /^\d\d:\d\d$/.test(t)) || c.hours[0] === c.hours[1]) wrong.push("Choose two different times.");
  if (c.reach !== null && !(c.reach >= 100 && c.reach <= 20_000)) wrong.push("Choose a distance between 100 metres and 20 kilometres.");
  for (const [key, what, from] of [["areas", "area"], ["shops", "shop"], ["sites", "kind of site"], ["langs", "language", LANGS], ["moods", "mood", MOODS]]) if (!c[key]?.length || (from && c[key].some((v) => !from.includes(v)))) wrong.push(`Choose at least one ${what}.`);
  if (!GOALS.includes(c.goal)) wrong.push("Choose what you want.");
  if (wrong.length) return { wrong };
  const id = c.id || `${slug(c.name) || "campaign"}-${Date.now().toString(36)}`, key = row?.key ?? randomBytes(6).toString("base64url"), j = JSON.stringify;
  const save = { id, brand: c.brand, name: c.name.trim().slice(0, 80), areas: j(c.areas), shops: j(c.shops), sites: j(c.sites), starts: c.starts, ends: c.ends, budget: c.budget, paused: c.paused ? 1 : 0, goal: c.goal, hours: j(c.hours), reach: c.reach, langs: j(c.langs), moods: j(c.moods), daily: c.daily, per_yes: c.per_yes, most: c.most, money: c.money, direction: String(c.direction).slice(0, 120), products: j(c.products), launched: c.launched ? 1 : 0, key };
  await run(`insert into campaigns(${Object.keys(save)}) values(${Object.keys(save).map(() => "?")}) on conflict(id) do update set ${Object.keys(save).filter((k) => k !== "id" && k !== "key" && k !== "brand").map((k) => `${k}=excluded.${k}`)}`, Object.values(save));
  await refresh();
  return { id, key, wrong: [] };
}

// ---- Prices, offers and facts, inside the owner's own limits ----
export async function setLowest(product, lowest) {
  const p = await one("select price from products where id=?", [product]);
  if (!p || !Number.isInteger(lowest) || lowest < 1 || lowest > p.price) return { wrong: [`The lowest price is between ₹1 and ₹${p?.price ?? ""}.`] };
  await run("update products set lowest=? where id=?", [lowest, product]);
  await refresh();
  return { wrong: [] };
}
export async function setPush(product, push) { await run("update products set push=? where id=?", [Math.max(0, Math.min(3, Number(push) | 0)), product]); return { wrong: [] }; }
// `percent` may stand in for a price: it becomes one known price for this product.
export async function saveRule(sent, data) {
  data ??= await snapshot();
  const product = data.products.find((p) => p.id === sent.product), campaign = data.campaigns.find((c) => c.id === sent.campaign), shop = data.shops.find((s) => s.id === sent.shop);
  if (!product || !campaign || !sells(campaign, product)) return { wrong: ["Choose a product in this campaign."] };
  const base = basePrice(product, shop && stockOf(data, shop, product)), price = sent.price ?? (sent.percent ? percentPrice(base, sent.percent, lowestOf(product)) : 0);
  const rule = { id: sent.id || randomBytes(6).toString("base64url"), campaign: campaign.id, shop: shop?.id ?? "", product: product.id, kind: sent.kind, price, starts: sent.starts ?? "", ends: sent.ends ?? "", units: Number(sent.units ?? 0), used: 0, day: sent.day ?? "", on_: 1, made: Date.now() };
  const wrong = ruleProblems(rule, { product, base, campaign, others: data.rules.filter((r) => r.product === product.id && (!r.shop || !rule.shop || r.shop === rule.shop) && (!r.day || r.day >= india().day)) });
  if (campaign.money <= campaign.given) wrong.push("Set some money aside for discounts first.");
  if (wrong.length) return { wrong };
  const keys = Object.keys(rule);
  await run(`insert into rules(${keys}) values(${keys.map(() => "?")}) on conflict(id) do update set ${keys.filter((k) => !["id", "campaign", "used"].includes(k)).map((k) => `${k}=excluded.${k}`)}`, Object.values(rule));
  await refresh();
  return { id: rule.id, price, wrong: [] };
}
export async function dropRule(id) { await run("delete from rules where id=?", [id]); await refresh(); return { wrong: [] }; }
// Facts an ad may state when someone asks. Saving a fact is approving it: an owner wrote or accepted these exact words.
export async function setFacts(product, facts) {
  const wrong = [], kept = (Array.isArray(facts) ? facts : []).slice(0, 6).map((f, i) => ({ id: slug(String(f.id ?? "")) || `f${i + 1}`, text: Object.fromEntries(LANGS.filter((l) => String(f.text?.[l] ?? "").trim()).map((l) => [l, String(f.text[l]).trim().slice(0, 140)])) })).filter((f) => Object.keys(f.text).length);
  for (const f of kept) for (const text of Object.values(f.text)) if (CLAIMS.test(text) || FORBIDDEN.test(text) || /₹|rupee|रुप|రూపాయ|ரூபா|ರೂಪಾ|টাকা/i.test(text)) wrong.push(`Leave prices, health claims and “best” claims out of a fact: “${text}”`);
  if (new Set(kept.map((f) => f.id)).size !== kept.length) wrong.push("Each fact needs its own name.");
  if (wrong.length) return { wrong };
  await run("update products set facts=? where id=?", [JSON.stringify(kept), product]);
  await refresh();
  return { wrong: [] };
}
export const pauseAll = (on) => setting("paused", on ? "1" : "0");

// Everything the console shows, with the state of each product: "on air", or what it is waiting for.
export async function overview() {
  const data = await snapshot(), recordings = await all("select id, kind, ref, shop, mood, lang, text, own, status, heard, error, takes from recordings where live=1 and kind in ('offer', 'deal', 'fact')");
  const products = data.products.map((product) => {
    const lines = data.lines.filter((l) => l.product === product.id), shops = data.shops.filter((s) => s.state === "live" && data.stock.some((x) => x.shop === s.id && x.product === product.id));
    // A shop that has just joined records on its own, so it never makes a product that is already on air look off air.
    const every = recordings.filter((r) => r.kind === "offer" && r.ref === product.id && !r.own), older = every.filter((r) => !data.shops.find((s) => s.id === r.shop)?.brand), mine = older.length ? older : every;
    const count = (status) => mine.filter((r) => status.includes(r.status)).length;
    const progress = { total: mine.length, ready: count(["ready"]), failed: count(["failed"]), byLang: Object.fromEntries(LANGS.map((l) => { const some = mine.filter((r) => r.lang === l); return [l, { total: some.length, ready: some.filter((r) => r.status === "ready").length }]; })) };
    const offers = lines.filter((l) => l.kind === "offer"), missing = !offers.length, drafts = offers.filter((l) => l.status === "draft").length, live = LANGS.filter((l) => data.shops.some((s) => shops.includes(s) && onAirIn(data, s, product, l)));
    const state = !product.active ? "off" : !product.priced ? "price" : missing ? "words" : drafts === offers.length ? "approval" : !shops.length ? "shops" : progress.failed ? "failed" : progress.ready < progress.total || !progress.total ? "recording" : "live";
    return { ...product, lines, shops: shops.map((s) => s.id), progress, state, drafts, live, rules: data.rules.filter((r) => r.product === product.id) };
  });
  return { ...data, status: undefined, voices: undefined, shops: data.shops.map(({ key, ...s }) => ({ ...s, ...(s.brand && { standing: standing(data, s) }) })), products, recordings, paused: await paused() };
}
export { refresh };
