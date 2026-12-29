// Bhaava’s own approved lines: what the ad says around a brand's words. {shop} is the shop's name.
// The Hindi, Telugu, Tamil, Kannada and Bengali are drafts until a fluent speaker has checked them.
const day = "day", night = "night";
export const OPENINGS = {
  music: {
    [day]: { en: "Hey. How’s your day going?", hi: "अरे, कैसा चल रहा है आज का दिन?", te: "హాయ్, ఈ రోజు ఎలా సాగుతోంది?", ta: "ஹாய், இன்னைக்கு நாள் எப்படி போகுது?", kn: "ಹಾಯ್, ಇವತ್ತಿನ ದಿನ ಹೇಗೆ ನಡೀತಿದೆ?", bn: "এই যে, দিনটা কেমন যাচ্ছে?" },
    [night]: { en: "Still awake? How was today?", hi: "अभी तक जाग रहे हैं? कैसा रहा आज का दिन?", te: "ఇంకా మేలుకునే ఉన్నారా? ఈ రోజు ఎలా గడిచింది?", ta: "இன்னும் தூங்கலையா? இன்னைக்கு எப்படி போச்சு?", kn: "ಇನ್ನೂ ಎಚ್ಚರವಾಗಿದ್ದೀರಾ? ಇವತ್ತು ಹೇಗಿತ್ತು?", bn: "এখনও জেগে আছেন? আজকের দিনটা কেমন গেল?" },
  },
  story: {
    [day]: { en: "Quick pause in the story. How are you today?", hi: "कहानी में एक छोटा सा विराम। आप कैसे हैं आज?", te: "కథకు చిన్న విరామం. ఈ రోజు మీరు ఎలా ఉన్నారు?", ta: "கதைக்கு ஒரு சின்ன இடைவேளை. இன்னைக்கு எப்படி இருக்கீங்க?", kn: "ಕಥೆಗೆ ಒಂದು ಸಣ್ಣ ವಿರಾಮ. ಇವತ್ತು ಹೇಗಿದ್ದೀರಾ?", bn: "গল্পের মাঝে ছোট্ট একটা বিরতি। আজ কেমন আছেন?" },
    [night]: { en: "One pause before the next chapter. How was today?", hi: "अगले हिस्से से पहले एक पल। कैसा रहा आज का दिन?", te: "తర్వాతి భాగానికి ముందు ఒక్క క్షణం. ఈ రోజు ఎలా గడిచింది?", ta: "அடுத்த பகுதிக்கு முன்னாடி ஒரு நிமிஷம். இன்னைக்கு எப்படி போச்சு?", kn: "ಮುಂದಿನ ಭಾಗಕ್ಕೆ ಮುಂಚೆ ಒಂದು ನಿಮಿಷ. ಇವತ್ತು ಹೇಗಿತ್ತು?", bn: "পরের পর্বের আগে একটু থামি। আজকের দিনটা কেমন গেল?" },
  },
  video: {
    [day]: { en: "Hello! What’s your day been like?", hi: "नमस्ते! क्या चल रहा है आज?", te: "హలో! ఈ రోజు ఏంటి విశేషాలు?", ta: "வணக்கம்! இன்னைக்கு நாள் எப்படி போச்சு?", kn: "ನಮಸ್ಕಾರ! ಇವತ್ತಿನ ದಿನ ಹೇಗಿತ್ತು?", bn: "নমস্কার! আজকের দিনটা কেমন কাটল?" },
    [night]: { en: "One more video, right? So, how was today?", hi: "बस एक वीडियो और, है ना? तो, कैसा रहा आज?", te: "ఇంకొక్క వీడియో, అంతే కదా? ఇంతకీ ఈ రోజు ఎలా గడిచింది?", ta: "இன்னும் ஒரே ஒரு வீடியோ, இல்ல? சரி, இன்னைக்கு எப்படி போச்சு?", kn: "ಇನ್ನೊಂದೇ ಒಂದು ವಿಡಿಯೋ, ಅಲ್ವಾ? ಸರಿ, ಇವತ್ತು ಹೇಗಿತ್ತು?", bn: "আর একটাই ভিডিও, তাই তো? তা, আজকের দিনটা কেমন গেল?" },
  },
  news: {
    [day]: { en: "What a match! And how are you?", hi: "क्या मैच था! आप कैसे हैं?", te: "ఏం మ్యాచ్ అండి! మీరు ఎలా ఉన్నారు?", ta: "என்ன ஒரு மேட்ச்! நீங்க எப்படி இருக்கீங்க?", kn: "ಎಂಥಾ ಮ್ಯಾಚ್! ನೀವು ಹೇಗಿದ್ದೀರಾ?", bn: "কী দারুণ ম্যাচ! আর আপনি কেমন আছেন?" },
    [night]: { en: "What a match! Did today treat you well too?", hi: "क्या मैच था! और आपका दिन कैसा रहा?", te: "ఏం మ్యాచ్ అండి! మరి మీ రోజు ఎలా గడిచింది?", ta: "என்ன ஒரு மேட்ச்! உங்க நாள் எப்படி போச்சு?", kn: "ಎಂಥಾ ಮ್ಯಾಚ್! ನಿಮ್ಮ ದಿನ ಹೇಗಿತ್ತು?", bn: "কী দারুণ ম্যাচ! আপনার দিনটাও ভালো গেল তো?" },
  },
};
// who: "host" speaks before a shop is chosen, "shop" after.
export const HOUSE = {
  again: { who: "host", mood: "gentle", en: "I want to be sure I understood. Tell me a little more about today?", hi: "ठीक से समझना चाहते हैं। आज के बारे में थोड़ा और बताइए?", te: "సరిగ్గా అర్థం చేసుకోవాలని ఉంది. ఈ రోజు గురించి ఇంకొంచెం చెప్తారా?", ta: "சரியா புரிஞ்சுக்கணும். இன்னைக்கு பத்தி இன்னும் கொஞ்சம் சொல்றீங்களா?", kn: "ಸರಿಯಾಗಿ ಅರ್ಥ ಮಾಡ್ಕೋಬೇಕು. ಇವತ್ತಿನ ಬಗ್ಗೆ ಇನ್ನೂ ಸ್ವಲ್ಪ ಹೇಳ್ತೀರಾ?", bn: "ঠিকমতো বুঝতে চাই। আজকের দিনটা নিয়ে আর একটু বলবেন?" },
  hint: { who: "host", mood: "cheerful", en: "And right now? Hungry, thirsty, or in the mood for something sweet?", hi: "और अभी? भूख लगी है, प्यास लगी है, या कुछ मीठा चाहिए?", te: "మరి ఇప్పుడు? ఆకలా, దాహమా, లేక ఏదైనా తీపి కావాలా?", ta: "இப்ப எப்படி? பசியா, தாகமா, இல்ல ஏதாவது இனிப்பு வேணுமா?", kn: "ಮತ್ತೆ ಈಗ? ಹಸಿವಾ, ಬಾಯಾರಿಕೆನಾ, ಇಲ್ಲ ಏನಾದ್ರೂ ಸಿಹಿ ಬೇಕಾ?", bn: "আর এখন? খিদে, তেষ্টা, নাকি একটু মিষ্টি কিছু?" },
  none: { who: "host", mood: "gentle", en: "I don’t have just the thing for that. But take a look at these.", hi: "उसके लिए ठीक वही चीज़ तो नहीं है। पर ज़रा इन्हें देखिए।", te: "దానికి సరిగ్గా సరిపోయేది లేదు. కానీ ఇవి ఒకసారి చూడండి.", ta: "அதுக்கு சரியா பொருந்துறது இல்ல. ஆனா இத கொஞ்சம் பாருங்க.", kn: "ಅದಕ್ಕೆ ಸರಿಯಾಗಿ ಹೊಂದೋದು ಇಲ್ಲ. ಆದ್ರೆ ಇವನ್ನ ಒಂದ್ಸಲ ನೋಡಿ.", bn: "ঠিক সেরকম কিছু নেই। তবে এগুলো একবার দেখুন।" },
  bye: { who: "host", mood: "comfort", en: "Nothing to sell, then. Take care of yourself.", hi: "तो फिर आज कुछ नहीं बेचेंगे। अपना ख़याल रखिए।", te: "సరే, ఈ రోజు ఏమీ అమ్మము. మీరు జాగ్రత్తగా ఉండండి.", ta: "சரி, இன்னைக்கு எதுவும் விக்கல. உங்கள பாத்துக்கோங்க.", kn: "ಸರಿ, ಇವತ್ತು ಏನೂ ಮಾರೋದಿಲ್ಲ. ನಿಮ್ಮನ್ನ ನೀವು ಚೆನ್ನಾಗಿ ನೋಡ್ಕೊಳ್ಳಿ.", bn: "ঠিক আছে, আজ কিছু বিক্রি করব না। নিজের খেয়াল রাখবেন।" },
  gentle: { who: "shop", mood: "gentle", en: "That’s a long day, that is.", hi: "लंबा दिन रहा, है ना?", te: "రోజంతా అలసిపోయారు కదా?", ta: "நீளமான நாள் இல்ல இன்னைக்கு?", kn: "ಇವತ್ತು ತುಂಬಾ ಉದ್ದದ ದಿನ, ಅಲ್ವಾ?", bn: "আজকের দিনটা বেশ লম্বা ছিল, তাই না?" },
  cheerful: { who: "shop", mood: "cheerful", en: "Now that’s what I like to hear!", hi: "वाह, ये हुई ना बात!", te: "అబ్బ, అదీ మాట అంటే!", ta: "ஆஹா, இது தான் வேணும்!", kn: "ವಾಹ್, ಇದು ಅಂದ್ರೆ ಮಾತು!", bn: "বাহ, এই তো শুনতে চাইছিলাম!" },
  straight: { who: "shop", mood: "straight", en: "Got it. I’ll be quick.", hi: "ठीक है, बस एक छोटी सी बात।", te: "సరే, ఒక్క చిన్న మాట.", ta: "சரி, சீக்கிரம் சொல்லிடறேன்.", kn: "ಸರಿ, ಬೇಗ ಹೇಳಿಬಿಡ್ತೀನಿ.", bn: "ঠিক আছে, তাড়াতাড়ি বলছি।" },
  comfort: { who: "shop", mood: "comfort", opening: true, en: "That sounds like a heavy day. No rush here.", hi: "आज का दिन भारी लग रहा है। कोई जल्दी नहीं।", te: "ఈ రోజు మనసుకు భారంగా ఉన్నట్టుంది. తొందరేమీ లేదు.", ta: "இன்னைக்கு மனசுக்கு பாரமா இருந்திருக்கும் போல. அவசரமே இல்ல.", kn: "ಇವತ್ತು ಮನಸ್ಸಿಗೆ ಭಾರ ಅನ್ನಿಸಿರಬೇಕು. ಏನೂ ಅವಸರ ಇಲ್ಲ.", bn: "দিনটা বেশ ভারী মনে হচ্ছে। কোনো তাড়া নেই।" },
  offerHelp: { who: "shop", mood: "comfort", en: "Want one small suggestion?", hi: "एक छोटी सी चीज़ बताएँ?", te: "ఒక చిన్న మాట చెప్పమంటారా?", ta: "ஒரு சின்ன விஷயம் சொல்லட்டுமா?", kn: "ಒಂದು ಸಣ್ಣ ವಿಷಯ ಹೇಳಲಾ?", bn: "ছোট্ট একটা কথা বলব?" },
  usual: { who: "shop", mood: "cheerful", en: "Oh, you’re back! The usual?", hi: "अरे, आप फिर आए! वही रोज़ वाला?", te: "అరే, మళ్ళీ వచ్చారా! ఎప్పటిదేనా?", ta: "அட, மறுபடி வந்துட்டீங்களா! வழக்கமானதா?", kn: "ಅರೆ, ಮತ್ತೆ ಬಂದ್ರಾ! ಯಾವಾಗಲೂ ತಗೊಳ್ಳೋದೇನಾ?", bn: "আরে, আবার এলেন! রোজকার মতোই তো?" },
  yes: { who: "shop", mood: "cheerful", en: "Lovely. Here you go.", hi: "बहुत बढ़िया। ये लीजिए।", te: "చాలా బాగుంది. ఇదిగో.", ta: "ரொம்ப நல்லது. இந்தாங்க.", kn: "ತುಂಬಾ ಸಂತೋಷ. ತಗೊಳ್ಳಿ.", bn: "খুব ভালো। এই নিন।" },
  ask: { who: "shop", mood: "straight", en: "I’d have to check with the shop on that.", hi: "ये तो दुकान से पूछना पड़ेगा।", te: "అది షాపులో అడిగి చెప్పాలి.", ta: "அத கடையில கேட்டு தான் சொல்லணும்.", kn: "ಅದನ್ನ ಅಂಗಡಿಯಲ್ಲಿ ಕೇಳಿ ಹೇಳಬೇಕು.", bn: "ওটা দোকানে জিজ্ঞেস করে বলতে হবে।" },
  health: { who: "shop", mood: "straight", en: "For allergies or health, please check with the shop first.", hi: "एलर्जी या सेहत की बात हो, तो पहले दुकान से पूछ लीजिए।", te: "అలర్జీ లేదా ఆరోగ్యం విషయమైతే, ముందు షాపులో అడగండి.", ta: "அலர்ஜி, உடல்நலம் விஷயம்னா, முதல்ல கடையில கேட்டுக்கோங்க.", kn: "ಅಲರ್ಜಿ ಅಥವಾ ಆರೋಗ್ಯದ ವಿಷಯ ಆದ್ರೆ, ಮೊದಲು ಅಂಗಡಿಯಲ್ಲಿ ಕೇಳಿ.", bn: "অ্যালার্জি বা শরীরের ব্যাপার হলে, আগে দোকানে জিজ্ঞেস করে নিন।" },
  shut: { who: "shop", mood: "comfort", en: "No problem at all. Take care of yourself.", hi: "कोई बात नहीं। अपना ख़याल रखिए।", te: "ఏం పర్వాలేదు. మీరు జాగ్రత్తగా ఉండండి.", ta: "பரவாயில்ல. உங்கள பாத்துக்கோங்க.", kn: "ಪರವಾಗಿಲ್ಲ. ನಿಮ್ಮನ್ನ ನೀವು ಚೆನ್ನಾಗಿ ನೋಡ್ಕೊಳ್ಳಿ.", bn: "কোনো ব্যাপার না। নিজের খেয়াল রাখবেন।" },
  last: { who: "shop", mood: "gentle", en: "That’s everything we’d suggest today. Take care.", hi: "आज के लिए बस यही सुझाव थे। अपना ख़याल रखिए।", te: "ఈ రోజుకి మా దగ్గర ఇవే సూచనలు. జాగ్రత్తగా ఉండండి.", ta: "இன்னைக்கு எங்ககிட்ட இவ்வளவு தான். பாத்துக்கோங்க.", kn: "ಇವತ್ತಿಗೆ ನಮ್ಮ ಹತ್ರ ಇಷ್ಟೇ. ಹುಷಾರಾಗಿರಿ.", bn: "আজকের মতো এটুকুই। ভালো থাকবেন।" },
};
// Said by one shopkeeper about the shop beside theirs. Only {next} changes, so each pair is recorded once.
export const NEXT_DOOR = {
  en: "That one’s not here. But ask {next}, next door.", hi: "वो यहाँ नहीं है। पर बगल में {next} से पूछिए।", te: "అది ఇక్కడ లేదు. కానీ పక్కనే {next}లో అడగండి.", ta: "அது இங்க இல்ல. ஆனா பக்கத்துல {next}ல கேளுங்க.", kn: "ಅದು ಇಲ್ಲಿ ಇಲ್ಲ. ಆದ್ರೆ ಪಕ್ಕದಲ್ಲೇ {next}ನಲ್ಲಿ ಕೇಳಿ.", bn: "ওটা এখানে নেই। তবে পাশেই {next}, ওখানে জিজ্ঞেস করুন।",
};
export const DISTANCE = {
  en: (m) => (m < 1000 ? `About ${m} metres away` : `About ${m / 1000} km away`), hi: (m) => (m < 1000 ? `क़रीब ${m} मीटर दूर` : `क़रीब ${m / 1000} किमी दूर`),
  te: (m) => (m < 1000 ? `సుమారు ${m} మీటర్ల దూరం` : `సుమారు ${m / 1000} కి.మీ దూరం`), ta: (m) => (m < 1000 ? `சுமார் ${m} மீட்டர் தூரம்` : `சுமார் ${m / 1000} கி.மீ தூரம்`),
  kn: (m) => (m < 1000 ? `ಸುಮಾರು ${m} ಮೀಟರ್ ದೂರ` : `ಸುಮಾರು ${m / 1000} ಕಿ.ಮೀ ದೂರ`),
  bn: (m) => (m < 1000 ? `প্রায় ${m} মিটার দূরে` : `প্রায় ${m / 1000} কিমি দূরে`),
};
export const PRICE = { en: (n) => `${n} rupees`, hi: (n) => `${n} रुपये`, te: (n) => `${n} రూపాయలు`, ta: (n) => `${n} ரூபாய்`, kn: (n) => `${n} ರೂಪಾಯಿ`, bn: (n) => `${n} টাকা` };

