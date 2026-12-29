import { createHmac, timingSafeEqual } from "node:crypto";

// One shared password, SITE_PASSWORD, opens the whole site. The cookie holds a signature, never the password.
export const COOKIE = "andaaz";
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const sign = (text) => createHmac("sha256", "andaaz visitor").update(text).digest();
export const pass = () => sign(process.env.SITE_PASSWORD).toString("base64url");
export const opens = (password) => Boolean(process.env.SITE_PASSWORD) && same(sign(password), sign(process.env.SITE_PASSWORD));

// OPEN_SITE=1 lets everyone in to these pages and the calls an ad makes, with no cookie: a browser gives an ad inside someone else's page none.
// The console and a shopkeeper's page are on the list because they check their own password and their own key.
const EVERYONE = ["/demo", "/try", "/ask", "/wall", "/market", "/join", "/s", "/poster", "/ad.js", "/enter", "/_next", "/console", "/shop",
  ...["start", "hello", "try", "ask", "say", "clip", "count", "listing", "meaning", "order", "offer", "sites", "wall", "join", "shop", "console", "enter"].map((name) => `/api/${name}`)];
export const openSite = () => process.env.OPEN_SITE === "1";
export const forEveryone = (path) => openSite() && (path === "/" || EVERYONE.some((start) => path === start || path.startsWith(`${start}/`)));

// "open", "locked", or "unset": a hosted copy without a password stays shut, so a forgotten setting never exposes the key's credits.
export function door(request) {
  if (forEveryone(new URL(request.url).pathname)) return "open";
  if (!process.env.SITE_PASSWORD) return process.env.VERCEL ? "unset" : "open";
  const given = (request.headers.get("cookie") ?? "").split(/; */).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  return same(Buffer.from(given), Buffer.from(pass())) ? "open" : "locked";
}

// The console has its own password on top of the site's.
export const CONSOLE_COOKIE = "andaaz_console";
const consoleSign = (text) => createHmac("sha256", "andaaz console").update(text).digest();
export const consolePass = () => consoleSign(process.env.CONSOLE_PASSWORD).toString("base64url");
export const opensConsole = (password) => Boolean(process.env.CONSOLE_PASSWORD) && same(consoleSign(password), consoleSign(process.env.CONSOLE_PASSWORD));
export function consoleDoor(request) {
  if (!process.env.CONSOLE_PASSWORD) return process.env.VERCEL || openSite() ? "unset" : "open";
  const given = (request.headers.get("cookie") ?? "").split(/; */).find((c) => c.startsWith(`${CONSOLE_COOKIE}=`))?.slice(CONSOLE_COOKIE.length + 1) ?? "";
  return same(Buffer.from(given), Buffer.from(consolePass())) ? "open" : "locked";
}
