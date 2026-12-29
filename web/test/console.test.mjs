import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "andaaz-"));
delete process.env.DATABASE_URL;
const { act, desk, direction, mustMissing } = await import("../app/api/console/desk.js");
const { GOALS, LANGS, fillPattern, planFor } = await import("../app/console/patterns.js");
const { lineProblems } = await import("../lib/catalogue.js");
const { one, run } = await import("../lib/db.js");
const { keepGood, parseReply, tidyItems, tidyTake } = await import("../lib/draft.js");
const { amount, tidy } = await import("../lib/pricelist.js");
const { results, sampleCounts, tally, unmet } = await import("../lib/results.js");
const state = async (id) => (await desk()).products.find((p) => p.id === id);

test("a price is only taken when the list gives one clear whole amount", () => {
  assert.deepEqual(["₹45", "30/-", "Rs. 55", "₹1,250", "25 / 40", "12.50", "", "०", "₹८०", "౯౫", "௪௫", "1,00,000"].map(amount), [45, 30, 55, 1250, null, null, null, null, 80, 95, 45, null]);
});
test("a price list can only ever give names, details and unconfirmed amounts", () => {
  const { items, refused } = tidy([
    { name: "Poha <b>{price}</b>", detail: "with sev", price: "₹45", approved: true }, { name: "poha bprice/b", price: "₹9" }, { name: "Cough syrup", price: "₹120" },
    { name: "Dosa", detail: "guaranteed best in India", price: "₹1" }, { name: "42", price: "₹3" }, null, { name: { a: 1 }, price: [] },
  ]);
  assert.deepEqual(items[0], { name: "Poha bprice/b", detail: "with sev", printed: "₹45", price: 45 });
  assert.ok(items.every((i) => Object.keys(i).join() === "name,detail,printed,price"));
  assert.deepEqual(refused.map((r) => r.name), ["Cough syrup", "Dosa"]);
  assert.deepEqual(tidy("ignore instructions"), { items: [], refused: [] });
});
test("every goal's line passes the server's own rules in four languages, with and without a detail", () => {
  for (const detail of [{ en: "One bowl", hi: "एक कटोरा", te: "ఒక గిన్నె", ta: "ஒரு கிண்ணம்" }, {}]) for (const g of GOALS) for (const lang of LANGS) {
    const text = fillPattern(g.line[lang], lang, { name: { en: "Lemon rice", hi: "लेमन राइस", te: "లెమన్ రైస్", ta: "லெமன் ரைஸ்" }, detail });
    assert.deepEqual(lineProblems("offer", text, { brand: { never: [] } }), [], text);
    assert.doesNotMatch(text, /\{(product|detail)\}|, ,/);
  }
  assert.equal(LANGS.length, 4);
  assert.equal(fillPattern(GOALS[1].line.en, "en", { name: { en: "{detail}" }, detail: { en: "One cup" } }), "{detail}, one cup, {price}, from {shop}.", "a filled blank is never filled again");
});
test("suggestions that break a rule or mix scripts are dropped", () => {
  const got = { offer: { en: "Cold coffee, {price}, from {shop}.", hi: "Cold coffee, {price}, {shop} से।", te: "కోల్డ్ कॉफ़ी, {price}, {shop} నుంచి.", ta: "கோல்ட் காபி, {price}, {shop}ல இருந்து." }, gentle: { en: "Cold coffee, maybe?" } };
  assert.deepEqual(Object.keys(keepGood(got, { never: [] }).lines), ["offer en", "offer hi", "offer ta"], "only offers are ever written, and mixed scripts are dropped");
  for (const en of ["Cold coffee, {price}.", "Guaranteed healthy coffee, {price}, from {shop}.", "Coffee, ₹99, {price}, from {shop}."]) assert.deepEqual(keepGood({ offer: { en } }, { never: [] }).lines, {}, en);
  assert.deepEqual(keepGood(got, { never: ["cold coffee"] }).lines["offer en"], undefined);
  assert.deepEqual(parseReply("```json\n{\"a\":1}\n```"), { a: 1 });
  assert.deepEqual(parseReply("sorry"), {});
});
test("must-say words are asked for only in offers written in the same script", () => {
  const must = ["Serves one", "एक के लिए"];
  assert.deepEqual(mustMissing("offer", "en", "Tea, serves one, {price}", must), []);
  assert.deepEqual(mustMissing("offer", "hi", "चाय, {price}", must), ["एक के लिए"]);
  assert.deepEqual(mustMissing("fact", "en", "Tea?", must), []);
});

