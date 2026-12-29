import { KINDS } from "../../lib/rules";

// Plain words for the values the server sends back with each reply. Used by the panel on /demo and under the phones on /wall.
export const MOODS = { gentle: "Tired", cheerful: "Glad", straight: "Busy", comfort: "Low", leave: "Not now", danger: "Not safe", unclear: "Not clear" };
export const TONES = { gentle: "soft voice", cheerful: "bright voice", straight: "quick voice", comfort: "quiet voice" };
export const TONGUES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" };
export const REASON = { no_cooking: "No wish to cook", hungry: "Hungry", people: "People are with them", good_news: "Good news", late_work: "Work or study", hot: "The heat", cold_rain: "Rain or cold", tired: "Tired", watching: "Watching something", asked: "They named a thing" };
export const share = (n) => `${Math.round(n * 100)}%`;
export const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
export const far = (m) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
export const ruleName = (kind) => KINDS[kind]?.name ?? "Everyday price";
export const sky = (w) => (typeof w?.temp !== "number" ? "Not known" : `${Math.round(w.temp)}°, ${w.rain ? "raining" : w.hot ? "hot" : w.cold ? "cold" : "dry"}`);
// Something was offered only when there is a price. Being kind first, or asking again, sells nothing.
export const sold = (how) => typeof how?.price === "number";
