import { sample } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const maxDuration = 60;
export const GET = shopRoute(async (shop, request) => {
  const ask = new URL(request.url).searchParams, { audio, ok, text } = await sample(shop, { mood: ask.get("mood"), lang: ask.get("lang"), mine: ask.get("who") === "mine" });
  return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store", "x-check": ok ? "ok" : "failed", "x-text": encodeURIComponent(text) } });
});
