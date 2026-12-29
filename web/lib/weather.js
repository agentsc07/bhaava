import { all } from "./db.js";
import { SAMPLE, WEATHER_OF } from "./street.js";

// The weather at each shop area, from Open-Meteo, kept for 15 minutes. Only an area's own middle point is ever sent, never a viewer's place.
const KEEP_MS = 15 * 60_000, kept = globalThis.__bhaavaWeather ??= new Map();
const RAIN = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);
export const read = ({ temperature_2m: temp, precipitation = 0, weather_code: code }) => ({ temp: Math.round(temp), rain: precipitation > 0.1 || RAIN.has(code), hot: temp >= 33, cold: temp <= 17 });
export async function weatherAt(area, now = Date.now()) {
  if (area === SAMPLE) return weatherAt(WEATHER_OF, now);
  const had = kept.get(area);
  if (had && now - had.at < KEEP_MS) return had.now;
  try {
    const [place] = await all("select lat, lng from areas where id=?", [area]);
    if (!place) return {};
    const reply = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lng}&current=temperature_2m,precipitation,weather_code`, { signal: AbortSignal.timeout(1500) });
    const seen = read((await reply.json()).current);
    kept.set(area, { at: now, now: seen });
    return seen;
  } catch { kept.set(area, { at: now - KEEP_MS + 60_000, now: had?.now ?? {} }); return had?.now ?? {}; } // carry on without it, and look again in a minute
}
