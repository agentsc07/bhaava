import { allowed, count } from "../../../lib/meter.js";
import { LANGS, PLACES } from "../places";
import { door } from "../../access";
import { unseal } from "../sarvam";

// Counts only. "heard" is an ad that started; "opened" needs the sealed note of a yes that was really given.
export async function POST(request) {
  if (door(request) !== "open") return new Response(null, { status: 401 });
  if (!(await allowed(request))) return new Response(null, { status: 429 });
  const { what, site, lang, context } = await request.json().catch(() => ({}));
  if (what === "heard" && PLACES.includes(site) && LANGS.includes(lang)) await count("heard", { site, lang });
  else if (what === "opened") {
    try { const c = unseal(context); await count("opened", { product: c.product, shop: c.shop, lang: c.lang, site: c.place }); } catch { return new Response(null, { status: 403 }); }
  } else return new Response(null, { status: 400 });
  return new Response(null, { status: 204 });
}
