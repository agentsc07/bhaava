import { candidates, clipIn } from "../../../lib/catalogue.js";
import { snapshot } from "../../../lib/recorder.js";
import { paused } from "../../../lib/meter.js";
import { OPENINGS } from "../../../lib/words.js";
import { door } from "../../access";

// What the ad needs before it can ask: areas with an open shop, where those shops are (so the browser can work out distances itself), and the recorded opening.
// An area where nothing could be suggested right now is left out, and with no area left there is no ad.
export async function GET(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  const q = new URL(request.url).searchParams, site = OPENINGS[q.get("site")] ? q.get("site") : "music", slot = q.get("slot") === "night" ? "night" : "day";
  const data = await snapshot(), open = new Set((await Promise.all(data.areas.map((a) => candidates({ area: a.id, site })))).flatMap(({ list }) => list.map((c) => c.shop.id))), each = (pick) => Object.fromEntries(["en", "hi", "te"].map((lang) => [lang, pick(lang)]));
  return Response.json({
    paused: await paused(), areas: data.areas.filter((a) => data.shops.some((s) => s.area === a.id && open.has(s.id))), shops: data.shops.filter((s) => open.has(s.id)).map(({ id, area, lat, lng }) => ({ id, area, lat, lng })),
    opening: each((lang) => clipIn(data, null, "opening", `${site}-${slot}`, null, lang)), bye: each((lang) => clipIn(data, null, "house", "bye", null, lang)),
  }, { headers: { "cache-control": "no-store" } });
}
