import { weatherAt } from "../../../lib/weather.js";
import { allowed } from "../../../lib/meter.js";
import { door } from "../../access";
import { openingLine } from "../live";
import { LANGS, PLACES } from "../places";
import { seal } from "../sarvam";

export const maxDuration = 10;
const LATEST_MS = 2500, KEEP_MS = 10 * 60_000, DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// A hello written for this moment: the kind of page, what is playing there, the time and the weather in the chosen area. Nothing about the person, because nothing is known.
// If it is late or does not pass its checks, the ad opens with a recorded one.
export async function GET(request) {
  if (door(request) !== "open") return Response.json({ hello: null }, { status: 401 });
  const q = new URL(request.url).searchParams, place = PLACES.includes(q.get("site")) ? q.get("site") : "music", lang = LANGS.includes(q.get("lang")) ? q.get("lang") : "en", nothing = () => Response.json({ hello: null }, { headers: { "cache-control": "no-store" } });
  if (!(await allowed(request))) return nothing();
  const hour = Math.min(23, Math.max(0, Number.parseInt(q.get("hour"), 10) || 0)), weekday = DAYS[Math.min(6, Math.max(0, Number.parseInt(q.get("day"), 10) || 0))], signal = AbortSignal.any([request.signal, AbortSignal.timeout(LATEST_MS)]);
  try {
    const weather = await Promise.race([weatherAt((q.get("area") ?? "").slice(0, 40)), new Promise((r) => setTimeout(r, 300, {}))]);
    const text = await openingLine({ lang, site: place, about: (q.get("about") ?? "").replace(/[\u0000-\u001f“”"<>]/g, " ").trim().slice(0, 90), angle: Math.abs(Number.parseInt(q.get("angle"), 10) || 0), hour, weekday, weather, signal });
    if (!text) return nothing();
    return Response.json({ hello: { text, token: seal({ text, mood: hour >= 20 || hour < 5 ? "gentle" : "cheerful", lang, shop: "" }, KEEP_MS) } }, { headers: { "cache-control": "no-store" } });
  } catch (error) { if (error.name !== "TimeoutError" && error.name !== "AbortError") console.error("hello:", error.message); return nothing(); }
}
