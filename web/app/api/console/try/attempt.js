import { candidates, isOpen, sells } from "../../../../lib/catalogue.js";
import { choose } from "../../../../lib/choose.js";
import { india } from "../../../../lib/db.js";
import { straight } from "../../../../lib/metres.js";
import { clock } from "../../../../lib/plain.js";
import { clipsFor } from "../../../../lib/recorder.js";
import { KINDS, within } from "../../../../lib/rules.js";
import { fromLetters } from "../../language.js";

const no = (error, status) => Response.json({ error }, { status });
const WEATHER = { rain: { rain: true }, hot: { hot: true }, cold: { cold: true } };
export const saidIn = (sent) => String(sent.said ?? "").replace(/\p{Cc}/gu, " ").trim().slice(0, 400);

// The same campaign as if it were launched, approved and recorded, so the same choice can be made before any of that is done.
// Only this copy in memory is changed, and only this one campaign is in it.
function asIfReady(data, id) {
  const campaigns = data.campaigns.filter((c) => c.id === id).map((c) => ({ ...c, launched: 1, paused: 0, spent: 0, today: 0 }));
  const next = { ...data, campaigns, lines: data.lines.map((l) => ({ ...l, status: "approved" })), products: data.products.filter((p) => campaigns.some((c) => sells(c, p))).map((p) => ({ ...p, priced: 1 })) };
  // Whether a clip really exists is answered separately.
  next.status = { get: () => "ready", has: () => true };
  return next;
}
function whyNothing(data, c, area, now) {
  if (!within(c.hours[0], c.hours[1], now.time)) return `Your ad is quiet at ${clock(now.time)}. It runs from ${clock(c.hours[0])} to ${clock(c.hours[1])}.`;
  const shops = data.shops.filter((s) => s.area === area && c.shops.includes(s.id) && !s.off && s.state === "live");
  if (!shops.length) return "None of your shops is in this area.";
  if (!shops.some((s) => isOpen(s, now.time) && s.closed !== now.day)) return `Every shop here is closed at ${clock(now.time)}.`;
  return "Nothing you chose is in stock at an open shop here.";
}

// One customer, one campaign `c` out of `real`. Nothing is spent from the campaign and nothing is kept.
export async function attempt(sent, said, real, c) {
  const today = india(), area = real.areas.find((a) => a.id === sent.area && c.areas.includes(a.id)) ?? real.areas.find((a) => c.areas.includes(a.id));
  const now = { day: today.day < c.starts ? c.starts : today.day > c.ends ? c.ends : today.day, time: /^([01]\d|2[0-3]):[0-5]\d$/.test(sent.time) ? sent.time : today.time };
  const weather = WEATHER[sent.weather] ?? {}, visitorIs = sent.who === "regular" ? { regular: true } : sent.who === "first" ? { first: true } : {}, data = asIfReady(real, c.id);
  try {
    const { list } = await candidates({ area: area.id, campaign: c.key, now, data });
    const near = data.shops.filter((s) => s.area === area.id && s.lat !== null).sort((a, b) => straight(area, a) - straight(area, b)).map((s) => [s.id]);
    const got = await choose({ said, lang: fromLetters(said), area: area.id, campaign: c.key, order: near, now, weather, visitor: visitorIs, signal: AbortSignal.timeout(12_000), job: "make", data });
    const base = { result: got.result, mood: got.mood, lang: got.lang, sure: got.how.sure, why: got.how.why, top: got.how.top };
    if (!got.pick) {
      if (got.result === "unsure" && !list.length) return Response.json({ ...base, result: "quiet", why: whyNothing(data, c, area.id, now) });
      if (got.result === "unsure" && got.mood && !c.langs.includes(got.lang)) return Response.json({ ...base, why: "They spoke a language this campaign does not. Switch it on under the voice question." });
      if (got.result === "unsure" && got.mood && !c.moods.includes(got.mood)) return Response.json({ ...base, why: "Your ad stays quiet for this mood. You can switch it on under the voice question." });
      return Response.json(base);
    }
    const { shop, product } = got.pick, rule = got.rule ?? null, price = got.price ?? data.stock.find((s) => s.shop === shop.id && s.product === product.id)?.price ?? product.price;
    const kind = rule ? "deal" : "offer", clips = clipsFor(data, shop, product), clip = clips.find((x) => x.kind === kind && x.lang === got.lang && x.mood === got.mood && x.ref === (rule ? `${product.id}:${rule.id}` : product.id));
    const line = real.lines.find((l) => l.product === product.id && l.kind === "offer" && l.lang === got.lang);
    return Response.json({
      ...base, product: product.id, shop: shop.id, price, was: got.was ?? null, rule: rule && { id: rule.id, kind: rule.kind, name: KINDS[rule.kind].name },
      voice: shop.own ? "own" : "ready", words: clip?.text ?? "", approved: line?.status === "approved", recorded: Boolean(clip && real.status.get(clip.id) === "ready"), next: got.from?.shop.id ?? null,
    });
  } catch (error) { console.error("try:", error.message); return no("No answer came back. Try again in a moment.", 502); }
}
