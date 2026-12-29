import { load } from "../../../lib/bulk.js";
import { isOpen, onAir } from "../../../lib/catalogue.js";
import { india } from "../../../lib/db.js";
import { basePrice } from "../../../lib/rules.js";
import { snapshot, stockOf } from "../../../lib/recorder.js";
import { door } from "../../access";
import { unseal } from "../sarvam";

// What the food app's page shows. `o` is the sealed note of a yes: it carries the price that was offered and why. Without it, the everyday price.
export async function GET(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  const q = new URL(request.url).searchParams, data = await snapshot();
  let deal = null;
  if (q.get("o")) try { deal = unseal(q.get("o")); if (deal.use !== "order") throw new Error("not an order"); } catch { return Response.json({ error: "expired" }, { status: 403 }); }
  await load(data, [{ shop: deal?.shop ?? q.get("shop"), product: deal?.product ?? q.get("product") }]); // an item of a big catalogue is read only when it is needed
  const product = data.products.find((p) => p.id === (deal?.product ?? q.get("product"))), shop = data.shops.find((s) => s.id === (deal?.shop ?? q.get("shop"))), stock = product && shop && stockOf(data, shop, product);
  if (!stock?.available || !onAir(data, shop, product)) return Response.json({ error: "not available" }, { status: 404 });
  const { id, icon, name, detail } = product, rule = deal?.rule && data.rules.find((r) => r.id === deal.rule);
  return Response.json({
    product: { id, icon, name, detail, price: deal?.price ?? basePrice(product, stock), was: deal?.was ?? null, reason: rule?.kind ?? null },
    shop: { id: shop.id, name: shop.name, area: data.areas.find((a) => a.id === shop.area).name, open: shop.open, close: shop.close, openNow: isOpen(shop, india().time) }, canOrder: Boolean(deal), lang: deal?.lang ?? null,
  }, { headers: { "cache-control": "no-store" } });
}
