import { clipIn } from "../../../lib/catalogue.js";
import { snapshot } from "../../../lib/recorder.js";
import { paused } from "../../../lib/meter.js";
import { OPENINGS } from "../../../lib/words.js";
import { door } from "../../access";

// What the ad needs before it can ask: areas, where the shops are (so the browser can work out distances itself), and the recorded opening.
export async function GET(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  const q = new URL(request.url).searchParams, site = OPENINGS[q.get("site")] ? q.get("site") : "music", slot = q.get("slot") === "night" ? "night" : "day";
  const data = await snapshot(), each = (pick) => Object.fromEntries(["en", "hi", "te"].map((lang) => [lang, pick(lang)]));
  return Response.json({
    paused: await paused(), areas: data.areas, shops: data.shops.filter((s) => !s.off).map(({ id, area, lat, lng }) => ({ id, area, lat, lng })),
    opening: each((lang) => clipIn(data, null, "opening", `${site}-${slot}`, null, lang)), bye: each((lang) => clipIn(data, null, "house", "bye", null, lang)),
  }, { headers: { "cache-control": "no-store" } });
}
