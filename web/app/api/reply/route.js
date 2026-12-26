const API = "https://api.sarvam.ai";
const DEADLINE_MS = 2500; // after this the tappable lines take over
const MAX_BYTES = 1_000_000;

const FEELING = {
  asked: "How’s your day been?",
  instructions: "How does the person who gave this reply feel?",
  criteria: {
    cheerful: "Happy, excited, celebrating, out with friends, or had a good day",
    straight: "Fine, okay, neutral, busy, in a hurry, or just wants the facts",
    gentle: "Tired, sleepy, low on energy, stressed by work or traffic, or had a long day, but not sad",
    comfort: "Sad, low, upset, lonely, missing home or someone, or says the day was bad or terrible, without naming a death, illness, accident, breakup or lost job, and without asking to be left alone",
    grief: "Names a serious loss or crisis: someone died or passed away, someone is ill or in hospital, an accident, a breakup or divorce, or losing a job",
    no_ads: "Asks to be left alone or left in peace, even if they also say the day was bad, or wants no ad, or tells the ad to stop or go away",
    danger: "Says they may hurt or kill themselves, do not want to live, or someone is hurting them or they are in danger now",
    unclear: "Empty, off topic, or says nothing about how the person feels",
  },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    // Low on purpose: when grief is likely, sell nothing.
    if (p.grief + p.no_ads + p.danger >= 0.3) return "leave";
    if (top === "unclear") return null;
    if (p[top] >= 0.7) return top;
    // Torn between tired and sad: comfort is the careful choice.
    return p.gentle + p.comfort >= 0.65 ? "comfort" : null;
  },
};
const PERMISSION = {
  asked: "Do you want to hear the chai offer, or shall I leave you be?",
  instructions: "Does the person who gave this reply want to hear the offer?",
  criteria: {
    yes: "Clearly wants to hear it: yes, sure, okay, tell me, go on",
    no: "Does not want it: no, not now, leave me, stop, stay quiet, leave the light on",
    danger: FEELING.criteria.danger,
    unclear: "Empty, off topic, or not a clear answer",
  },
  decide(p, top) {
    if (p.danger >= 0.3) return "danger";
    if (p.yes >= 0.75) return "yes"; // an offer needs a clear yes
    return top === "no" ? "no" : null;
  },
};

async function call(path, init, signal) {
  const reply = await fetch(API + path, {
    ...init, signal,
    headers: { ...init.headers, "api-subscription-key": process.env.SARVAM_API_KEY },
  });
  if (!reply.ok) throw new Error(`${path} answered ${reply.status}`);
  return reply.json();
}

// The ad calls this when the viewer chooses to talk, so the first reply does not wait for a cold connection.
export async function GET() {
  await fetch(`${API}/v2/models`, { signal: AbortSignal.timeout(DEADLINE_MS) }).then((r) => r.arrayBuffer()).catch(() => {});
  return new Response(null, { status: 204 });
}

// Uses the viewer's words only, never their tone. Nothing they say is stored, logged or sent back.
export async function POST(request) {
  const started = Date.now();
  const answer = (result, reason) => Response.json({ result, reason, ms: Date.now() - started });
  try {
    const sent = await request.formData();
    const audio = sent.get("audio");
    const step = sent.get("step") === "permission" ? PERMISSION : FEELING;
    if (!(audio instanceof Blob) || !audio.size || audio.size > MAX_BYTES) {
      return Response.json({ result: null, reason: "bad audio" }, { status: 400 });
    }
    const signal = AbortSignal.timeout(DEADLINE_MS);
    const type = audio.type.split(";")[0] || "audio/webm";
    const form = new FormData();
    form.set("file", new Blob([await audio.arrayBuffer()], { type }), `reply.${type.split("/")[1]}`);
    form.set("model", "saaras:v4");
    form.set("mode", "transcribe");
    form.set("language_code", "unknown");
    const heard = (await call("/speech-to-text", { method: "POST", body: form }, signal)).transcript?.trim();
    if (!heard) return answer(null, "nothing heard");

    const { answers } = await call("/v2/systemone", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: "sarvam-prism",
        state: { question: step.asked, reply: heard },
        questions: { reply: { type: "choice", instructions: step.instructions, criteria: step.criteria } },
      }),
    }, signal);
    const result = step.decide(answers.reply.probabilities, answers.reply.choice);
    return answer(result, result ? "ok" : "unsure");
  } catch (error) {
    if (error.name === "TimeoutError") return answer(null, "too slow");
    console.error("reply:", error.message);
    return answer(null, "failed");
  }
}
