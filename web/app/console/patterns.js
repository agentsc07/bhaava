// What a brand starts from. A goal fills in every question, so the owner only changes what is different for them.
// {product} and {detail} are filled from the form; {price} and {shop} stay blank so that code always fills in the right ones.
// The Hindi, Telugu, Tamil, Kannada and Bengali are drafts for a fluent speaker.
export const LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }, LANGS = Object.keys(LANGUAGES);
export const OWN_NAMES = { en: "English", hi: "हिन्दी", te: "తెలుగు", ta: "தமிழ்", kn: "ಕನ್ನಡ", bn: "বাংলা" };
export const MOODS = { gentle: "Soft", cheerful: "Happy", straight: "Quick", comfort: "Comforting" };
export const SITES = { music: "Music", story: "Stories", video: "Video", news: "News and cricket", web: "Websites", link: "A link you share", poster: "A poster to scan", sound: "Sound only" };
export const LOOK_NAMES = {
  tea: "Tea stall", restaurant: "Restaurant", darshini: "Darshini", grocery: "Grocery shop", sweets: "Sweet shop", juice: "Juice stall", bakery: "Bakery", fruit: "Fruit cart", flowers: "Flower stall", clothes: "Clothes shop",
  stationery: "Stationery shop", repair: "Phone repair", salon: "Salon", delivery: "Delivery", counter: "Your own colours",
};
// Every kind of shop, each with its own name, first language, keeper, street and goods. The ones with `shop` are the sample shops themselves, so everything about them is read from there.
// The rest are only for the gallery. Hindi, Telugu, Tamil, Kannada and Bengali are drafts for a fluent speaker.
const N = (en, hi, te, ta, kn, bn) => ({ en, hi, te, ta, kn, bn }), only = (name, lang, keeper, street, time, icon, price, product, detail) => ({ name, lang, keeper, street, time, product: { icon, price, name: product, detail } });
export const GALLERY = {
  tea: { shop: "chai-adda", time: "dusk" }, restaurant: { shop: "amma-mess", time: "noon" }, darshini: { shop: "namma-darshini", time: "morning" }, grocery: { shop: "lakshmi", time: "morning" }, sweets: { shop: "gulab", time: "night" }, juice: { shop: "taaza", time: "noon" },
  bakery: { shop: "noor", time: "morning" }, fruit: { shop: "selvi", time: "morning" }, flowers: { shop: "malligai", time: "dusk" },
  clothes: only(N("Reshma Textiles", "रेशमा टेक्सटाइल्स", "రేష్మా టెక్స్‌టైల్స్", "ரேஷ்மா டெக்ஸ்டைல்ஸ்", "ರೇಷ್ಮಾ ಟೆಕ್ಸ್‌ಟೈಲ್ಸ್", "রেশমা টেক্সটাইলস"), "te", "woman", "avenue", "noon", "shirt", 450, N("School uniform", "स्कूल यूनिफ़ॉर्म", "స్కూల్ యూనిఫాం", "ஸ்கூல் யூனிஃபார்ம்", "ಸ್ಕೂಲ್ ಯೂನಿಫಾರ್ಮ್", "স্কুল ইউনিফর্ম"), N("One cotton shirt", "एक सूती कमीज़", "ఒక కాటన్ చొక్కా", "ஒரு காட்டன் சட்டை", "ಒಂದು ಕಾಟನ್ ಶರ್ಟ್", "একটা সুতির শার্ট")),
  stationery: only(N("Saraswati Book Depot", "सरस्वती बुक डिपो", "సరస్వతి బుక్ డిపో", "சரஸ்வதி புக் டிப்போ", "ಸರಸ್ವತಿ ಬುಕ್ ಡಿಪೋ", "সরস্বতী বুক ডিপো"), "hi", "man", "lane", "dusk", "notebook", 120, N("Exam kit", "परीक्षा किट", "పరీక్ష కిట్", "தேர்வு கிட்", "ಪರೀಕ್ಷೆ ಕಿಟ್", "পরীক্ষার কিট"), N("Notebook, pens, scale", "कॉपी, पेन, स्केल", "నోట్‌బుక్, పెన్నులు, స్కేలు", "நோட்டு, பேனா, ஸ்கேல்", "ನೋಟ್‌ಬುಕ್, ಪೆನ್ನು, ಸ್ಕೇಲ್", "খাতা, পেন, স্কেল")),
  repair: only(N("Imran Mobiles", "इमरान मोबाइल्स", "ఇమ్రాన్ మొబైల్స్", "இம்ரான் மொபைல்ஸ்", "ಇಮ್ರಾನ್ ಮೊಬೈಲ್ಸ್", "ইমরান মোবাইলস"), "hi", "young_man", "highway", "night", "phone", 150, N("Screen guard", "स्क्रीन गार्ड", "స్క్రీన్ గార్డ్", "ஸ்க்ரீன் கார்டு", "ಸ್ಕ್ರೀನ್ ಗಾರ್ಡ್", "স্ক্রিন গার্ড"), N("Fitted while you wait", "रुकिए, अभी लगा देंगे", "వెంటనే వేసి ఇస్తాం", "உடனே போட்டு தருவோம்", "ಈಗಲೇ ಹಾಕಿ ಕೊಡ್ತೀವಿ", "দাঁড়ান, এখনই লাগিয়ে দিচ্ছি")),
  salon: only(N("Rani Beauty Parlour", "रानी ब्यूटी पार्लर", "రాణి బ్యూటీ పార్లర్", "ராணி ப்யூட்டி பார்லர்", "ರಾಣಿ ಬ್ಯೂಟಿ ಪಾರ್ಲರ್", "রানি বিউটি পার্লার"), "en", "student", "avenue", "dusk", "comb", 200, N("Haircut", "हेयरकट", "హెయిర్‌కట్", "ஹேர்கட்", "ಹೇರ್‌ಕಟ್", "হেয়ারকাট"), N("Mehendi on request", "मेहंदी भी", "మెహందీ కూడా", "மெஹந்தியும் உண்டு", "ಮೆಹಂದಿನೂ ಇದೆ", "মেহেন্দিও আছে")),
  delivery: { shop: "lakhmela", time: "night" },
  counter: only(N("Your brand", "आपका ब्रांड", "మీ బ్రాండ్", "உங்க பிராண்ட்", "ನಿಮ್ಮ ಬ್ರಾಂಡ್", "আপনার ব্র্যান্ড"), "en", "man", "highway", "morning", "parcel", 199, N("Your product", "आपकी चीज़", "మీ వస్తువు", "உங்க பொருள்", "ನಿಮ್ಮ ವಸ್ತು", "আপনার জিনিস"), N("In your own colours", "आपके अपने रंगों में", "మీ రంగుల్లో", "உங்க நிறத்தில்", "ನಿಮ್ಮ ಬಣ್ಣಗಳಲ್ಲಿ", "আপনার নিজের রঙে")),
};
const line = (en, hi, te, ta, kn, bn = "") => ({
  en: `${en}{product}, {detail}, {price}, from {shop}.`, hi: `${hi}{product}, {detail}, {price}, {shop} से।`, te: `${te}{product}, {detail}, {price}, {shop} నుంచి.`, ta: `${ta}{product}, {detail}, {price}, {shop}ல இருந்து.`, kn: `${kn}{product}, {detail}, {price}, {shop}ನಿಂದ.`, bn: `${bn}{product}, {detail}, {price}, {shop} থেকে।`,
});
export const OFFER = line("", "", "", "", "");
// `show` is the shop and the thing in the picture; the stall looks like that shop. `offer` is the discount that comes switched on. `days` is how long it runs, counting today.
export const GOALS = [
  { id: "new", name: "Introduce something new", about: "For the first time someone meets it.", show: { shop: "taaza", product: "nimbu-soda" }, line: line("New here: ", "नया आया है: ", "కొత్తగా వచ్చింది: ", "புதுசா வந்திருக்கு: ", "ಹೊಸದಾಗಿ ಬಂದಿದೆ: ", "নতুন এসেছে: "),
    hours: ["09:00", "21:00"], days: 14, moods: ["gentle", "cheerful", "straight"], offer: { kind: "first", percent: 10 }, budget: 2000, daily: 200, per_yes: 3, money: 500, most: 20, few: true },
  { id: "today", name: "Sell more today", about: "A push from now until you close.", show: { shop: "amma-mess", product: "meals" }, line: OFFER,
    hours: ["16:00", "24:00"], days: 1, moods: ["gentle", "cheerful", "straight", "comfort"], offer: { kind: "lasthour", percent: 15 }, budget: 500, daily: 500, per_yes: 2, money: 300, most: 20 },
  { id: "stock", name: "Clear stock", about: "Until the extra pieces are gone.", show: { shop: "lakshmi", product: "namkeen" }, line: line("Still some left: ", "अभी बचे हैं: ", "ఇంకా కొన్ని ఉన్నాయి: ", "இன்னும் கொஞ்சம் இருக்கு: ", "ಇನ್ನೂ ಸ್ವಲ್ಪ ಉಳಿದಿದೆ: ", "এখনও কিছু আছে: "),
    hours: ["10:00", "22:00"], days: 7, moods: ["gentle", "cheerful", "straight"], offer: { kind: "stock", percent: 15, units: 20 }, budget: 1000, daily: 200, per_yes: 2, money: 500, most: 25, few: true },
  { id: "slow", name: "Fill slow hours", about: "Bring people in when it is quiet.", show: { shop: "noor", product: "osmania" }, line: OFFER,
    hours: ["15:00", "18:00"], days: 14, moods: ["gentle", "cheerful", "straight", "comfort"], offer: { kind: "hours", percent: 10, starts: "15:00", ends: "18:00" }, budget: 1500, daily: 150, per_yes: 2, money: 500, most: 20 },
  { id: "festival", name: "Sankranti and Pongal", about: "Sweets, gifts and full houses.", show: { shop: "gulab", product: "kaju-katli" }, line: line("For Sankranti and Pongal: ", "संक्रांति के लिए: ", "సంక్రాంతికి: ", "பொங்கலுக்கு: ", "ಸಂಕ್ರಾಂತಿಗೆ: ", "সংক্রান্তির জন্য: "),
    hours: ["09:00", "22:00"], days: 14, until: "2027-01-17", moods: ["gentle", "cheerful", "straight"], offer: { kind: "more", percent: 10 }, budget: 3000, daily: 300, per_yes: 3, money: 800, most: 20 },
  { id: "back", name: "Bring people back", about: "A small thank you for regulars.", show: { shop: "chai-adda", product: "chai-bun" }, line: line("Come by again: ", "फिर आइए: ", "మళ్ళీ రండి: ", "மறுபடி வாங்க: ", "ಮತ್ತೆ ಬನ್ನಿ: ", "আবার আসুন: "),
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
  const parts = { "{product}": (name[lang] ?? name.en).trim(), "{detail}": low };
  return (said ? pattern : pattern.replace(", {detail}", "")).replace(/\{(product|detail)\}/g, (blank) => parts[blank]);
}
