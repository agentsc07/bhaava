import { createHash } from "node:crypto";
import { all, batch, india, one, run, setting } from "./db.js";
import { spend, take } from "./meter.js";
import { HOST, hear, problems, seconds, speak } from "./speech.js";
import { KINDS, basePrice } from "./rules.js";
import { straight } from "./metres.js";
import { HOUSE, NEXT_DOOR, OPENINGS, PRICE } from "./words.js";

export const LANGS = ["en", "hi", "te", "ta", "kn", "bn"], MOODS = ["gentle", "cheerful", "straight", "comfort"], NEXT_M = 250;
export const fill = (text, { price, shop, lang }) => text.replaceAll("{price}", PRICE[lang](price)).replaceAll("{shop}", shop.name[lang]);
const everyLang = (names) => ({ ...names, ...Object.fromEntries(LANGS.filter((l) => !names[l]).map((l) => [l, names.en])) }); // a name nobody has written in a language yet stays in English letters
const parse = (row, ...keys) => { for (const key of keys) row[key] = JSON.parse(row[key]); return row; };

// A recording is named after exactly what it says and who says it. Change a word, a price or a voice and the old clip simply no longer matches.
function recording(kind, ref, shop, mood, lang, text, { facts, own = null, sigh = false, set = "" } = {}) {
  const voice = own ?? shop?.voice ?? HOST;
  const id = createHash("sha256").update([voice, shop?.id ?? "", mood, sigh, lang, text, ...(set ? [set] : [])].join("|")).digest("hex").slice(0, 24);
  return { id, kind, ref, shop: shop?.id ?? "", mood: sigh ? "sigh" : mood, lang, text, facts: JSON.stringify(facts ?? {}), own: own ? 1 : 0 };
}

// `drafts` also brings the discounts of campaigns not launched yet, for trying them out. They are never recorded or played before Launch.
export async function snapshot({ drafts = false } = {}) {
  const day = india().day;
  const [areas, brands, shops, products, stock, lines, campaigns, voices, done, rules, days, pace, own] = await Promise.all([
    all("select * from areas"), all("select * from brands"), all("select * from shops"), all("select * from products where bulk=0"), all("select stock.* from stock join products on products.id = stock.product where bulk=0"), all("select * from lines"),
    all("select * from campaigns"), all("select * from voices"), all("select id, status from recordings where live=1 and kind != 'bulk'"), all("select * from rules"), all("select * from days where day=?", [day]), setting("pace"), all("select key, value from settings where key like 'shop:%'"),
  ]);
  return {
    pace: pace ?? "", rules: rules.filter((r) => drafts || !r.campaign || campaigns.some((c) => c.id === r.campaign && c.launched)), stock, lines, voices, areas: areas.map((r) => ({ ...r, name: everyLang(JSON.parse(r.name)) })), brands: brands.map((r) => parse(r, "never", "must")),
    shops: shops.map((r) => { const s = parse(r, "name", "words", "blocked", ...(r.look.startsWith("{") ? ["look"] : [])); const { langs, push } = JSON.parse(own.find((o) => o.key === `shop:${r.id}`)?.value ?? "{}"); return { ...s, name: everyLang(s.name), langs: langs ?? LANGS, first: push?.day === day ? push.product : null, today: days.find((d) => d.campaign === `shop:${r.id}`)?.spent ?? 0 }; }),
    products: products.map((r) => { const p = parse(r, "name", "detail", "facts", "needs"); return { ...p, name: everyLang(p.name), detail: everyLang(p.detail) }; }),
    campaigns: campaigns.map((r) => ({ ...parse(r, "areas", "shops", "sites", "hours", "langs", "moods", "products"), today: days.find((d) => d.campaign === r.id)?.spent ?? 0 })),
    status: new Map(done.map((r) => [r.id, r.status])),
  };
}
const lineOf = (all, product, lang) => all.lines.find((l) => l.product === product && l.kind === "offer" && l.lang === lang && l.status === "approved");
export const stockOf = (data, shop, product) => data.stock.find((s) => s.shop === shop.id && s.product === product.id);
// The set of deliveries a clip was recorded with. Changing it asks for every clip again.
const paceOf = (data) => data.pace;
export const dealText = (rule, base, lang) => KINDS[rule.kind].say[lang].replace("{off}", PRICE[lang](base - rule.price));