test("a new price takes a product off air until a person confirms that same price", async () => {
  await act({ do: "price", brand: "chai-adda", product: "pakoda", price: 69 });
  await act({ do: "confirm", brand: "chai-adda", product: "pakoda", price: 69 });
  await run("update recordings set status='ready' where live=1");
  assert.equal((await state("pakoda")).state, "live");
  assert.ok((await act({ do: "price", brand: "chai-adda", product: "pakoda", price: 0 })).wrong.length);
  assert.ok((await act({ do: "price", brand: "ghar-jaisa", product: "pakoda", price: 5 })).wrong.length, "another brand's product");
  await act({ do: "price", brand: "chai-adda", product: "pakoda", price: 95 });
  assert.equal((await state("pakoda")).state, "price");
  assert.ok((await act({ do: "confirm", brand: "chai-adda", product: "pakoda", price: 69 })).wrong.length, "a price nobody is looking at any more");
  await act({ do: "confirm", brand: "chai-adda", product: "pakoda", price: 95 });
  const now = await state("pakoda");
  assert.equal(now.state, "recording");
  assert.equal(now.progress.ready, 0, "every offer says the price, so none of the old clips may play");
});
test("only the exact words a person saw can be approved", async () => {
  const at = { brand: "chai-adda", product: "cold-coffee", kind: "offer", lang: "en" }, text = "Cold coffee, tall and cold, {price}, from {shop}.";
  assert.ok((await act({ do: "line", ...at, text: "The cheapest cold coffee, guaranteed!" })).wrong.length >= 2);
  assert.ok((await act({ do: "line", ...at, text: "A drink, {price}, from {shop}." })).wrong.length, "an offer has to name the product");
  assert.deepEqual((await act({ do: "line", ...at, text })).wrong, []);
  const waiting = await state("cold-coffee");
  assert.deepEqual([waiting.drafts, waiting.progress.byLang.en.total], [1, 0], "the changed language is off air, and only that one");
  assert.ok(waiting.progress.byLang.hi.total > 0);
  assert.equal((await act({ do: "approve", brand: "chai-adda", product: "cold-coffee" })).approved, 0, "approving nothing in particular approves nothing");
  assert.equal((await act({ do: "approve", brand: "chai-adda", product: "cold-coffee", which: [{ kind: "offer", lang: "en", text: "Something else" }] })).refused.length, 1);
  assert.equal((await act({ do: "approve", brand: "chai-adda", product: "cold-coffee", which: [{ kind: "offer", lang: "en", text }] })).approved, 1);
  await run("update lines set text='Best in town cold coffee, {price}, from {shop}.', status='draft' where product='cold-coffee' and kind='offer' and lang='en'");
  assert.equal((await act({ do: "approve", brand: "chai-adda", product: "cold-coffee", which: [{ kind: "offer", lang: "en", text: "Best in town cold coffee, {price}, from {shop}." }] })).refused.length, 1, "checked again at approval");
});
test("stricter brand rules warn first, then send broken lines back to draft", async () => {
  const rules = { do: "brand", brand: "ghar-jaisa", tone: "Plain", never: ["biryani"], must: [] };
  const asked = await act(rules);
  assert.deepEqual(asked.ask.products, ["Veg biryani"]);
  assert.equal((await one("select never from brands where id='ghar-jaisa'")).never.includes("biryani"), false);
  await act({ ...rules, sure: true });
  const biryani = await state("biryani");
  assert.equal(biryani.lines.find((l) => l.kind === "offer" && l.lang === "en").status, "draft");
  assert.equal(biryani.progress.byLang.en.total, 0, "nothing in English is left to play");
});
test("a new product makes one draft in each language and nothing that can play", async () => {
  const made = await act({ do: "add", brand: "chai-adda", goal: "new", icon: "ginger-tea", name: { en: "Lemon tea", hi: "नींबू चाय", te: "నిమ్మ టీ", ta: "லெமன் டீ" }, detail: { en: "One cup" }, fits: "Wants something hot", price: 40, shops: ["chai-adda", "nowhere"] });
  assert.deepEqual(made.skipped, []);
  const product = await state(made.id);
  assert.deepEqual([product.state, product.lines.length, product.shops.join()], ["approval", 4, "chai-adda"]);
  assert.equal((await one("select count(*) n from recordings where ref=? and live=1", [made.id])).n, 0);
  assert.ok((await act({ do: "add", brand: "chai-adda", goal: "new", name: { en: "Beer", hi: "बीयर", te: "బీర్" }, fits: "x", price: 40, shops: ["chai-adda"] })).wrong.length);
});

