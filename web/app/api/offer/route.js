import { clipIn, onAir } from "../../../lib/catalogue.js";
import { allowed, count, paused } from "../../../lib/meter.js";
import { snapshot } from "../../../lib/recorder.js";
import { REASONS, REASON_ASKED_FIRST, REASON_OTHER } from "../../../lib/words.js";
import { door } from "../../access";
import { unseal } from "../sarvam";

// After a yes. The price leaves the server only now, and only if the product is still approved, confirmed, recorded and not paused.
export async function POST(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  if (!(await allowed(request))) return Response.json({ error: "too many" }, { status: 429 });
  let context;
  try { context = unseal((await request.json()).context); if (context.use !== "ad") throw new Error("not an ad"); } catch { return Response.json({ error: "expired" }, { status: 403 }); }
  const { mood, lang, site, reason } = context, data = await snapshot();
  const shop = data.shops.find((s) => s.id === context.shop), product = data.products.find((p) => p.id === context.product);
  if ((await paused()) || !shop || !product || !onAir(data, shop, product)) return Response.json({ error: "gone" }, { status: 409 });
  await count("yes", { product: product.id, shop: shop.id, lang, site });
  const distance = clipIn(data, shop, "distance", null, null, lang);
  return Response.json({
    product: { id: product.id, icon: product.icon, name: product.name, detail: product.detail, price: product.price },
    offer: clipIn(data, shop, "offer", product.id, mood, lang), distance: distance && { ...distance, metres: Number(distance.ref) }, close: clipIn(data, shop, "house", "close", null, lang),
    why: (reason === "comfort" ? REASON_ASKED_FIRST : REASONS[reason] ?? REASON_OTHER)[lang], own: Boolean(shop.own),
  }, { headers: { "cache-control": "no-store" } });
}
