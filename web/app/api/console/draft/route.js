import { consoleDoor } from "../../../access";
import { suggestLines, suggestNames } from "../../../../lib/draft.js";
import { take } from "../../../../lib/meter.js";
import { snapshot } from "../../../../lib/recorder.js";
import { body } from "../desk";

export const maxDuration = 60;

// Suggestions only. They come back to the page for a person to read, and nothing is saved here.
export async function POST(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  const sent = await body(request), data = await snapshot(), product = data.products.find((p) => p.id === sent.product && p.brand === sent.brand);
  if (sent.what === "lines" ? !product : !sent.name?.trim?.()) return Response.json({ error: "Write the English name first." }, { status: 400 });
  if (!(await take("reading"))) return Response.json({ error: "Today’s limit for suggestions is reached. Write it yourself, or try again tomorrow." }, { status: 429 });
  try {
    if (sent.what !== "lines") return Response.json(await suggestNames(sent));
    const now = Object.fromEntries(data.lines.filter((l) => l.product === product.id).map((l) => [`${l.kind} ${l.lang}`, l.text]));
    return Response.json(await suggestLines({ product, brand: data.brands.find((b) => b.id === product.brand), now }));
  } catch (error) { console.error("draft:", error.message); return Response.json({ error: "No suggestion came back. Try again, or write it yourself." }, { status: 502 }); }
}
