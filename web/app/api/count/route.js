import { allowed, count } from "../../../lib/meter.js";
import { door } from "../../access";
import { unseal } from "../sarvam";

// Counts only. "heard" is an ad that started; "opened" needs the sealed context of an offer that was really made.
export async function POST(request) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  if (!(await allowed(request))) return new Response(null, { status: 429 });
  const { what, site, lang, context } = await request.json().catch(() => ({}));
  if (what === "heard" && ["music", "story", "video", "news"].includes(site) && ["en", "hi", "te"].includes(lang)) await count("heard", { site, lang });
  else if (what === "opened") {
    try { const c = unseal(context); await count("opened", { product: c.product, shop: c.shop, lang: c.lang, site: c.site }); } catch { return new Response(null, { status: 403 }); }
  } else return new Response(null, { status: 400 });
  return new Response(null, { status: 204 });
}
