import { createHash } from "node:crypto";
import { clipIn, isOpen, lineProblems, mustMissing, running, sells } from "./catalogue.js";
import { all, batch, india, one, run } from "./db.js";
import { paused, spend } from "./meter.js";
import { LANGS, besides, clipsFor, refresh, snapshot } from "./recorder.js";
import { LETTERS, fitsOf, needsOf } from "./sheet.js";
import { sarvam } from "./speech.js";
import { NEEDS } from "./words.js";

// Products of a very large catalogue. They stay out of the snapshot. A reply finds the few that matter through the `needs` table,
// and only those are added to that one request's `data`, so every check that works for an ordinary product works for them too.
const TOP = 8, MOST = 16, DAY = 86_400_000, j = JSON.stringify;
export const SMALL = 200; // a sheet up to this long becomes ordinary products
const clipCap = () => Number(process.env.ANDAAZ_BULK_CAP ?? 300); // new clips a day for the big catalogue, on top of the daily limit on characters

// ---- The one sentence a person approved ----
export const PATTERNS = {
  en: "{name}, {detail}, {price}, from {shop}.", hi: "{name}, {detail}, {price}, {shop} से।", te: "{name}, {detail}, {price}, {shop} నుంచి.", ta: "{name}, {detail}, {price}, {shop}ல.", kn: "{name}, {detail}, {price}, {shop}ನಿಂದ.", bn: "{name}, {detail}, {price}, {shop} থেকে।",
};
// Fills the name and detail. {price} and {shop} stay blank, so the code that knows the right ones fills them last.
export const sentence = (pattern, lang, { name, detail }) => (detail?.[lang] ? pattern : pattern.replace(/,?\s*\{detail\}/, "")).replace(/\{(name|detail)\}/g, (_, what) => (what === "name" ? name[lang] : detail[lang].replace(/[.।]$/, "")));
export function patternProblems(lang, text, brand) {
  const wrong = ["{name}", "{price}", "{shop}"].filter((blank) => text.split(blank).length !== 2).map((blank) => `The sentence needs ${blank} exactly once.`);
  if (text.split("{detail}").length > 2) wrong.push("Use {detail} once at most.");
  if (lang !== "en" && !LETTERS[lang].test(text)) wrong.push("Write this sentence in its own letters.");
  return [...wrong, ...lineProblems("offer", text.replace("{name}", "").replace("{detail}", ""), { brand }), ...mustMissing("offer", lang, text, brand.must).map((m) => `Your must-say words are missing: “${m}”.`)];
}
export async function savePatterns(brand, texts) {
  const wrong = LANGS.flatMap((l) => (texts[l]?.trim() ? patternProblems(l, texts[l].trim(), brand) : []));
  if (!LANGS.some((l) => texts[l]?.trim())) wrong.push("Approve at least one sentence.");
  if (wrong.length) return { wrong: [...new Set(wrong)] };
  await batch(LANGS.map((l) => (texts[l]?.trim() ? ["insert into patterns values(?1, ?2, ?3, 'approved', ?4) on conflict do update set text=?3, status='approved', updated=?4", [brand.id, l, texts[l].trim().slice(0, 160), Date.now()]] : ["delete from patterns where brand=? and lang=?", [brand.id, l]])));
  return { wrong: [] };
}
export const patternsOf = async (brand) => Object.fromEntries((await all("select lang, text from patterns where brand=? and status='approved'", [brand])).map((r) => [r.lang, r.text]));