// How the owner directed this product's offer to sound, from the newest launched campaign that sells it. The words describing it are not needed to speak it.
export function directed(data, product) {
  const c = data.campaigns.filter((c) => c.launched && c.direction && c.brand === product.brand && (!c.products.length || c.products.includes(product.id))).at(-1);
  if (!c) return null;
  try { const { pace, loudness, pitch, tag } = JSON.parse(c.direction), set = Object.fromEntries(Object.entries({ pace, loudness, pitch, tag }).filter(([, v]) => v !== undefined)); return Object.keys(set).length ? set : null; } catch { return null; }
}

// Every clip one shop needs for one product, in the default voice or its own: the offer, one more for each discount, and the facts it may state.
export function clipsFor(data, shop, product, own = {}) {
  const out = [], base = basePrice(product, stockOf(data, shop, product)), rules = data.rules.filter((r) => r.product === product.id && r.on_ && r.price < base && (!r.shop || r.shop === shop.id)), set = paceOf(data), way = directed(data, product);
  for (const lang of LANGS) {
    const facts = { price: base, shop: shop.name[lang], product: product.name[lang] }, offer = lineOf(data, product.id, lang);
    if (!offer) continue;
    for (const mood of MOODS) {
      if (mood === "comfort" && shop.regular !== product.id) continue;
      if (Object.keys(own).length && !own[mood]) continue;
      // A direction never touches the comfort voice, or a shopkeeper's own.
      const led = way && mood !== "comfort" && !own[mood] ? { settings: way } : {}, named = { own: own[mood], set: led.settings ? set + JSON.stringify(way) : set };
      out.push(recording("offer", product.id, shop, mood, lang, fill(offer.text, { price: base, shop, lang }), { facts: { ...facts, ...led }, ...named }));
      for (const r of rules) out.push(recording("deal", `${product.id}:${r.id}`, shop, mood, lang, `${fill(offer.text, { price: r.price, shop, lang })} ${dealText(r, base, lang)}`, { facts: { ...facts, ...led, price: r.price }, ...named }));
    }
    if (!Object.keys(own).length || own.straight) for (const f of product.facts) if (f.text[lang]) out.push(recording("fact", `${product.id}:${f.id}`, shop, "straight", lang, f.text[lang], { own: own.straight, set }));
  }
  return out;
}
export const mayRecord = (data, product) => Boolean(product.active && product.priced && data.lines.some((l) => l.product === product.id && l.kind === "offer" && l.status === "approved"));
export const ownVoices = (data, shop) => (shop.own ? Object.fromEntries(data.voices.filter((v) => v.shop === shop.id).map((v) => [v.mood, v.voice_id])) : {});
// The shops this one may send people to: beside it, not blocked by either owner.
export const besides = (data, shop) => (shop.lat === null ? [] : data.shops.filter((s) => s.id !== shop.id && s.area === shop.area && s.lat !== null && !s.off && s.state === "live" && !shop.blocked.includes(s.id) && !s.blocked.includes(shop.id) && straight(shop, s) <= NEXT_M));

export function houseClips(data, shop, own = {}) {
  const out = [], some = Object.keys(own).length > 0, set = paceOf(data);
  for (const lang of LANGS) {
    for (const [key, line] of Object.entries(HOUSE)) if ((line.who === "shop") === Boolean(shop) && (!some || own[line.mood])) out.push(recording("house", key, shop, line.mood, lang, line[lang], { sigh: line.opening && !own[line.mood], own: own[line.mood], set }));
    if (shop && (!some || own.straight)) for (const next of besides(data, shop)) out.push(recording("pair", next.id, shop, "straight", lang, NEXT_DOOR[lang].replace("{next}", next.name[lang]), { facts: { shop: next.name[lang] }, own: own.straight, set }));
    if (!shop) for (const [site, slots] of Object.entries(OPENINGS)) for (const [slot, line] of Object.entries(slots)) out.push(recording("opening", `${site}-${slot}`, null, site === "news" || slot === "day" ? "straight" : "gentle", lang, line[lang], { set }));
  }
  return out;
}

// Everything one shop says in the voice it was given.
export const shopClips = (data, shop, own = {}) => [...houseClips(data, shop, own), ...data.stock.filter((s) => s.shop === shop.id).flatMap(({ product: id }) => {
  const product = data.products.find((p) => p.id === id);
  return product && mayRecord(data, product) ? clipsFor(data, shop, product, own) : [];
})];

