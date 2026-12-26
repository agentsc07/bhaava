import campaign from "../../campaign.json";
import { allowed } from "../limit";
import { door } from "../../access";
import { call, json, unseal } from "../sarvam";

export const maxDuration = 15;
const LONGEST_MS = 8000; // covers the whole clip, so a voice that stalls halfway is cut off too

// Speaks one checked live line, streaming so it starts in under half a second.
export async function GET(request) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  let line;
  try { line = unseal(new URL(request.url).searchParams.get("t") ?? ""); }
  catch { return new Response(null, { status: 403 }); }
  if (!allowed(request)) return new Response(null, { status: 429 });
  const { tag, ...delivery } = campaign.deliveries[line.mood].delivery;
  try {
    const audio = await call("/text-to-speech/stream", json({
      text: tag + line.text.replace(/’/g, "'"), language_code: campaign.languages[line.lang].code,
      model: process.env.SARVAM_TTS_MODEL, speaker: campaign.voice, output_audio_codec: "mp3", ...delivery,
    }), AbortSignal.any([request.signal, AbortSignal.timeout(LONGEST_MS)]));
    return new Response(audio.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (error) {
    console.error("say:", error.message);
    return new Response(null, { status: 502 });
  }
}