// ---- Bringing a few items into one request ----
// Adds these items, their stock, their sentence and the state of their clips to `data`, exactly the way snapshot() shapes ordinary ones.
export async function load(data, pairs) {
  const ids = [...new Set(pairs.map((p) => p.product))].filter((id) => !data.products.some((p) => p.id === id));
  if (ids.length) {
    const [products, patterns] = await Promise.all([all("select * from products where bulk=1 and id in (select value from json_each(?))", [j(ids)]), all("select * from patterns where status='approved'")]);
    for (const row of products) {
      for (const key of ["name", "detail", "facts", "needs"]) row[key] = JSON.parse(row[key]);
      const brand = data.brands.find((b) => b.id === row.brand);
      // A language counts only when the item has a name in it: a name in English letters would be read out wrongly.
      for (const { lang, text } of patterns.filter((p) => p.brand === row.brand)) if (row.name[lang]) {
        const line = sentence(text, lang, row);
        if (!lineProblems("offer", line, { brand, name: row.name.en }).length && !mustMissing("offer", lang, line, brand?.must).length) data.lines.push({ product: row.id, kind: "offer", lang, text: line, status: "approved" });
      }
      const every = (names) => ({ ...names, ...Object.fromEntries(LANGS.filter((l) => !names[l]).map((l) => [l, names.en ?? ""])) });
      data.products.push({ ...row, name: every(row.name), detail: every(row.detail) });
    }
  }
  const stock = await all("select stock.* from json_each(?) w join stock on stock.shop=json_extract(w.value, '$.shop') and stock.product=json_extract(w.value, '$.product')", [j(pairs.map(({ shop, product }) => ({ shop, product })))]);
  for (const s of stock) if (!data.stock.some((x) => x.shop === s.shop && x.product === s.product)) data.stock.push(s);
  const clips = pairs.flatMap((pair) => { const product = data.products.find((p) => p.id === pair.product && p.bulk), shop = data.shops.find((s) => s.id === pair.shop); return product && shop ? clipsFor(data, shop, product) : []; });
  if (clips.length) for (const r of await all("select id, status from recordings where live=1 and id in (select value from json_each(?))", [j(clips.map((c) => c.id))])) data.status.set(r.id, r.status);
  return clips;
}

// ---- Finding the few ----
// "cross join" below fixes the order of the tables: SQLite would otherwise sometimes start from all hundred thousand products.
// Where a big catalogue could sell right now: open shops in this area with a running campaign, nearest first.
function shelves({ data, area, site, campaign: key, entry, order = [], now = india() }) {
  const at = (shop) => order.findIndex((tie) => tie.includes(shop.id)), start = entry && data.shops.find((s) => s.id === entry), near = start && [start, ...besides(data, start)];
  return data.shops.filter((s) => s.area === area && !s.off && s.state === "live" && s.closed !== now.day && isOpen(s, now.time) && (!order.length || at(s) >= 0) && (!near || near.includes(s)))
    .sort((a, b) => at(a) - at(b) || a.shown - b.shown).slice(0, 40)
    .flatMap((shop) => data.campaigns.filter((c) => (!key || c.key === key) && running(c, { site: key ? null : site, area, shop: shop.id, day: now.day, time: now.time })).map((campaign) => ({ shop, campaign })));
}
const IN_STOCK = "(s.available=1 or (s.back != '' and s.back <= ?4)) and (s.units is null or s.units > 0) and p.priced=1 and p.active=1 and p.bulk=1 and (?5 = '[]' or p.id in (select value from json_each(?5)))";
// The open shops in an area that sell something from a big catalogue, each with its campaign.
async function sellers(area, more) {
  if (!(await one("select 1 from needs limit 1")) || (await paused())) return [];
  const data = more?.data ?? (await snapshot()), found = [];
  for (const { shop, campaign } of shelves({ ...more, data, area })) if (await one("select 1 from needs where shop=? and brand=? limit 1", [shop.id, campaign.brand])) found.push({ shop, campaign });
  return found;
}
const any = async (area, more) => (await sellers(area, more)).length > 0;
async function pick({ data, needs, area, lang, mood, order, now = india(), site, campaign, entry }) {
  const open = shelves({ data, area, site, campaign, entry, order, now }).filter((c) => c.campaign.langs.includes(lang) && c.campaign.moods.includes(mood)), found = [];
  await Promise.all(open.map(async ({ shop, campaign: plan }, near) => {
    const add = (rows, ready = false) => { for (const r of rows) found.push({ ...r, shop, campaign: plan, near, ready }); };
    // The best of all, recorded or not: these are what should be on air.
    for (const need of needs) add(await all(`select n.product, n.push, n.need from needs n cross join stock s on s.shop=n.shop and s.product=n.product cross join products p on p.id=n.product where n.shop=?1 and n.brand=?2 and n.need=?3 and ${IN_STOCK} order by n.push desc limit ${TOP}`, [shop.id, plan.brand, need, now.day, j(plan.products)]));
    // The best that already have a recording in this language and mood.
    add(await all(`select n.product, n.push, n.need from recordings r cross join needs n on n.product=r.ref and n.shop=r.shop cross join stock s on s.shop=n.shop and s.product=n.product cross join products p on p.id=n.product
      where r.kind='bulk' and r.live=1 and r.status='ready' and r.lang=?6 and r.mood=?7 and r.shop=?1 and n.brand=?2 and n.need in (select value from json_each(?3)) and ${IN_STOCK} order by n.push desc limit ${MOST * 2}`, [shop.id, plan.brand, j(needs), now.day, j(plan.products), lang, mood]), true);
  }));
  // The owner's priority first, then distance, then how strongly the reply points to that need.
  found.sort((a, b) => b.push - a.push || a.near - b.near || needs.indexOf(a.need) - needs.indexOf(b.need));
  const best = [...new Set(found.map((c) => c.product))].slice(0, TOP), seen = new Set(), few = found.filter((c) => { const key = `${c.shop.id}|${c.product}`; return (c.ready || best.includes(c.product)) && !seen.has(key) && seen.add(key); }).slice(0, MOST * 3);
  if (!few.length) return [];
  const clips = await load(data, few.map((c) => ({ shop: c.shop.id, product: c.product }))), ready = [], missing = new Map();
  for (const { shop, campaign: plan, product: id } of few) {
    const product = data.products.find((p) => p.id === id);
    if (!product || !sells(plan, product)) continue;
    // The clip is found again from its exact words, price and voice, so an old price can never be spoken.
    if (clipIn(data, shop, "offer", id, mood, lang)?.clip) { if (ready.length < MOST) ready.push({ shop, product, campaign: plan }); }
    else if (best.includes(id) && !missing.has(id)) { const clip = clips.find((c) => c.kind === "offer" && c.ref === id && c.shop === shop.id && c.lang === lang && c.mood === mood); missing.set(id, clip && !data.status.has(clip.id) ? clip : null); } // only the nearest shop that has it
  }
  const wanted = [...missing.values()].filter(Boolean);
  if (wanted.length) data.wanted = await queue(wanted);
  return ready;
}
export const fromBulk = { any, pick, sellers };

