const API = "https://api.sarvam.ai";
const DEADLINE_MS = 2500; // after this the mood buttons take over
const MIN_PROBABILITY = 0.7;
const NO_AD_PROBABILITY = 0.35; // lower on purpose: when a terrible day is likely, sell nothing
const MAX_BYTES = 1_000_000;

const MOODS = {
  happy: "The person is happy, excited, celebrating, or had a good day",
  normal: "The person is fine, okay, busy, neutral, or just wants the facts",
  sad: "Mildly low: tired, stressed, a bit sad, or a long or hard day, but nothing terrible",
  emotional: "The person is nostalgic, sentimental, lonely, or missing home, family or someone",
  no_ad: "The person says the day is terrible, awful, horrible or the worst, or asks to be left alone or to hear no ad, or mentions a death, illness, hospital, an accident, a breakup, losing a job, crying or despair",
  unclear: "The reply is empty, off topic, or says nothing about how the person feels",
};

async function call(path, init, signal) {
  const reply = await fetch(API + path, {
    ...init, signal,
    headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY },
  });
  if (!reply.ok) throw new Error(`${path} answered ${reply.status}`);
  return reply.json();
}

// Uses the listener's words only. Nothing is stored or logged.
export async function POST(request) {
  const started = Date.now();
  let heard = "";
  try {
    const audio = (await request.formData()).get("audio");
    if (!(audio instanceof Blob) || !audio.size || audio.size > MAX_BYTES) {
      return Response.json({ mood: null, reason: "bad audio" }, { status: 400 });
    }
    const signal = AbortSignal.timeout(DEADLINE_MS);
    const type = audio.type.split(";")[0] || "audio/webm";
    const form = new FormData();
    form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
    form.set("model", "saaras:v4");
    form.set("mode", "transcribe");
    form.set("language_code", "unknown");
    heard = (await call("/speech-to-text", { method: "POST", body: form }, signal)).transcript?.trim() || "";
    if (!heard) return Response.json({ mood: null, reason: "nothing heard", ms: Date.now() - started });

    const { answers } = await call("/v2/systemone", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: "sarvam-prism",
        state: { question: "How is your day going?", reply: heard },
        questions: { mood: { type: "choice", instructions: "How does the person who gave this reply feel?", criteria: MOODS } },
      }),
    }, signal);
    const { probabilities } = answers.mood;
    const choice = probabilities.no_ad >= NO_AD_PROBABILITY ? "no_ad" : answers.mood.choice;
    const probability = probabilities[choice];
    const sure = choice === "no_ad" || (choice !== "unclear" && probability >= MIN_PROBABILITY);
    return Response.json({ mood: sure ? choice : null, reason: sure ? "ok" : "unsure", guess: choice, probability, heard, ms: Date.now() - started });
  } catch (error) {
    const reason = error.name === "TimeoutError" ? "too slow" : "failed";
    if (reason === "failed") console.error("reply:", error.message);
    return Response.json({ mood: null, reason, heard, ms: Date.now() - started });
  }
}
