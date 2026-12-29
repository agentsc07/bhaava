import { consoleDoor } from "../../../access";
import { directVoice, suggestFact, suggestItems, suggestLines, suggestNames } from "../../../../lib/draft.js";
import { take } from "../../../../lib/meter.js";
import { snapshot } from "../../../../lib/recorder.js";
import { body } from "../desk";
import { heardIn, isSound } from "../heard";

export const maxDuration = 60;
const no = (error, status) => Response.json({ error }, { status });
const NEEDS_TEXT = { names: "name", items: "text", fact: "text", direct: "text" };

// Suggestions only. They come back to the page for a person to read, and nothing is saved here.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return no("Sign in to the console first.", 401);
  const spoken = isSound(request), sent = spoken ? { what: "items" } : await body(request), what = sent.what ?? "names";
  if (!["names", "items", "lines", "fact", "direct"].includes(what)) return no("The console doesn’t know that. Reload the page.", 400);
  const data = await snapshot(), product = data.products.find((p) => p.id === sent.product && p.brand === sent.brand);
  if (["lines", "fact"].includes(what) && !product) return no("This brand has no such product. Reload the page.", 400);
  if (!spoken && NEEDS_TEXT[what] && !String(sent[NEEDS_TEXT[what]] ?? "").trim()) return no(what === "names" ? "Write the English name first." : "Write a few words first.", 400);
  if (!(await take("reading"))) return no("Today’s limit for suggestions is reached. Write it yourself, or try again tomorrow.", 429);
  try {
    if (what === "items") {
      const text = spoken ? await heardIn(request) : String(sent.text);
      return text ? Response.json({ said: text, items: await suggestItems(text) }) : no("Nothing was heard. Try again, a little closer.", 422);
    }
    if (what === "direct") return Response.json({ takes: await directVoice(sent.text) });
    if (what === "fact") return Response.json({ fact: await suggestFact({ product, text: sent.text }) });
    if (what === "names") return Response.json(await suggestNames(sent));
    const now = Object.fromEntries(data.lines.filter((l) => l.product === product.id).map((l) => [`${l.kind} ${l.lang}`, l.text]));
    return Response.json(await suggestLines({ product, brand: data.brands.find((b) => b.id === product.brand), now, goal: sent.goal }));
  } catch (error) { console.error("draft:", error.message); return no("No suggestion came back. Try again, or write it yourself.", 502); }
}
