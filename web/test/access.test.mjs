import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.ANDAAZ_DATA = mkdtempSync(join(tmpdir(), "andaaz-"));
process.env.SARVAM_API_KEY ??= "test";
delete process.env.DATABASE_URL;
const { consoleDoor, consolePass, door, pass } = await import("../app/access.js");
const { ancestors, holds, hostOf, launchOf, mayOpen, onList, pass: note, saveSites, shopIn, sites, webPass } = await import("../lib/places.js");
const { one } = await import("../lib/db.js");

const at = (path, headers = {}) => new Request(`https://bhaava.example${path}`, { headers });
const within = (env, job) => {
  const names = ["OPEN_SITE", "SITE_PASSWORD", "CONSOLE_PASSWORD", "VERCEL"], before = names.map((n) => process.env[n]);
  for (const n of names) if (env[n] === undefined) delete process.env[n]; else process.env[n] = env[n];
  try { job(); } finally { names.forEach((n, i) => { if (before[i] === undefined) delete process.env[n]; else process.env[n] = before[i]; }); }
};
const AD = ["/", "/demo", "/ask", "/wall", "/market", "/join", "/s/abc", "/s/abc/opengraph-image", "/poster", "/ad.js", "/api/start", "/api/ask", "/api/say", "/api/clip/abc", "/api/count", "/api/listing", "/api/order", "/api/sites"];

test("OPEN_SITE lets everyone into the ad without a cookie, and nothing else", () => within({ OPEN_SITE: "1", VERCEL: "1", CONSOLE_PASSWORD: "c" }, () => {
  for (const path of AD) assert.equal(door(at(path)), "open", path);
  for (const path of ["/private", "/ad", "/api/unknown", "/clips/en/a.mp3", "/askew", "/shopping", "/api/console-x", "/demos", "//ask"]) assert.equal(door(at(path)), "unset", path);
}));
test("with OPEN_SITE and a site password, the other pages ask for it", () => within({ OPEN_SITE: "1", SITE_PASSWORD: "p" }, () => {
  assert.equal(door(at("/ask")), "open");
  assert.equal(door(at("/private")), "locked");
  assert.equal(door(at("/private", { cookie: `andaaz=${pass()}` })), "open");
}));
test("OPEN_SITE never opens the console", () => {
  within({ OPEN_SITE: "1" }, () => assert.equal(consoleDoor(at("/console")), "unset", "no password set, on any host"));
  within({ OPEN_SITE: "1", CONSOLE_PASSWORD: "c" }, () => {
    assert.equal(consoleDoor(at("/console")), "locked");
    assert.equal(consoleDoor(at("/api/console/results", { cookie: `andaaz=${"x".repeat(43)}` })), "locked");
    assert.equal(consoleDoor(at("/console", { cookie: `andaaz_console=${consolePass()}` })), "open");
  });
});
test("without OPEN_SITE nothing changes", () => {
  for (const OPEN_SITE of [undefined, "", "0", "true"]) {
    within({ OPEN_SITE, SITE_PASSWORD: "p" }, () => { for (const path of AD) assert.equal(door(at(path)), "locked", path); });
    within({ OPEN_SITE, VERCEL: "1" }, () => assert.equal(door(at("/ask")), "unset"));
    within({ OPEN_SITE }, () => { assert.equal(door(at("/ask")), "open"); assert.equal(consoleDoor(at("/console")), "open"); });
  }
});

test("only a real website name goes on the list", async () => {
  assert.deepEqual(await sites(), ["agentsc07.github.io", "localhost"]);
  assert.deepEqual(["https://Shop.Example.com/a?b", " news.example ", "localhost:3000", "x", "", "a b.com", "*", "*.example.com", "javascript:alert(1)", "a.com; script-src *", "10.0.0.1"].map(hostOf), ["shop.example.com", "news.example", "localhost", null, null, null, null, null, null, null, null]);
  assert.equal((await saveSites(["example.com", "'none'; x"])).wrong.length, 1);
  assert.deepEqual((await saveSites(["example.com", "https://example.com/", "localhost"])).sites, ["example.com", "localhost"]);
  assert.equal(ancestors(await sites()), "frame-ancestors 'self' https://example.com http://localhost:* https://localhost:*");
  assert.equal(ancestors([]), "frame-ancestors 'self'");
});
test("an ad on a website needs that website on the list", async () => {
  const list = ["example.com", "localhost"];
  assert.deepEqual(["https://example.com/page", "http://localhost:3460/", "http://example.com/", "https://evil.com/?example.com", "https://example.com.evil.com/", null].map((from) => onList(from, list)), [true, true, false, false, false, false]);
  const from = (referer, how = "cross-site") => mayOpen(at("/ask?site=web", { "sec-fetch-site": how, ...(referer && { referer }) }));
  assert.deepEqual([await from("https://example.com/"), await from("https://evil.com/"), await from(null), await from(null, "none"), await from("https://bhaava.example/console", "same-origin")], [true, false, false, true, true]);
  assert.ok(holds(note()));
  assert.ok(!holds("made up") && !holds(null));
  assert.ok(webPass(at("/api/start?site=web", { referer: `https://bhaava.example/ask?site=web&pass=${note()}` })));
  assert.ok(!webPass(at("/api/start?site=web", { referer: "https://bhaava.example/ask?site=web" })) && !webPass(at("/api/start?site=web")));
});
test("a launch and its poster show only what belongs together", async () => {
  const { key } = await one("select key from campaigns limit 1"), launch = await launchOf(key);
  assert.ok(launch.brandName && launch.shops.length);
  assert.equal(await launchOf("nope"), null);
  assert.equal((await shopIn(launch, launch.shops[0])).id, launch.shops[0]);
  assert.equal(await shopIn(launch, "nowhere"), null);
});
