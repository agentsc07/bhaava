// What a live line may never contain, whoever wrote it. The words are matched from their start, so endings do not matter.
const start = (words) => new RegExp(`(?:^|[\\s,.!?।"'’—-])(?:${words})`, "u");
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
};
const MIXED = /^[\x20-\x7e’…—\u0900-\u0965\u0970-\u097f\u0b80-\u0be5\u0c00-\u0c65\u200c\u200d]+$/;
// A line that mixes in English has to pass the English rules as well.
export function allowedLine(text, lang, mix = false) {
  const { letters, selling, pity } = RULES[lang], plain = text.normalize("NFC").replace(/\u093c/g, ""), count = text.split(/\s+/).length, both = mix && lang !== "en" ? [RULES[lang], RULES.en] : [{ selling, pity }];
  return count >= 2 && count <= 16 && text.length <= 120 && (mix ? MIXED : letters).test(text) && both.every((r) => !r.selling.test(plain) && !r.pity.test(plain));
}
