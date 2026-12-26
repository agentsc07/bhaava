// Four stall templates: how the stall looks, and a line pattern for each mood and language. {product} and {detail} are filled
// from the form; {price} and {shop} stay blank so that code always fills in the right ones. Hindi and Telugu are drafts.
const offer = { en: "{product}, {detail}, {price}, from {shop}.", hi: "{product}, {detail}, {price}, {shop} से।", te: "{product}, {detail}, {price}, {shop} నుంచి." };
const short = { en: "{product}. Want the details?", hi: "{product}। सुनेंगे?", te: "{product}. వింటారా?" };
export const TEMPLATES = [
  { look: "tea", name: "Tea stall", shop: "chai-adda", icon: "ginger-tea", about: "Hot drinks and small snacks.", lines: {
    offer, straight: short,
    gentle: { en: "{product}, maybe?", hi: "{product} बताएँ?", te: "{product} చెప్పమంటారా?" },
    cheerful: { en: "This calls for {product}! Shall I tell you?", hi: "इस पर तो {product}! बताएँ?", te: "దీనికి {product} ఉండాల్సిందే! చెప్పమంటారా?" },
  } },
  { look: "restaurant", name: "Home-style restaurant", shop: "rasoi", icon: "dal-makhani", about: "Meals for days without cooking.", lines: {
    offer,
    gentle: { en: "No cooking today? {product}, maybe?", hi: "आज रसोई को छुट्टी? {product} बताएँ?", te: "ఈ రోజు వంటకు సెలవా? {product} చెప్పమంటారా?" },
    cheerful: { en: "Let’s eat well today! {product}, shall I tell you?", hi: "आज कुछ अच्छा खाते हैं! {product} बताएँ?", te: "ఈ రోజు బాగా తిందాం! {product} చెప్పమంటారా?" },
    straight: { en: "{product} for today. Want the details?", hi: "आज के लिए {product}। सुनेंगे?", te: "ఈ రోజుకి {product}. వింటారా?" },
  } },
  { look: "grocery", name: "Grocery shop", shop: "lakshmi", icon: "namkeen", about: "Packets, staples and quick things for home.", lines: {
    offer,
    gentle: { en: "Something easy for home? {product}, maybe?", hi: "घर के लिए कुछ आसान? {product} बताएँ?", te: "ఇంటికి ఏదైనా సులువుగా? {product} చెప్పమంటారా?" },
    cheerful: { en: "{product} would go well with this! Shall I tell you?", hi: "इसके साथ {product}! बताएँ?", te: "దీనితో {product} బాగుంటుంది! చెప్పమంటారా?" },
    straight: { en: "{product}. Shall I tell you?", hi: "{product}। बताएँ?", te: "{product}. చెప్పమంటారా?" },
  } },
  { look: "sweets", name: "Sweet shop", shop: "gulab", icon: "gulab-jamun", about: "Sweets for good news and small treats.", lines: {
    offer, straight: short,
    gentle: { en: "Something sweet? {product}, maybe?", hi: "कुछ मीठा? {product} बताएँ?", te: "ఏదైనా తీపి? {product} చెప్పమంటారా?" },
    cheerful: { en: "Let’s have something sweet! {product}, shall I tell you?", hi: "इस पर मुँह मीठा हो जाए! {product} बताएँ?", te: "దీనికి నోరు తీపి చేసుకోవాలి! {product} చెప్పమంటారా?" },
  } },
];
export function fillPattern(pattern, lang, { name, detail }) {
  const said = (detail?.[lang] ?? "").trim().replace(/[.।]$/, ""), low = lang === "en" ? said.replace(/^[A-Z](?=[a-z\s])/, (c) => c.toLowerCase()) : said;
  const parts = { "{product}": name[lang].trim(), "{detail}": low };
  return (said ? pattern : pattern.replace(", {detail}", "")).replace(/\{(product|detail)\}/g, (blank) => parts[blank]);
}
export const LANGUAGES = { en: "English", hi: "Hindi", te: "Telugu" }, LANGS = Object.keys(LANGUAGES);
export const KINDS = { gentle: "Soft question", cheerful: "Happy question", straight: "Quick question", offer: "The offer" };
export const SITES = { music: "Music", story: "Stories", video: "Video", news: "News and cricket" };
