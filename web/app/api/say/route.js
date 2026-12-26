import { one } from "../../../lib/db.js";
import { allowed, spend } from "../../../lib/meter.js";
import { HOST, cloneFor, stream } from "../../../lib/speech.js";
import { door } from "../../access";
import { unseal } from "../sarvam";

export const maxDuration = 15;
const LONGEST_MS = 8000; // covers the whole clip, so a voice that stalls halfway is cut off too

// Speaks one checked live line, streaming so it starts in under half a second.
export async function GET(request) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  let line;
  try { line = unseal(new URL(request.url).searchParams.get("t") ?? ""); if (!line.text || !line.mood) throw new Error("not a line"); }
  catch { return new Response(null, { status: 403 }); }
  if (!(await allowed(request))) return new Response(null, { status: 429 });
  const shop = line.shop && (await one("select id, voice, own from shops where id=? and off=0", [line.shop]));
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(LONGEST_MS)]), usual = { ...line, voice: shop?.voice ?? HOST };
  try {
    const voiceId = shop?.own ? await cloneFor(shop.id, line.mood) : null;
    // The shopkeeper's own voice first, if there is one; the default voice if that fails.
    const audio = voiceId ? await stream({ ...line, voiceId }, signal).catch(() => stream(usual, signal)) : await stream(usual, signal);
    spend("ad", voiceId ? "clone" : "speak", line.text.length).catch(() => {});
    return new Response(audio.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (error) {
    console.error("say:", error.message);
    return new Response(null, { status: 502 });
  }
}