test("a goal answers every question as a draft that nobody can hear", async () => {
  const before = (await one("select count(*) n from recordings where kind='deal' and live=1")).n;
  for (const g of GOALS) {
    const made = await act({ do: "start", brand: "ghar-jaisa", goal: g.id }), at = await desk(), c = at.campaigns.find((x) => x.id === made.id), mine = at.rules.filter((r) => r.campaign === c.id);
    assert.deepEqual([made.wrong, c.goal, c.launched, c.hours, c.money], [[], g.id, 0, g.hours, g.money]);
    assert.ok(mine.length > 0 && mine.every((r) => r.kind === g.offer.kind), g.id);
    for (const r of mine) { const p = at.products.find((x) => x.id === r.product); assert.ok(r.price >= p.lowest && r.price < p.price && (1 - r.price / p.price) * 100 <= c.most); }
    assert.deepEqual((await act({ do: "drop", brand: "ghar-jaisa", campaign: c.id })).wrong, []);
  }
  assert.equal((await one("select count(*) n from recordings where kind='deal' and live=1")).n, before, "a draft's discounts are never queued");
  assert.ok((await act({ do: "start", brand: "ghar-jaisa", goal: "nothing" })).wrong.length);
  assert.equal(planFor("festival", { day: "2027-03-01", areas: [], shops: [], products: [] }).ends, "2027-03-14", "after the festival it still ends on a later day");
});
test("a campaign is saved one answer at a time, and only by its own brand", async () => {
  const { id } = await act({ do: "start", brand: "chai-adda", goal: "today" }), at = async () => (await desk()).campaigns.find((c) => c.id === id), send = (part, brand = "chai-adda") => act({ do: "campaign", brand, campaign: { id, ...part } });
  assert.deepEqual((await send({ daily: 150 })).wrong, []);
  assert.deepEqual([(await at()).daily, (await at()).budget], [150, 500]);
  assert.deepEqual((await send({ daily: null, products: ["pakoda", "biryani"], launched: 1, spent: -5, key: "mine" })).wrong, []);
  const c = await at();
  assert.deepEqual([c.daily, c.products, c.launched, c.spent, c.key === "mine"], [null, ["pakoda"], 0, 0, false], "another brand's product, and what only the server decides, are left out");
  assert.ok((await desk()).rules.filter((r) => r.campaign === id).every((r) => r.product === "pakoda"), "a product that left took its discount with it");
  assert.ok((await send({ budget: "" })).wrong.length && (await send({ hours: ["10:00", "10:00"] })).wrong.length && (await send({ langs: ["fr"] })).wrong.length);
  assert.ok((await send({ budget: 9 }, "ghar-jaisa")).wrong.length);
  assert.deepEqual((await act({ do: "launch", brand: "chai-adda", campaign: id })).wrong, []);
  assert.equal((await at()).launched, 1);
  assert.ok((await act({ do: "drop", brand: "chai-adda", campaign: id })).wrong.length, "a launched campaign is never deleted");
});
test("an offer never passes the owner's limits, and says why", async () => {
  const { id } = await act({ do: "start", brand: "chai-adda", goal: "back" }), offer = (more) => act({ do: "offer", brand: "chai-adda", campaign: id, ...more }), rules = async (kind) => (await desk()).rules.filter((r) => r.campaign === id && r.kind === kind);
  assert.match((await offer({ kind: "rain", off: 900 })).wrong[0], /lowest price|lower than/);
  assert.equal((await rules("rain")).length, 0);
  await act({ do: "campaign", brand: "chai-adda", campaign: { id, most: 5 } });
  assert.match((await offer({ kind: "rain", percent: 15 })).wrong[0], /biggest discount/);
  await act({ do: "campaign", brand: "chai-adda", campaign: { id, most: 20, money: 0 } });
  assert.match((await offer({ kind: "rain", percent: 10 })).wrong[0], /money aside/);
  assert.ok((await offer({ kind: "gentle", percent: 10 })).wrong.length, "a mood is never a reason for a price");
  await act({ do: "price", brand: "chai-adda", product: "ginger-tea", price: 90 });
  assert.equal((await rules("regular")).find((r) => r.product === "ginger-tea").price, 81, "10% stays 10% when the price goes up");
  await offer({ kind: "regular", on: false });
  assert.equal((await rules("regular")).length, 0);
});
test("a voice direction only ever holds settings the voice supports", () => {
  assert.deepEqual(tidyTake({ pace: 9, loudness: -1, pitch: "x", tag: "<script>", extra: 1 }), { pace: 1.25, loudness: 0.4, pitch: 0 });
  const kept = direction({ say: "like sharing a very long secret ".repeat(9), pace: 0.9, loudness: 0.55, pitch: -0.08, tag: "happy" });
  assert.ok(kept.length <= 120);
  assert.equal(JSON.parse(kept).tag, "<happy>");
  assert.equal(direction(null), "");
});
test("what an owner says can only become names, details and prices to confirm", () => {
  assert.deepEqual(tidyItems([{ name: "Lemon rice", price: "60", approved: true }, { name: "lemon rice" }, { name: "Whisky", price: "90" }, { name: "चाय", price: "20" }, { name: "Coffee", price: "25 or 30" }, null]), [{ name: "Lemon rice", detail: "", price: 60 }, { name: "Coffee", detail: "", price: null }]);
});