// Why this product. Prism picks one of these from what the viewer said, so the reason shown is a real one.
export const REASONS = {
  no_cooking: { when: "does not want to cook, or has nothing ready to eat", en: "You said you didn’t want to cook.", hi: "आपने कहा कि खाना बनाने का मन नहीं है।", te: "మీకు వంట చేయాలని లేదన్నారు.", ta: "சமைக்க மனசில்லன்னு சொன்னீங்க.", kn: "ಅಡುಗೆ ಮಾಡೋಕೆ ಮನಸ್ಸಿಲ್ಲ ಅಂದ್ರಿ.", bn: "আপনি বললেন রান্না করতে ইচ্ছে নেই।" },
  hungry: { when: "says they are hungry or have not eaten", en: "You said you were hungry.", hi: "आपने कहा कि भूख लगी है।", te: "మీకు ఆకలిగా ఉందన్నారు.", ta: "பசிக்குதுன்னு சொன்னீங்க.", kn: "ಹಸಿವಾಗಿದೆ ಅಂದ್ರಿ.", bn: "আপনি বললেন খিদে পেয়েছে।" },
  people: { when: "is with friends, family or guests, or people are coming over", en: "You mentioned the people with you.", hi: "आपने अपने साथ के लोगों का ज़िक्र किया।", te: "మీతో ఉన్న వాళ్ళ గురించి చెప్పారు.", ta: "உங்களோட இருக்கிறவங்கள பத்தி சொன்னீங்க.", kn: "ನಿಮ್ಮ ಜೊತೆ ಇರೋರ ಬಗ್ಗೆ ಹೇಳಿದ್ರಿ.", bn: "আপনি সঙ্গের লোকজনের কথা বললেন।" },
  good_news: { when: "names a specific piece of good news, such as a result, a job, a birthday or a win; not just feeling happy or having a good day", en: "You had good news to share.", hi: "आपने ख़ुशख़बरी सुनाई।", te: "మీరు శుభవార్త చెప్పారు.", ta: "நல்ல செய்தி சொன்னீங்க.", kn: "ಒಳ್ಳೆ ಸುದ್ದಿ ಹೇಳಿದ್ರಿ.", bn: "আপনি একটা ভালো খবর দিলেন।" },
  late_work: { when: "is studying, working or awake late", en: "You said you were working or studying.", hi: "आपने काम या पढ़ाई की बात की।", te: "పని లేదా చదువు గురించి చెప్పారు.", ta: "வேலை இல்ல படிப்பு பத்தி சொன்னீங்க.", kn: "ಕೆಲಸ ಅಥವಾ ಓದಿನ ಬಗ್ಗೆ ಹೇಳಿದ್ರಿ.", bn: "আপনি কাজ বা পড়াশোনার কথা বললেন।" },
  hot: { when: "says it is hot, sunny, sweaty or they are thirsty", en: "You mentioned the heat.", hi: "आपने गर्मी की बात की।", te: "ఎండ లేదా వేడి గురించి చెప్పారు.", ta: "வெயில் பத்தி சொன்னீங்க.", kn: "ಬಿಸಿಲಿನ ಬಗ್ಗೆ ಹೇಳಿದ್ರಿ.", bn: "আপনি গরমের কথা বললেন।" },
  cold_rain: { when: "says it is raining or cold", en: "You mentioned the rain or cold.", hi: "आपने बारिश या ठंड की बात की।", te: "వాన లేదా చలి గురించి చెప్పారు.", ta: "மழை இல்ல குளிர் பத்தி சொன்னீங்க.", kn: "ಮಳೆ ಅಥವಾ ಚಳಿ ಬಗ್ಗೆ ಹೇಳಿದ್ರಿ.", bn: "আপনি বৃষ্টি বা ঠান্ডার কথা বললেন।" },
  tired: { when: "is tired, sleepy or had a long day", en: "You said you were tired.", hi: "आपने कहा कि आप थके हुए हैं।", te: "మీరు అలసిపోయానన్నారు.", ta: "களைப்பா இருக்குன்னு சொன்னீங்க.", kn: "ಸುಸ್ತಾಗಿದೆ ಅಂದ್ರಿ.", bn: "আপনি বললেন ক্লান্ত লাগছে।" },
  watching: { when: "is watching a match, a film or a show", en: "You said you were watching something.", hi: "आपने कुछ देखने की बात की।", te: "మీరు ఏదో చూస్తున్నామన్నారు.", ta: "ஏதோ பாத்துட்டு இருக்கேன்னு சொன்னீங்க.", kn: "ಏನೋ ನೋಡ್ತಾ ಇದ್ದೀನಿ ಅಂದ್ರಿ.", bn: "আপনি বললেন কিছু একটা দেখছেন।" },
  asked: { when: "names something they want or need: a food, a drink or any other item", en: "You told us what you wanted.", hi: "आपने बताया कि आपको क्या चाहिए।", te: "మీకు ఏం కావాలో చెప్పారు.", ta: "என்ன வேணும்னு நீங்களே சொன்னீங்க.", kn: "ಏನು ಬೇಕು ಅಂತ ನೀವೇ ಹೇಳಿದ್ರಿ.", bn: "কী চাই, আপনি নিজেই বললেন।" },
};
export const REASON_OTHER = { en: "It was the closest fit to what you said.", hi: "आपकी बात से यही सबसे मेल खाता था।", te: "మీరు చెప్పినదానికి ఇదే దగ్గరగా ఉంది.", ta: "நீங்க சொன்னதுக்கு இது தான் பக்கமா இருந்துச்சு.", kn: "ನೀವು ಹೇಳಿದ್ದಕ್ಕೆ ಇದೇ ಹತ್ತಿರವಾಗಿತ್ತು.", bn: "আপনি যা বললেন, তার সবচেয়ে কাছাকাছি এটাই ছিল।" };
export const REASON_ASKED_FIRST = { en: "You said it was a hard day, so we asked first. This is the shop’s regular item.", hi: "आपने कहा दिन मुश्किल था, इसलिए हमने पहले पूछा। यह दुकान की रोज़ की चीज़ है।", te: "ఈ రోజు కష్టంగా గడిచిందన్నారు, అందుకే ముందు అడిగాము. ఇది ఈ షాపులో ఎప్పుడూ దొరికేది.", ta: "இன்னைக்கு கஷ்டமான நாள்னு சொன்னீங்க, அதனால முதல்ல கேட்டோம். இது கடையில எப்பவும் இருக்கிறது.", kn: "ಇವತ್ತು ಕಷ್ಟದ ದಿನ ಅಂದ್ರಿ, ಅದಕ್ಕೆ ಮೊದಲು ಕೇಳಿದ್ವಿ. ಇದು ಅಂಗಡಿಯಲ್ಲಿ ಯಾವಾಗಲೂ ಸಿಗೋದು.", bn: "আপনি বললেন দিনটা কঠিন ছিল, তাই আগে জিজ্ঞেস করলাম। এটা দোকানের রোজকার জিনিস।" };

