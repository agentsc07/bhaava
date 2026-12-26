import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "andaaz-"));
delete process.env.DATABASE_URL;
const { act, desk } = await import("../app/api/console/desk.js");
const { apply, inviteFor, nameProblem, newInvite, oneScript, stateFor } = await import("../lib/join.js");
const { candidates, isOpen } = await import("../lib/catalogue.js");
const { FEELING } = await import("../lib/understand.js");
const { goBack, shopFor } = await import("../lib/voices.js");
const { all, one, run } = await import("../lib/db.js");
const { BUILD, PRESETS, SLOTS, piecesOf } = await import("../app/scene/pieces.js");
const good = { pieces: PRESETS.juice, names: { en: "Ravi Juice Corner", hi: "रवि जूस कॉर्नर", te: "రవి జ్యూస్ కార్నర్" }, area: "madhapur", open: "18:00", close: "02:00", keeper: "man", products: ["ginger-tea"], lang: "te" };
const code = async (job) => { try { await job(); return null; } catch (error) { return error.fields ?? error.code; } };

test("a shop may close after midnight, or never", () => {
  const late = { open: "18:00", close: "02:00" }, always = { open: "00:00", close: "24:00" };
  assert.deepEqual(["17:59", "18:00", "23:59", "00:00", "01:59", "02:00"].map((t) => isOpen(late, t)), [false, true, true, true, true, false]);
  assert.ok(["00:00", "03:30", "23:59"].every((t) => isOpen(always, t)));
});
test("some shop in each area is open at every hour", async () => {
  const shops = await all("select area, open, close from shops");
  for (const area of ["madhapur", "indiranagar"]) for (let h = 0; h < 24; h += 1) assert.ok(shops.some((s) => s.area === area && isOpen(s, `${String(h).padStart(2, "0")}:30`)), `${area} ${h}`);
});
test("a trace of loss is enough to suggest nothing", () => {
  assert.ok(FEELING.heavy({ grief: 0.08, danger: 0.03 }));
  assert.ok(!FEELING.heavy({ grief: 0.03, danger: 0.02 }));
});
test("a stall can only ever be made of pieces we drew", () => {
  for (const look of Object.values(PRESETS)) assert.deepEqual(piecesOf(look), look);
  assert.deepEqual(piecesOf({ ...PRESETS.fruit, roof: "<script>", extra: "x" }), { ...PRESETS.fruit, roof: "stripes" });
  assert.deepEqual(piecesOf({ colours: "constructor" }), PRESETS.tea);
  for (const slot of BUILD) for (const p of Object.values(SLOTS[slot].pieces)) assert.ok(p.when && p.name.en && p.name.hi && p.name.te);
});
test("a shop that joins stays silent until the brand approves it and every line has passed", async () => {
  const old = await newInvite("chai-adda"), key = await newInvite("chai-adda");
  assert.equal(await inviteFor(old), null, "a new link ends the old one");
  const invite = await inviteFor(key);
  assert.ok(invite.products.every((p) => p.id !== "biryani"), "only the brand’s own products");
  assert.deepEqual(await code(() => apply(invite, { ...good, area: "mars", open: "99:00", products: ["biryani"], keeper: "constructor", place: { lat: 1, lng: 1 } })), ["area", "hours", "products", "keeper"]);
  assert.deepEqual(await code(() => apply(invite, { ...good, place: { lat: 12.9, lng: 77.6 } })), ["place"]);
  const made = await apply(invite, { ...good, price: 1, products: ["ginger-tea", "biryani"], state: "live", off: 0 });
  const shop = (await desk()).shops.find((s) => s.brand === "chai-adda");
  assert.deepEqual([shop.state, shop.off, shop.look], ["waiting", 1, PRESETS.juice]);
  assert.ok(!JSON.stringify(await desk()).includes(made.key));
  assert.equal((await one("select price from products where id='ginger-tea'")).price, 49);
  assert.deepEqual((await all("select product from stock where shop=?", [shop.id])).map((r) => r.product), ["ginger-tea"]);

  await goBack(await shopFor(made.key));
  assert.equal((await one("select off from shops where id=?", [shop.id])).off, 1, "a shopkeeper cannot approve themselves");
  assert.ok((await act({ do: "shop", brand: "ghar-jaisa", shop: shop.id, yes: true })).wrong.length);
  assert.ok((await act({ do: "stock", brand: "ghar-jaisa", product: "biryani", shop: shop.id, on: true })).wrong.length);

  assert.deepEqual((await act({ do: "shop", brand: "chai-adda", shop: shop.id, yes: true })).joined, ["Winter evenings"]);
  assert.equal((await stateFor(made.key)).state, "recording");
  await run("update shops set open='00:00', close='24:00' where id=?", [shop.id]);
  const list = async () => (await candidates({ area: "madhapur", site: "music", now: Date.parse("2026-12-26T12:00:00Z") })).list.filter((c) => c.shop.id === shop.id).length;
  await run("update recordings set status='ready' where shop=? and kind in ('ask', 'offer')", [shop.id]);
  assert.equal(await list(), 0, "small talk still being recorded");
  await run("update recordings set status='ready' where shop=?", [shop.id]);
  assert.equal(await list(), 1);
  assert.equal((await stateFor(made.key)).state, "live");
  await act({ do: "shop", brand: "chai-adda", shop: shop.id, yes: false });
  assert.equal(await list(), 0);
  assert.equal((await stateFor(made.key)).state, "refused");
});
test("a name with stray letters from the other script is put right", () => {
  assert.equal(oneScript("రాజు టీ कॉर्नर", "te"), "రాజు టీ కార్నర్");
  assert.equal(oneScript("राजु టీ", "hi"), "राजु टी");
});
test("a shop’s name must be its own, in the right letters", async () => {
  const wrong = async (...a) => assert.ok(await nameProblem(...a), a[0]), fine = async (...a) => assert.ok(!(await nameProblem(...a)), a[0]);
  await wrong("Chai Adda", "en"); await wrong("chai  adda!", null); await wrong("Lakshmi Stores", "en"); await wrong("Beer Corner", "en"); await wrong("Ravi 99", "en"); await wrong("Ravi", "hi"); await wrong("", "en");
  await fine("Gandhi Tiffins", "en"); await fine("रवि जूस", "hi"); await fine("శ్రీ వెంకటేశ్వర బేకరీ", "te"); await fine("M.R. & Sons", "en");
});
