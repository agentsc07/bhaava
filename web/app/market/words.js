// Everything the page itself says. Product and shop names come from the listing. Hindi, Telugu and Tamil are drafts until a fluent speaker has checked them.
const at = (hhmm) => { const [h, min] = hhmm.split(":").map(Number); return { h: h % 24, clock: h % 12 || 12, min, mm: String(min).padStart(2, "0") }; };
const part = (h, [morning, noon, evening, night]) => (h >= 4 && h < 12 ? morning : h >= 12 && h < 16 ? noon : h >= 16 && h < 20 ? evening : night);
const HI = ["सुबह", "दोपहर", "शाम", "रात"], TE = ["ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"];
const en = (t) => { const { h, clock, min, mm } = at(t); return `${clock}${min ? `:${mm}` : ""} ${h < 12 ? "am" : "pm"}`; };
const hi = (t) => { const { h, clock, min, mm } = at(t); return `${part(h, HI)} ${clock}${min ? `:${mm}` : ""} बजे`; };
const te = (t) => { const { h, clock, min, mm } = at(t); return `${part(h, TE)} ${min ? `${clock}:${mm}` : `${clock} గంటల`}`; };
const TA = ["காலை", "மதியம்", "மாலை", "இரவு"];
const ta = (t) => { const { h, clock, min, mm } = at(t); return `${part(h, TA)} ${clock}${min ? `:${mm}` : ""} மணி`; };
const km = (m) => (Math.round(m / 100) / 10).toString();

