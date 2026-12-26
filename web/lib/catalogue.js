import { all, batch, india, one, run, setting } from "./db.js";
import { ASKS, LANGS, clipsFor, houseClips, mayRecord, ownVoices, refresh, snapshot } from "./recorder.js";
import { paused } from "./meter.js";
import { standing } from "./join.js";
import { likeness } from "./speech.js";

// ---- What may play ----
// A product is on air at a shop only when its price is confirmed, all its lines are approved, and every clip in every language has passed its check.
export function onAir(data, shop, product) {
  // A shop that joined a brand also waits for its own small talk.
  return !shop.off && mayRecord(data, product) && [...clipsFor(data, shop, product), ...(shop.brand ? houseClips(data, shop) : [])].every((c) => data.status.get(c.id) === "ready");
}
export const mayApprove = mayRecord;
// Finds the clip for a line: the shopkeeper's own voice if that clip passed, otherwise the default voice.
export function clipIn(data, shop, kind, ref, mood, lang) {
  const product = data.products.find((p) => p.id === ref), set = (own) => (kind === "ask" || kind === "offer" ? clipsFor(data, shop, product, own) : houseClips(data, shop, own));
  const own = shop ? ownVoices(data, shop) : {}, match = (c) => c.kind === kind && (kind === "distance" || c.ref === ref) && c.lang === lang && (!mood || c.mood === mood);
  const mine = Object.keys(own).length ? set(own).find(match) : null, usual = set({}).find(match);
  const best = mine && data.status.get(mine.id) === "ready" ? mine : usual;
  return best && { text: best.text, clip: data.status.get(best.id) === "ready" ? best.id : null, ref: best.ref };
}
// Some shops close after midnight. Open all night is 00:00 to 24:00.
export function isOpen({ open, close }, time) { return open < close ? open <= time && time < close : time >= open || time < close; }
export const running = (c, { site, area, shop, day }) => !c.paused && c.starts <= day && day <= c.ends && c.spent < c.budget && c.sites.includes(site) && c.areas.includes(area) && c.shops.includes(shop);

// What could be shown to someone in this area, on this kind of site, right now. Money only decides whether something is on this list.
export async function candidates({ area, site, now = Date.now() }) {
  if (await paused()) return { data: await snapshot(), list: [] };
  const data = await snapshot(), { day, time } = india(now), list = [];
  for (const shop of data.shops) {
    if (shop.area !== area || shop.off || !isOpen(shop, time)) continue;
    for (const { product: id } of data.stock.filter((s) => s.shop === shop.id && s.available)) {
      const product = data.products.find((p) => p.id === id), campaign = product && data.campaigns.find((c) => c.brand === product.brand && running(c, { site, area, shop: shop.id, day }));
      if (campaign && onAir(data, shop, product)) list.push({ shop, product, campaign });
    }
  }
  return { data, list };
}
// `order` comes from the viewer's browser: shop ids from nearest to farthest, with ties grouped. No location is ever sent.
export function nearest(list, product, order) {
  const has = list.filter((c) => c.product.id === product);
  for (const tie of order) { const here = has.filter((c) => tie.includes(c.shop.id)); if (here.length) return here.sort((a, b) => a.shop.shown - b.shop.shown)[0]; }
  return has.sort((a, b) => a.shop.shown - b.shop.shown)[0];
}

// ---- What a brand may change ----
const CLAIMS = /\b(cure|heal|healthy|medicine|doctor|guarantee\w*|promise|no\.? ?1|number one|best in|cheapest|immunity|weight loss)\b|इलाज|दवा|गारंटी|सबसे सस्त|మందు|గ్యారంటీ|చికిత్స/i;
const FORBIDDEN = /\b(alcohol|beer|wine|whisky|rum|vodka|cigarette\w*|tobacco|gutk[ah]a|pan masala|bidi|vape|medicine|tablet|syrup|loan|emi|credit card)\b|शराब|सिगरेट|तंबाकू|गुटखा|लोन|మద్యం|సిగరెట్|పొగాకు|రుణం/i;
export function lineProblems(kind, text, { brand, name }) {
  const wrong = [], low = text.toLowerCase();
  if (!text.trim() || text.length > 160) wrong.push("Keep the line between 1 and 160 characters.");
  if (kind === "offer") for (const blank of ["{price}", "{shop}"]) if (text.split(blank).length !== 2) wrong.push(`The offer needs ${blank} exactly once, so the right one is always filled in.`);
  if (kind !== "offer" && /[\d₹{}]|rupee|रुप|రూపాయ/i.test(text)) wrong.push("Leave the price out of this line. It is only said after a yes.");
  if (kind === "offer" && /₹|rupee|रुप|రూపాయ/i.test(text.replace("{price}", ""))) wrong.push("Use {price} instead of typing an amount.");
  if (CLAIMS.test(text)) wrong.push("Health claims, guarantees and “best” claims can’t go on air.");
  if (FORBIDDEN.test(`${text} ${name ?? ""}`)) wrong.push("Alcohol, tobacco, medicines and loans can’t be advertised here.");
  for (const word of brand?.never ?? []) if (word && low.includes(word.toLowerCase())) wrong.push(`“${word}” is on your never-say list.`);
  return wrong;
}
const script = (text) => (/[ऀ-ॿ]/.test(text) ? "hi" : /[ఀ-౿]/.test(text) ? "te" : "en");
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

