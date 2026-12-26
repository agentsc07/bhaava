import { createHmac, timingSafeEqual } from "node:crypto";

// One shared password, SITE_PASSWORD, opens the whole site. The cookie holds a signature, never the password.
export const COOKIE = "andaaz";
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const sign = (text) => createHmac("sha256", "andaaz visitor").update(text).digest();
export const pass = () => sign(process.env.SITE_PASSWORD).toString("base64url");
export const opens = (password) => Boolean(process.env.SITE_PASSWORD) && same(sign(password), sign(process.env.SITE_PASSWORD));

// "open", "locked", or "unset": a hosted copy without a password stays shut, so a forgotten setting never exposes the key's credits.
export function door(request) {
  if (!process.env.SITE_PASSWORD) return process.env.VERCEL ? "unset" : "open";
  const given = (request.headers.get("cookie") ?? "").split(/; */).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? "";
  return same(Buffer.from(given), Buffer.from(pass())) ? "open" : "locked";
}
