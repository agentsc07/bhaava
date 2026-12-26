// Buttons and small print of the ad that asks. No React here: the server reads TAPS too.
// Hindi and Telugu are drafts until a fluent speaker has checked them.
export const SITE_BACK = { news: { en: "Back to the news", hi: "वापस ख़बरों पर", te: "వార్తలకు తిరిగి వెళ్ళండి" } };
// Where each sample site's readers are, so the ad can open with one tap. The viewer can change it.
export const SITE_AREA = { music: "madhapur", story: "indiranagar", video: "madhapur", news: "indiranagar" };
export const SIGN = { en: "How are you?", hi: "कैसे हैं आप?", te: "ఎలా ఉన్నారు?" };
// One tap instead of a spoken answer. The mood is known, so only the product is still chosen from the words.
export const TAPS = {
  cook: { mood: "gentle", en: "Tired, can’t cook tonight", hi: "थकान है, खाना नहीं बनाना", te: "అలసిపోయాను, వంట చేయలేను" },
  people: { mood: "cheerful", en: "Friends are over!", hi: "दोस्त आए हैं!", te: "ఫ్రెండ్స్ వచ్చారు!" },
  late: { mood: "straight", en: "Working, make it quick", hi: "काम में हूँ, जल्दी बताइए", te: "పనిలో ఉన్నాను, త్వరగా చెప్పండి" },
  sad: { mood: "comfort", en: "It’s been a sad day", hi: "आज मन उदास है", te: "ఈ రోజు మనసు బాలేదు" },
};
export const UI = {
  en: { invite: "Can I ask you something?", area: "Your area", pick: "Choose your area", locate: "Use my location", locating: "Finding you", far: "Our sample shops are only in these two areas. Please choose one.", denied: "We couldn’t get your location. Please choose an area.", promise: "Your location stays in this browser. Your answer is used for this one ad, then forgotten.", start: "Talk to it", change: "change", quiet: "Keep it silent", else: "Something else", open: "Open in the app", nearest: "This shop is the nearest one open that has it.", same: "Everyone pays the same price.", ingredients: "Please check the ingredients on the label.", away: (m) => (m < 1000 ? `${m} m away` : `${(m / 1000).toFixed(1)} km away`), gone: "That one just went off sale. Sorry about that.", language: "Language" },
  hi: { invite: "एक बात पूछें?", area: "आपका इलाक़ा", pick: "अपना इलाक़ा चुनिए", locate: "मेरी लोकेशन लीजिए", locating: "ढूँढ रहे हैं", far: "हमारी नमूना दुकानें सिर्फ़ इन दो इलाक़ों में हैं। एक चुनिए।", denied: "लोकेशन नहीं मिली। अपना इलाक़ा चुनिए।", promise: "आपकी लोकेशन इसी ब्राउज़र में रहती है। आपका जवाब बस इसी विज्ञापन के लिए है, फिर मिट जाता है।", start: "बात कीजिए", change: "बदलिए", quiet: "बिना आवाज़ के", else: "कुछ और", open: "ऐप में खोलिए", nearest: "यह चीज़ रखने वाली सबसे पास की खुली दुकान यही है।", same: "क़ीमत सबके लिए एक है।", ingredients: "सामग्री के लिए लेबल ज़रूर देखिए।", away: (m) => (m < 1000 ? `${m} मी दूर` : `${(m / 1000).toFixed(1)} किमी दूर`), gone: "यह चीज़ अभी अभी हट गई। माफ़ कीजिए।", language: "भाषा" },
  te: { invite: "ఒక మాట అడగొచ్చా?", area: "మీ ఏరియా", pick: "మీ ఏరియా ఎంచుకోండి", locate: "నా లొకేషన్ వాడండి", locating: "వెతుకుతున్నాం", far: "మా నమూనా షాపులు ఈ రెండు ఏరియాల్లోనే ఉన్నాయి. ఒకటి ఎంచుకోండి.", denied: "లొకేషన్ దొరకలేదు. మీ ఏరియా ఎంచుకోండి.", promise: "మీ లొకేషన్ ఈ బ్రౌజర్‌లోనే ఉంటుంది. మీ జవాబు ఈ ఒక్క ప్రకటనకే, తర్వాత మర్చిపోతాం.", start: "మాట్లాడండి", change: "మార్చండి", quiet: "సౌండ్ లేకుండా", else: "ఇంకేదైనా", open: "యాప్‌లో తెరవండి", nearest: "ఇది ఉన్న షాపుల్లో ఇప్పుడు తెరిచి ఉన్న దగ్గరిది ఇదే.", same: "అందరికీ ఒకే ధర.", ingredients: "పదార్థాల కోసం లేబుల్ చూడండి.", away: (m) => (m < 1000 ? `${m} మీ దూరం` : `${(m / 1000).toFixed(1)} కి.మీ దూరం`), gone: "అది ఇప్పుడే అయిపోయింది. క్షమించండి.", language: "భాష" },
};
