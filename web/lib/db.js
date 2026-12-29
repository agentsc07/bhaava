import { AsyncLocalStorage } from "node:async_hooks";
import { mkdirSync } from "node:fs";
import { AREAS, BRANDS, CAMPAIGNS, PRODUCTS, SHOPS, STOCK } from "./seed.js";
import { MORE, PLANS, RULES } from "./seed-more.js";
import { randomBytes } from "node:crypto";

// One small database holds everything, clips included: a file on this computer, or a hosted libsql database when DATABASE_URL is set.
const TABLES = [
  "create table if not exists areas(id text primary key, name text, lat real, lng real)",
  "create table if not exists brands(id text primary key, name text, tone text, never text, must text)",
  "create table if not exists shops(id text primary key, name text, area text, lat real, lng real, open text, close text, look text, keeper text, lang text, voice text, regular text, manner text, words text, key text, off integer default 0, own integer default 0, shown integer default 0, brand text default '', state text default 'live', made integer)",
  // A shop that joins through a brand's invite: state is waiting, refused or live. The sample shops belong to nobody.
  "create table if not exists invites(key text primary key, brand text, made integer, ended integer default 0)",
  "create table if not exists products(id text primary key, brand text, icon text, name text, detail text, fits text, price integer, priced integer default 0, active integer default 1)",
  "create table if not exists stock(shop text, product text, available integer default 1, primary key(shop, product))",
  // kind is offer, gentle, cheerful or straight. fluent marks a line that a fluent speaker has checked.
  "create table if not exists lines(product text, kind text, lang text, text text, status text default 'draft', fluent integer default 0, updated integer, primary key(product, kind, lang))",
  "create table if not exists campaigns(id text primary key, brand text, name text, areas text, shops text, sites text, starts text, ends text, budget real, spent real default 0, paused integer default 0)",
  "create table if not exists recordings(id text primary key, kind text, ref text, shop text, mood text, lang text, text text, facts text, own integer, live integer, status text, heard text, takes integer default 0, error text, audio blob, updated integer)",
  "create index if not exists recordings_live on recordings(live, status)",
  "create table if not exists voices(shop text, mood text, voice_id text, made integer, primary key(shop, mood))",
  "create table if not exists consents(shop text, given integer, version text, withdrawn integer)",
  // Counts only: never a reply, a name, a place or a mood.
  "create table if not exists counts(day text, what text, product text, shop text, lang text, site text, sample integer default 0, n integer, primary key(day, what, product, shop, lang, site, sample))",
  "create table if not exists wishes(topic text, sample integer default 0, n integer, primary key(topic, sample))",
  "create table if not exists costs(day text, job text, what text, units real, rupees real, primary key(day, job, what))",
  "create table if not exists caps(id text primary key, n real, until integer)",
  // What an owner decides about price: one row per product, reason and known price. See rules.js.
  "create table if not exists rules(id text primary key, campaign text, shop text default '', product text, kind text, price integer, starts text default '', ends text default '', units integer default 0, used integer default 0, day text default '', on_ integer default 1, made integer)",
  // A sample order: never a name, a phone number, an address, a mood or anything that was said.
  "create table if not exists orders(id text primary key, shop text, product text, price integer, n integer default 1, rule text default '', lang text, place text default '', via text default '', campaign text default '', state text default 'new', made integer, ready integer)",
  "create index if not exists orders_shop on orders(shop, made)",
  "create table if not exists days(campaign text, day text, spent real default 0, primary key(campaign, day))",
  // Changes a shopkeeper asked for: kept so the last one can be undone, and so a brand can approve what is outside its limits.
  "create table if not exists changes(id text primary key, shop text, what text, before text, state text default 'done', made integer)",
  // How many people wanted something nobody nearby sells, from the same fixed list as wishes.
  "create table if not exists wants(day text, topic text, area text, n integer, primary key(day, topic, area))",
  // For catalogues too big to load: which item answers which need, in which shop, best first. Kept right by the triggers below.
  "create table if not exists needs(shop text, brand text, need text, push integer, product text, primary key(shop, brand, need, push desc, product)) without rowid",
  "create index if not exists needs_product on needs(product, shop)",
  "create index if not exists stock_product on stock(product)",
  "create index if not exists recordings_bulk on recordings(lang, mood, shop, status, ref) where kind='bulk' and live=1",
  "create index if not exists recordings_slot on recordings(ref, shop, lang, mood) where kind='bulk'",
  // One sentence per brand and language that a person approved, used for every item of a big catalogue.
  "create table if not exists patterns(brand text, lang text, text text, status text default 'draft', updated integer, primary key(brand, lang))",
  "create table if not exists settings(key text primary key, value text)",
];
// These read columns that older databases only get from ADDED, so they are made last.
const LAST = [
  "create index if not exists products_few on products(bulk) where bulk=0", // snapshot() finds the ordinary products without passing the big catalogue
  "create trigger if not exists needs_in after insert on stock when (select bulk from products where id=new.product)=1 begin insert or ignore into needs select new.shop, p.brand, j.value, p.push, p.id from products p, json_each(p.needs) j where p.id=new.product and p.active=1; end",
  "create trigger if not exists needs_out after delete on stock begin delete from needs where product=old.product and shop=old.shop; end",
  "create trigger if not exists needs_change after update of push, needs, brand, active on products when new.bulk=1 begin delete from needs where product=new.id; insert or ignore into needs select s.shop, new.brand, j.value, new.push, new.id from stock s, json_each(new.needs) j where s.product=new.id and new.active=1; end",
];
// Columns added after the first version, for databases that already exist.
const ADDED = [["shops", "street", "text default ''"], ["shops", "brand", "text default ''"], ["shops", "state", "text default 'live'"], ["shops", "made", "integer"],
  ["shops", "free", "integer default 0"], ["shops", "closed", "text default ''"], ["shops", "daily", "real"], ["shops", "blocked", "text default '[]'"], ["shops", "brought_by", "text default ''"],
  ["products", "lowest", "integer"], ["products", "push", "integer default 0"], ["products", "facts", "text default '[]'"], ["products", "needs", "text default '[]'"], ["products", "bulk", "integer default 0"],
  ["stock", "price", "integer"], ["stock", "units", "integer"], ["stock", "back", "text default ''"],
  ["campaigns", "goal", "text default 'today'"], ["campaigns", "hours", "text default '[\"00:00\",\"24:00\"]'"], ["campaigns", "reach", "integer"], ["campaigns", "langs", "text default '[\"en\",\"hi\",\"te\",\"ta\",\"kn\",\"bn\"]'"],
  ["campaigns", "moods", "text default '[\"gentle\",\"cheerful\",\"straight\",\"comfort\"]'"], ["campaigns", "daily", "real"], ["campaigns", "per_yes", "real default 2"], ["campaigns", "most", "integer default 20"],
  ["campaigns", "money", "real default 0"], ["campaigns", "given", "real default 0"], ["campaigns", "key", "text"], ["campaigns", "direction", "text default ''"], ["campaigns", "products", "text default '[]'"], ["campaigns", "launched", "integer default 1"], ["campaigns", "style", "text default ''"]];
