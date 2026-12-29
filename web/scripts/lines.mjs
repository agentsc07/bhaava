// Lists every new Hindi, Telugu, Tamil, Kannada and Bengali line beside the English for a fluent speaker to check. Run from web/: npm run lines
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const load = (file) => import(pathToFileURL(resolve(file)));
const { all } = await load("lib/db.js"), words = await load("lib/words.js"), ask = await load("app/ask/words.js"), market = await load("app/market/words.js"), shop = await load("app/shop/words.js");
const LANGS = ["en", "hi", "te", "ta", "kn", "bn"], rows = [];
const say = (v) => (typeof v === "function" ? (() => { try { const s = v(3, 4, "…"); return typeof s === "string" ? s : null; } catch { return null; } })() : typeof v === "string" || typeof v === "number" ? String(v) : null);
// Finds {en, hi, te, ta, kn, bn} at any depth, then walks them side by side.
function together(part, [en, hi, te, ta, kn, bn]) {
  if (en === undefined || en === null) return;
  if (typeof en === "object") { for (const key of Object.keys(en)) together(part, [en[key], hi?.[key], te?.[key], ta?.[key], kn?.[key], bn?.[key]]); return; }
  const line = [en, hi, te, ta, kn, bn].map(say);
  if (line[0] && /\p{L}/u.test(line[0]) && line[1] !== line[0]) rows.push([part, ...line]);
}
function find(part, value) {
  if (!value || typeof value !== "object") return;
  if (LANGS.slice(0, 3).every((l) => l in value)) return together(part, LANGS.map((l) => value[l]));
  for (const inner of Object.values(value)) find(part, inner);
}
find("Opening questions", words.OPENINGS); find("What the ad says around a product", words.HOUSE); find("Why this ad", [words.REASONS, words.REASON_OTHER, words.REASON_ASKED_FIRST]);
together("Distance", LANGS.map((l) => words.DISTANCE[l](600)));
for (const p of await all("select name, detail from products")) { find("Products", JSON.parse(p.name)); find("Products", JSON.parse(p.detail)); }
for (const l of await all("select product, kind, group_concat(lang || char(31) || text, char(30)) t from lines group by product, kind order by product, kind desc")) find("Product lines", Object.fromEntries(l.t.split("\u001e").map((x) => x.split("\u001f"))));
find("Buttons in the ad", [ask.SIGN, ask.TAPS, ask.UI]);
for (const v of Object.values(market)) find("The food app page", v);
for (const v of Object.values(shop)) find("The shopkeeper's page", v);
// Lines with a blank are shown with an example in it.
const { SLOTS } = await load("app/scene/pieces.js"), { WORDS } = await load("app/join/words.js"), SAMPLE = { step: ["2", "7", "…"], late: ["2:00"], count: [3], left: [40], ready: [12, 45] };
const filled = (v, key) => (typeof v === "function" ? v(...(SAMPLE[key] ?? ["Chai Adda"])) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, inner]) => [k, filled(inner, k)])) : v);
find("Pieces of a stall", SLOTS); find("Joining a brand", filled(WORDS));

const safe = (s) => (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
let n = 0, last = "";
const body = rows.map(([part, en, hi, te, ta, kn, bn]) => { n += 1; const head = part === last ? "" : `<tr><th colspan="7">${safe((last = part))}</th></tr>`; return `${head}<tr><td>${n}</td><td>${safe(en)}</td><td lang="hi">${safe(hi)}</td><td lang="te">${safe(te)}</td><td lang="ta">${safe(ta)}</td><td lang="kn">${safe(kn)}</td><td lang="bn">${safe(bn)}</td></tr>`; }).join("\n");
mkdirSync("../out", { recursive: true });
writeFileSync("../out/new-lines-to-check.html", `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bhaava: new lines to check</title><style>body{font:18px/1.6 system-ui;margin:24px auto;max-width:1700px;padding:0 16px;color:#17151c}table{border-collapse:collapse;width:100%}td,th{padding:10px;border-top:1px solid #ccc;text-align:left;vertical-align:top}th{font-size:24px;padding-top:36px}td:first-child{color:#666}td{width:16%}td:first-child{width:4%}</style><h1>New lines to check</h1><p>Does each Hindi, Telugu, Tamil, Kannada or Bengali line sound like something a friendly shopkeeper would really say? Reply with the number and a better version, such as “HI 12”, “TE 40” or “TA 7”. {price} and {shop} are filled in by the app.</p><table>${body}</table></html>`);
console.log(`${n} lines written to out/new-lines-to-check.html`, "missing a language:", rows.filter((r) => !r[2] || !r[3]).length);
