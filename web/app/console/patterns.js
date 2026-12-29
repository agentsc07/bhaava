// What a brand starts from. A goal fills in every question, so the owner only changes what is different for them.
// {product} and {detail} are filled from the form; {price} and {shop} stay blank so that code always fills in the right ones.
// The Hindi, Telugu and Tamil are drafts for a fluent speaker.
export const LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil" }, LANGS = Object.keys(LANGUAGES);
export const OWN_NAMES = { en: "English", hi: "हिन्दी", te: "తెలుగు", ta: "தமிழ்" };
export const MOODS = { gentle: "Soft", cheerful: "Happy", straight: "Quick", comfort: "Comforting" };
export const SITES = { music: "Music", story: "Stories", video: "Video", news: "News and cricket", web: "Websites", link: "A link you share", poster: "A poster to scan", sound: "Sound only" };
export const LOOK_NAMES = {
  tea: "Tea stall", restaurant: "Restaurant", grocery: "Grocery shop", sweets: "Sweet shop", juice: "Juice stall", bakery: "Bakery", fruit: "Fruit cart", flowers: "Flower stall", clothes: "Clothes shop",
  stationery: "Stationery shop", repair: "Phone repair", salon: "Salon", delivery: "Delivery", counter: "Your own colours",
};
const line = (en, hi, te, ta) => ({
  en: `${en}{product}, {detail}, {price}, from {shop}.`, hi: `${hi}{product}, {detail}, {price}, {shop} से।`, te: `${te}{product}, {detail}, {price}, {shop} నుంచి.`, ta: `${ta}{product}, {detail}, {price}, {shop}ல இருந்து.`,
});
export const OFFER = line("", "", "", "");
// `show` is the shop and the thing in the picture. `offer` is the discount that comes switched on. `days` is how long it runs, counting today.
export const GOALS = [
  { id: "new", name: "Introduce something new", about: "For the first time someone meets it.", show: { shop: "lakshmi", product: "nimbu-soda", look: "juice" }, line: line("New here: ", "नया आया है: ", "కొత్తగా వచ్చింది: ", "புதுசா வந்திருக்கு: "),
    hours: ["09:00", "21:00"], days: 14, moods: ["gentle", "cheerful", "straight"], offer: { kind: "first", percent: 10 }, budget: 2000, daily: 200, per_yes: 3, money: 500, most: 20, few: true },
  { id: "today", name: "Sell more today", about: "A push from now until you close.", show: { shop: "rasoi", product: "biryani", look: "restaurant" }, line: OFFER,
    hours: ["16:00", "24:00"], days: 1, moods: ["gentle", "cheerful", "straight", "comfort"], offer: { kind: "lasthour", percent: 15 }, budget: 500, daily: 500, per_yes: 2, money: 300, most: 20 },
  { id: "stock", name: "Clear stock", about: "Until the extra pieces are gone.", show: { shop: "lakshmi", product: "namkeen", look: "grocery" }, line: line("Still some left: ", "अभी बचे हैं: ", "ఇంకా కొన్ని ఉన్నాయి: ", "இன்னும் கொஞ்சம் இருக்கு: "),
    hours: ["10:00", "22:00"], days: 7, moods: ["gentle", "cheerful", "straight"], offer: { kind: "stock", percent: 15, units: 20 }, budget: 1000, daily: 200, per_yes: 2, money: 500, most: 25, few: true },
  { id: "slow", name: "Fill slow hours", about: "Bring people in when it is quiet.", show: { shop: "rasoi", product: "cold-coffee", look: "bakery" }, line: OFFER,
    hours: ["15:00", "18:00"], days: 14, moods: ["gentle", "cheerful", "straight", "comfort"], offer: { kind: "hours", percent: 10, starts: "15:00", ends: "18:00" }, budget: 1500, daily: 150, per_yes: 2, money: 500, most: 20 },
  { id: "festival", name: "Sankranti and Pongal", about: "Sweets, gifts and full houses.", show: { shop: "gulab", product: "kaju-katli", look: "sweets" }, line: line("For Sankranti and Pongal: ", "संक्रांति के लिए: ", "సంక్రాంతికి: ", "பொங்கலுக்கு: "),
    hours: ["09:00", "22:00"], days: 14, until: "2027-01-17", moods: ["gentle", "cheerful", "straight"], offer: { kind: "more", percent: 10 }, budget: 3000, daily: 300, per_yes: 3, money: 800, most: 20 },
  { id: "back", name: "Bring people back", about: "A small thank you for regulars.", show: { shop: "chai-adda", product: "chai-bun", look: "tea" }, line: line("Come by again: ", "फिर आइए: ", "మళ్ళీ రండి: ", "மறுபடி வாங்க: "),
    hours: ["08:00", "22:00"], days: 30, moods: ["gentle", "cheerful", "straight", "comfort"], offer: { kind: "regular", percent: 10 }, budget: 1500, daily: 100, per_yes: 2, money: 500, most: 20 },
];
export const goalOf = (id) => GOALS.find((g) => g.id === id) ?? GOALS[1];
export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
export const shortDay = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
export function planFor(id, { day, areas, shops, products }) {
  // Extra stock is cleared with a discount, so that starts from something with room for one.
  const g = goalOf(id), room = products.filter((p) => (p.lowest ?? p.price) < p.price), first = (g.id === "stock" && room.length ? room : products).slice(-1).map((p) => p.id), ends = g.until && g.until > day ? g.until : addDays(day, g.days - 1);
  return { goal: g.id, name: `${g.name}, ${shortDay(day)}`, areas, shops, sites: Object.keys(SITES), starts: day, ends, hours: g.hours, reach: 2000, langs: LANGS, moods: g.moods, budget: g.budget, daily: g.daily, per_yes: g.per_yes, most: g.most, money: g.money, products: g.few ? first : [] };
}
export function fillPattern(pattern, lang, { name, detail }) {
  const said = (detail?.[lang] ?? "").trim().replace(/[.।]$/, ""), low = lang === "en" ? said.replace(/^[A-Z](?=[a-z\s])/, (c) => c.toLowerCase()) : said;
  const parts = { "{product}": name[lang].trim(), "{detail}": low };
  return (said ? pattern : pattern.replace(", {detail}", "")).replace(/\{(product|detail)\}/g, (blank) => parts[blank]);
}
