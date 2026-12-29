import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "andaaz-"));
process.env.SARVAM_API_KEY = "test";
delete process.env.DATABASE_URL;
const { all, asVisitor, run } = await import("../lib/db.js");
const { CALLS, sampleInvite, visit } = await import("../lib/visit.js");
const { shopView } = await import("../lib/spoken.js");
const { newInvite, invites } = await import("../lib/join.js");
const { readdirSync } = await import("node:fs");

// Sarvam is never called here: every try fails at the network, which must not write anything either.
globalThis.fetch = async () => { throw new Error("no network in tests"); };
console.error = () => {};
await shopView("lakshmi"); // fills the new database
const at = (method, path, body) => visit(new Request(`http://x/api/try/${path}`, { method, ...(body !== undefined && { body: JSON.stringify(body), headers: { "content-type": "application/json", "content-length": "9" } }) }), path.split("?")[0].split("/"));
const tables = (await all("select name from sqlite_master where type='table' and name not like 'sqlite_%'")).map((r) => r.name).filter((n) => !["caps", "costs"].includes(n));
const everything = async () => JSON.stringify(await Promise.all(tables.map((t) => all(`select * from ${t}`))));

test("a visitor's calls never change the database, whichever they make", async () => {
  const before = await everything(), change = (c, tab) => at("POST", "shop/change", { change: c, lang: "en", tab });
  for (const name of Object.keys(CALLS)) { const [method, path] = name.split(" "); await at(method, CALLS[name].one ? `${path}/abc` : path, method === "POST" ? { said: "tired", campaign: "easy-dinners", name: "Test", text: "closed tomorrow", tab: "" } : undefined); }
  for (const c of [{ change: "sold_out", product: "khichdi" }, { change: "unpush" }, { change: "push", product: "namkeen" }, { change: "closed", day: "today" }, { change: "daily", amount: 100 }, { change: "languages", languages: ["te"] }, { change: "offer", product: "dal-makhani", price: 79, why: "hours", until: "23:59" }]) {
    const first = await (await change(c)).json();
    if (first.token) await at("POST", "shop/change", { token: first.token, lang: "en", tab: first.tab });
  }
  assert.equal(await everything(), before);
});
test("a change shows for the visitor who made it, and for nobody else", async () => {
  const asked = await (await at("POST", "shop/change", { change: { change: "sold_out", product: "khichdi" }, lang: "en" })).json(), done = asked.token ? await (await at("POST", "shop/change", { token: asked.token, lang: "en", tab: asked.tab })).json() : asked;
  assert.equal(done.step, "done");
  const here = async (state) => (await (await at("POST", "shop/board", { lang: "en", tab: state })).json()).items.find((p) => p.id === "khichdi").here;
  assert.equal(await here(done.tab), false); assert.equal(await here(""), true); assert.equal(await here("made.up"), true);
  const back = await (await at("POST", "shop/undo", { lang: "en", tab: done.tab })).json();
  assert.equal(await here(back.tab), true);
});
test("everything that is not on the list is refused", async () => {
  const names = (dir) => readdirSync(new URL(`../app/api/${dir}`, import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${dir}/${d.name}`);
  const paths = [...["console", "shop", "join"].flatMap((d) => [d, ...names(d)]), "sites", "constructor", "shop/today/x", "console/clip"];
  let refused = 0;
  for (const path of paths) for (const method of ["GET", "POST", "PUT", "DELETE"]) if (!CALLS[`${method} ${path}`] || CALLS[`${method} ${path}`].one) { const reply = await at(method, path, method === "GET" ? undefined : {}); assert.equal(reply.status, 403, `${method} ${path}`); refused += 1; }
  assert.ok(refused > 60);
});
test("the database itself turns a visitor's write down", async () => {
  await assert.rejects(asVisitor(null, () => run("update shops set off=1")), (e) => e.code === "sample");
  await assert.rejects(asVisitor(null, () => run("with x as (select 1) delete from orders")), (e) => e.code === "sample");
});
test("what the sample console loads holds no private key and no later business", async () => {
  await newInvite("chai-adda");
  await run("insert into brands(id, name, tone, never, must) values('added', 'Added Later', '', '[]', '[]')");
  await run("insert or replace into settings(key, value) values('sites', '[\"private-site.example\"]')");
  const said = (await Promise.all([at("GET", "console"), at("GET", "console/results?brand=chai-adda")].map(async (r) => (await r).text()))).join("") + JSON.stringify(await sampleInvite());
  assert.ok(said.length > 5000);
  for (const { key } of await all("select key from shops where key != ''")) assert.ok(!said.includes(key));
  for (const link of Object.values(await invites())) assert.ok(!said.includes(link.split("=")[1]));
  for (const word of ["private-site.example", "Added Later", '"added"', "invite="]) assert.ok(!said.includes(word), word);
  assert.equal((await at("GET", "console/results?brand=added")).status, 404);
});
