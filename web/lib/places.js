import { seal, unseal } from "../app/api/sarvam.js";
import { one, setting } from "./db.js";

// Which websites may run the ad, and the proof that an ad was opened from one of them.
const FIRST = ["agentsc07.github.io", "localhost"], MOST = 200, KEEP_MS = 5000, PASS_MS = 12 * 3_600_000;
let kept = null, until = 0;
export async function sites() {
  if (kept && Date.now() < until) return kept;
  const saved = await setting("sites");
  kept = saved === undefined ? FIRST : JSON.parse(saved); until = Date.now() + KEEP_MS;
  return kept;
}
// Takes whatever someone pastes, a whole address too, and keeps only the name of the website.
export function hostOf(text) {
  const said = String(text ?? "").trim();
  try { const host = new URL(/^[a-z]+:\/\//i.test(said) ? said : `https://${said}`).hostname.toLowerCase(); return host === "localhost" || /^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(host) ? host : null; } catch { return null; }
}
export async function saveSites(list) {
  const said = (Array.isArray(list) ? list : []).slice(0, MOST), next = [...new Set(said.map(hostOf).filter(Boolean))], odd = said.filter((s) => !hostOf(s));
  if (odd.length) return { sites: await sites(), wrong: [`“${String(odd[0]).slice(0, 60)}” is not a website name. Try example.com.`] };
  await setting("sites", JSON.stringify(next));
  kept = next; until = Date.now() + KEEP_MS;
  return { sites: next, wrong: [] };
}
// A listed website counts only over https, because no browser lends a microphone to anything less. This computer is the exception.
export function onList(address, list) {
  try { const { protocol, hostname } = new URL(address); return list.includes(hostname) && (protocol === "https:" || hostname === "localhost"); } catch { return false; }
}
export const ancestors = (list) => `frame-ancestors 'self' ${list.flatMap((h) => (h === "localhost" ? ["http://localhost:*", "https://localhost:*"] : [`https://${h}`])).join(" ")}`.trim();

// The ad's own calls come from our page, so they never say which website is around it. The page is given this note when it is
// opened from an allowed place, and the browser sends the page's address, note included, with every call.
export const pass = () => seal({ use: "web" }, PASS_MS);
export const holds = (note) => { try { return unseal(note).use === "web"; } catch { return false; } };
export function webPass(request) { try { return holds(new URL(request.headers.get("referer")).searchParams.get("pass")); } catch { return false; } }
export const fromWeb = (request) => { try { return new URL(request.headers.get("referer")).searchParams.get("site") === "web"; } catch { return false; } };
// Opened by hand, from our own pages, or from a website on the list.
export async function mayOpen(request) {
  return ["none", "same-origin"].includes(request.headers.get("sec-fetch-site")) || onList(request.headers.get("referer"), await sites());
}

// One launch, by the key in its links. Only what a visitor may see.
export async function launchOf(key) {
  const row = key && (await one("select c.id, c.key, c.name, c.brand, c.shops, c.style, c.launched, c.paused, b.name brandName from campaigns c join brands b on b.id = c.brand where c.key=?", [String(key).slice(0, 40)]));
  return row ? { ...row, shops: JSON.parse(row.shops) } : null;
}
export async function shopIn(launch, id) {
  const row = id && launch.shops.includes(id) && (await one("select id, name, look, keeper, street, lang, brand from shops where id=? and state='live' and off=0", [String(id)]));
  return row ? { ...row, name: JSON.parse(row.name), look: row.look.startsWith("{") ? JSON.parse(row.look) : row.look } : null;
}
// The address this site was opened at, for links that leave it.
export const originOf = (headers) => { const host = headers.get("x-forwarded-host") ?? headers.get("host"); return `${(headers.get("x-forwarded-proto") ?? (/^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https")).split(",")[0]}://${host}`; };
