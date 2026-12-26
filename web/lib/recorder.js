import { createHash } from "node:crypto";
import { all, batch, one, run } from "./db.js";
import { spend, take } from "./meter.js";
import { HOST, hear, problems, seconds, speak } from "./speech.js";
import { metres } from "./metres.js";
import { DISTANCE, HOUSE, OPENINGS, PRICE } from "./words.js";

export const LANGS = ["en", "hi", "te"], ASKS = ["gentle", "cheerful", "straight"], MOODS = [...ASKS, "comfort"];
export const fill = (text, { price, shop, lang }) => text.replaceAll("{price}", PRICE[lang](price)).replaceAll("{shop}", shop.name[lang]);
const parse = (row, ...keys) => { for (const key of keys) row[key] = JSON.parse(row[key]); return row; };

// A recording is named after exactly what it says and who says it. Change a word, a price or a voice and the old clip simply no longer matches.
function recording(kind, ref, shop, mood, lang, text, { facts, own = null, sigh = false } = {}) {
  const voice = own ?? shop?.voice ?? HOST;
  const id = createHash("sha256").update([voice, shop?.id ?? "", mood, sigh, lang, text].join("|")).digest("hex").slice(0, 24);
  return { id, kind, ref, shop: shop?.id ?? "", mood: sigh ? "sigh" : mood, lang, text, facts: JSON.stringify(facts ?? {}), own: own ? 1 : 0 };
}

export async function snapshot() {
  const [areas, brands, shops, products, stock, lines, campaigns, voices, done] = await Promise.all([
    all("select * from areas"), all("select * from brands"), all("select * from shops"), all("select * from products"), all("select * from stock"), all("select * from lines"),
    all("select * from campaigns"), all("select * from voices"), all("select id, status from recordings where live=1"),
  ]);
  return {
    areas: areas.map((r) => parse(r, "name")), brands: brands.map((r) => parse(r, "never", "must")), shops: shops.map((r) => parse(r, "name", "words", ...(r.look.startsWith("{") ? ["look"] : []))),
    products: products.map((r) => parse(r, "name", "detail")), stock, lines, campaigns: campaigns.map((r) => parse(r, "areas", "shops", "sites")), voices,
    status: new Map(done.map((r) => [r.id, r.status])),
  };
}
const lineOf = (all, product, kind, lang) => all.lines.find((l) => l.product === product && l.kind === kind && l.lang === lang);

// Every clip one shop needs for one product, in the default voice or its own.
export function clipsFor(data, shop, product, own = {}) {
  const out = [];
  for (const lang of LANGS) {
    const facts = { price: product.price, shop: shop.name[lang], product: product.name[lang] }, offer = lineOf(data, product.id, "offer", lang);
    for (const mood of MOODS) {
      if (mood === "comfort" && shop.regular !== product.id) continue;
      if (own && Object.keys(own).length && !own[mood]) continue;
      const ask = mood !== "comfort" && lineOf(data, product.id, mood, lang);
      if (ask) out.push(recording("ask", product.id, shop, mood, lang, ask.text, { facts: { product: "" }, own: own[mood] }));
      if (offer) out.push(recording("offer", product.id, shop, mood, lang, fill(offer.text, { price: product.price, shop, lang }), { facts, own: own[mood] }));
    }
  }
  return out;
}
export const mayRecord = (data, product) => product.active && product.priced && data.lines.filter((l) => l.product === product.id && l.status === "approved").length === LANGS.length * (ASKS.length + 1);
export const ownVoices = (data, shop) => (shop.own ? Object.fromEntries(data.voices.filter((v) => v.shop === shop.id).map((v) => [v.mood, v.voice_id])) : {});

export function houseClips(data, shop, own = {}) {
  const out = [], area = data.areas.find((a) => a.id === shop?.area);
  for (const lang of LANGS) {
    for (const [key, line] of Object.entries(HOUSE)) if ((line.who === "shop") === Boolean(shop) && (!Object.keys(own).length || own[line.mood])) out.push(recording("house", key, shop, line.mood, lang, line[lang], { sigh: line.opening && !own[line.mood], own: own[line.mood] }));
    if (shop && shop.lat !== null && (!Object.keys(own).length || own.gentle)) out.push(recording("distance", String(metres(area, shop)), shop, "gentle", lang, DISTANCE[lang](metres(area, shop)), { own: own.gentle }));
    if (!shop) for (const [site, slots] of Object.entries(OPENINGS)) for (const [slot, line] of Object.entries(slots)) out.push(recording("opening", `${site}-${slot}`, null, site === "news" || slot === "day" ? "straight" : "gentle", lang, line[lang]));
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
    ["update recordings set live=0 where live=1"],
    [`insert into recordings(${pick}, live, status, updated) select ${pick.map((k) => `json_extract(value, '$.${k}')`)}, 1, 'queued', ?2 from json_each(?1) where true
      on conflict(id) do update set live=1, ref=excluded.ref, kind=excluded.kind`, [JSON.stringify(need), Date.now()]],
    ["delete from recordings where live=0 and updated < ?", [Date.now() - 7 * 86_400_000]],
  ]);
}

async function make(row) {
  const shop = row.shop && (await one("select voice from shops where id=?", [row.shop]));
  const voiceId = row.own ? (await one("select voice_id from voices where shop=? and mood=?", [row.shop, row.mood]))?.voice_id : null;
  const line = { text: row.text, lang: row.lang, mood: row.mood === "sigh" ? "comfort" : row.mood, sigh: row.mood === "sigh", voice: shop?.voice ?? HOST, voiceId, facts: JSON.parse(row.facts) };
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
export async function work(ms = 20_000, { product, shop } = {}) {
  const until = Date.now() + ms, only = product ? "and ref=?2" : shop ? "and shop=?2 and own=0" : "", about = product ?? shop;
  let stopped = null;
  await run("update recordings set status='queued' where status in ('recording', 'checking') and updated < ?", [Date.now() - 90_000]);
  async function worker() {
    while (Date.now() < until && !stopped) {
      const row = await one(`update recordings set status='recording', updated=?1 where id = (select id from recordings where live=1 and status='queued' ${only} order by kind='house' desc, updated limit 1) returning id, ref, shop, mood, lang, text, facts, own`, about ? [Date.now(), about] : [Date.now()]);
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
  const rows = await all(`select status, count(*) n from recordings where live=1 ${product ? "and ref=?" : ""} group by status`, product ? [product] : []);
  const n = Object.fromEntries(rows.map((r) => [r.status, r.n]));
  return { total: rows.reduce((s, r) => s + r.n, 0), ready: n.ready ?? 0, waiting: n.queued ?? 0, busy: (n.recording ?? 0) + (n.checking ?? 0), failed: n.failed ?? 0 };
}
