import { sayAloud } from "../../../../lib/spoken";
import { json, shopRoute } from "../door";

export const maxDuration = 60;
// Speaks only sentences this server wrote: a new order, or a sealed note that came with an answer.
export const POST = shopRoute(async (shop, request) => {
  const sent = await json(request);
  return new Response(await sayAloud(shop.id, sent, ["en", "hi", "te", "ta", "kn"].includes(sent.lang) ? sent.lang : "en"), { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
});
