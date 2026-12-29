// Buttons and small print of the ad that asks. No React here: the server reads TAPS too.
// Hindi, Telugu, Tamil, Kannada and Bengali are drafts until a fluent speaker has checked them.
export const SIGN = { en: "How are you?", hi: "कैसे हैं आप?", te: "ఎలా ఉన్నారు?", ta: "எப்படி இருக்கீங்க?", kn: "ಹೇಗಿದ್ದೀರಾ?", bn: "কেমন আছেন?" };
export const NAMES = { en: "English", hi: "हिन्दी", te: "తెలుగు", ta: "தமிழ்", kn: "ಕನ್ನಡ", bn: "বাংলা" };
// A ready-made reply, for tests and examples. The mood is known, so only the product is still chosen from the words.
export const TAPS = {
  cook: { mood: "gentle", en: "Tired, can’t cook tonight", hi: "थकान है, खाना नहीं बनाना", te: "అలసిపోయాను, వంట చేయలేను", ta: "களைப்பா இருக்கு, சமைக்க முடியாது", kn: "ಸುಸ್ತಾಗಿದೆ, ಅಡುಗೆ ಮಾಡೋಕಾಗಲ್ಲ", bn: "ক্লান্ত, আজ রান্না করতে পারব না" },
  people: { mood: "cheerful", en: "Friends are over!", hi: "दोस्त आए हैं!", te: "ఫ్రెండ్స్ వచ్చారు!", ta: "ஃப்ரெண்ட்ஸ் வந்திருக்காங்க!", kn: "ಫ್ರೆಂಡ್ಸ್ ಬಂದಿದ್ದಾರೆ!", bn: "বন্ধুরা এসেছে!" },
  late: { mood: "straight", en: "Working, make it quick", hi: "काम में हूँ, जल्दी बताइए", te: "పనిలో ఉన్నాను, త్వరగా చెప్పండి", ta: "வேலைல இருக்கேன், சீக்கிரம் சொல்லுங்க", kn: "ಕೆಲಸದಲ್ಲಿದ್ದೀನಿ, ಬೇಗ ಹೇಳಿ", bn: "কাজ করছি, তাড়াতাড়ি বলুন" },
  sad: { mood: "comfort", en: "It’s been a sad day", hi: "आज मन उदास है", te: "ఈ రోజు మనసు బాలేదు", ta: "இன்னைக்கு மனசு சரியில்ல", kn: "ಇವತ್ತು ಮನಸ್ಸು ಸರಿಯಿಲ್ಲ", bn: "আজ মনটা ভালো নেই" },
};
const away = (m, km) => (n) => (n < 1000 ? m.replace("#", n) : km.replace("#", (n / 1000).toFixed(1)));
export const UI = {
  en: {
    label: { voice: "Ad, AI voice", silent: "Ad, made with AI", ended: "Ad ended" }, back: { music: "Back to your music", story: "Back to your story", video: "Back to your video", news: "Back to the news", other: "Close" }, close: "Close the ad",
    resume: "Tap to talk again", talkAgain: "Talk again", tap: "Tap anywhere to talk", listening: "Listening", thinking: "One moment", type: "Say it your way", yesno: "Type your answer", send: "Send", typing: "Type instead", quiet: "Keep it silent", hear: "Hear it", yes: "Yes", no: "No",
    area: "Your area", change: "change", locate: "Use my location", locating: "Finding you", far: "Our sample shops are only in these three areas. Please choose one.", denied: "We couldn’t get your location. Please choose an area.", language: "Language", done: "Done",
    promise: "Your location stays in this browser. Your answer is used for this one ad, then forgotten.", why: "Why this ad?", nearest: "This shop is the nearest one open that has it.", next: "The first shop didn’t have it, so it sent you next door.", same: "The same rules for everyone. Your mood never changes a price.", ingredients: "Please check the ingredients on the label.", away: away("# m away", "# km away"),
    care: ["You matter more than any ad.", "If you’re in danger or thinking of hurting yourself, please talk to someone now. These numbers are for India.", "Call Tele-MANAS, 14416", "Emergency, 112", "Find help in another country"],
  },
  hi: {
    label: { voice: "विज्ञापन, AI आवाज़", silent: "विज्ञापन, AI से बना", ended: "विज्ञापन ख़त्म" }, back: { music: "वापस संगीत पर", story: "वापस कहानी पर", video: "वापस वीडियो पर", news: "वापस ख़बरों पर", other: "बंद कीजिए" }, close: "विज्ञापन बंद कीजिए",
    resume: "फिर से बोलने के लिए छुएँ", talkAgain: "फिर से बात कीजिए", tap: "बात करने के लिए कहीं भी छुएँ", listening: "सुन रहे हैं", thinking: "एक पल", type: "अपने शब्दों में लिखिए", yesno: "अपना जवाब लिखिए", send: "भेजिए", typing: "लिखकर बताएँ", quiet: "बिना आवाज़ के", hear: "सुनिए", yes: "हाँ", no: "नहीं",
    area: "आपका इलाक़ा", change: "बदलिए", locate: "मेरी लोकेशन लीजिए", locating: "ढूँढ रहे हैं", far: "हमारी नमूना दुकानें सिर्फ़ इन तीन इलाक़ों में हैं। एक चुनिए।", denied: "लोकेशन नहीं मिली। अपना इलाक़ा चुनिए।", language: "भाषा", done: "ठीक है",
    promise: "आपकी लोकेशन इसी ब्राउज़र में रहती है। आपका जवाब बस इसी विज्ञापन के लिए है, फिर मिट जाता है।", why: "यह विज्ञापन क्यों?", nearest: "यह चीज़ रखने वाली सबसे पास की खुली दुकान यही है।", next: "पहली दुकान में यह नहीं था, इसलिए उसने बगल में भेजा।", same: "नियम सबके लिए एक हैं। आपके मूड से दाम कभी नहीं बदलता।", ingredients: "सामग्री के लिए लेबल ज़रूर देखिए।", away: away("# मी दूर", "# किमी दूर"),
    care: ["आप किसी भी विज्ञापन से ज़्यादा ज़रूरी हैं।", "अगर आप ख़तरे में हैं या ख़ुद को चोट पहुँचाने का सोच रहे हैं, तो अभी किसी से बात कीजिए। ये नंबर भारत के लिए हैं।", "Tele-MANAS को फ़ोन कीजिए, 14416", "आपातकाल, 112", "किसी और देश में मदद ढूँढिए"],
  },
  te: {
    label: { voice: "ప్రకటన, AI గొంతు", silent: "ప్రకటన, AI తో చేసింది", ended: "ప్రకటన ముగిసింది" }, back: { music: "తిరిగి సంగీతానికి", story: "తిరిగి కథకు", video: "తిరిగి వీడియోకు", news: "తిరిగి వార్తలకు", other: "మూసేయండి" }, close: "ప్రకటన మూసేయండి",
    resume: "మళ్ళీ మాట్లాడటానికి తాకండి", talkAgain: "మళ్ళీ మాట్లాడండి", tap: "మాట్లాడటానికి ఎక్కడైనా తాకండి", listening: "వింటున్నాము", thinking: "ఒక్క క్షణం", type: "మీ మాటల్లో రాయండి", yesno: "మీ జవాబు రాయండి", send: "పంపండి", typing: "రాసి చెప్పండి", quiet: "సౌండ్ లేకుండా", hear: "వినండి", yes: "అవును", no: "వద్దు",
    area: "మీ ఏరియా", change: "మార్చండి", locate: "నా లొకేషన్ వాడండి", locating: "వెతుకుతున్నాం", far: "మా నమూనా షాపులు ఈ మూడు ఏరియాల్లోనే ఉన్నాయి. ఒకటి ఎంచుకోండి.", denied: "లొకేషన్ దొరకలేదు. మీ ఏరియా ఎంచుకోండి.", language: "భాష", done: "సరే",
    promise: "మీ లొకేషన్ ఈ బ్రౌజర్‌లోనే ఉంటుంది. మీ జవాబు ఈ ఒక్క ప్రకటనకే, తర్వాత మర్చిపోతాం.", why: "ఈ ప్రకటన ఎందుకు?", nearest: "ఇది ఉన్న షాపుల్లో ఇప్పుడు తెరిచి ఉన్న దగ్గరిది ఇదే.", next: "మొదటి షాపులో ఇది లేదు, అందుకే పక్క షాపుకు పంపారు.", same: "నియమాలు అందరికీ ఒకటే. మీ మూడ్ వల్ల ధర ఎప్పుడూ మారదు.", ingredients: "పదార్థాల కోసం లేబుల్ చూడండి.", away: away("# మీ దూరం", "# కి.మీ దూరం"),
    care: ["ఏ ప్రకటన కన్నా మీరే ముఖ్యం.", "మీరు ప్రమాదంలో ఉంటే, లేదా మీకు మీరు హాని చేసుకోవాలనిపిస్తే, దయచేసి ఇప్పుడే ఎవరితోనైనా మాట్లాడండి. ఈ నంబర్లు భారతదేశానికి.", "Tele-MANAS కి ఫోన్ చేయండి, 14416", "అత్యవసరం, 112", "వేరే దేశంలో సహాయం వెతకండి"],
  },
  ta: {
    label: { voice: "விளம்பரம், AI குரல்", silent: "விளம்பரம், AI செஞ்சது", ended: "விளம்பரம் முடிஞ்சது" }, back: { music: "பாட்டுக்கு திரும்பு", story: "கதைக்கு திரும்பு", video: "வீடியோவுக்கு திரும்பு", news: "செய்திக்கு திரும்பு", other: "மூடு" }, close: "விளம்பரத்தை மூடு",
    resume: "மறுபடி பேச தொடுங்க", talkAgain: "மறுபடி பேசுங்க", tap: "பேச எங்க வேணா தொடுங்க", listening: "கேட்டுட்டு இருக்கோம்", thinking: "ஒரு நிமிஷம்", type: "உங்க வார்த்தைல எழுதுங்க", yesno: "உங்க பதிலை எழுதுங்க", send: "அனுப்பு", typing: "எழுதி சொல்றேன்", quiet: "சத்தம் வேண்டாம்", hear: "கேளுங்க", yes: "ஆமா", no: "வேண்டாம்",
    area: "உங்க ஏரியா", change: "மாத்துங்க", locate: "என் இடத்தை பயன்படுத்து", locating: "தேடுறோம்", far: "எங்க மாதிரி கடைங்க இந்த மூணு ஏரியால தான் இருக்கு. ஒண்ணு தேர்ந்தெடுங்க.", denied: "உங்க இடம் கிடைக்கல. உங்க ஏரியாவை தேர்ந்தெடுங்க.", language: "மொழி", done: "சரி",
    promise: "உங்க இடம் இந்த பிரவுசர்லயே இருக்கும். உங்க பதில் இந்த ஒரு விளம்பரத்துக்கு மட்டும், அப்புறம் மறந்துடுவோம்.", why: "ஏன் இந்த விளம்பரம்?", nearest: "இது இருக்கிற கடைகள்ல இப்ப திறந்திருக்கிற பக்கத்து கடை இது தான்.", next: "முதல் கடையில இது இல்ல, அதனால பக்கத்து கடைக்கு அனுப்பினாங்க.", same: "விதிகள் எல்லாருக்கும் ஒண்ணு தான். உங்க மூட் விலையை மாத்தாது.", ingredients: "என்னென்ன இருக்குன்னு லேபிள்ல பாருங்க.", away: away("# மீ தூரம்", "# கி.மீ தூரம்"),
    care: ["எந்த விளம்பரத்தையும் விட நீங்க தான் முக்கியம்.", "நீங்க ஆபத்துல இருந்தா, இல்ல உங்களுக்கு நீங்களே கெடுதல் பண்ணிக்க நினைச்சா, இப்பவே யாரோடயாவது பேசுங்க. இந்த நம்பர்கள் இந்தியாவுக்கு.", "Tele-MANAS கூப்பிடுங்க, 14416", "அவசரம், 112", "வேற நாட்டுல உதவி தேடுங்க"],
  },
  kn: {
    label: { voice: "ಜಾಹೀರಾತು, AI ಧ್ವನಿ", silent: "ಜಾಹೀರಾತು, AI ಮಾಡಿದ್ದು", ended: "ಜಾಹೀರಾತು ಮುಗೀತು" }, back: { music: "ಹಾಡಿಗೆ ವಾಪಸ್", story: "ಕಥೆಗೆ ವಾಪಸ್", video: "ವಿಡಿಯೋಗೆ ವಾಪಸ್", news: "ಸುದ್ದಿಗೆ ವಾಪಸ್", other: "ಮುಚ್ಚಿ" }, close: "ಜಾಹೀರಾತು ಮುಚ್ಚಿ",
    resume: "ಮತ್ತೆ ಮಾತಾಡೋಕೆ ಮುಟ್ಟಿ", talkAgain: "ಮತ್ತೆ ಮಾತಾಡಿ", tap: "ಮಾತಾಡೋಕೆ ಎಲ್ಲಾದ್ರೂ ಮುಟ್ಟಿ", listening: "ಕೇಳಿಸ್ಕೊಳ್ತಿದ್ದೀವಿ", thinking: "ಒಂದು ನಿಮಿಷ", type: "ನಿಮ್ಮ ಮಾತಲ್ಲೇ ಬರೀರಿ", yesno: "ನಿಮ್ಮ ಉತ್ತರ ಬರೀರಿ", send: "ಕಳಿಸಿ", typing: "ಬರೆದು ಹೇಳ್ತೀನಿ", quiet: "ಶಬ್ದ ಬೇಡ", hear: "ಕೇಳಿ", yes: "ಹೌದು", no: "ಬೇಡ",
    area: "ನಿಮ್ಮ ಏರಿಯಾ", change: "ಬದಲಿಸಿ", locate: "ನನ್ನ ಲೊಕೇಶನ್ ಬಳಸಿ", locating: "ಹುಡುಕ್ತಿದ್ದೀವಿ", far: "ನಮ್ಮ ಮಾದರಿ ಅಂಗಡಿಗಳು ಈ ಮೂರು ಏರಿಯಾದಲ್ಲಿ ಮಾತ್ರ ಇವೆ. ಒಂದನ್ನ ಆರಿಸಿ.", denied: "ನಿಮ್ಮ ಲೊಕೇಶನ್ ಸಿಗಲಿಲ್ಲ. ನಿಮ್ಮ ಏರಿಯಾ ಆರಿಸಿ.", language: "ಭಾಷೆ", done: "ಸರಿ",
    promise: "ನಿಮ್ಮ ಲೊಕೇಶನ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಇರುತ್ತೆ. ನಿಮ್ಮ ಉತ್ತರ ಈ ಒಂದು ಜಾಹೀರಾತಿಗೆ ಮಾತ್ರ, ಆಮೇಲೆ ಮರೆತುಬಿಡ್ತೀವಿ.", why: "ಯಾಕೆ ಈ ಜಾಹೀರಾತು?", nearest: "ಇದು ಸಿಗೋ ಅಂಗಡಿಗಳಲ್ಲಿ, ಈಗ ತೆರೆದಿರೋ ಹತ್ತಿರದ ಅಂಗಡಿ ಇದೇ.", next: "ಮೊದಲ ಅಂಗಡಿಯಲ್ಲಿ ಇದು ಇರಲಿಲ್ಲ, ಅದಕ್ಕೆ ಪಕ್ಕದ ಅಂಗಡಿಗೆ ಕಳಿಸಿದ್ರು.", same: "ನಿಯಮಗಳು ಎಲ್ಲರಿಗೂ ಒಂದೇ. ನಿಮ್ಮ ಮೂಡ್ ಬೆಲೆ ಬದಲಿಸಲ್ಲ.", ingredients: "ಏನೇನಿದೆ ಅಂತ ಲೇಬಲ್‌ನಲ್ಲಿ ನೋಡಿ.", away: away("# ಮೀ ದೂರ", "# ಕಿ.ಮೀ ದೂರ"),
    care: ["ಯಾವುದೇ ಜಾಹೀರಾತಿಗಿಂತ ನೀವು ಮುಖ್ಯ.", "ನೀವು ಅಪಾಯದಲ್ಲಿದ್ರೆ, ಅಥವಾ ನಿಮಗೆ ನೀವೇ ಹಾನಿ ಮಾಡ್ಕೊಳ್ಳೋ ಯೋಚನೆ ಬರ್ತಿದ್ರೆ, ದಯವಿಟ್ಟು ಈಗಲೇ ಯಾರ ಜೊತೆಗಾದ್ರೂ ಮಾತಾಡಿ. ಈ ನಂಬರ್‌ಗಳು ಭಾರತಕ್ಕೆ.", "Tele-MANAS ಗೆ ಕರೆ ಮಾಡಿ, 14416", "ತುರ್ತು ಸಹಾಯ, 112", "ಬೇರೆ ದೇಶದಲ್ಲಿ ಸಹಾಯ ಹುಡುಕಿ"],
  },
  bn: {
    label: { voice: "বিজ্ঞাপন, AI গলা", silent: "বিজ্ঞাপন, AI দিয়ে তৈরি", ended: "বিজ্ঞাপন শেষ" }, back: { music: "গানে ফিরুন", story: "গল্পে ফিরুন", video: "ভিডিওতে ফিরুন", news: "খবরে ফিরুন", other: "বন্ধ করুন" }, close: "বিজ্ঞাপন বন্ধ করুন",
    resume: "আবার কথা বলতে ছুঁয়ে দিন", talkAgain: "আবার কথা বলুন", tap: "কথা বলতে যেকোনো জায়গায় ছুঁয়ে দিন", listening: "শুনছি", thinking: "এক মিনিট", type: "নিজের মতো করে লিখুন", yesno: "আপনার উত্তর লিখুন", send: "পাঠান", typing: "লিখে বলব", quiet: "আওয়াজ চাই না", hear: "শুনুন", yes: "হ্যাঁ", no: "না",
    area: "আপনার এলাকা", change: "বদলান", locate: "আমার লোকেশন ব্যবহার করুন", locating: "খুঁজছি", far: "আমাদের নমুনা দোকানগুলো শুধু এই তিনটে এলাকায় আছে। একটা বেছে নিন।", denied: "আপনার লোকেশন পাওয়া গেল না। আপনার এলাকা বেছে নিন।", language: "ভাষা", done: "ঠিক আছে",
    promise: "আপনার লোকেশন এই ব্রাউজারেই থাকে। আপনার উত্তর শুধু এই একটা বিজ্ঞাপনের জন্য, তারপর ভুলে যাই।", why: "এই বিজ্ঞাপন কেন?", nearest: "যেসব দোকানে এটা আছে, তার মধ্যে এখন খোলা সবচেয়ে কাছের দোকান এটাই।", next: "প্রথম দোকানে এটা ছিল না, তাই পাশের দোকানে পাঠানো হয়েছে।", same: "নিয়ম সবার জন্য এক। আপনার মেজাজ দাম বদলায় না।", ingredients: "কী কী আছে, লেবেলে দেখে নিন।", away: away("# মি দূরে", "# কিমি দূরে"),
    care: ["যেকোনো বিজ্ঞাপনের চেয়ে আপনি বেশি জরুরি।", "আপনি যদি বিপদে থাকেন, বা নিজের ক্ষতি করার কথা মনে আসে, দয়া করে এখনই কারও সঙ্গে কথা বলুন। এই নম্বরগুলো ভারতের জন্য।", "Tele-MANAS-এ ফোন করুন, 14416", "জরুরি সাহায্য, 112", "অন্য দেশে সাহায্য খুঁজুন"],
  },
};
