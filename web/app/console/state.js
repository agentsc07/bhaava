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