// What people ask for that nobody here sells: a short fixed list, so no one's own words are ever kept.
export const WISHES = {
  fruit: { when: "fresh fruit or juice", name: "Fresh fruit and juice" }, breakfast: { when: "breakfast such as idli, dosa, poha or paratha", name: "Breakfast" },
  icecream: { when: "ice cream, kulfi or cake", name: "Ice cream and cake" }, light: { when: "something light, a salad or healthy food", name: "Light meals and salads" },
  egg_meat: { when: "eggs, chicken, fish or meat", name: "Eggs, chicken and fish" }, bakery: { when: "bread, puffs or bakery items", name: "Bread and bakery" },
  staples: { when: "milk, vegetables, rice, oil or other groceries", name: "Milk, vegetables and staples" }, baby: { when: "things for a baby or child", name: "Baby and children’s things" },
  pets: { when: "food or things for a pet", name: "Pet food" }, home: { when: "cleaning or household things", name: "Household things" },
};
// Words shopkeepers use for people. A live line may only use the ones this shopkeeper kept.
export const ADDRESS = /\b(anna|akka|boss|bhai|bhaiya|bhaiyya|didi|yaar|yaaro|dude|bro|guru|sir|madam|beta|dost|macha|mama|chellam|thambi|machi|thala|dear)\b|(?<![\u0900-\u097f\u0980-\u09ff\u0b80-\u0bff\u0c00-\u0cff])(?:भाई|भैया|दीदी|बॉस|यार|बेटा|दोस्त|सर जी|मैडम|अन्ना|అన్నా|అక్కా|బాస్|బాబు|గురూ|తమ్ముడూ|చెల్లీ|సార్|మేడమ్|మామా|அண்ணா|அக்கா|தம்பி|தங்கச்சி|மச்சி|மச்சான்|தலைவா|பாஸ்|சார்|மேடம்|மாமா|செல்லம்|ಅಣ್ಣಾ|ಅಣ್ಣ|ಅಕ್ಕಾ|ಅಕ್ಕ|ತಮ್ಮಾ|ತಂಗಿ|ಗುರೂ|ಗುರು|ಬಾಸ್|ಮಗಾ|ಮಚ್ಚಾ|ಸಾರ್|ಸರ್|ಮೇಡಂ|ಮೇಡಮ್|দাদা|দিদি|বৌদি|কাকু|কাকা|মাসি|পিসি|স্যার|ম্যাডাম|(?:ভাই|বস|বন্ধু|গুরু)(?![\u0980-\u09ff]))/giu;

// What a product is for. Each product is tagged once with these, so a reply can be matched against any number of products without reading them all.
export const NEEDS = {
  quick_dinner: "dinner without cooking, or very little effort", full_meal: "a proper filling meal", light_bite: "a small snack or a light bite", hot_drink: "something hot to drink", cold_drink: "something cold to drink, or relief from heat",
  stay_awake: "staying awake to study or work", sweet: "something sweet", munch: "something to munch while watching or chatting", share: "food to share with friends or family", celebrate: "celebrating good news", gift: "a gift or something to take along",
  comfort_food: "plain, familiar, homely food", breakfast: "breakfast", fresh: "fresh fruit, vegetables or juice", groceries: "everyday groceries", household: "cleaning or things for the home", personal: "grooming, a haircut or personal care",
  clothing: "something to wear", study: "books, pens or things for study and office", repair: "fixing a phone or another device", flowers: "flowers for prayer, hair or a gift",
};