// ---- Recording only what is needed ----
// Asks for these clips, as far as today's limit allows. An older clip for the same item, shop, language and mood goes off air.
export async function queue(clips) {
  const had = new Map((await all("select id, live from recordings where id in (select value from json_each(?))", [j(clips.map((c) => c.id))])).map((r) => [r.id, r.live]));
  const fresh = clips.filter((c) => !had.has(c.id)), slot = Math.floor(Date.now() / DAY), key = `bulk::${slot}`;
  let room = 0;
  if (fresh.length) {
    const used = (await one("select n from caps where id=?", [key]))?.n ?? 0;
    room = Math.max(0, Math.min(fresh.length, clipCap() - used));
    if (room) await run("insert into caps values(?1, ?2, ?3) on conflict(id) do update set n = n + ?2", [key, room, (slot + 1) * DAY]);
  }
  const now = [...fresh.slice(0, room), ...clips.filter((c) => had.get(c.id) === 0)];
  if (now.length) await batch(now.flatMap((c) => [
    ["update recordings set live=0, updated=?5 where kind='bulk' and ref=?1 and shop=?2 and lang=?3 and mood=?4", [c.ref, c.shop, c.lang, c.mood, Date.now()]],
    ["insert into recordings(id, kind, ref, shop, mood, lang, text, facts, own, live, status, updated) values(?, 'bulk', ?, ?, ?, ?, ?, ?, 0, 1, 'queued', ?) on conflict(id) do update set live=1", [c.id, c.ref, c.shop, c.mood, c.lang, c.text, c.facts, Date.now()]],
  ]));
  return now.length;
}
// Asks ahead for what is likely: the items the owner pushes and the ones chosen most in each area, in turn, for `limit` new clips at most.
export async function recordLikely(limit = 60, { brand } = {}) {
  const data = await snapshot(), now = india(), only = data.campaigns.filter((c) => c.launched && !c.paused && c.starts <= now.day && now.day <= c.ends && c.spent < c.budget && (!brand || c.brand === brand));
  const [liked, pushed] = [
    await all("select c.product, c.shop, sum(c.n) n from counts c join products p on p.id=c.product where p.bulk=1 and p.active=1 and p.priced=1 and c.sample=0 and c.what in ('suggested', 'yes', 'ordered') group by 1, 2 order by n desc limit ?", [limit]),
    (await Promise.all([...new Set(only.flatMap((c) => c.shops.map((s) => `${s}|${c.brand}`)))].map((k) => { const [shop, of] = k.split("|"); return all(`select distinct n.product, n.shop, n.push from (${Object.keys(NEEDS).map((need) => `select * from (select * from needs where shop=?1 and brand=?2 and need='${need}' and push > 0 order by push desc limit 6)`).join(" union all ")}) n`, [shop, of]); }))).flat().sort((a, b) => b.push - a.push),
  ];
  const pairs = [], add = (r) => { if (r && !pairs.some((p) => p.product === r.product && p.shop === r.shop)) pairs.push({ product: r.product, shop: r.shop }); };
  for (let i = 0; i < Math.max(liked.length, pushed.length) && pairs.length < limit; i += 1) { add(liked[i]); add(pushed[i]); }
  const clips = (await load(data, pairs)).filter((c) => {
    const product = data.products.find((p) => p.id === c.ref), plan = product && only.find((p) => sells(p, product) && p.shops.includes(c.shop) && p.langs.includes(c.lang) && p.moods.includes(c.mood));
    return c.kind === "offer" && plan && !data.status.has(c.id);
  }).slice(0, limit);
  return { queued: clips.length ? await queue(clips) : 0, items: new Set(clips.map((c) => c.ref)).size };
}

