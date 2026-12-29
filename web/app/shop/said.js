// What the page says back to a shopkeeper, on screen and aloud, in the language they spoke.
// The Hindi, Telugu and Tamil are drafts until a fluent speaker has checked them.
import { PRICE } from "../../lib/words.js";

const PERIOD = { hi: ["रात", "सुबह", "दोपहर", "शाम", "रात"], te: ["రాత్రి", "ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"], ta: ["ராத்திரி", "காலை", "மதியம்", "சாயங்காலம்", "ராத்திரி"], kn: ["ರಾತ್ರಿ", "ಬೆಳಿಗ್ಗೆ", "ಮಧ್ಯಾಹ್ನ", "ಸಂಜೆ", "ರಾತ್ರಿ"] };
const MIDNIGHT = { en: "midnight", hi: "रात 12 बजे", te: "అర్ధరాత్రి 12", ta: "ராத்திரி 12 மணி", kn: "ಮಧ್ಯರಾತ್ರಿ 12 ಗಂಟೆ" };
export function clock(time, lang) {
  const [h, m] = time.split(":").map(Number), shown = `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
  if (h % 24 === 0 && !m) return MIDNIGHT[lang];
  if (lang === "en") return h === 12 && !m ? "noon" : `${shown} ${h < 12 ? "am" : "pm"}`;
  const part = PERIOD[lang][h < 4 ? 0 : h < 12 ? 1 : h < 16 ? 2 : h < 20 ? 3 : 4];
  return lang === "hi" ? `${part} ${shown} बजे` : lang === "ta" ? `${part} ${shown} மணி` : lang === "kn" ? `${part} ${shown} ಗಂಟೆ` : `${part} ${shown}`;
}
const LOCALE = { en: "en-IN", hi: "hi-IN", te: "te-IN", ta: "ta-IN", kn: "kn-IN" }, TODAY = { en: "today", hi: "आज", te: "ఈ రోజు", ta: "இன்னைக்கு", kn: "ಇವತ್ತು" }, TOMORROW = { en: "tomorrow", hi: "कल", te: "రేపు", ta: "நாளைக்கு", kn: "ನಾಳೆ" };
export const plus = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
export const dayName = (day, today, lang) => (day === today ? TODAY[lang] : day === plus(today, 1) ? TOMORROW[lang] : new Intl.DateTimeFormat(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`)));
const until = { en: (t) => `until ${t}`, hi: (t) => `${t} तक`, te: (t) => `${t} వరకు`, ta: (t) => `${t} வரைக்கும்`, kn: (t) => `${t} ತನಕ` };
const range = { en: (a, b) => `from ${a} to ${b}`, hi: (a, b) => `${a} से ${b} तक`, te: (a, b) => `${a} నుంచి ${b} వరకు`, ta: (a, b) => `${a}ல இருந்து ${b} வரைக்கும்`, kn: (a, b) => `${a}ಯಿಂದ ${b} ತನಕ` };
const EVERY = { en: "every day", hi: "रोज़", te: "ప్రతి రోజూ", ta: "தினமும்", kn: "ಪ್ರತಿ ದಿನ" };
const OFF = { en: (n) => `${n} percent off`, hi: (n) => `${n} प्रतिशत कम`, te: (n) => `${n} శాతం తక్కువ`, ta: (n) => `${n} சதவீதம் குறைவு`, kn: (n) => `${n} ಪರ್ಸೆಂಟ್ ಕಡಿಮೆ` };
const EVERYTHING = { en: "Everything", hi: "सब चीज़ें", te: "అన్నీ", ta: "எல்லாம்", kn: "ಎಲ್ಲಾ" };
const WHEN = {
  lasthour: { en: "in the last hour before closing", hi: "बंद होने से पहले के आख़िरी घंटे में", te: "మూసే ముందు చివరి గంటలో", ta: "மூடுறதுக்கு முந்தின கடைசி மணி நேரத்துல", kn: "ಮುಚ್ಚೋ ಮುಂಚಿನ ಕೊನೆ ಗಂಟೆಯಲ್ಲಿ" },
  first: { en: "on a first order", hi: "पहले ऑर्डर पर", te: "మొదటి ఆర్డర్‌కి", ta: "முதல் ஆர்டருக்கு", kn: "ಮೊದಲ ಆರ್ಡರ್‌ಗೆ" }, regular: { en: "for people who come back", hi: "फिर से आने वालों के लिए", te: "మళ్ళీ వచ్చిన వాళ్ళకి", ta: "மறுபடி வர்றவங்களுக்கு", kn: "ಮತ್ತೆ ಬರೋರಿಗೆ" },
  more: { en: "when buying for more people", hi: "ज़्यादा लोगों के लिए लेने पर", te: "ఎక్కువ మందికి తీసుకుంటే", ta: "நிறைய பேருக்கு வாங்கினா", kn: "ಜಾಸ್ತಿ ಜನಕ್ಕೆ ತಗೊಂಡ್ರೆ" }, rain: { en: "when it rains", hi: "बारिश होने पर", te: "వాన పడితే", ta: "மழை பெஞ்சா", kn: "ಮಳೆ ಬಂದ್ರೆ" },
  hot: { en: "when it is hot", hi: "गर्मी होने पर", te: "ఎండగా ఉంటే", ta: "வெயிலா இருந்தா", kn: "ಬಿಸಿಲು ಇದ್ರೆ" }, cold: { en: "when it is cold", hi: "ठंड होने पर", te: "చలిగా ఉంటే", ta: "குளிரா இருந்தா", kn: "ಚಳಿ ಇದ್ರೆ" },
};
const LEFT = { en: (n) => `for ${n === 1 ? "the last one" : `the ${n} left`}`, hi: (n) => `बचे हुए ${n} पर`, te: (n) => `మిగిలిన ${n} వాటికి`, ta: (n) => `மீதி இருக்கிற ${n}க்கு`, kn: (n) => `ಉಳಿದಿರೋ ${n}ಕ್ಕೆ` };
const LANG = { en: { en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil", kn: "Kannada", bn: "Bengali" }, hi: { en: "अंग्रेज़ी", hi: "हिन्दी", te: "तेलुगु", ta: "तमिल", kn: "कन्नड़", bn: "बांग्ला" }, te: { en: "ఇంగ్లీష్", hi: "హిందీ", te: "తెలుగు", ta: "తమిళం", kn: "కన్నడ", bn: "బెంగాలీ" }, ta: { en: "இங்கிலீஷ்", hi: "ஹிந்தி", te: "தெலுங்கு", ta: "தமிழ்", kn: "கன்னடம்", bn: "பெங்காலி" }, kn: { en: "ಇಂಗ್ಲಿಷ್", hi: "ಹಿಂದಿ", te: "ತೆಲುಗು", ta: "ತಮಿಳು", kn: "ಕನ್ನಡ", bn: "ಬಂಗಾಳಿ" } };
const list = (words) => words.join(", ");

// The change itself in a few words. `names` finds a product's or a shop's name; `today` is India's date.
export function about(c, { lang, today, names }) {
  const L = lang, what = (ids) => (c.all ? EVERYTHING[L] : list(ids.map((id) => names(id, L))));
  switch (c.do) {
    case "offer": {
      const day = !c.day ? EVERY[L] : dayName(c.day, today, L), when = [];
      if (c.kind === "stock") when.push(LEFT[L](c.units));
      if (WHEN[c.kind]) when.push(WHEN[c.kind][L]);
      if (c.kind === "hours") when.push(c.now ? `${L === "en" ? "" : `${day} `}${until[L](clock(c.ends, L))}${L === "en" ? ` ${day}` : ""}` : `${L === "en" ? "" : `${day} `}${range[L](clock(c.starts, L), clock(c.ends, L))}${L === "en" ? ` ${day}` : ""}`);
      else if (c.ends) when.push(until[L](clock(c.ends, L)));
      if (c.kind === "lasthour" || (c.kind !== "hours" && c.day)) when.push(day);
      return `${what(c.items.map((i) => i.product))}, ${c.items.length === 1 ? PRICE[L](c.items[0].price) : OFF[L](c.percent)}, ${when.join(", ")}`;
    }
    case "stop_offer": return { en: `Stop the offer on ${what(c.products)}`, hi: `${what(c.products)} का ऑफ़र बंद`, te: `${what(c.products)} మీద ఆఫర్ ఆపడం`, ta: `${what(c.products)} ஆஃபர நிறுத்தணும்`, kn: `${what(c.products)} ಆಫರ್ ನಿಲ್ಲಿಸಬೇಕು` }[L];
    case "gone": {
      const back = plus(today, 1) === c.back, day = dayName(c.back, today, L);
      return back ? { en: `No ${what(c.products)} today. Back tomorrow`, hi: `आज ${what(c.products)} नहीं। कल से फिर`, te: `ఈ రోజు ${what(c.products)} లేదు. రేపటి నుంచి మళ్ళీ`, ta: `இன்னைக்கு ${what(c.products)} இல்ல. நாளைல இருந்து மறுபடி`, kn: `ಇವತ್ತು ${what(c.products)} ಇಲ್ಲ. ನಾಳೆಯಿಂದ ಮತ್ತೆ` }[L]
        : { en: `No ${what(c.products)} until ${day}`, hi: `${day} तक ${what(c.products)} नहीं`, te: `${day} వరకు ${what(c.products)} లేదు`, ta: `${day} வரைக்கும் ${what(c.products)} இல்ல`, kn: `${day} ತನಕ ${what(c.products)} ಇಲ್ಲ` }[L];
    }
    case "back": return { en: `${what(c.products)} is available again`, hi: `${what(c.products)} फिर से मिलेगा`, te: `${what(c.products)} మళ్ళీ దొరుకుతుంది`, ta: `${what(c.products)} மறுபடி கிடைக்கும்`, kn: `${what(c.products)} ಮತ್ತೆ ಸಿಗುತ್ತೆ` }[L];
    case "closed": { const day = dayName(c.day, today, L); return { en: `Shop closed ${c.day === today || c.day === plus(today, 1) ? day : `on ${day}`}. No ads that day`, hi: `${day} दुकान बंद। उस दिन विज्ञापन नहीं`, te: `${day} షాపు మూసి ఉంటుంది. ఆ రోజు ప్రకటనలు రావు`, ta: `${day} கடை லீவு. அன்னைக்கு விளம்பரம் வராது`, kn: `${day} ಅಂಗಡಿ ರಜೆ. ಆ ದಿನ ಜಾಹೀರಾತು ಬರಲ್ಲ` }[L]; }
    case "open": return { en: "Shop open again", hi: "दुकान फिर से खुली", te: "షాపు మళ్ళీ తెరిచి ఉంటుంది", ta: "கடை மறுபடி திறந்திருக்கும்", kn: "ಅಂಗಡಿ ಮತ್ತೆ ತೆರೆದಿರುತ್ತೆ" }[L];
    case "hours": return c.open === "00:00" && c.close === "24:00" ? { en: "Open day and night", hi: "दिन रात खुली", te: "రాత్రి పగలు తెరిచి ఉంటుంది", ta: "ராத்திரி பகல் திறந்திருக்கும்", kn: "ಹಗಲು ರಾತ್ರಿ ತೆರೆದಿರುತ್ತೆ" }[L] : { en: `Open ${range.en(clock(c.open, L), clock(c.close, L))}, every day`, hi: `दुकान रोज़ ${range.hi(clock(c.open, L), clock(c.close, L))} खुली`, te: `ప్రతి రోజూ ${range.te(clock(c.open, L), clock(c.close, L))} తెరిచి ఉంటుంది`, ta: `தினமும் ${range.ta(clock(c.open, L), clock(c.close, L))} திறந்திருக்கும்`, kn: `ಪ್ರತಿ ದಿನ ${range.kn(clock(c.open, L), clock(c.close, L))} ತೆರೆದಿರುತ್ತೆ` }[L];
    case "limit": return c.amount === null ? { en: "No daily limit", hi: "रोज़ की कोई सीमा नहीं", te: "రోజు పరిమితి లేదు", ta: "தினசரி வரம்பு இல்ல", kn: "ದಿನದ ಮಿತಿ ಇಲ್ಲ" }[L] : { en: `Spend at most ${PRICE.en(c.amount)} a day`, hi: `रोज़ ज़्यादा से ज़्यादा ${PRICE.hi(c.amount)} ख़र्च`, te: `రోజుకి ఎక్కువలో ఎక్కువ ${PRICE.te(c.amount)} ఖర్చు`, ta: `ஒரு நாளைக்கு அதிகபட்சம் ${PRICE.ta(c.amount)} செலவு`, kn: `ದಿನಕ್ಕೆ ಹೆಚ್ಚಂದ್ರೆ ${PRICE.kn(c.amount)} ಖರ್ಚು` }[L];
    case "push": return c.product ? { en: `Suggest ${names(c.product, L)} first today`, hi: `आज ${names(c.product, L)} सबसे पहले बताएँ`, te: `ఈ రోజు ${names(c.product, L)} ముందుగా చెప్పడం`, ta: `இன்னைக்கு ${names(c.product, L)} முதல்ல சொல்லணும்`, kn: `ಇವತ್ತು ${names(c.product, L)} ಮೊದಲು ಹೇಳಬೇಕು` }[L] : { en: "Nothing special to push today", hi: "आज कुछ ख़ास पहले नहीं", te: "ఈ రోజు ప్రత్యేకంగా ఏదీ ముందు కాదు", ta: "இன்னைக்கு எதையும் முதல்ல சொல்ல வேண்டாம்", kn: "ಇವತ್ತು ಯಾವುದನ್ನೂ ವಿಶೇಷವಾಗಿ ಮೊದಲು ಹೇಳೋದು ಬೇಡ" }[L];
    case "block": return { en: `Don’t send people to ${names(c.shop, L)}`, hi: `लोगों को ${names(c.shop, L)} नहीं भेजना`, te: `ఎవరినీ ${names(c.shop, L)}కి పంపకూడదు`, ta: `யாரையும் ${names(c.shop, L)}க்கு அனுப்பக் கூடாது`, kn: `ಯಾರನ್ನೂ ${names(c.shop, L)}ಗೆ ಕಳಿಸಬಾರದು` }[L];
    case "allow": return { en: `Send people to ${names(c.shop, L)} when you don’t have what they want`, hi: `जो आपके पास न हो, उसके लिए लोगों को ${names(c.shop, L)} भेजना`, te: `మీ దగ్గర లేనిదానికి ${names(c.shop, L)}కి పంపడం`, ta: `உங்ககிட்ட இல்லாததுக்கு ${names(c.shop, L)}க்கு அனுப்பணும்`, kn: `ನಿಮ್ಮ ಹತ್ರ ಇಲ್ಲದ್ದಕ್ಕೆ ${names(c.shop, L)}ಗೆ ಕಳಿಸಬೇಕು` }[L];
    case "langs": return { en: `Your shop speaks ${list(c.langs.map((l) => LANG.en[l]))}`, hi: `आपकी दुकान की भाषाएँ: ${list(c.langs.map((l) => LANG.hi[l]))}`, te: `మీ షాపు మాట్లాడే భాషలు: ${list(c.langs.map((l) => LANG.te[l]))}`, ta: `உங்க கடை பேசுற மொழிகள்: ${list(c.langs.map((l) => LANG.ta[l]))}`, kn: `ನಿಮ್ಮ ಅಂಗಡಿ ಮಾತಾಡೋ ಭಾಷೆಗಳು: ${list(c.langs.map((l) => LANG.kn[l]))}` }[L];
    case "product": return { en: `New: ${c.name.en}, ${PRICE.en(c.price)}`, hi: `नई चीज़: ${c.name.hi || c.name.en}, ${PRICE.hi(c.price)}`, te: `కొత్తది: ${c.name.te || c.name.en}, ${PRICE.te(c.price)}`, ta: `புதுசு: ${c.name.en}, ${PRICE.ta(c.price)}`, kn: `ಹೊಸದು: ${c.name.en}, ${PRICE.kn(c.price)}` }[L];
    default: return "";
  }
}
const END = { en: ".", hi: "।", te: ".", ta: ".", kn: "." };
export const readBack = (text, lang) => `${text}${END[lang]} ${{ en: "Shall I?", hi: "कर दें?", te: "చేయమంటారా?", ta: "பண்ணலாமா?", kn: "ಮಾಡಲಾ?" }[lang]}`;

export const SAY = {
  en: {
    which: (all) => `Which one? You sell ${all}.`, price: "What price? Say the amount in rupees.", until: "Until what time?", day: "Which day?", hours: "From what time to what time?", amount: "How many rupees a day?", shop: (all) => (all ? `Which shop? Near you: ${all}.` : "There is no other shop near you yet."), langs: "Which languages? English, Hindi, Telugu, Tamil or Kannada.",
    unclear: "I didn’t get that. Say it once more, like: pakoda 55 rupees until 8.", nothing: "I couldn’t hear you. Tap and say it again.", passed: "That time has already passed. Until what time?",
    that: "Shall I make it that?", low: (name, wanted, best) => `${wanted ? PRICE.en(wanted) : "Free"} is too low for ${name}. The lowest it can be is ${PRICE.en(best)}.`, always: "Your shop never closes, so it has no last hour. From what time to what time?", big: (wanted, best) => `${wanted ? `${wanted} percent is too much` : "Giving it free isn’t possible"}. The most is ${best} percent.`,
    higher: (name, base) => `${name} is already ${PRICE.en(base)}. An offer has to be lower.`, none: (name) => `${name} can’t have an offer right now.`, noads: (name) => `No campaign is running for ${name}, so it can’t have an offer now.`, money: "The money set aside for discounts is used up, so no new offer can start.", full: (name) => `${name} already has three offers. Stop one first.`, nooffer: "There is no offer of yours to stop.",
    ask: (text, brand) => `${text}. ${brand} has to agree to that. Shall I ask them?`, instead: (text) => `Do this instead: ${text}`, asked: (brand) => `Sent to ${brand}. I’ll show it here when they answer.`,
    done: "Done.", recording: "Done. Now I’m recording it.", kept: "Okay. Nothing changed.", undone: "Undone. It is as it was before.", nothingUndo: "There is nothing to undo.", undo: (text) => `Undo this? ${text}.`, several: "One thing at a time. Tell me the rest after this.",
    order: (n, name, from) => `New order. ${n} ${name}.${from ? ` Sent to you by ${from}.` : ""}`,
  },
  hi: {
    which: (all) => `कौन सी चीज़? आपके पास है: ${all}।`, price: "क्या दाम रखें? रुपये में बताइए।", until: "कितने बजे तक?", day: "किस दिन?", hours: "कितने बजे से कितने बजे तक?", amount: "रोज़ कितने रुपये?", shop: (all) => (all ? `कौन सी दुकान? आपके पास: ${all}।` : "आपके पास अभी कोई और दुकान नहीं है।"), langs: "कौन सी भाषाएँ? अंग्रेज़ी, हिन्दी, तेलुगु, तमिल या कन्नड़।",
    unclear: "समझ नहीं आया। एक बार फिर कहिए, जैसे: पकौड़ा 55 रुपये, 8 बजे तक।", nothing: "आवाज़ नहीं आई। दबाकर फिर कहिए।", passed: "वह समय निकल चुका है। कितने बजे तक?",
    that: "इतना कर दें?", low: (name, wanted, best) => `${name} के लिए ${wanted ? PRICE.hi(wanted) : "मुफ़्त"} बहुत कम है। सबसे कम ${PRICE.hi(best)} हो सकता है।`, always: "आपकी दुकान कभी बंद नहीं होती, इसलिए आख़िरी घंटा नहीं है। कितने बजे से कितने बजे तक?", big: (wanted, best) => `${wanted ? `${wanted} प्रतिशत बहुत ज़्यादा है` : "मुफ़्त नहीं दे सकते"}। सबसे ज़्यादा ${best} प्रतिशत हो सकता है।`,
    higher: (name, base) => `${name} पहले से ${PRICE.hi(base)} का है। ऑफ़र में दाम इससे कम होना चाहिए।`, none: (name) => `${name} पर अभी ऑफ़र नहीं लग सकता।`, noads: (name) => `${name} का अभी कोई विज्ञापन नहीं चल रहा, इसलिए ऑफ़र नहीं लग सकता।`, money: "छूट के लिए रखे पैसे ख़त्म हो गए, इसलिए नया ऑफ़र नहीं लग सकता।", full: (name) => `${name} पर पहले से तीन ऑफ़र हैं। पहले एक बंद कीजिए।`, nooffer: "आपका कोई ऑफ़र चालू नहीं है।",
    ask: (text, brand) => `${text}। यह ${brand} की सीमा से बाहर है। ${brand} से पूछें?`, instead: (text) => `इसकी जगह यह करें: ${text}`, asked: (brand) => `${brand} को भेज दिया। जवाब यहीं दिखेगा।`,
    done: "हो गया।", recording: "हो गया। अब रिकॉर्डिंग चल रही है।", kept: "ठीक है। कुछ नहीं बदला।", undone: "वापस ले लिया। सब पहले जैसा है।", nothingUndo: "वापस लेने के लिए कुछ नहीं है।", undo: (text) => `इसे वापस लें? ${text}।`, several: "एक बार में एक बात। बाक़ी इसके बाद बताइए।",
    order: (n, name, from) => `नया ऑर्डर। ${n} ${name}।${from ? ` ${from} ने भेजा है।` : ""}`,
  },
  te: {
    which: (all) => `ఏది? మీ దగ్గర ఉన్నవి: ${all}.`, price: "ధర ఎంత? రూపాయల్లో చెప్పండి.", until: "ఎన్ని గంటల వరకు?", day: "ఏ రోజు?", hours: "ఎన్ని గంటల నుంచి ఎన్ని గంటల వరకు?", amount: "రోజుకి ఎన్ని రూపాయలు?", shop: (all) => (all ? `ఏ షాపు? మీ దగ్గర్లో: ${all}.` : "మీ దగ్గర్లో ఇంకా వేరే షాపు లేదు."), langs: "ఏ భాషలు? ఇంగ్లీష్, హిందీ, తెలుగు, తమిళం, కన్నడ.",
    unclear: "అర్థం కాలేదు. ఇంకోసారి చెప్పండి, ఇలా: పకోడీ 55 రూపాయలు, 8 వరకు.", nothing: "మీ మాట వినపడలేదు. నొక్కి మళ్ళీ చెప్పండి.", passed: "ఆ సమయం దాటిపోయింది. ఎన్ని గంటల వరకు?",
    that: "అలా చేయమంటారా?", low: (name, wanted, best) => `${name}కి ${wanted ? PRICE.te(wanted) : "ఉచితం"} చాలా తక్కువ. తక్కువలో తక్కువ ${PRICE.te(best)}.`, always: "మీ షాపు ఎప్పుడూ మూయరు, కాబట్టి చివరి గంట లేదు. ఎన్ని గంటల నుంచి ఎన్ని గంటల వరకు?", big: (wanted, best) => `${wanted ? `${wanted} శాతం చాలా ఎక్కువ` : "ఉచితంగా ఇవ్వలేం"}. ఎక్కువలో ఎక్కువ ${best} శాతం.`,
    higher: (name, base) => `${name} ధర ఇప్పటికే ${PRICE.te(base)}. ఆఫర్ ధర అంతకంటే తక్కువ ఉండాలి.`, none: (name) => `${name}కి ఇప్పుడు ఆఫర్ పెట్టలేం.`, noads: (name) => `${name}కి ఇప్పుడు ప్రకటనలు నడవడం లేదు, అందుకే ఆఫర్ పెట్టలేం.`, money: "తగ్గింపుల కోసం పెట్టిన డబ్బు అయిపోయింది, అందుకే కొత్త ఆఫర్ పెట్టలేం.", full: (name) => `${name}కి ఇప్పటికే మూడు ఆఫర్లు ఉన్నాయి. ముందు ఒకటి ఆపండి.`, nooffer: "ఆపడానికి మీ ఆఫర్ ఏదీ లేదు.",
    ask: (text, brand) => `${text}. ఇది ${brand} పెట్టిన పరిమితి దాటింది. ${brand}ని అడగమంటారా?`, instead: (text) => `దీని బదులు ఇలా చేయండి: ${text}`, asked: (brand) => `${brand}కి పంపించాం. జవాబు ఇక్కడే కనిపిస్తుంది.`,
    done: "అయిపోయింది.", recording: "అయిపోయింది. ఇప్పుడు రికార్డ్ అవుతోంది.", kept: "సరే. ఏమీ మార్చలేదు.", undone: "వెనక్కి తీసుకున్నాం. ముందులాగే ఉంది.", nothingUndo: "వెనక్కి తీసుకోవడానికి ఏమీ లేదు.", undo: (text) => `దీన్ని వెనక్కి తీసుకోమంటారా? ${text}.`, several: "ఒకసారికి ఒకటే. మిగతావి దీని తర్వాత చెప్పండి.",
    order: (n, name, from) => `కొత్త ఆర్డర్. ${n} ${name}.${from ? ` ${from} పంపించారు.` : ""}`,
  },
  ta: {
    which: (all) => `எது? உங்ககிட்ட இருக்கிறது: ${all}.`, price: "என்ன விலை? ரூபாய்ல சொல்லுங்க.", until: "எத்தனை மணி வரைக்கும்?", day: "எந்த நாள்?", hours: "எத்தனை மணில இருந்து எத்தனை மணி வரைக்கும்?", amount: "ஒரு நாளைக்கு எத்தனை ரூபாய்?", shop: (all) => (all ? `எந்த கடை? உங்க பக்கத்துல: ${all}.` : "உங்க பக்கத்துல இன்னும் வேற கடை இல்ல."), langs: "எந்த மொழிகள்? இங்கிலீஷ், ஹிந்தி, தெலுங்கு, தமிழ், கன்னடம்.",
    unclear: "புரியல. இன்னொரு தடவை சொல்லுங்க, இப்படி: பிரியாணி 125 ரூபாய், 8 மணி வரைக்கும்.", nothing: "உங்க குரல் கேக்கல. அழுத்தி மறுபடி சொல்லுங்க.", passed: "அந்த நேரம் தாண்டிடுச்சு. எத்தனை மணி வரைக்கும்?",
    that: "அப்படி பண்ணலாமா?", low: (name, wanted, best) => `${name}க்கு ${wanted ? PRICE.ta(wanted) : "இலவசம்"} ரொம்ப குறைவு. குறைஞ்சது ${PRICE.ta(best)}.`, always: "உங்க கடை எப்பவும் மூடாது, அதனால கடைசி மணி நேரம் இல்ல. எத்தனை மணில இருந்து எத்தனை மணி வரைக்கும்?", big: (wanted, best) => `${wanted ? `${wanted} சதவீதம் ரொம்ப அதிகம்` : "இலவசமா குடுக்க முடியாது"}. அதிகபட்சம் ${best} சதவீதம்.`,
    higher: (name, base) => `${name} ஏற்கனவே ${PRICE.ta(base)}. ஆஃபர் விலை அதவிட குறைவா இருக்கணும்.`, none: (name) => `${name}க்கு இப்ப ஆஃபர் போட முடியாது.`, noads: (name) => `${name}க்கு இப்ப விளம்பரம் ஓடல, அதனால ஆஃபர் போட முடியாது.`, money: "தள்ளுபடிக்கு வெச்ச பணம் தீந்துடுச்சு, அதனால புது ஆஃபர் போட முடியாது.", full: (name) => `${name}க்கு ஏற்கனவே மூணு ஆஃபர் இருக்கு. முதல்ல ஒண்ண நிறுத்துங்க.`, nooffer: "நிறுத்த உங்க ஆஃபர் எதுவும் இல்ல.",
    ask: (text, brand) => `${text}. இது ${brand} வெச்ச வரம்ப தாண்டுது. ${brand}கிட்ட கேக்கலாமா?`, instead: (text) => `இதுக்கு பதிலா இப்படி: ${text}`, asked: (brand) => `${brand}க்கு அனுப்பியாச்சு. பதில் இங்கேயே தெரியும்.`,
    done: "முடிஞ்சுது.", recording: "முடிஞ்சுது. இப்ப ரெக்கார்ட் ஆகுது.", kept: "சரி. எதுவும் மாறல.", undone: "திரும்ப எடுத்தாச்சு. முன்ன மாதிரியே இருக்கு.", nothingUndo: "திரும்ப எடுக்க எதுவும் இல்ல.", undo: (text) => `இத திரும்ப எடுக்கலாமா? ${text}.`, several: "ஒரு நேரத்துல ஒண்ணு. மீதிய இதுக்கு அப்புறம் சொல்லுங்க.",
    order: (n, name, from) => `புது ஆர்டர். ${n} ${name}.${from ? ` ${from} அனுப்பினாங்க.` : ""}`,
  },
  kn: {
    which: (all) => `ಯಾವುದು? ನಿಮ್ಮ ಹತ್ರ ಇರೋದು: ${all}.`, price: "ಎಷ್ಟು ಬೆಲೆ? ರೂಪಾಯಿಯಲ್ಲಿ ಹೇಳಿ.", until: "ಎಷ್ಟು ಗಂಟೆ ತನಕ?", day: "ಯಾವ ದಿನ?", hours: "ಎಷ್ಟು ಗಂಟೆಯಿಂದ ಎಷ್ಟು ಗಂಟೆ ತನಕ?", amount: "ದಿನಕ್ಕೆ ಎಷ್ಟು ರೂಪಾಯಿ?", shop: (all) => (all ? `ಯಾವ ಅಂಗಡಿ? ನಿಮ್ಮ ಹತ್ತಿರ: ${all}.` : "ನಿಮ್ಮ ಹತ್ತಿರ ಇನ್ನೂ ಬೇರೆ ಅಂಗಡಿ ಇಲ್ಲ."), langs: "ಯಾವ ಭಾಷೆಗಳು? ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ, ತೆಲುಗು, ತಮಿಳು, ಕನ್ನಡ.",
    unclear: "ಅರ್ಥ ಆಗಲಿಲ್ಲ. ಇನ್ನೊಂದು ಸಲ ಹೇಳಿ, ಹೀಗೆ: ಬಿರಿಯಾನಿ 125 ರೂಪಾಯಿ, 8 ಗಂಟೆ ತನಕ.", nothing: "ನಿಮ್ಮ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಒತ್ತಿ ಮತ್ತೆ ಹೇಳಿ.", passed: "ಆ ಸಮಯ ದಾಟಿಹೋಗಿದೆ. ಎಷ್ಟು ಗಂಟೆ ತನಕ?",
    that: "ಹಾಗೆ ಮಾಡಲಾ?", low: (name, wanted, best) => `${name}ಗೆ ${wanted ? PRICE.kn(wanted) : "ಉಚಿತ"} ತುಂಬಾ ಕಡಿಮೆ. ಕನಿಷ್ಠ ${PRICE.kn(best)}.`, always: "ನಿಮ್ಮ ಅಂಗಡಿ ಯಾವಾಗಲೂ ಮುಚ್ಚಲ್ಲ, ಹಾಗಾಗಿ ಕೊನೆ ಗಂಟೆ ಇಲ್ಲ. ಎಷ್ಟು ಗಂಟೆಯಿಂದ ಎಷ್ಟು ಗಂಟೆ ತನಕ?", big: (wanted, best) => `${wanted ? `${wanted} ಪರ್ಸೆಂಟ್ ತುಂಬಾ ಜಾಸ್ತಿ` : "ಉಚಿತವಾಗಿ ಕೊಡೋಕಾಗಲ್ಲ"}. ಹೆಚ್ಚಂದ್ರೆ ${best} ಪರ್ಸೆಂಟ್.`,
    higher: (name, base) => `${name} ಈಗಾಗಲೇ ${PRICE.kn(base)}. ಆಫರ್ ಬೆಲೆ ಅದಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.`, none: (name) => `${name}ಗೆ ಈಗ ಆಫರ್ ಹಾಕೋಕಾಗಲ್ಲ.`, noads: (name) => `${name}ಗೆ ಈಗ ಜಾಹೀರಾತು ನಡೀತಿಲ್ಲ, ಹಾಗಾಗಿ ಆಫರ್ ಹಾಕೋಕಾಗಲ್ಲ.`, money: "ರಿಯಾಯಿತಿಗೆ ಇಟ್ಟ ಹಣ ಮುಗಿದಿದೆ, ಹಾಗಾಗಿ ಹೊಸ ಆಫರ್ ಹಾಕೋಕಾಗಲ್ಲ.", full: (name) => `${name}ಗೆ ಈಗಾಗಲೇ ಮೂರು ಆಫರ್ ಇವೆ. ಮೊದಲು ಒಂದನ್ನ ನಿಲ್ಲಿಸಿ.`, nooffer: "ನಿಲ್ಲಿಸೋಕೆ ನಿಮ್ಮ ಆಫರ್ ಯಾವುದೂ ಇಲ್ಲ.",
    ask: (text, brand) => `${text}. ಇದು ${brand} ಇಟ್ಟ ಮಿತಿ ದಾಟುತ್ತೆ. ${brand} ಹತ್ರ ಕೇಳಲಾ?`, instead: (text) => `ಇದರ ಬದಲು ಹೀಗೆ: ${text}`, asked: (brand) => `${brand}ಗೆ ಕಳಿಸಿದ್ದೀವಿ. ಉತ್ತರ ಇಲ್ಲೇ ಕಾಣಿಸುತ್ತೆ.`,
    done: "ಆಯ್ತು.", recording: "ಆಯ್ತು. ಈಗ ರೆಕಾರ್ಡ್ ಆಗ್ತಿದೆ.", kept: "ಸರಿ. ಏನೂ ಬದಲಾಗಿಲ್ಲ.", undone: "ವಾಪಸ್ ತಗೊಂಡ್ವಿ. ಮುಂಚಿನ ಹಾಗೇ ಇದೆ.", nothingUndo: "ವಾಪಸ್ ತಗೊಳ್ಳೋಕೆ ಏನೂ ಇಲ್ಲ.", undo: (text) => `ಇದನ್ನ ವಾಪಸ್ ತಗೊಳ್ಳಲಾ? ${text}.`, several: "ಒಂದು ಸಲಕ್ಕೆ ಒಂದು. ಉಳಿದಿದ್ದು ಇದಾದ ಮೇಲೆ ಹೇಳಿ.",
    order: (n, name, from) => `ಹೊಸ ಆರ್ಡರ್. ${n} ${name}.${from ? ` ${from} ಕಳಿಸಿದ್ರು.` : ""}`,
  },
};
