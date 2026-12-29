import { fromBulk } from "../../../lib/bulk.js";
import { candidates, clipIn } from "../../../lib/catalogue.js";
import { LANGS, snapshot } from "../../../lib/recorder.js";
import { face } from "../../../lib/face.js";
import { SAMPLE, STREET, onStreet, spotOf } from "../../../lib/street.js";
import { dressFor } from "../../../lib/style.js";
import { paused } from "../../../lib/meter.js";
import { weatherAt } from "../../../lib/weather.js";
import { OPENINGS } from "../../../lib/words.js";
import { door } from "../../access";
import { streetOf } from "../../scene/worlds.js";

// What the ad needs before it can ask: areas with an open shop, where those shops are (so the browser can work out distances itself), the weather there, and the recorded opening.
// An area where nothing could be suggested right now is left out, and with no area left there is no ad. `c` is one launch's own link, `shop` the shop whose poster was scanned.
export async function GET(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  const q = new URL(request.url).searchParams, kind = OPENINGS[q.get("site")] ? q.get("site") : "video", site = OPENINGS[q.get("site")] ? q.get("site") : null, slot = q.get("slot") === "night" ? "night" : "day", campaign = q.get("c") || undefined, street = q.get("street") === SAMPLE && !campaign;
  const data = await snapshot(), found = street ? (await candidates({ area: SAMPLE, site, data })).list : (await Promise.all(data.areas.map(async (a) => [...(await candidates({ area: a.id, site, campaign, data })).list, ...(await fromBulk.sellers(a.id, { data, site, campaign }))]))).flat(), open = new Set(found.map((c) => c.shop.id)), each = (pick) => Object.fromEntries(LANGS.map((lang) => [lang, pick(lang)]));
  const areas = street ? (open.size ? [STREET] : []) : data.areas.filter((a) => data.shops.some((s) => s.area === a.id && open.has(s.id))), plan = campaign && data.campaigns.find((c) => c.key === campaign), entry = data.shops.find((s) => s.id === q.get("shop") && open.has(s.id));
  const reach = (id) => { const all = found.filter((c) => c.shop.id === id).map((c) => c.campaign.reach); return all.includes(null) ? null : Math.max(...all); };
  return Response.json({
    paused: (await paused()) || Boolean(campaign && !plan), areas, sample: street,
    // Every open shop, with how it looks: one of them is the stall that says hello.
    shops: data.shops.filter((s) => open.has(s.id) && (!street || onStreet(s))).map((s) => ({ ...face(data, s, found.find((c) => c.shop.id === s.id).campaign), area: street ? SAMPLE : s.area, ...(street ? spotOf(s) : { lat: s.lat, lng: s.lng }), reach: reach(s.id) })),
    weather: Object.fromEntries(await Promise.all(areas.map(async (a) => [a.id, await weatherAt(a.id)]))),
    ...(plan && { dress: dressFor(plan), goal: plan.goal, brand: data.brands.find((b) => b.id === plan.brand)?.name }), ...(entry && { entry: { id: entry.id, area: entry.area, name: entry.name, look: entry.look, keeper: entry.keeper, street: streetOf(entry.area, entry.street), ...dressFor(plan, entry) } }),
    opening: each((lang) => clipIn(data, null, "opening", `${kind}-${slot}`, null, lang)), bye: each((lang) => clipIn(data, null, "house", "bye", null, lang)),
  }, { headers: { "cache-control": "no-store" } });
}