// ---- Bringing a sheet in ----
const idOf = (brand, key) => `b-${createHash("sha256").update(`${brand}|${key}`).digest("hex").slice(0, 14)}`;
const slug = (text) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
const breathe = () => new Promise((r) => setImmediate(r)); // the database works in this thread, so other requests get a turn between batches
// One item may be sold by several shops, each at its own price: the rows are brought together here.
function gather(brand, items) {
  const byId = new Map();
  for (const item of items) {
    const id = idOf(brand, item.key), had = byId.get(id), here = item.shops.map((shop) => ({ shop, price: item.price, units: item.units, available: item.available }));
    if (!had) { byId.set(id, { ...item, id, at: here }); continue; }
    had.at.push(...here); had.push = Math.max(had.push, item.push); had.price = Math.max(had.price, item.price); had.lowest = Math.max(had.lowest, item.lowest); // the careful one wins
  }
  return [...byId.values()];
}
// What would happen if this sheet were saved: every rule that needs the brand's own words or the products it already has.
export async function review(brand, items, patterns) {
  const all_ = gather(brand.id, items), wrong = [], big = items.length > SMALL, ids = new Set((await all("select id from products where bulk=1 and id in (select value from json_each(?))", [j(all_.map((i) => i.id))])).map((r) => r.id));
  const taken = new Set(big ? [] : (await all("select id from products where bulk=0")).map((r) => r.id)), said = { ...PATTERNS, ...patterns }, keep = [], drop = new Set();
  for (const [n, item] of all_.entries()) {
    if (n % 2000 === 1999) await breathe();
    item.bulk = big || ids.has(item.id);
    const why = LANGS.filter((l) => item.name[l]).flatMap((l) => lineProblems("offer", sentence(said[l], l, item).slice(0, 400), { brand, name: item.name.en }));
    const own = slug(item.name.en);
    if (!item.bulk) { if (!own) why.push("Give it a name in English letters."); else if (taken.has(own)) why.push("There is already a product with this name. Change it in your list of products."); taken.add(own); }
    if (why.length) { drop.add(item.key); wrong.push({ row: item.row, name: item.name.en, why: [...new Set(why)] }); } else keep.push(item);
  }
  return { list: keep, rows: items.filter((i) => !drop.has(i.key)).length, wrong, big: keep.filter((i) => i.bulk).length, small: keep.filter((i) => !i.bulk).length };
}

