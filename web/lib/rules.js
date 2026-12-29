// What the owner decides about price. One engine, used by the live ad, the console, the shop's phone and “Try a customer”.
// Nothing here takes a mood, a feeling or anything about who someone is, so none of them can ever move a price.
export const KINDS = {
  lasthour: { name: "Last hour", say: { en: "{off} off, it’s the last hour.", hi: "{off} कम, दुकान बंद होने वाली है।", te: "{off} తక్కువ, షాపు మూసే సమయం కదా.", ta: "{off} குறைவு, கடை மூடுற நேரம்.", kn: "{off} ಕಡಿಮೆ, ಅಂಗಡಿ ಮುಚ್ಚೋ ಸಮಯ.", bn: "{off} কম, দোকান বন্ধ হওয়ার সময় হল।" } },
  hours: { name: "Between two times", say: { en: "{off} off, just for these hours.", hi: "{off} कम, बस इस समय के लिए।", te: "{off} తక్కువ, ఈ సమయానికి మాత్రమే.", ta: "{off} குறைவு, இந்த நேரத்துக்கு மட்டும்.", kn: "{off} ಕಡಿಮೆ, ಈ ಸಮಯಕ್ಕೆ ಮಾತ್ರ.", bn: "{off} কম, শুধু এই সময়টুকুর জন্য।" } },
  stock: { name: "Too much stock", say: { en: "{off} off, until these are gone.", hi: "{off} कम, जब तक ये बचे हैं।", te: "{off} తక్కువ, ఇవి అయిపోయే వరకు.", ta: "{off} குறைவு, இது தீர்ற வரைக்கும்.", kn: "{off} ಕಡಿಮೆ, ಇದು ಮುಗಿಯೋ ತನಕ.", bn: "{off} কম, এগুলো শেষ না হওয়া পর্যন্ত।" } },
  first: { name: "First order from this shop", say: { en: "{off} off, it’s your first order here.", hi: "{off} कम, यहाँ से आपका पहला ऑर्डर है।", te: "{off} తక్కువ, ఇక్కడ మీ మొదటి ఆర్డర్ కదా.", ta: "{off} குறைவு, இங்க உங்க முதல் ஆர்டர்.", kn: "{off} ಕಡಿಮೆ, ಇಲ್ಲಿ ನಿಮ್ಮ ಮೊದಲ ಆರ್ಡರ್.", bn: "{off} কম, এখানে এটা আপনার প্রথম অর্ডার।" } },
  regular: { name: "Regular", say: { en: "{off} off, because you came back.", hi: "{off} कम, क्योंकि आप फिर आए।", te: "{off} తక్కువ, మీరు మళ్ళీ వచ్చారు కదా.", ta: "{off} குறைவு, நீங்க மறுபடி வந்தீங்க இல்ல.", kn: "{off} ಕಡಿಮೆ, ನೀವು ಮತ್ತೆ ಬಂದ್ರಿ ಅಲ್ವಾ.", bn: "{off} কম, আপনি আবার এলেন তাই।" } },
  more: { name: "Buying for more", say: { en: "{off} off, since it’s for more than one.", hi: "{off} कम, क्योंकि एक से ज़्यादा लोगों के लिए है।", te: "{off} తక్కువ, ఒకరికంటే ఎక్కువ మందికి కదా.", ta: "{off} குறைவு, ஒருத்தருக்கு மேல இருக்கீங்க இல்ல.", kn: "{off} ಕಡಿಮೆ, ಒಬ್ಬರಿಗಿಂತ ಜಾಸ್ತಿ ಇದ್ದೀರಿ ಅಲ್ವಾ.", bn: "{off} কম, একজনের বেশি লোকের জন্য তাই।" } },
  rain: { name: "When it rains", say: { en: "{off} off, because it’s raining.", hi: "{off} कम, क्योंकि बारिश हो रही है।", te: "{off} తక్కువ, వాన పడుతోంది కదా.", ta: "{off} குறைவு, மழை பெய்யுது இல்ல.", kn: "{off} ಕಡಿಮೆ, ಮಳೆ ಬರ್ತಿದೆ ಅಲ್ವಾ.", bn: "{off} কম, বৃষ্টি পড়ছে তাই।" } },
  hot: { name: "When it is hot", say: { en: "{off} off, because it’s hot out.", hi: "{off} कम, क्योंकि बाहर गर्मी है।", te: "{off} తక్కువ, బయట ఎండగా ఉంది కదా.", ta: "{off} குறைவு, வெளிய வெயில் இல்ல.", kn: "{off} ಕಡಿಮೆ, ಹೊರಗೆ ಬಿಸಿಲು ಅಲ್ವಾ.", bn: "{off} কম, বাইরে গরম তাই।" } },
  cold: { name: "When it is cold", say: { en: "{off} off, because it’s cold out.", hi: "{off} कम, क्योंकि बाहर ठंड है।", te: "{off} తక్కువ, బయట చలిగా ఉంది కదా.", ta: "{off} குறைவு, வெளிய குளிர் இல்ல.", kn: "{off} ಕಡಿಮೆ, ಹೊರಗೆ ಚಳಿ ಅಲ್ವಾ.", bn: "{off} কম, বাইরে ঠান্ডা তাই।" } },
};
export const MOST_RULES = 3;
const minutes = (time) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };
// Some hours run past midnight. 00:00 to 24:00 is all day.
export const within = (from, to, time) => (from < to ? from <= time && time < to : time >= from || time < to);
export function lastHour({ open, close }, time) {
  if (open === "00:00" && close === "24:00") return false;
  const left = (minutes(close) - minutes(time) + 1440) % 1440;
  return left > 0 && left <= 60;
}
// now: { day, time }. weather: { rain, hot, cold }. visitor: { first, regular, more }, each only from what the person chose to share or said.
export function applies(rule, { shop, now, weather = {}, visitor = {} }) {
  if (!rule.on_ || (rule.day && rule.day !== now.day) || (rule.shop && rule.shop !== shop.id)) return false;
  if (rule.ends && rule.kind !== "hours" && now.time >= rule.ends) return false;
  switch (rule.kind) {
    case "lasthour": return lastHour(shop, now.time);
    case "hours": return within(rule.starts || "00:00", rule.ends || "24:00", now.time);
    case "stock": return rule.used < rule.units;
    case "first": case "regular": case "more": return visitor[rule.kind] === true;
    case "rain": case "hot": case "cold": return weather[rule.kind] === true;
    default: return false;
  }
}
export const basePrice = (product, stock) => stock?.price ?? product.price;
export const lowestOf = (product) => product.lowest ?? product.price;
// Why the owner's own limits would refuse a price, whoever asked for it.
export function overLimit(price, base, product, campaign) {
  if (price >= base) return "not lower";
  if (price < lowestOf(product)) return "below the lowest price";
  if (((base - price) / base) * 100 > campaign.most + 1e-9) return "above the biggest discount";
  return null;
}
// One rule at a time: the one best for the customer. `ready` says whether a rule's spoken line has passed its check.
export function priceFor({ product, stock, campaign, rules, shop, now, weather, visitor, ready = () => true }) {
  const base = basePrice(product, stock);
  const good = rules.filter((r) => r.product === product.id && r.campaign === campaign.id && applies(r, { shop, now, weather, visitor }) && (r.on_ === 2 ? r.price < base : !overLimit(r.price, base, product, campaign))
    && campaign.given + (base - r.price) <= campaign.money && ready(r)).sort((a, b) => a.price - b.price || a.id.localeCompare(b.id));
  return good.length ? { price: good[0].price, was: base, rule: good[0] } : { price: base, was: null, rule: null };
}
// A percentage becomes one known price per product, in whole rupees and never past a limit.
export function percentPrice(base, percent, lowest) { return Math.max(lowest, Math.ceil(base * (1 - percent / 100))); }
export function ruleProblems(rule, { product, base, campaign, others = [] }) {
  const wrong = [];
  if (!KINDS[rule.kind]) wrong.push("Choose what the discount is for.");
  if (!Number.isInteger(rule.price) || rule.price < 1) wrong.push("Enter the discounted price in whole rupees.");
  else {
    const over = overLimit(rule.price, base, product, campaign);
    if (over === "not lower") wrong.push(`The price has to be lower than ₹${base}.`);
    if (over === "below the lowest price") wrong.push(`₹${rule.price} is below your lowest price, ₹${lowestOf(product)}.`);
    if (over === "above the biggest discount") wrong.push(`That is more than your biggest discount, ${campaign.most}%.`);
  }
  if (rule.kind === "stock" && !(Number.isInteger(rule.units) && rule.units > 0)) wrong.push("Say how many are left.");
  if (rule.kind === "hours" && (!/^\d\d:\d\d$/.test(rule.starts) || !/^\d\d:\d\d$/.test(rule.ends) || rule.starts === rule.ends)) wrong.push("Choose the two times.");
  if (others.filter((r) => r.on_ && r.id !== rule.id).length >= MOST_RULES) wrong.push("A product can have at most three offers. Switch one off first.");
  return wrong;
}