// Works out every clip that may be on air right now, queues the ones that do not exist yet, and takes the rest off air. Run after any change.
export async function refresh() {
  const data = await snapshot(), need = houseClips(data, null);
  for (const shop of data.shops) {
    if (shop.off) continue;
    const own = ownVoices(data, shop), sets = [{}, ...(Object.keys(own).length ? [own] : [])];
    for (const set of sets) need.push(...shopClips(data, shop, set));
  }
  const pick = ["id", "kind", "ref", "shop", "mood", "lang", "text", "facts", "own"];
  await batch([
    // Clips of the big catalogue are asked for one by one when a product is first about to be chosen, so they are left alone here.
    ["update recordings set live=0 where live=1 and kind != 'bulk'"],
    [`insert into recordings(${pick}, live, status, updated) select ${pick.map((k) => `json_extract(value, '$.${k}')`)}, 1, 'queued', ?2 from json_each(?1) where true
      on conflict(id) do update set live=1, ref=excluded.ref, kind=excluded.kind`, [JSON.stringify(need), Date.now()]],
    ["delete from recordings where live=0 and updated < ?", [Date.now() - 7 * 86_400_000]],
  ]);
}

async function make(row) {
  const shop = row.shop && (await one("select voice from shops where id=?", [row.shop]));
  const voiceId = row.own ? (await one("select voice_id from voices where shop=? and mood=?", [row.shop, row.mood]))?.voice_id : null;
  const { settings, ...facts } = JSON.parse(row.facts);
  const line = { text: row.text, lang: row.lang, mood: row.mood === "sigh" ? "comfort" : row.mood, sigh: row.mood === "sigh", voice: shop?.voice ?? HOST, voiceId, facts, settings };
  let audio, heard = "", wrong = ["nothing recorded"], takes = 0;
  while (takes < 3 && wrong.length) {
    if (!(await take("recording", row.text.length))) throw Object.assign(new Error("Today’s recording limit is reached. Recording carries on tomorrow."), { stop: true });
    takes += 1;
    audio = await speak(line);
    await run("update recordings set status='checking' where id=?", [row.id]);
    heard = (await hear(audio, row.lang)).transcript ?? "";
    await Promise.all([spend("make", row.own ? "clone" : "speak", row.text.length), spend("make", "listen", seconds(audio.length))]);
    wrong = problems(heard, line);
  }
  await run("update recordings set status=?, heard=?, takes=?, error=?, audio=?, updated=? where id=?", [wrong.length ? "failed" : "ready", heard, takes, wrong.length ? `Heard wrong: ${wrong.join(", ")}` : null, audio, Date.now(), row.id]);
}

// Records queued clips, three at a time, for up to `ms`. Safe to call from several places at once: each clip is claimed first.
export async function work(ms = 20_000, { product, shop, bulk } = {}) {
  // Held while the owner is still choosing how the voices should sound.
  if (await setting("hold")) return { ...(await progress(product)), stopped: "Recording is on hold until the new voices are approved." };
  const until = Date.now() + ms, only = product ? "and (ref=?2 or ref like ?2 || ':%')" : shop ? "and shop=?2 and own=0" : bulk ? "and kind='bulk'" : "", about = product ?? shop;
  let stopped = null;
  await run("update recordings set status='queued' where status in ('recording', 'checking') and updated < ?", [Date.now() - 90_000]);
  async function worker() {
    while (Date.now() < until && !stopped) {
      const row = await one(`update recordings set status='recording', updated=?1 where id = (select id from recordings where live=1 and status='queued' ${only} order by kind='deal' and updated > ?1 - 600000 desc, kind in ('house', 'offer') desc, updated limit 1) returning id, ref, shop, mood, lang, text, facts, own`, about ? [Date.now(), about] : [Date.now()]);
      if (!row) return;
      try { await make(row); }
      catch (error) {
        const busy = error.status === 429 || error.name === "TimeoutError";
        await run("update recordings set status=?, error=? where id=?", [busy || error.stop || error.status === 402 ? "queued" : "failed", error.message.slice(0, 200), row.id]);
        if (error.stop || error.status === 402 || error.status === 403) stopped = error.status === 402 ? "The Sarvam account is out of credits." : error.message;
        else if (busy) await new Promise((r) => setTimeout(r, 2500));
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  return { ...(await progress(product)), stopped };
}
export async function progress(product) {
  const rows = await all(`select status, count(*) n from recordings where live=1 ${product ? "and (ref=?1 or ref like ?1 || ':%')" : ""} group by status`, product ? [product] : []);
  const n = Object.fromEntries(rows.map((r) => [r.status, r.n]));
  return { total: rows.reduce((s, r) => s + r.n, 0), ready: n.ready ?? 0, waiting: n.queued ?? 0, busy: (n.recording ?? 0) + (n.checking ?? 0), failed: n.failed ?? 0 };
}