const j = JSON.stringify;

async function seed(client) {
  const add = (table, row) => ({ sql: `insert or ignore into ${table}(${Object.keys(row)}) values(${Object.keys(row).map(() => "?")})`, args: Object.values(row) });
  const now = Date.now();
  await client.batch([
    ...AREAS.map((a) => add("areas", { ...a, name: j(a.name) })),
    ...BRANDS.map((b) => add("brands", { ...b, never: j(b.never), must: j(b.must) })),
    ...SHOPS.map((s) => add("shops", { ...s, name: j(s.name), words: j(s.words), key: randomBytes(9).toString("base64url") })),
    ...PRODUCTS.map((p) => add("products", { id: p.id, brand: p.brand, icon: p.id, name: j(p.name), detail: j(p.detail), fits: p.when, price: p.price, priced: 1 })),
    ...PRODUCTS.flatMap((p) => ["en", "hi", "te"].flatMap((lang) => [["offer", p.offer], ...Object.entries(p.asks)].map(([kind, line]) => add("lines", { product: p.id, kind, lang, text: line[lang], status: "approved", fluent: lang === "en" ? 1 : 0, updated: now })))),
    ...Object.entries(STOCK).flatMap(([shop, products]) => products.map((product) => add("stock", { shop, product }))),
    ...CAMPAIGNS.map((c) => add("campaigns", { ...c, areas: j(c.areas), shops: j(c.shops), sites: j(c.sites), products: j(c.products) })),
    { sql: "insert into settings values('seeded', '1')", args: [] },
  ], "write");
}

