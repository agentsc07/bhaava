// A whole campaign as one plain sentence, in pieces. Joined with spaces the pieces read as the sentence; each `part` names the question that changes it.
// Pure, so the console and the shop's phone page both use it in the browser. The Hindi and Telugu are drafts for a fluent speaker.
const rupees = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const NAMES = {
  en: { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" },
  hi: { en: "अंग्रेज़ी", hi: "हिन्दी", te: "तेलुगु", ta: "तमिल", kn: "कन्नड़", bn: "बांग्ला" },
  te: { en: "ఇంగ్లీష్", hi: "హిందీ", te: "తెలుగు", ta: "తమిళం", kn: "కన్నడ", bn: "బెంగాలీ" },
};
const list = (words, and) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${and} ${words.at(-1)}`);

// "16:00" as people say it: 4 pm, शाम 4 बजे, సాయంత్రం 4.
const PERIOD = { hi: ["रात", "सुबह", "दोपहर", "शाम", "रात"], te: ["రాత్రి", "ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"] };
export function clock(time, lang = "en") {
  const [h, m] = time.split(":").map(Number), hour = h % 24, shown = `${hour % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
  if (lang === "en") return !m && hour === 0 ? "midnight" : !m && hour === 12 ? "noon" : `${shown} ${hour < 12 ? "am" : "pm"}`;
  return `${PERIOD[lang][hour < 4 ? 0 : hour < 12 ? 1 : hour < 16 ? 2 : hour < 20 ? 3 : 4]} ${shown}`;
}

const WHY = {
  lasthour: { en: "in the last hour", hi: "आख़िरी घंटे में", te: "చివరి గంటలో" },
  hours: { en: "at set times", hi: "तय समय पर", te: "చెప్పిన సమయంలో" },
  stock: { en: "while extra stock lasts", hi: "ज़्यादा स्टॉक रहने तक", te: "ఎక్కువ స్టాక్ ఉన్నంత వరకు" },
  first: { en: "on a first order", hi: "पहले ऑर्डर पर", te: "మొదటి ఆర్డర్‌కి" },
  regular: { en: "for regulars", hi: "फिर आने वालों को", te: "మళ్ళీ వచ్చిన వాళ్ళకి" },
  more: { en: "when buying for more people", hi: "ज़्यादा लोगों के लिए लेने पर", te: "ఎక్కువ మందికి తీసుకుంటే" },
  rain: { en: "when it rains", hi: "बारिश में", te: "వాన పడితే" },
  hot: { en: "when it is hot", hi: "गर्मी में", te: "ఎండగా ఉంటే" },
  cold: { en: "when it is cold", hi: "ठंड में", te: "చలిగా ఉంటే" },
};
// Prices are whole rupees, so 15% off ₹79 is ₹68, which is 13.9%. This gives back the round percent an owner would have set.
const ROUND = [...Array.from({ length: 18 }, (_, i) => (i + 1) * 5), ...Array.from({ length: 90 }, (_, i) => i + 1)];
export const percentOf = (base, price) => (price >= base ? 0 : ROUND.find((n) => Math.ceil(base * (1 - n / 100)) === price) ?? Math.round((1 - price / base) * 100));
// Only the discounts the owner's own limits would let through are promised.
function best(rules, products, campaign) {
  const on = rules.filter((r) => r.on_ !== 0 && (!r.campaign || r.campaign === campaign.id)).flatMap((r) => {
    const p = products.find((x) => x.id === r.product), off = p ? ((p.price - r.price) / p.price) * 100 : 0;
    return off > 0 && r.price >= (p.lowest ?? p.price) && off <= (campaign.most ?? 90) + 1e-9 ? [{ kind: r.kind, off: percentOf(p.price, r.price) }] : [];
  });
  return { most: Math.max(0, ...on.map((r) => r.off)), kinds: [...new Set(on.sort((a, b) => b.off - a.off).map((r) => r.kind))].filter((k) => WHY[k]) };
}

export function describe({ campaign: c, products = [], rules = [], shops = [], areas = [], lang = "en" }) {
  const l = NAMES[lang] ? lang : "en", named = (x) => x.name?.[l] || x.name?.en || "";
  const mine = products.filter((p) => (!p.brand || !c.brand || p.brand === c.brand) && p.active !== 0 && (!c.products?.length || c.products.includes(p.id)));
  const places = areas.filter((a) => (c.areas ?? []).includes(a.id)).map(named), sellers = shops.filter((s) => (c.shops ?? []).includes(s.id)).map(named), langs = (c.langs ?? []).filter((x) => NAMES[l][x]).map((x) => NAMES[l][x]);
  const [from, to] = c.hours ?? ["00:00", "24:00"], allDay = from === "00:00" && to === "24:00", { most, kinds } = best(rules, mine, c), when = kinds.slice(0, 2).map((k) => WHY[k][l]), n = mine.length;
  const km = c.reach ? (c.reach < 1000 ? { en: `${c.reach} m`, hi: `${c.reach} मीटर`, te: `${c.reach} మీటర్ల` } : { en: `${c.reach / 1000} km`, hi: `${c.reach / 1000} किमी`, te: `${c.reach / 1000} కి.మీ` })[l] : null;
  // One area or two are named; more are counted. With no area at all, the shops say where.
  const spots = places.length ? places : sellers, say = {
    en: {
      what: !n ? "Selling nothing yet," : n === 1 ? `Selling ${named(mine[0])}` : `Selling ${n} things`,
      where: km ? `within ${km},` : !spots.length ? "nowhere yet," : spots.length < 3 ? `${places.length ? "around" : "from"} ${list(spots, "and")},` : `${places.length ? "in" : "from"} ${spots.length} ${places.length ? "areas" : "shops"},`,
      when: allDay ? "all day," : `${clock(from)} to ${clock(to)},`,
      sound: langs.length ? `in ${list(langs, "and")}.` : "in no language yet.",
      offers: most ? `Up to ${most}% off ${list(when, "or")}.` : "No discounts.",
      money: c.daily ? `${rupees(c.daily)} a day.` : c.budget ? `${rupees(c.budget)} in all.` : "No budget yet.",
    },
    hi: {
      what: !n ? "अभी कुछ नहीं बिक रहा," : n === 1 ? `${named(mine[0])},` : `${n} चीज़ें,`,
      where: km ? `${km} के अंदर,` : !spots.length ? "अभी कोई जगह नहीं," : spots.length < 3 ? `${list(spots, "और")} में,` : `${spots.length} ${places.length ? "इलाक़ों" : "दुकानों"} में,`,
      when: allDay ? "पूरे दिन," : `${clock(from, "hi")} बजे से ${clock(to, "hi")} बजे तक,`,
      sound: langs.length ? `${list(langs, "और")} में।` : "अभी कोई भाषा नहीं।",
      offers: most ? `${list(when, "या")} ${most}% तक की छूट।` : "कोई छूट नहीं।",
      money: c.daily ? `रोज़ ${rupees(c.daily)}।` : c.budget ? `कुल ${rupees(c.budget)}।` : "अभी बजट नहीं है।",
    },
    te: {
      what: !n ? "ఇంకా ఏమీ అమ్మడం లేదు," : n === 1 ? `${named(mine[0])},` : `${n} వస్తువులు,`,
      where: km ? `${km} లోపు,` : !spots.length ? "ఇంకా ఏ చోటూ లేదు," : spots.length < 3 ? `${spots.join(", ")}${places.length ? (spots.length > 1 ? " ప్రాంతాల్లో" : " ప్రాంతంలో") : "లో"},` : `${spots.length} ${places.length ? "ప్రాంతాల్లో" : "షాపుల్లో"},`,
      when: allDay ? "రోజంతా," : `${clock(from, "te")} నుంచి ${clock(to, "te")} వరకు,`,
      sound: !langs.length ? "ఇంకా ఏ భాషా లేదు." : langs.length === 1 ? `${langs[0]}లో.` : `${langs.join(", ")} భాషల్లో.`,
      offers: most ? `${when.join(" లేదా ")} ${most}% వరకు తగ్గింపు.` : "తగ్గింపులు లేవు.",
      money: c.daily ? `రోజుకి ${rupees(c.daily)}.` : c.budget ? `మొత్తం ${rupees(c.budget)}.` : "ఇంకా బడ్జెట్ లేదు.",
    },
  }[l];
  return ["what", "where", "when", "sound", "offers", "money"].map((part) => ({ part, text: say[part] }));
}
export const sentence = (about) => describe(about).map((p) => p.text).join(" ");
