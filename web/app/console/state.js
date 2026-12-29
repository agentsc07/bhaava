import { clock } from "../../lib/plain.js";
import { within } from "../../lib/rules.js";

// India's day in the browser, and what a campaign is doing right now in one or two words.
export const today = () => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
export function campaignState(c, paused) {
  const day = today();
  if (!c.launched) return ["Draft", "act"];
  if (paused) return ["All ads are paused", "bad"];
  if (c.paused) return ["Paused", "bad"];
  if (c.ends < day) return ["Ended", "idle"];
  if (c.spent >= c.budget) return ["Money used up", "bad"];
  if (c.daily !== null && c.today >= c.daily) return ["Done for today", "idle"];
  return c.starts > day ? ["Starts soon", "idle"] : ["Running", "good"];
}
export const sellsIn = (c, products) => products.filter((p) => p.active && (!c.products.length || c.products.includes(p.id)));
// The same limits the server applies, so a mistake is shown beside its box before it is sent. Null means it is fine.
const whole = (v, low, high) => /^\d+$/.test(String(v).trim()) && Number(v) >= low && Number(v) <= high;
export function fault(key, value, c) {
  switch (key) {
    case "name": return String(value).trim() ? null : "Give it a name.";
    case "budget": return whole(value, 1, 1e7) ? null : "Enter a whole amount in rupees.";
    case "daily": return value === null || value === "" ? null : !whole(value, 1, 1e7) ? "Enter a whole amount, or leave it empty." : null;
    case "per_yes": return whole(value, 1, 1000) ? null : "Between ₹1 and ₹1,000.";
    case "most": return whole(value, 0, 90) ? null : "Between 0 and 90 percent.";
    case "money": return whole(value, 0, 1e7) ? null : "Enter a whole amount in rupees.";
    case "hours": return value[0] && value[1] && value[0] !== value[1] ? null : "Choose two different times.";
    case "starts": return value ? null : "Choose a day.";
    case "ends": return value && value >= c.starts ? null : "Choose a day on or after the first one.";
    default: return null;
  }
}
// Why an ad that is launched cannot be heard this minute, or null when it can. The live ad has nothing to say then, so its preview would only read “Ad ended”.
export function whyQuiet(c, { paused, shops, products }) {
  const [state, kind] = campaignState(c, paused), time = new Date(Date.now() + 330 * 60_000).toISOString().slice(11, 16);
  if (kind !== "good") return { "All ads are paused": "All ads are paused.", Paused: "This one is paused.", Ended: "Its last day is over.", "Money used up": "Its money is used up.", "Done for today": "It has spent today’s money.", "Starts soon": `It starts on ${c.starts}.` }[state] ?? state;
  if (!within(c.hours[0], c.hours[1], time)) return `It speaks from ${clock(c.hours[0])} to ${clock(c.hours[1])}.`;
  const open = shops.filter((s) => c.shops.includes(s.id) && c.areas.includes(s.area) && !s.off && within(s.open, s.close, time));
  if (!open.length) return "Its shops are closed right now.";
  return sellsIn(c, products.filter((p) => p.brand === c.brand)).some((p) => p.live.length && open.some((s) => p.shops.includes(s.id))) ? null : "Its words are still being recorded.";
}
