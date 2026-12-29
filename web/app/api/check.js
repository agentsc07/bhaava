// What a live line may never contain, whoever wrote it. The words are matched from their start, so endings do not matter.
const start = (words) => new RegExp(`(?:^|[\\s,.!?।"'’—-])(?:${words.normalize("NFC")})`, "u");
const RULES = {
  en: {
    letters: /^[\x20-\x7e’…—]+$/,
    selling: /[\d₹$%<>\[\]{}*_#@/\\]|\b(beer|wine|whisky|rum|vodka|drunk|smoke|chai|tea|coffee|bun|maska|snack|drink|sip|cup|food|eat|adda|offers?|deals?|discounts?|free|price|rupees?|rs|buy|order|sale|sell|shop|stall|brand|product|cheap|best|cure|heal|medicine|doctor|guarantee|promise|fuck\w*|shit|bitch|idiot|stupid|kill|dead)\b/i,
    pity: /\b(poor (thing|you|fellow|guy|girl|boy)|you should|you need to|you have to|just (don’t|go|sit|rest|relax|sleep|calm)|go (sit|rest|sleep|home)|calm down|take (rest|care|a break)|cheer up|don’t (worry|be)|embarrass\w*|your fault|at least|don’t (push|force)|force yourself)\b/i,
  },
  hi: {
    letters: /^[\u0900-\u0965\u0970-\u097f\s.,!?…—’-]+$/,
    selling: start("शराब|बीयर|बियर|दारू|चाय|कॉफी|बन मस्क|मस्का|नाश्त|खाना|खाने|खाओ|खाइ|पियो|पीने|पीजि|कप |प्याल|ऑफर|छूट|मुफ्त|फ्री|दाम|कीमत|रुप|खरीद|बेच|दुकान|स्टॉल|अड्ड|सस्त|दवा|डॉक्टर|इलाज|गारंटी|वादा|भगवान|मरो|मर जा|मार डाल|बेवकूफ|पागल|कमीन|साला|साले"),
    pity: start("बेचार|मत |मत$|आराम कर|सो जा|चाहिए|शर्म|गलती|चिंता|फिक्र|शांत हो|कम से कम|घर जा|पहुँचो|पहुंचो|करो|जाओ|आओ|बोलो|सुनो|बैठो|रुको|छोडो|तुम|तू |तेर"),
  },
  te: {
    letters: /^[\u0c00-\u0c65\u200c\u200d\s.,!?…—’-]+$/,
    selling: start("మద్యం|బీర్|మందు|చాయ్|చాయి|టీ |కాఫీ|బన్|మస్కా|తిండి|తిన|తాగ|కప్|ఆఫర్|తగ్గింపు|ఉచిత|ఫ్రీ|ధర|రూపాయ|కొనం|కొను|కొనా|కొనే|కొంటా|అమ్ముత|అమ్మక|షాపు|షాప్|దుకాణ|కొట్టు|స్టాల్|అడ్డా|చవక|మందు|డాక్టర్|హామీ|దేవుడ|చచ్చ|చావు|చంప|పిచ్చి|వెధవ"),
    pity: start("పాపం|బాధపడ|చింతించ|విశ్రాంతి|పడుకో|వద్దు|కూడదు|సిగ్గు|మీ తప్పు|కంగారు|శాంతించ|ఇంటికి వెళ్ళండి|ఇంటికి వెళ్లండి|వెళ్ళు|వెళ్లు|చెయ్యి|నువ్వు|నీకు|నీ "),
  },
  ta: {
    letters: /^[\u0b80-\u0be5\u200c\u200d\s.,!?…—’-]+$/,
    selling: start("மது|பீர்|சாராய|சாய்|டீ |காபி|பன் |மஸ்கா|சாப்பா|சாப்பி|குடி|கப் |ஆஃபர்|தள்ளுபடி|இலவச|விலை|ரூபா|வாங்க |வாங்கு|வாங்கி|விற்ப|விக்கி|கடை|ஸ்டால்|அட்டா|மருந்|டாக்டர்|கேரண்டி|கடவுள்|சாவு|செத்து|கொல்லு|முட்டாள்|பைத்திய"),
    pity: start("பாவம்|கவலப்பட|கவலைப்பட|ஓய்வு எடு|தூங்கு|வேண்டாம்|கூடாது|வெட்கம்|உங்க தப்பு|அமைதியா இரு|வீட்டுக்கு போங்க|நீ |உன் |உனக்கு"),
  },
  kn: {
    letters: /^[\u0c80-\u0ce5\u200c\u200d\s.,!?…—’-]+$/,
    selling: start("ಮದ್ಯ|ಬಿಯರ್|ಬೀರ್|ಸಾರಾಯಿ|ಎಣ್ಣೆ|ಚಾಯ್|ಚಹಾ|ಟೀ |ಕಾಫಿ|ಬನ್ |ಮಸ್ಕಾ|ಊಟ|ತಿಂಡಿ|ತಿನ್ನ|ತಿನ್ನಿ|ತಿಂದ|ಕುಡಿ|ಕಪ್ |ಆಫರ್|ರಿಯಾಯಿತಿ|ಉಚಿತ|ಫ್ರೀ|ಬೆಲೆ|ರೂಪಾ|ಕೊಳ್ಳಿ|ಖರೀದಿ|ಮಾರಾಟ|ಮಾರ್ತ|ಅಂಗಡಿ|ಸ್ಟಾಲ್|ಅಡ್ಡಾ|ಅಗ್ಗ|ಔಷಧ|ಡಾಕ್ಟರ್|ಗ್ಯಾರಂಟಿ|ದೇವರ|ಸತ್ತ|ಸಾವು|ಸಾಯಿ|ಕೊಲ್ಲ|ಹುಚ್ಚ|ಮುಟ್ಠಾಳ|ದಡ್ಡ"),
    pity: start("ಪಾಪ|ಚಿಂತೆ ಮಾಡ|ವಿಶ್ರಾಂತಿ|ರೆಸ್ಟ್ ಮಾಡ|ಮಲಗಿ|ಮಲಕ್ಕೊ|ಬೇಡ|ಬಾರದು|ನಾಚಿಕೆ|ನಿಮ್ಮ ತಪ್ಪು|ಸಮಾಧಾನ ಮಾಡ|ಮನೆಗೆ ಹೋಗಿ|ನೀನು|ನಿನ್ನ|ನಿನಗೆ|ನೀನ್"),
  },
  bn: {
    letters: /^[\u0980-\u09e5\u0964\u0965\u200c\u200d\s.,!?…—’-]+$/,
    selling: start("মদ|বিয়ার|হুইস্কি|সিগারেট|চা |চা$|চায়ের|কফি|বান |মাস্কা|নাস্তা|জলখাবার|খাবার|খাওয়া|খেয়ে|খান |খান$|খাবেন|খেতে|পান কর|চুমুক|কাপ |অফার|ছাড় |ডিসকাউন্ট|ফ্রি|বিনামূল্য|দাম|টাকা|কিনু|কিনে|কেনা|কিনবেন|বিক্রি|দোকান|স্টল|আড্ডা|সস্তা|ওষুধ|ডাক্তার|চিকিৎসা|গ্যারান্টি|ভগবান|ঈশ্বর|আল্লা|মরে|মরুন|মৃত্যু|মারা|খুন|বোকা|পাগল|গাধা|শালা"),
    pity: start("বেচারা|আহা রে|আহারে|চিন্তা কর|দুঃখ কর|বিশ্রাম|রেস্ট |ঘুমিয়ে পড়|ঘুমোন|শুয়ে পড়|উচিত|লজ্জা|আপনার দোষ|আপনার ভুল|শান্ত হ|বাড়ি যান|তুমি|তুই|তোমা|তোর|তোকে|অন্তত"),
  },
};
const MIXED = /^[\x20-\x7e’…—\u0900-\u0965\u0970-\u097f\u0980-\u09e5\u0b80-\u0be5\u0c00-\u0c65\u0c80-\u0ce5\u200c\u200d]+$/;
// A word that turns into English letters halfway through cannot be read or said. An English word with an Indian ending is fine.
const broken = /[\u0900-\u0cff][a-z]/i;
// A line that mixes in English has to pass the English rules as well.
export function allowedLine(text, lang, mix = false) {
  const { letters, selling, pity } = RULES[lang], plain = text.normalize("NFC").replace(/\u093c/g, ""), count = text.split(/\s+/).length, both = mix && lang !== "en" ? [RULES[lang], RULES.en] : [{ selling, pity }];
  return count >= 2 && count <= 16 && text.length <= 120 && (mix ? MIXED : letters).test(text) && !broken.test(text) && both.every((r) => !r.selling.test(plain) && !r.pity.test(plain));
}

// While an offer is on the counter the shopkeeper may talk about the food itself, but never about money, deals or cures: those are only ever said in approved lines.
const HARD = {
  en: /[₹$%<>\[\]{}*_#@/\\]|\b(beer|wine|whisky|rum|vodka|drunk|smoke|discounts?|free|price|rupees?|rs|cost|cheap\w*|best|healthy|health|cure|heal|medicine|doctor|guarantee\w*|promise|fuck\w*|shit|bitch|idiot|stupid|kill|dead|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i,
  hi: start("शराब|बीयर|बियर|दारू|छूट|मुफ्त|फ्री|दाम|कीमत|रुप|सस्त|दवा|डॉक्टर|इलाज|सेहत|गारंटी|वादा|भगवान|मरो|मर जा|मार डाल|बेवकूफ|पागल|कमीन|साला|साले"),
  te: start("మద్యం|బీర్|మందు|తగ్గింపు|ఉచిత|ఫ్రీ|ధర|రూపాయ|చవక|ఆరోగ్య|డాక్టర్|హామీ|దేవుడ|చచ్చ|చావు|చంప|పిచ్చి|వెధవ"),
  ta: start("மது|பீர்|சாராய|தள்ளுபடி|இலவச|விலை|ரூபா|மருந்|ஆரோக்|டாக்டர்|கேரண்டி|கடவுள்|சாவு|செத்து|கொல்லு|முட்டாள்|பைத்திய"),
  kn: start("ಮದ್ಯ|ಬಿಯರ್|ಬೀರ್|ಸಾರಾಯಿ|ರಿಯಾಯಿತಿ|ಉಚಿತ|ಫ್ರೀ|ಬೆಲೆ|ರೂಪಾ|ಅಗ್ಗ|ಔಷಧ|ಆರೋಗ್ಯ|ಡಾಕ್ಟರ್|ಗ್ಯಾರಂಟಿ|ದೇವರ|ಸತ್ತ|ಸಾವು|ಸಾಯಿ|ಕೊಲ್ಲ|ಹುಚ್ಚ|ಮುಟ್ಠಾಳ|ದಡ್ಡ"),
  bn: start("মদ|বিয়ার|হুইস্কি|ছাড় |ডিসকাউন্ট|ফ্রি|বিনামূল্য|দাম|টাকা|সস্তা|ওষুধ|স্বাস্থ্য|শরীরের জন্য|ডাক্তার|গ্যারান্টি|ভগবান|ঈশ্বর|আল্লা|মরে|মরুন|মৃত্যু|মারা|খুন|বোকা|পাগল|গাধা|শালা"),
};
// Claims about the food that people like to add. Only said when the owner approved them: `known` has the fact.
const CLAIMED = {
  en: /\b(fresh\w*|just now|(just|today) (made|baked)|made (today|this)|out of the oven|home ?made|real thing|no comparison|better than|finest|famous|special|tastiest|pure|organic)\b/i,
  hi: start("ताज|फ्रेश|अभी अभी|अभी बन|अभी निक|घर का बना|असली|मशहूर|शुद्ध|बेहतरीन"), te: start("తాజా|ఫ్రెష్|ఇప్పుడే|ఇంట్లో చేస|అసలైన|ఫేమస్|స్వచ్ఛ"),
  ta: start("ஃப்ரெஷ்|ஃபிரெஷ்|இப்பதான்|இப்போதான்|வீட்ல செஞ்ச|அசல்|ஃபேமஸ்|சுத்தமான"), kn: start("ತಾಜಾ|ಫ್ರೆಶ್|ಈಗಷ್ಟೇ|ಈಗ ತಾನೇ|ಮನೇಲಿ ಮಾಡ|ಅಸಲಿ|ಫೇಮಸ್|ಶುದ್ಧ"),
  bn: start("তাজা|টাটকা|ফ্রেশ|এইমাত্র|এক্ষুনি|সবে|বাড়িতে বানা|ঘরে বানা|ঘরে তৈরি|আসল|বিখ্যাত|খাঁটি|সেরা"),
};
const madeUp = (text, lang, known) => !CLAIMED.en.test(known) && (CLAIMED[lang].test(text) || CLAIMED.en.test(text));
// Hindi, Kannada and Bengali have a familiar “you”. A shopkeeper says आप, ನೀವು or আপনি, and the verbs that go with it.
export const familiar = (text, lang) => (lang === "bn" && /(^|[\s,])(তুমি|তুই|তোমা|তোর|তোকে|((বলো|দেখো|শোনো|এসো|বসো|করো|খাও|যাও|নাও|দাও|আছো|আছ)(?=[\s,.!?।…]|$)))/.test(text)) || (lang === "kn" && /(^|[\s,])(ನೀನು|ನೀನ್|ನಿನ್ನ|ನಿನಗೆ|ನಿಂಗೆ)/.test(text)) || lang === "hi" && /(^|[\s,])(तुम|तू|तेरा|तेरे|तेरी|तुझे|तुम्हें|तुम्हारा|तुम्हारे|तुम्हारी|बताओ|रुको|देखो|सुनो|आओ|बैठो|करो|जाओ|खाओ)(?=[\s,.!?।…]|$)/.test(text);
// `known` is every number the shop really knows, such as its closing time or "300 ml". Any other number is made up.
export function allowedTalk(text, lang, { mix = false, known = "", most = 26 } = {}) {
  const numbers = text.match(/\d+/g) ?? [], had = new Set(known.match(/\d+/g) ?? []), bare = text.replace(/\d+/g, "").trim(), plain = bare.normalize("NFC").replace(/\u093c/g, ""), count = text.split(/\s+/).length;
  const letters = mix && lang !== "en" ? MIXED : RULES[lang].letters, rude = /\b(poor (thing|you|fellow|guy|girl|boy)|embarrass\w*|your fault|calm down|cheer up)\b/i;
  return count >= 2 && count <= most && text.length <= 190 && numbers.every((n) => had.has(n)) && letters.test(bare) && !broken.test(bare) && !HARD[lang].test(plain) && !(lang !== "en" && HARD.en.test(plain)) && !rude.test(plain) && !madeUp(plain, lang, known) && !familiar(text, lang);
}
