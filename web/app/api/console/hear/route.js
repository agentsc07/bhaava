import { createHash } from "node:crypto";
import { consoleDoor } from "../../../access";
import { one, run } from "../../../../lib/db.js";
import { tidyTake } from "../../../../lib/draft.js";
import { spend, take } from "../../../../lib/meter.js";
import { clipsFor, snapshot } from "../../../../lib/recorder.js";
import { hear, problems, seconds, speak } from "../../../../lib/speech.js";
import { body } from "../desk";

export const maxDuration = 60;

// Finds the recording of a line, or makes one so that a person can hear the words before approving them. It is stored off air
// (live=0) under the same name the recorder uses, so what was heard is exactly what plays once the line is approved.
// With `settings` it is a take in the way the owner described: only for this page, and never on air by itself.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const { product: p, shop: s, kind = "offer", rule = "", lang, mood, settings } = await body(request), data = await snapshot({ drafts: true });
  const shop = data.shops.find((x) => x.id === s), product = data.products.find((x) => x.id === p);
  // Drafts too: this is how they are heard before anyone approves them.
  const words = { ...data, lines: data.lines.map((l) => ({ ...l, status: "approved" })) }, ref = kind === "deal" ? `${p}:${rule}` : p;
  let row = ["offer", "deal"].includes(kind) && shop && product && clipsFor(words, shop, product).find((c) => c.lang === lang && c.kind === kind && c.ref === ref && c.mood === mood);
  if (!row) return Response.json({ error: "This line isn’t written yet." }, { status: 404 });
  const how = settings && tidyTake(settings);
  if (how) row = { ...row, kind: "take", id: createHash("sha256").update(`take|${row.id}|${JSON.stringify(how)}`).digest("hex").slice(0, 24) };
  const made = await one("select status, heard from recordings where id=? and audio is not null", [row.id]);
  if (made) return Response.json({ id: row.id, heard: made.heard, wrong: made.status === "failed" });
  if (!(await take("recording", row.text.length))) return Response.json({ error: "Today’s recording limit is reached. Try again tomorrow." }, { status: 429 });
  try {
    const line = { ...row, voice: shop.voice, facts: JSON.parse(row.facts), ...(how && { settings: how }) }, audio = await speak(line), heard = how ? "" : (await hear(audio, lang)).transcript ?? "";
    await Promise.all([spend("make", "speak", row.text.length), !how && spend("make", "listen", seconds(audio.length))]);
    const wrong = !how && problems(heard, line).length > 0;
    // One that was heard wrong stays queued, so the recorder tries again after approval.
    await run(`insert into recordings(id, kind, ref, shop, mood, lang, text, facts, own, live, status, heard, takes, audio, updated) values(?1,?2,?3,?4,?5,?6,?7,?8,0,0,?9,?10,1,?11,?12)
      on conflict(id) do update set status=?9, heard=?10, audio=?11, updated=?12 where recordings.status='queued'`, [row.id, row.kind, row.ref, row.shop, row.mood, row.lang, row.text, row.facts, wrong ? "queued" : "ready", heard, audio, Date.now()]);
    return Response.json({ id: row.id, heard, wrong });
  } catch (error) {
    console.error("hear:", error.message);
    return Response.json({ error: error.status === 402 ? "The Sarvam account is out of credits." : "The voice didn’t answer. Try again in a moment." }, { status: 502 });
  }
}