export const WORDS = {
  en: {
    order: "Place order", ordering: "Placing it", sample: "Sample order. No payment, nothing is delivered.", placed: "Order sent to the shop", making: "They are getting it ready", ready: "Ready", readyWhy: "The shop just marked it ready.", retryOrder: "That didn’t go through. Please try again.",
    expired: "This offer has ended", expiredWhy: "An offer lasts half an hour after your yes.", look: "Orders start from a yes in the ad.",
    why: { lasthour: "Lower because the shop is in its last hour", hours: "Lower at this time of day", stock: "Lower until these are gone", first: "Lower on your first order here", regular: "Lower because you came back", more: "Lower because it is for more than one", rain: "Lower because it is raining", hot: "Lower because it is hot out", cold: "Lower because it is cold out" }, was: "Before",
    remember: "Remember me here", keeps: "Keeps only this shop and this item, in this browser.", kept: "Remembered in this browser: this shop and this item.", forget: "Forget me", forgotten: "Forgotten. Nothing is kept.",
    returnTo: { music: "Back to your music", story: "Back to your story", video: "Back to your video", news: "Back to the news", other: "Close" },
    loading: "Getting this ready", away: (m) => (m < 1000 ? `${m} m away` : `${km(m)} km away`),
    open: "Open now", closed: "Closed now", hours: (a, b) => (b === "24:00" ? "all day and all night" : `${en(a)} to ${en(b)}`),
    quantity: "Quantity", less: "One less", more: "One more", total: "Total",
    gone: "This isn’t available right now", goneWhy: "The shop may have run out, or may not be selling it at the moment.",
    failed: "This page didn’t load", failedWhy: "Check your internet connection, then try again.", retry: "Try again",
    back: "Back to the demo", invented: "Jholabaari, the shop and the brand are invented.",
  },
  hi: {
    order: "ऑर्डर कीजिए", ordering: "ऑर्डर जा रहा है", sample: "नमूना ऑर्डर। कोई पैसा नहीं लगेगा, कुछ डिलीवर नहीं होगा।", placed: "ऑर्डर दुकान तक पहुँच गया", making: "दुकान में तैयार हो रहा है", ready: "तैयार है", readyWhy: "दुकान ने अभी बताया कि यह तैयार है।", retryOrder: "ऑर्डर नहीं जा पाया। दोबारा कोशिश कीजिए।",
    expired: "यह ऑफ़र ख़त्म हो गया", expiredWhy: "आपकी हाँ के बाद ऑफ़र आधे घंटे तक रहता है।", look: "ऑर्डर विज्ञापन में हाँ कहने से शुरू होता है।",
    why: { lasthour: "दुकान बंद होने वाली है, इसलिए कम", hours: "इस समय के लिए कम", stock: "जब तक ये बचे हैं, तब तक कम", first: "यहाँ से आपका पहला ऑर्डर है, इसलिए कम", regular: "आप फिर आए, इसलिए कम", more: "एक से ज़्यादा लोगों के लिए है, इसलिए कम", rain: "बारिश हो रही है, इसलिए कम", hot: "बाहर गर्मी है, इसलिए कम", cold: "बाहर ठंड है, इसलिए कम" }, was: "पहले",
    remember: "मुझे यहाँ याद रखिए", keeps: "बस यह दुकान और यह चीज़, और वह भी इसी ब्राउज़र में।", kept: "इस ब्राउज़र में याद है: यह दुकान और यह चीज़।", forget: "मुझे भूल जाइए", forgotten: "भूल गए। कुछ नहीं रखा।",
    returnTo: { music: "वापस संगीत पर", story: "वापस कहानी पर", video: "वापस वीडियो पर", news: "वापस ख़बरों पर", other: "बंद कीजिए" },
    loading: "तैयार हो रहा है", away: (m) => (m < 1000 ? `${m} मीटर दूर` : `${km(m)} किमी दूर`),
    open: "अभी खुला है", closed: "अभी बंद है", hours: (a, b) => (b === "24:00" ? "दिन रात खुला" : `${hi(a)} से ${hi(b)} तक`),
    quantity: "मात्रा", less: "एक कम करें", more: "एक और बढ़ाएँ", total: "कुल",
    gone: "यह अभी उपलब्ध नहीं है", goneWhy: "हो सकता है दुकान में यह ख़त्म हो गया हो, या अभी न मिल रहा हो।",
    failed: "यह पेज नहीं खुल पाया", failedWhy: "अपना इंटरनेट देख लें, फिर दोबारा कोशिश करें।", retry: "दोबारा कोशिश करें",
    back: "डेमो पर वापस जाएँ", invented: "Jholabaari, यह दुकान और इसका ब्रांड काल्पनिक हैं।",
  },
  te: {
    order: "ఆర్డర్ చేయండి", ordering: "ఆర్డర్ వెళ్తోంది", sample: "నమూనా ఆర్డర్. డబ్బులు కట్ అవ్వవు, ఏదీ డెలివరీ అవ్వదు.", placed: "ఆర్డర్ షాపుకు చేరింది", making: "షాపులో సిద్ధం చేస్తున్నారు", ready: "రెడీ", readyWhy: "రెడీ అని షాపు ఇప్పుడే చెప్పింది.", retryOrder: "ఆర్డర్ వెళ్లలేదు. మళ్లీ ప్రయత్నించండి.",
    expired: "ఈ ఆఫర్ ముగిసింది", expiredWhy: "మీరు అవును అన్నాక ఆఫర్ అరగంట ఉంటుంది.", look: "ప్రకటనలో అవును అంటేనే ఆర్డర్ మొదలవుతుంది.",
    why: { lasthour: "షాపు మూసే సమయం, అందుకే తక్కువ", hours: "ఈ సమయానికి తక్కువ", stock: "ఇవి అయిపోయే వరకు తక్కువ", first: "ఇక్కడ మీ మొదటి ఆర్డర్, అందుకే తక్కువ", regular: "మీరు మళ్ళీ వచ్చారు, అందుకే తక్కువ", more: "ఒకరికంటే ఎక్కువ మందికి, అందుకే తక్కువ", rain: "వాన పడుతోంది, అందుకే తక్కువ", hot: "బయట ఎండగా ఉంది, అందుకే తక్కువ", cold: "బయట చలిగా ఉంది, అందుకే తక్కువ" }, was: "ముందు",
    remember: "నన్ను ఇక్కడ గుర్తుంచుకోండి", keeps: "ఈ షాపు, ఈ వస్తువు మాత్రమే, అదీ ఈ బ్రౌజర్‌లోనే.", kept: "ఈ బ్రౌజర్‌లో గుర్తుంది: ఈ షాపు, ఈ వస్తువు.", forget: "నన్ను మర్చిపోండి", forgotten: "మర్చిపోయాం. ఏమీ ఉంచలేదు.",
    returnTo: { music: "తిరిగి సంగీతానికి", story: "తిరిగి కథకు", video: "తిరిగి వీడియోకు", news: "తిరిగి వార్తలకు", other: "మూసేయండి" },
    loading: "సిద్ధం చేస్తున్నాం", away: (m) => (m < 1000 ? `${m} మీటర్ల దూరంలో` : `${km(m)} కి.మీ. దూరంలో`),
    open: "ఇప్పుడు తెరిచి ఉంది", closed: "ఇప్పుడు మూసి ఉంది", hours: (a, b) => (b === "24:00" ? "రాత్రి పగలు తెరిచే ఉంటుంది" : `${te(a)} నుండి ${te(b)} వరకు`),
    quantity: "ఎన్ని కావాలి", less: "ఒకటి తగ్గించండి", more: "ఒకటి పెంచండి", total: "మొత్తం",
    gone: "ఇది ప్రస్తుతం అందుబాటులో లేదు", goneWhy: "దుకాణంలో అయిపోయి ఉండవచ్చు, లేదా ప్రస్తుతం అమ్మకపోవచ్చు.",
    failed: "ఈ పేజీ తెరుచుకోలేదు", failedWhy: "మీ ఇంటర్నెట్ చూసుకుని, మళ్లీ ప్రయత్నించండి.", retry: "మళ్లీ ప్రయత్నించండి",
    back: "డెమోకు తిరిగి వెళ్లండి", invented: "Jholabaari, ఈ దుకాణం, దీని బ్రాండ్ అన్నీ కల్పితం.",
  },
  ta: {
    order: "ஆர்டர் பண்ணுங்க", ordering: "ஆர்டர் போகுது", sample: "மாதிரி ஆர்டர். பணம் எடுக்க மாட்டோம், எதுவும் டெலிவரி ஆகாது.", placed: "ஆர்டர் கடைக்கு போயிடுச்சு", making: "கடையில தயார் பண்றாங்க", ready: "ரெடி", readyWhy: "ரெடின்னு கடை இப்ப தான் சொன்னாங்க.", retryOrder: "ஆர்டர் போகல. மறுபடி முயற்சி பண்ணுங்க.",
    expired: "இந்த ஆஃபர் முடிஞ்சது", expiredWhy: "நீங்க ஆமான்னு சொன்ன பிறகு ஆஃபர் அரை மணி நேரம் இருக்கும்.", look: "விளம்பரத்துல ஆமான்னு சொன்னா தான் ஆர்டர் தொடங்கும்.",
    why: { lasthour: "கடை மூடுற நேரம், அதனால குறைவு", hours: "இந்த நேரத்துக்கு குறைவு", stock: "இது தீர்ற வரைக்கும் குறைவு", first: "இங்க உங்க முதல் ஆர்டர், அதனால குறைவு", regular: "நீங்க மறுபடி வந்தீங்க, அதனால குறைவு", more: "ஒருத்தருக்கு மேல, அதனால குறைவு", rain: "மழை பெய்யுது, அதனால குறைவு", hot: "வெளிய வெயில், அதனால குறைவு", cold: "வெளிய குளிர், அதனால குறைவு" }, was: "முன்ன",
    remember: "என்னை ஞாபகம் வச்சுக்கோங்க", keeps: "இந்த கடையும் இந்த பொருளும் மட்டும், அதுவும் இந்த பிரவுசர்ல தான்.", kept: "இந்த பிரவுசர்ல ஞாபகம் இருக்கு: இந்த கடை, இந்த பொருள்.", forget: "என்னை மறந்துடுங்க", forgotten: "மறந்துட்டோம். எதையும் வைக்கல.",
    returnTo: { music: "பாட்டுக்கு திரும்பு", story: "கதைக்கு திரும்பு", video: "வீடியோவுக்கு திரும்பு", news: "செய்திக்கு திரும்பு", other: "மூடு" },
    loading: "தயார் பண்றோம்", away: (m) => (m < 1000 ? `${m} மீட்டர் தூரம்` : `${km(m)} கி.மீ. தூரம்`),
    open: "இப்ப திறந்திருக்கு", closed: "இப்ப மூடியிருக்கு", hours: (a, b) => (b === "24:00" ? "பகலும் இரவும் திறந்திருக்கும்" : `${ta(a)} முதல் ${ta(b)} வரை`),
    quantity: "எத்தனை", less: "ஒண்ணு குறைங்க", more: "ஒண்ணு கூட்டுங்க", total: "மொத்தம்",
    gone: "இது இப்ப கிடைக்கல", goneWhy: "கடையில தீர்ந்து போயிருக்கலாம், இல்ல இப்ப விக்காம இருக்கலாம்.",
    failed: "இந்த பக்கம் திறக்கல", failedWhy: "உங்க இன்டர்நெட்டை பாத்துட்டு, மறுபடி முயற்சி பண்ணுங்க.", retry: "மறுபடி முயற்சி",
    back: "டெமோவுக்கு திரும்பு", invented: "Jholabaari, இந்த கடை, இதோட பிராண்ட் எல்லாமே கற்பனை.",
  },
};