// Brings the sample data of an older database up to date. Only ever adds, except where the invented shops stand.
async function upgrade(client) {
  const rows = async (table) => (await client.execute(`select * from ${table}`)).rows, list = [], add = (sql, ...args) => list.push({ sql, args });
  const also = (text, ta, kn, bn) => j({ ...JSON.parse(text), ta, kn, bn });
  for (const p of await rows("products")) {
    const more = MORE[p.id];
    if (!more) continue;
    add("update products set name=?, detail=?, lowest=min(price, ?), push=?, needs=?, facts=? where id=?", also(p.name, more.name, more.kn.name, more.bn.name), also(p.detail, more.detail, more.kn.detail, more.bn.detail), more.lowest, more.push, j(more.needs), j(more.facts), p.id);
    for (const [lang, line] of [["ta", more.offer], ["kn", more.kn.offer], ["bn", more.bn.offer]]) add("insert or ignore into lines values(?, 'offer', ?, ?, 'approved', 0, ?)", p.id, lang, line, Date.now());
  }
  for (const r of RULES) add(`insert or ignore into rules(${Object.keys(r)}) values(${Object.keys(r).map(() => "?")})`, ...Object.values(r));
  for (const c of await rows("campaigns")) {
    const plan = PLANS[c.id] ?? {};
    add("update campaigns set key=coalesce(key, ?), goal=?, most=?, money=?, daily=?, per_yes=? where id=?", randomBytes(6).toString("base64url"), plan.goal ?? "today", plan.most ?? 20, plan.money ?? 0, plan.daily ?? null, plan.per_yes ?? 2, c.id);
  }
  add("insert or replace into settings values('upgraded', '2')");
  await client.batch(list, "write");
}

let ready;
export function db() {
  return (ready ??= (async () => {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.VERCEL) throw new Error("DATABASE_URL is not set");
    const { createClient } = await (url ? import("@libsql/client/web") : import("@libsql/client"));
    const file = process.env.ANDAAZ_DATA || "data";
    if (!url) mkdirSync(file, { recursive: true });
    const client = createClient(url ? { url, authToken: process.env.DATABASE_TOKEN } : { url: `file:${file}/andaaz.db` });
    if (!url) await client.execute("pragma journal_mode=wal").then(() => client.execute("pragma busy_timeout=5000"));
    await client.batch(TABLES, "write");
    for (const [table, column, kind] of ADDED) {
      const has = (await client.execute(`select 1 from pragma_table_info('${table}') where name='${column}'`)).rows.length;
      if (!has) await client.execute(`alter table ${table} add column ${column} ${kind}`).catch((error) => { if (!/duplicate column/i.test(error.message)) throw error; }); // another copy of the server got there first
    }
    await client.batch(LAST, "write");
    if (!(await client.execute("select 1 from settings where key='seeded'")).rows.length) await seed(client);
    if (!(await client.execute("select 1 from settings where key='upgraded'")).rows.length) await upgrade(client);
    return client;
  })().catch((error) => { ready = null; throw error; }));
}
// Another write at the same moment is waited out. SQLITE_BUSY means nothing was written, so trying again is safe.
async function patiently(work) {
  for (let left = 4; ; left--) try { return await work(await db()); } catch (error) { if (!left || !/SQLITE_BUSY/.test(`${error.code} ${error.message}`)) throw error; await new Promise((r) => setTimeout(r, 40 + Math.random() * 80)); }
}
// Someone trying a sample page. Whatever they do lives in their own browser tab: while `work` runs, nothing but the counters
// that limit them can be written, whichever function asks. `state` is what their tab holds; see lib/spoken.js.
const visits = new AsyncLocalStorage(), COUNTERS = /^\s*(insert into (caps|costs)\b|delete from caps\b)/i, READS = /^\s*select\b/i;
export const asVisitor = (state, work) => visits.run({ state }, work);
export const visiting = () => visits.getStore() ?? null;
const checked = (sql) => { if (visiting() && !READS.test(sql) && !COUNTERS.test(sql)) throw Object.assign(new Error("A visitor cannot change anything."), { code: "sample" }); return sql; };
export const all = async (sql, args = []) => { checked(sql); return (await patiently((d) => d.execute({ sql, args }))).rows.map((row) => ({ ...row })); };
export const one = async (sql, args) => (await all(sql, args))[0];
export const run = async (sql, args = []) => { checked(sql); return (await patiently((d) => d.execute({ sql, args }))).rowsAffected; };
export const batch = async (list) => { list.forEach(([sql]) => checked(sql)); return patiently((d) => d.batch(list.map(([sql, args = []]) => ({ sql, args })), "write")); };

export async function setting(key, value) {
  if (value === undefined) return (await one("select value from settings where key=?", [key]))?.value;
  await run("insert into settings values(?1, ?2) on conflict(key) do update set value=?2", [key, String(value)]);
}
// India's clock, wherever the server is.
export function india(now = Date.now()) {
  const t = new Date(now + 330 * 60_000).toISOString();
  return { day: t.slice(0, 10), time: t.slice(11, 16) };
}
