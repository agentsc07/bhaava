import { mkdirSync } from "node:fs";
import { AREAS, BRANDS, CAMPAIGNS, PRODUCTS, SHOPS, STOCK } from "./seed.js";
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
  "create table if not exists settings(key text primary key, value text)",
];
// Columns added after the first version, for databases that already exist.
const ADDED = [["shops", "brand", "text default ''"], ["shops", "state", "text default 'live'"], ["shops", "made", "integer"]];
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
    ...CAMPAIGNS.map((c) => add("campaigns", { ...c, areas: j(c.areas), shops: j(c.shops), sites: j(c.sites) })),
    { sql: "insert into settings values('seeded', '1')", args: [] },
  ], "write");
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
    if (!(await client.execute("select 1 from settings where key='seeded'")).rows.length) await seed(client);
    return client;
  })().catch((error) => { ready = null; throw error; }));
}
export const all = async (sql, args = []) => (await (await db()).execute({ sql, args })).rows.map((row) => ({ ...row }));
export const one = async (sql, args) => (await all(sql, args))[0];
export const run = async (sql, args = []) => (await (await db()).execute({ sql, args })).rowsAffected;
export const batch = async (list) => (await (await db()).batch(list.map(([sql, args = []]) => ({ sql, args })), "write"));

export async function setting(key, value) {
  if (value === undefined) return (await one("select value from settings where key=?", [key]))?.value;
  await run("insert into settings values(?1, ?2) on conflict(key) do update set value=?2", [key, String(value)]);
}
// India's clock, wherever the server is.
export function india(now = Date.now()) {
  const t = new Date(now + 330 * 60_000).toISOString();
  return { day: t.slice(0, 10), time: t.slice(11, 16) };
}
