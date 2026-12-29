import { allowed } from "../../../lib/meter.js";
import { door } from "../../access";
import { LANGS } from "../places";
import { call, json } from "../sarvam";

const MOST = 400, DEADLINE_MS = 4000;

// The English meaning of a reply, for the "How it chose" panel on /demo only, so that anyone can follow an ad in a language they do not read.
// It plays no part in the choice. Nothing is stored or logged.
export async function POST(request) {
  if (door(request) !== "open") return Response.json({ meaning: null }, { status: 401 });
  if (!(await allowed(request))) return Response.json({ meaning: null }, { status: 429 });
  const { text, lang } = await request.json().catch(() => ({}));
  if (typeof text !== "string" || !text.trim() || lang === "en" || !LANGS.includes(lang)) return Response.json({ meaning: null }, { status: 400 });
  try {
    const reply = await (await call("/translate", json({ model: "mayura:v1", input: text.trim().slice(0, MOST), source_language_code: `${lang}-IN`, target_language_code: "en-IN", mode: "modern-colloquial" }), AbortSignal.timeout(DEADLINE_MS))).json();
    return Response.json({ meaning: reply.translated_text?.trim() || null }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("meaning:", error.message);
    return Response.json({ meaning: null }, { status: 502 }); // the panel simply shows the reply alone
  }
}
