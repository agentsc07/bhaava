import campaign from "../../campaign.json";
import { call, json, unseal } from "../sarvam";

// Speaks one checked live line, streaming so it starts in under half a second.
export async function GET(request) {
  let line;
  try { line = unseal(new URL(request.url).searchParams.get("t") ?? ""); }
  catch { return new Response(null, { status: 403 }); }
  const { tag, ...delivery } = campaign.moods[line.mood].delivery;
  try {
    const audio = await call("/text-to-speech/stream", json({
      text: tag + line.text.replace(/’/g, "'"), language_code: campaign.language,
      model: process.env.SARVAM_TTS_MODEL, speaker: campaign.voice, output_audio_codec: "mp3", ...delivery,
    }), request.signal);
    return new Response(audio.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (error) {
    console.error("say:", error.message);
    return new Response(null, { status: 502 });
  }
}
