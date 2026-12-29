import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "andaaz-"));
delete process.env.DATABASE_URL;
const { asked, check, confirm, decideChange, heardNumbers, named, plainAnswer, shopView, tapped, timeHeard, today, undo } = await import("../lib/spoken.js");
const { all, one, run } = await import("../lib/db.js");
const { apply, inviteFor, neighbourLink, newInvite } = await import("../lib/join.js");
const { place } = await import("../lib/orders.js");
const at = async (shop, time = "17:00") => { const view = await shopView(shop); return { ...view, now: { ...view.now, time } }; };
const heard = (text) => [...heardNumbers(text)];

test("numbers are heard in digits and in words, in every language", () => {
  for (const [text, n] of [["₹1,000 a day", 1000], ["fifty five rupees", 55], ["one hundred and fifty", 150], ["पचपन रुपये", 55], ["डेढ़ सौ", 150], ["साढ़े तीन सौ", 350], ["యాభై ఐదు రూపాయలకి", 55], ["నూట యాభై", 150], ["ఇరవైఐదు శాతం", 25], ["நூத்தி இருபத்தஞ்சு", 125], ["pachpan rupaye", 55]]) assert.ok(heard(text).includes(n), `${text}: ${heard(text)}`);
  assert.deepEqual(heard("make it cheaper"), []);
  assert.ok(!heard("fifty five").includes(50));
});
test("a time counts only if its hour was said", () => {
  assert.ok(timeHeard("20:00", "till 8")); assert.ok(timeHeard("20:30", "साढ़े आठ बजे तक")); assert.ok(timeHeard("21:00", "తొమ్మిది వరకు"));
  assert.ok(!timeHeard("21:00", "till 8")); assert.ok(!timeHeard("20:30", "till 8")); assert.ok(!timeHeard("20:00", "tonight"));
});
test("only a plain yes is a yes", () => {
  for (const yes of ["Yes.", "ok do it", "हाँ कर दो", "సరే", "అవును, చేయండి", "சரி"]) assert.equal(plainAnswer(yes), "yes", yes);
  for (const no of ["No", "नहीं", "వద్దు", "வேண்டாம்"]) assert.equal(plainAnswer(no), "no", no);
  for (const other of ["", "yes but 60", "no make it 60", "yesterday", "pakoda"]) assert.equal(plainAnswer(other), null, other);
});
test("a product counts only if it was named", () => {
  assert.ok(named({ en: "Onion pakoda plate", hi: "प्याज़ पकौड़ा प्लेट" }, "आज पकौड़े बहुत बन गए")); assert.ok(named({ en: "Veg biryani" }, "no biriyani today"));
  assert.equal(named({ en: "Onion pakoda plate" }, "too many samosas on the plate"), 0);
});
test("whatever the model answers, nothing unsaid gets through", async () => {
  const view = await at("chai-adda"), ask = (got, said) => check(view, got, said).ask;
  assert.equal(ask({ change: "offer", product: "pakoda", price: 10, until: "20:00" }, "too many samosas, 10 rupees till 8"), "which");
  assert.equal(ask({ change: "offer", product: "pakoda", price: 55, until: "20:00" }, "make pakoda cheaper till 8"), "price");
  assert.equal(ask({ change: "offer", product: "pakoda", price: 55, until: "20:00" }, "pakoda 55 rupees"), "until");
  assert.equal(ask({ change: "limit", amount: 500 }, "do not spend much"), "amount");
  assert.equal(ask({ change: "drop table shops", product: "pakoda" }, "pakoda"), "unclear");
  assert.equal(ask({}, "hello"), "unclear");
  assert.equal(ask({ change: "sold_out", product: "meals" }, "no meals today"), "which", "another shop’s product");
  const { change } = check(view, { change: "offer", product: "pakoda", price: 55, until: "08:00" }, "pakoda 55 till 8");
  assert.deepEqual([change.kind, change.starts, change.ends, change.day, change.items[0].price], ["hours", "17:00", "20:00", view.now.day, 55], "the next 8 there is");
});
test("a price past the owner’s limits is explained, with the nearest one allowed", async () => {
  const own = check(await at("chai-adda"), { change: "offer", product: "pakoda", price: 10, until: "20:00" }, "pakoda 10 till 8");
  assert.deepEqual([own.no, own.best, own.instead.items[0].price, own.change], ["low", 52, 52, undefined]);
  const free = check(await at("chai-adda"), { change: "offer", product: "all", percent: 100, until: "20:00" }, "everything free till 8");
  assert.deepEqual([free.no, free.best], ["big", 25]);
  const theirs = check(await at("lakshmi"), { change: "offer", product: "namkeen", price: 30, until: "21:00" }, "namkeen 30 till 9");
  assert.deepEqual([theirs.brand, theirs.instead.items[0].price], ["ghar-jaisa", 45]);
});
test("changes are done, undone, and kept to one shop", async () => {
  await tapped("amma-mess", { change: "sold_out", product: "meals" }, "en");
  assert.equal((await one("select available from stock where shop='amma-mess' and product='meals'")).available, 0);
  await tapped("amma-mess", { change: "closed", day: "tomorrow" }, "en");
  assert.equal((await undo("amma-mess", "en")).step, "done"); assert.equal((await one("select closed from shops where id='amma-mess'")).closed, "");
  await undo("amma-mess", "en"); assert.equal((await one("select available from stock where shop='amma-mess' and product='meals'")).available, 1);
  assert.equal((await undo("amma-mess", "en")).step, "kept");
  assert.equal((await tapped("amma-mess", { change: "block", shop: "chai-adda" }, "en")).step, "again", "not a neighbour");
});
test("a brand is asked about what is past its limits, and only that brand decides", async () => {
  const got = await tapped("lakshmi", { change: "offer", product: "namkeen", price: 30, why: "rain" }, "en");
  assert.equal(got.step, "confirm"); assert.equal((await confirm("amma-mess", got.token, "en")).step, "again", "a change belongs to one shop");
  await confirm("lakshmi", got.token, "en");
  assert.equal((await all("select 1 from rules where shop='lakshmi'")).length, 0);
  const [request] = await asked("ghar-jaisa");
  assert.deepEqual([request.price, request.least, request.shop.id], [30, 45, "lakshmi"]); assert.equal((await asked("chai-adda")).length, 0);
  assert.ok((await decideChange("chai-adda", request.id, true)).wrong.length);
  assert.deepEqual((await decideChange("ghar-jaisa", request.id, true)).wrong, []);
  assert.deepEqual((await all("select price, on_ from rules where shop='lakshmi'")).map((r) => [r.price, r.on_]), [[30, 2]]);
  await undo("lakshmi", "en"); assert.equal((await all("select 1 from rules where shop='lakshmi'")).length, 0);
});
test("a wish is shown from five people, not four", async () => {
  const { day } = (await at("lakshmi")).now;
  await run("insert into wants values(?, 'icecream', 'secunderabad', 4)", [day]); assert.equal((await today("lakshmi", "en")).wants.length, 0);
  await run("update wants set n=5"); assert.deepEqual((await today("lakshmi", "en")).wants.map((w) => [w.topic, w.n]), [["icecream", 5]]);
});
test("a shop’s own link brings a neighbour, beside the brand’s link", async () => {
  const theirs = await newInvite("ghar-jaisa"), mine = neighbourLink("lakshmi").split("invite=")[1], invite = await inviteFor(mine);
  assert.deepEqual([invite.brand.id, invite.by.id], ["ghar-jaisa", "lakshmi"]); assert.ok(await inviteFor(theirs)); assert.equal(await inviteFor(mine.replace("lakshmi", "gulab")), null);
  const { key } = await apply(invite, { names: { en: "Ravi Corner", hi: "रवि कॉर्नर", te: "రవి కార్నర్" }, area: "secunderabad", allNight: true, keeper: "man", products: ["namkeen"], lang: "te" }), shop = await one("select id, brought_by from shops where key=?", [key]);
  assert.equal(shop.brought_by, "lakshmi");
  await place({ shop: shop.id, product: "namkeen", price: 60, lang: "te" });
  assert.deepEqual((await all("select free from shops where id in (?, 'lakshmi')", [shop.id])).map((s) => s.free), [5, 5]);
});