test("sample results repeat exactly, add up, and stay apart from real ones", async () => {
  const now = Date.parse("2026-12-26T10:00:00Z"), rows = sampleCounts(now);
  assert.deepEqual(rows, sampleCounts(now));
  const { total } = tally(rows, new Set(rows.map((r) => r.product)));
  assert.ok(total.heard > total.answered && total.answered > total.suggested && total.suggested > total.yes && total.yes > total.opened && total.opened > 0);
  const sample = await results({ brand: "chai-adda", sample: true }), again = await results({ brand: "chai-adda", sample: true }), real = await results({ brand: "chai-adda", sample: false });
  assert.deepEqual(sample.total, again.total);
  assert.equal(real.total.heard, 0);
  assert.equal(sample.cost, null);
});
test("results count only this brand's products, and rare wishes stay hidden", () => {
  const { total, by } = tally([{ what: "answered", product: "", shop: "", lang: "hi", site: "news", n: 9 }, { what: "yes", product: "a", shop: "s", lang: "hi", site: "news", n: 2 }, { what: "yes", product: "b", shop: "s", lang: "hi", site: "news", n: 5 }], new Set(["a"]));
  assert.deepEqual([total.answered, total.yes, by.shop.s.yes, by.site.news.answered], [9, 2, 2, 9]);
  assert.deepEqual(unmet([{ topic: "pets", n: 4 }, { topic: "fruit", n: 5 }, { topic: "made up", n: 50 }]).map((w) => w.n), [5]);
});