// Items the word rules can't place are asked about once per category, ten to a question sheet, and never more than ten sheets.
const PER_CALL = 10, MOST_CALLS = 10;
export async function tag(list, askPrism = askNeeds) {
  const groups = new Map();
  for (const item of list) { item.needs = needsOf(item); if (!item.needs.length) { const key = (item.category || item.name.en).toLowerCase(); (groups.get(key) ?? groups.set(key, []).get(key)).push(item); } }
  const unsure = [...groups.values()], count = { rules: list.length - unsure.flat().length, prism: 0, none: 0, calls: 0 }, ask = unsure.sort((a, b) => b.length - a.length).slice(0, PER_CALL * MOST_CALLS);
  for (let i = 0; i < ask.length; i += PER_CALL) {
    const some = ask.slice(i, i + PER_CALL);
    count.calls += 1;
    const got = await askPrism(some.map(([first]) => [first.name.en, first.detail.en, first.category].filter(Boolean).join(", "))).catch(() => []);
    some.forEach((group, k) => { if (NEEDS[got[k]]) for (const item of group) { item.needs = [got[k]]; count.prism += 1; } });
  }
  count.none = list.length - count.rules - count.prism;
  return count;
}
async function askNeeds(items) {
  const criteria = { ...NEEDS, none: "None of these" }, questions = Object.fromEntries(items.map((_, i) => [`i${i}`, { type: "choice", instructions: `What is item ${i} mostly bought for?`, criteria }]));
  const body = { method: "POST", headers: { "content-type": "application/json" }, body: j({ model: "sarvam-prism", state: Object.fromEntries(items.map((text, i) => [`item ${i}`, text])), questions }) };
  const { answers, usage } = await (await sarvam("/v2/systemone", body, AbortSignal.timeout(15_000))).json();
  await spend("make", "prism", usage?.prompt_tokens ?? usage?.input_tokens ?? 0);
  return items.map((_, i) => { const a = answers[`i${i}`]; return a.choice !== "none" && a.probabilities[a.choice] >= 0.5 ? a.choice : null; });
}

const CHUNK = 500;
// Saves what a person has just confirmed. Saving the same sheet again changes prices and stock and adds nothing twice.
export async function save(brand, list, patterns, { ask } = {}) {
  const tagged = await tag(list, ask), big = list.filter((i) => i.bulk), small = list.filter((i) => !i.bulk), text = (o) => j(o);
  for (let i = 0; i < big.length; i += CHUNK) {
    const some = big.slice(i, i + CHUNK);
    await batch([
      [`insert into products(id, brand, icon, name, detail, fits, price, priced, active, lowest, needs, facts, push, bulk)
        select json_extract(value,'$[0]'), ?2, 'parcel', json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]'), 1, 1, json_extract(value,'$[5]'), json_extract(value,'$[6]'), json_extract(value,'$[7]'), json_extract(value,'$[8]'), 1 from json_each(?1) where true
        on conflict(id) do update set name=excluded.name, detail=excluded.detail, fits=excluded.fits, price=excluded.price, priced=1, active=1, lowest=excluded.lowest, needs=excluded.needs, facts=excluded.facts, push=excluded.push where bulk=1`,
      [j(some.map((p) => [p.id, text(p.name), text(p.detail), fitsOf(p.needs), p.price, p.lowest, text(p.needs), text(p.facts), p.push])), brand.id]],
      [`insert into stock(shop, product, available, price, units) select json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), json_extract(value,'$[3]'), json_extract(value,'$[4]') from json_each(?1) where true
        on conflict(shop, product) do update set available=excluded.available, price=excluded.price, units=excluded.units, back=''`, [j(some.flatMap((p) => p.at.map((s) => [s.shop, p.id, s.available, s.price, s.units])))]],
    ]);
    await breathe();
  }
  if (small.length) {
    const said = { ...PATTERNS, ...patterns }, now = Date.now();
    await batch(small.flatMap((p) => { const id = slug(p.name.en); return [
      ["insert into products(id, brand, icon, name, detail, fits, price, priced, active, lowest, needs, facts, push) values(?, ?, 'parcel', ?, ?, ?, ?, 1, 1, ?, ?, ?, ?)", [id, brand.id, text(p.name), text({ en: "", ...p.detail }), fitsOf(p.needs), p.price, p.lowest, text(p.needs), text(p.facts), p.push]],
      ...p.at.map((s) => ["insert or ignore into stock(shop, product, available, price, units) values(?, ?, ?, ?, ?)", [s.shop, id, s.available, s.price === p.price ? null : s.price, s.units]]),
      ...LANGS.filter((l) => p.name[l]).map((l) => ["insert or ignore into lines values(?, 'offer', ?, ?, 'draft', 0, ?)", [id, l, sentence(said[l], l, p), now]]),
    ]; }));
    await refresh();
  }
  return { big: big.length, small: small.length, tagged };
}
