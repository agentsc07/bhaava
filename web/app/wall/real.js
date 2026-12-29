import { metres } from "../../lib/metres";
import { lineReader } from "../ad/parts";
import { SITE_AREA } from "../ask/words";

const SAME_M = 100;
const hour = () => new Date().getHours();
export const ready = (site) => fetch(`/api/start?${new URLSearchParams({ site, slot: hour() >= 20 || hour() < 5 ? "night" : "day" })}`).then((r) => (r.ok ? r.json() : null), () => null).then((set) => (set && !set.paused && set.areas.some((a) => a.id === SITE_AREA[site]) ? set : null));

// Shops from nearest to farthest, as the live ad sends them. Those about as near as each other are tied.
function order(set, area) {
  const groups = [], here = set.areas.find((a) => a.id === area);
  for (const one of set.shops.filter((s) => s.area === area).map((s) => ({ id: s.id, m: typeof s.lat === "number" ? metres(here, s) : Infinity })).sort((a, b) => a.m - b.m || 0)) {
    const last = groups.at(-1);
    if (last && one.m - last.m < SAME_M) last.ids.push(one.id); else groups.push({ m: one.m, ids: [one.id] });
  }
  return groups.map((g) => g.ids);
}

// One typed reply, sent the way the live ad sends it. The language is not told: it is worked out from the words.
// `live` is the line written for this reply, which arrives a moment later, or null.
export async function answer(set, site, text) {
  fetch("/api/count", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ what: "heard", site, lang: "en" }), keepalive: true }).catch(() => {}); // this phone’s ad was heard too
  const body = new FormData(), area = SITE_AREA[site];
  for (const [key, value] of Object.entries({ step: "feeling", lang: "en", area, site, order: JSON.stringify(order(set, area)), how: "1", text })) body.set(key, value);
  const next = lineReader(await fetch("/api/ask", { method: "POST", body, signal: AbortSignal.timeout(7000) }));
  return { ...(await next()), live: next().then((line) => line.live ?? null, () => null) };
}