// A new price is only a proposal until a person confirms it. Until then the product is off air.
export async function setPrice(product, price) {
  if (!Number.isInteger(price) || price < 1 || price > 999) return { wrong: ["Enter a whole price from ₹1 to ₹999."] };
  await run("update products set price=?, priced=0 where id=?", [price, product]);
  await refresh();
  return { wrong: [] };
}
export async function confirmPrice(product, price) {
  const changed = await run("update products set priced=1 where id=? and price=?", [product, price]);
  await refresh();
  return { wrong: changed ? [] : ["The price changed while you were looking. Check it again."] };
}
const slug = (text) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
export async function addProduct({ brand, icon, name, detail, fits, price }) {
  const wrong = [];
  if (LANGS.some((l) => !name?.[l]?.trim())) wrong.push("Give the product a name in all three languages.");
  if (FORBIDDEN.test(`${Object.values(name ?? {}).join(" ")} ${Object.values(detail ?? {}).join(" ")} ${fits ?? ""}`)) wrong.push("Alcohol, tobacco, medicines and loans can’t be advertised here.");
  if (!fits?.trim()) wrong.push("Say when this product suits someone.");
  if (!Number.isInteger(price) || price < 1 || price > 999) wrong.push("Enter a whole price from ₹1 to ₹999.");
  const id = slug(name?.en ?? "");
  if (id && (await one("select 1 from products where id=?", [id]))) wrong.push("There is already a product with this name.");
  if (wrong.length || !id) return { wrong: wrong.length ? wrong : ["Use English letters for the English name."] };
  const clean = (o) => JSON.stringify(Object.fromEntries(LANGS.map((l) => [l, String(o?.[l] ?? "").trim().slice(0, 60)])));
  await run("insert into products(id, brand, icon, name, detail, fits, price, priced, active) values(?, ?, ?, ?, ?, ?, ?, 0, 1)", [id, brand, icon || "namkeen", clean(name), clean(detail), fits.trim().slice(0, 200), price]);
  await refresh();
  return { id, wrong: [] };
}
export async function setStock(shop, product, available) {
  await run("insert into stock values(?1, ?2, ?3) on conflict do update set available=?3", [shop, product, available ? 1 : 0]);
  await refresh();
}
export async function saveCampaign(c) {
  const wrong = [];
  if (!c.name?.trim()) wrong.push("Give the campaign a name.");
  if (!/^\d{4}-\d\d-\d\d$/.test(c.starts) || !/^\d{4}-\d\d-\d\d$/.test(c.ends) || c.ends < c.starts) wrong.push("Choose an end date on or after the start date.");
  if (!(c.budget >= 0 && c.budget <= 1e7)) wrong.push("Enter a budget in rupees.");
  for (const [key, what] of [["areas", "area"], ["shops", "shop"], ["sites", "kind of site"]]) if (!c[key]?.length) wrong.push(`Choose at least one ${what}.`);
  if (wrong.length) return { wrong };
  const id = c.id || `${slug(c.name)}-${Date.now().toString(36)}`;
  await run(`insert into campaigns(id, brand, name, areas, shops, sites, starts, ends, budget, paused) values(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)
    on conflict(id) do update set name=?3, areas=?4, shops=?5, sites=?6, starts=?7, ends=?8, budget=?9, paused=?10`, [id, c.brand, c.name.trim(), JSON.stringify(c.areas), JSON.stringify(c.shops), JSON.stringify(c.sites), c.starts, c.ends, c.budget, c.paused ? 1 : 0]);
  return { id, wrong: [] };
}
export const pauseAll = (on) => setting("paused", on ? "1" : "0");

// Everything the console shows, with the state of each product: "on air", or what it is waiting for.
export async function overview() {
  const data = await snapshot(), recordings = await all("select id, kind, ref, shop, mood, lang, text, own, status, heard, error, takes from recordings where live=1 and kind in ('ask', 'offer')");
  const products = data.products.map((product) => {
    const lines = data.lines.filter((l) => l.product === product.id), shops = data.shops.filter((s) => s.state === "live" && data.stock.some((x) => x.shop === s.id && x.product === product.id));
    // A shop that has just joined records on its own, so it never makes a product that is already on air look off air.
    const every = recordings.filter((r) => r.ref === product.id && !r.own), older = every.filter((r) => !data.shops.find((s) => s.id === r.shop)?.brand), mine = older.length ? older : every;
    const count = (status) => mine.filter((r) => status.includes(r.status)).length;
    const progress = { total: mine.length, ready: count(["ready"]), failed: count(["failed"]), byLang: Object.fromEntries(LANGS.map((l) => { const some = mine.filter((r) => r.lang === l); return [l, { total: some.length, ready: some.filter((r) => r.status === "ready").length }]; })) };
    const missing = LANGS.length * (ASKS.length + 1) - lines.length, drafts = lines.filter((l) => l.status === "draft").length;
    const state = !product.active ? "off" : !product.priced ? "price" : missing ? "words" : drafts ? "approval" : !shops.length ? "shops" : progress.failed ? "failed" : progress.ready < progress.total || !progress.total ? "recording" : "live";
    return { ...product, lines, shops: shops.map((s) => s.id), progress, state };
  });
  return { ...data, status: undefined, voices: undefined, shops: data.shops.map(({ key, ...s }) => ({ ...s, ...(s.brand && { standing: standing(data, s) }) })), products, recordings, paused: await paused() };
}
export { refresh };
