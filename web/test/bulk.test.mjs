import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "bhaava-bulk-"));
process.env.ANDAAZ_BULK_CAP = "12";
delete process.env.DATABASE_URL;
const { all, one, run } = await import("../lib/db.js"), { snapshot, refresh } = await import("../lib/recorder.js"), { pauseAll, saveCampaign } = await import("../lib/catalogue.js");
const { PATTERNS, fromBulk, load, patternProblems, queue, recordLikely, review, save, savePatterns, sentence, tag } = await import("../lib/bulk.js"), { readItems, readRows } = await import("../lib/sheet.js");

const brand = { id: "big", name: "Big (invented)", never: ["cheap"], must: [] }, now = { day: "2026-12-29", time: "12:00" }, order = [["gulab"], ["amma-mess"]];
await run("insert into brands values('big', 'Big (invented)', '', '[\"cheap\"]', '[]')");
const { id: plan } = await saveCampaign({ brand: "big", name: "Big", areas: ["indiranagar"], shops: ["gulab", "amma-mess"], sites: ["music"], starts: "2026-12-01", ends: "2027-01-31", budget: 100, langs: ["en", "hi"], moods: ["gentle", "cheerful"] });
const shops = (await snapshot()).shops, none = async () => [];
const sheet = (rows) => readItems(readRows(Buffer.from(["Name,Size,Price,Stock,Shop,Push,Hindi name", ...rows].join("\n"))), { shops }).items;
const many = Array.from({ length: 300 }, (_, i) => `Plain Barfi ${String.fromCharCode(65 + (i % 26))}${i},One box,${100 + i},yes,${i % 2 ? "gulab" : "amma-mess"},${i === 7 ? 3 : i < 20 ? 1 : 0},${i === 7 ? "सादी बर्फ़ी" : ""}`);
const put = async (rows) => { const got = await review(brand, sheet(rows), {}); return { ...got, ...(await save(brand, got.list, {}, { ask: none })) }; };
const pick = async (more = {}) => { const data = await snapshot(); return { data, got: await fromBulk.pick({ data, needs: ["sweet"], area: "indiranagar", lang: "en", mood: "gentle", order, now, site: "music", ...more }) }; };
const pass = () => run("update recordings set status='ready' where kind='bulk' and status='queued'");

