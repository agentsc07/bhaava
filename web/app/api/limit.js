import { createHash } from "node:crypto";

// Caps are kept in memory, so they hold per running server and reset when it restarts.
const WINDOW_MS = 10 * 60_000;
const PER_VISITOR = Number(process.env.ANDAAZ_VISITOR_CAP) || 60; // in ten minutes; a shared office or campus network counts as one
const PER_DAY = Number(process.env.ANDAAZ_DAILY_CAP) || 2000;

export function limiter(perVisitor, perDay) {
  const visitors = new Map();
  let day = "", today = 0;
  return function allowed(request, now = Date.now()) {
    const date = new Date(now).toISOString().slice(0, 10);
    if (date !== day) { day = date; today = 0; }
    if (visitors.size > 5000) for (const [id, seen] of visitors) if (now - seen.from > WINDOW_MS) visitors.delete(id);
    const address = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
    const id = createHash("sha256").update(address).digest("base64url");
    let seen = visitors.get(id);
    if (!seen || now - seen.from > WINDOW_MS) visitors.set(id, (seen = { from: now, count: 0 }));
    if (seen.count >= perVisitor || today >= perDay) return false;
    seen.count += 1; today += 1;
    return true;
  };
}
export const allowed = limiter(PER_VISITOR, PER_DAY);
