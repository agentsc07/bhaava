import campaign from "../../campaign.json";
import { fromLetters, fromSpeech, fromTyped, TYPED } from "../language";
import { FEELING, PERMISSION } from "../../../lib/understand.js";
import { allowed } from "../../../lib/meter.js";
import { door } from "../../access";
import { liveLine } from "../live";
import { call, json, seal } from "../sarvam";

export const maxDuration = 15;
const DEADLINE_MS = 2500; // after this the tappable lines take over
const LIVE_MS = 1800; // after this an approved opening plays instead
const MAX_BYTES = 1_000_000;

const about = (group) => ({
  type: "choice",
  instructions: "What is this reply mainly about?",
  criteria: { ...group, other: "Anything else, or no clear topic" },
});
const TOPIC = about(campaign.topics), SORROW = about(campaign.comforts);

// The ad calls this when the viewer chooses to talk, so the first reply does not wait for a cold connection.
export async function GET(request) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  if (!(await allowed(request))) return new Response(null, { status: 429 });
  await call("/v2/models", {}, AbortSignal.timeout(DEADLINE_MS)).then((r) => r.arrayBuffer()).catch(() => {});
  return new Response(null, { status: 204 });
}

async function transcribe(audio, signal) {
  const type = audio.type.split(";")[0] || "audio/webm";
  const form = new FormData();
  form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
  form.set("model", "saaras:v4");
  form.set("mode", "transcribe");
  form.set("language_code", "unknown");
  const heard = await (await call("/speech-to-text", { method: "POST", body: form }, signal)).json();
  return { text: heard.transcript?.trim(), spokenIn: heard.transcript ? fromSpeech(heard) : "en" };
}

// Uses the viewer's words only, never their tone. Nothing they say is stored or logged.
// Answers in two lines of JSON: the mood at once, so the stall can change, then the live reaction if it passed its checks.
export async function POST(request) {
  const started = Date.now();
  if (door(request) !== "open") return Response.json({ result: null, reason: "locked" }, { status: 401 });
  // Judged by the declared size, before any of the upload is read.
  const size = Number(request.headers.get("content-length"));
  if (!size) return Response.json({ result: null, reason: "size missing" }, { status: 411 });
  if (size > MAX_BYTES) return Response.json({ result: null, reason: "too large" }, { status: 413 });
  if (!(await allowed(request))) return Response.json({ result: null, reason: "too many" }, { status: 429 });
  const sent = await request.formData().catch(() => new FormData());
  const audio = sent.get("audio"), typed = sent.get("text");
  const permission = sent.get("step") === "permission", step = permission ? PERMISSION : FEELING;
  // Only what the viewer chose to share. Cleaned here because it reaches the writing model.
  const { lives, moods } = campaign.languages.en;
  const life = lives[sent.get("life")] ? { student: "a student", work: "working", home: "at home most of the day" }[sent.get("life")] : "";
  const city = String(sent.get("city") ?? "").replace(/[^\p{L}\p{M} ]/gu, "").trim().slice(0, 24);
  const known = [life && `they are ${life}`, city && `they live in ${city}`].filter(Boolean).join(", ");
  const was = sent.get("lang") in campaign.languages ? sent.get("lang") : "en";
  const spoken = audio instanceof Blob && audio.size > 0;
  if (!spoken && (typeof typed !== "string" || !typed.trim())) return Response.json({ result: null, reason: "bad reply" }, { status: 400 });

  const stream = new ReadableStream({
    async start(out) {
      const send = (value) => !request.signal.aborted && out.enqueue(new TextEncoder().encode(JSON.stringify({ ...value, ms: Date.now() - started }) + "\n"));
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(DEADLINE_MS)]);
      try {
        const { text: heard, spokenIn } = spoken ? await transcribe(audio, signal) : { text: typed.trim().slice(0, 160) };
        if (!heard) return send({ result: null, reason: "nothing heard" });
        // Known at once from speech or from the letters; Hindi or Telugu typed in English letters needs one more question.
        // Once the ad has switched, a short "yes" or "okay" never switches it back.
        let lang = was !== "en" ? was : spoken ? spokenIn : fromLetters(heard);
        const react = () => (permission ? null : liveLine(heard, known, lang, AbortSignal.any([request.signal, AbortSignal.timeout(LIVE_MS)])).catch(() => null));
        let reaction = lang && react();
        const { answers } = await (await call("/v2/systemone", json({
          model: "sarvam-prism",
          state: { question: permission ? step.asked : (lives[sent.get("life")]?.question ?? step.asked), reply: heard },
          questions: { reply: { type: "choice", instructions: step.instructions, criteria: step.criteria }, ...(!permission && { topic: TOPIC, sorrow: SORROW }), ...(!lang && { language: TYPED }) },
        }), signal)).json();
        if (!lang) { lang = fromTyped(answers.language); reaction = react(); }
        const result = step.decide(answers.reply.probabilities, answers.reply.choice);
        const mood = result in moods ? result : null;
        const subject = mood === "comfort" ? answers.sorrow : answers.topic;
        const topic = mood && subject.choice !== "other" && subject.probabilities[subject.choice] >= 0.6 ? subject.choice : null;
        send({ result, topic, lang, reason: result ? "ok" : "unsure" });
        if (!mood || mood === "comfort") return; // a sad person hears only approved words
        const text = await reaction;
        send({ live: text && { text, token: seal({ text, mood, lang }) } });
      } catch (error) {
        if (error.name !== "TimeoutError" && error.name !== "AbortError") console.error("reply:", error.message);
        send({ result: null, reason: error.name === "TimeoutError" ? "too slow" : "failed" });
      } finally { try { out.close(); } catch {} }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
