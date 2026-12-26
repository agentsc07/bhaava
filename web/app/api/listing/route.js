import { isOpen, onAir } from "../../../lib/catalogue.js";
import { india } from "../../../lib/db.js";
import { snapshot } from "../../../lib/recorder.js";
import { door } from "../../access";

export async function GET(request) {
  if (door(request) !== "open") return Response.json({ error: "locked" }, { status: 401 });
  const q = new URL(request.url).searchParams, data = await snapshot();
  const product = data.products.find((p) => p.id === q.get("product")), shop = data.shops.find((s) => s.id === q.get("shop"));
  if (!product || !shop || !data.stock.some((s) => s.shop === shop.id && s.product === product.id && s.available) || !onAir(data, shop, product)) return Response.json({ error: "not available" }, { status: 404 });
  const { id, icon, name, detail, price } = product;
  return Response.json({ product: { id, icon, name, detail, price }, shop: { id: shop.id, name: shop.name, area: data.areas.find((a) => a.id === shop.area).name, open: shop.open, close: shop.close, openNow: isOpen(shop, india().time) } }, { headers: { "cache-control": "no-store" } });
}