test("a big sheet becomes bulk items that stay out of the snapshot", async () => {
  assert.equal(await fromBulk.any("indiranagar", { now, order }), false);
  assert.deepEqual((await savePatterns(brand, { en: PATTERNS.en, hi: PATTERNS.hi })).wrong, []);
  const done = await put(many);
  assert.deepEqual([done.big, done.small, done.tagged.rules], [300, 0, 300]);
  assert.equal((await snapshot()).products.some((p) => p.bulk), false);
  assert.equal(await fromBulk.any("indiranagar", { now, order }), true);
  assert.equal(await fromBulk.any("secunderabad", { now }), false);
});
test("an item without a checked recording is asked for, and never offered", async () => {
  const { got, data } = await pick();
  assert.deepEqual(got, []);
  const rows = await all("select * from recordings where kind='bulk'");
  assert.equal(rows.length, 8); assert.equal(data.wanted, 8);
  assert.ok(rows.every((r) => r.lang === "en" && r.mood === "gentle" && r.status === "queued" && r.live === 1));
  await pick(); assert.equal((await one("select count(*) n from recordings where kind='bulk'")).n, 8, "asking twice asks once");
});
test("once it has passed, the owner's priority comes first, shaped like any product", async () => {
  await pass();
  const { got: [first, ...rest], data } = await pick();
  assert.equal(first.product.push, 3); assert.equal(first.shop.id, "gulab"); assert.equal(first.campaign.id, plan); assert.equal(rest.length, 7);
  assert.deepEqual(first.product.needs, ["sweet", "gift", "celebrate"].filter((n) => first.product.needs.includes(n)));
  assert.ok(first.product.name.te && first.product.detail.en === "One box" && Array.isArray(first.product.facts));
  assert.ok(data.stock.some((s) => s.product === first.product.id && s.price === 107));
  assert.equal((await pick({ mood: "cheerful" })).got.length, 0, "another mood has its own recordings");
});
test("a changed price is never spoken from the old recording", async () => {
  process.env.ANDAAZ_BULK_CAP = "13";
  const before = (await pick()).got[0].product.id;
  await put(many.map((r, i) => (i === 7 ? r.replace(",107,", ",111,") : r)));
  const { got } = await pick();
  assert.equal(got.some((c) => c.product.id === before), false);
  await pass();
  assert.equal((await pick()).got[0].product.id, before);
  assert.deepEqual((await all("select live, count(*) n from recordings where ref=? and lang='en' and mood='gentle' group by live order by live", [before])).map((r) => r.n), [1, 1]);
});
test("only today's share is recorded, and refresh leaves these clips alone", async () => {
  assert.equal((await one("select n from caps where id like 'bulk:%'")).n, 13); // 8 the first time, the last four of twelve for the other mood, then one more for the new price
  const data = await snapshot(), { id } = (await one("select id from products where bulk=1 and push=0"));
  assert.equal(await queue((await load(data, [{ shop: "amma-mess", product: id }, { shop: "gulab", product: id }])).filter((c) => c.kind === "offer")), 0);
  const live = (await one("select count(*) n from recordings where kind='bulk' and live=1")).n;
  await refresh();
  assert.equal((await one("select count(*) n from recordings where kind='bulk' and live=1")).n, live);
});
test("likely items cover only the languages and moods the campaign allows", async () => {
  process.env.ANDAAZ_BULK_CAP = "40";
  const { queued } = await recordLikely(20);
  assert.ok(queued > 0 && queued <= 20);
  const rows = await all("select distinct lang, mood from recordings where kind='bulk'");
  assert.ok(rows.every((r) => ["en", "hi"].includes(r.lang) && ["gentle", "cheerful"].includes(r.mood)));
  assert.deepEqual((await all("select distinct ref from recordings where kind='bulk' and lang='hi'")).length, 1, "Hindi only where there is a Hindi name");
});
test("no stock, a closed shop, a paused campaign, another area, too little budget: nothing", async () => {
  assert.ok((await pick()).got.length);
  assert.equal((await pick({ now: { day: "2026-12-29", time: "03:00" }, order: [["gulab"]] })).got.length, 0);
  assert.equal((await pick({ order: [["lakshmi"]] })).got.length, 0); assert.equal((await pick({ site: "news" })).got.length, 0); assert.equal((await pick({ mood: "straight" })).got.length, 0); assert.equal((await pick({ campaign: "other" })).got.length, 0);
  const top = (await pick()).got[0].product.id;
  await run("update stock set units=0 where product=?", [top]); assert.equal((await pick()).got.some((c) => c.product.id === top), false);
  await run("update campaigns set spent=budget where id=?", [plan]); assert.equal((await pick()).got.length, 0); assert.equal(await fromBulk.any("indiranagar", { now, order, site: "music" }), false);
  await run("update campaigns set spent=0 where id=?", [plan]); await pauseAll(true); assert.equal(await fromBulk.any("indiranagar", { now, order }), false); await pauseAll(false);
});
test("the needs table follows a changed priority, a switched off item and a removed shop", async () => {
  const { id } = await one("select id from products where bulk=1 and push=0 limit 1"), rows = () => all("select push from needs where product=?", [id]);
  await run("update products set push=2 where id=?", [id]); assert.ok((await rows()).every((r) => r.push === 2));
  await run("update products set active=0 where id=?", [id]); assert.equal((await rows()).length, 0);
  await run("update products set active=1 where id=?", [id]); assert.ok((await rows()).length);
  await run("delete from stock where product=?", [id]); assert.equal((await rows()).length, 0);
});
test("a small sheet becomes ordinary products whose lines wait for approval", async () => {
  const done = await put(["Sesame Laddoo,Box of ten,150,20,gulab,0,तिल के लड्डू", "Very cheap Laddoo,Box,20,yes,gulab,0,"]);
  assert.deepEqual([done.small, done.big], [1, 0]); assert.match(done.wrong[0].why[0], /never-say/);
  const data = await snapshot(), product = data.products.find((p) => p.id === "sesame-laddoo");
  assert.equal(product.price, 150);
  assert.deepEqual(data.lines.filter((l) => l.product === product.id).map((l) => [l.lang, l.status, l.text]), [["en", "draft", "Sesame Laddoo, Box of ten, {price}, from {shop}."], ["hi", "draft", "तिल के लड्डू, {price}, {shop} से।"]]);
  assert.match((await put(["Sesame Laddoo,Box of ten,150,20,gulab,0,"])).wrong[0].why[0], /already a product/);
});
test("a sentence needs its blanks, and the brand's own rules hold", () => {
  assert.deepEqual(patternProblems("en", PATTERNS.en, brand), []);
  assert.ok(patternProblems("en", "{name} from {shop}.", brand).length); assert.ok(patternProblems("en", "Cheap {name}, {price}, {shop}", brand).length); assert.ok(patternProblems("hi", "{name}, {price}, {shop}", brand).length);
  assert.equal(sentence(PATTERNS.en, "en", { name: { en: "Tea" }, detail: {} }), "Tea, {price}, from {shop}.");
});
test("what the words can't place is asked about once per category, within a limit", async () => {
  let calls = 0;
  const list = Array.from({ length: 2000 }, (_, i) => ({ name: { en: `Thing ${i}` }, detail: {}, category: i < 1500 ? "Zed" : `Kind ${i}` }));
  const got = await tag(list, async (some) => { calls += 1; return some.map((s) => (s.endsWith("Zed") ? "gift" : "nonsense")); });
  assert.deepEqual([calls, got.prism, got.none], [10, 1500, 500]);
});
