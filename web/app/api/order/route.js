import { orderState, place } from "../../../lib/orders.js";
import { allowed } from "../../../lib/meter.js";
import { door } from "../../access";
import { unseal } from "../sarvam";

// “Place order” on the food app's page. The sealed token was made by a yes in an ad, so nobody can order at a price of their own.
const bad = (error, status) => Response.json({ error }, { status });
const used = globalThis.__bhaavaOrders ??= new Map(); // pressing twice gives the same order back
export async function POST(request) {
  if (door(request) !== "open") return bad("locked", 401);
  if (!(await allowed(request))) return bad("too many", 429);
  const { token, n } = await request.json().catch(() => ({}));
  let sealed;
  try { sealed = unseal(String(token)); if (sealed.use !== "order") throw new Error("not an order"); } catch { return bad("expired", 403); }
  if (!used.has(sealed.once)) used.set(sealed.once, place(sealed, n));
  try { return Response.json(await used.get(sealed.once)); } catch (error) { used.delete(sealed.once); console.error("order:", error.message); return bad("failed", 500); }
}
export async function GET(request) {
  if (door(request) !== "open") return bad("locked", 401);
  const row = await orderState(new URL(request.url).searchParams.get("id") ?? "");
  return row ? Response.json({ state: row.state }, { headers: { "cache-control": "no-store" } }) : bad("unknown", 404);
}
