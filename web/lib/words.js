// Andaaz's own approved lines: what the ad says around a brand's words. {shop} is the shop's name.
// The Hindi and Telugu are drafts until a fluent speaker has checked them.
const day = "day", night = "night";
export const OPENINGS = {
  music: {
    [day]: { en: "Hey. How’s your day going?", hi: "अरे, कैसा चल रहा है आज का दिन?", te: "హాయ్, ఈ రోజు ఎలా సాగుతోంది?" },
    [night]: { en: "Still awake? How was today?", hi: "अभी तक जाग रहे हैं? कैसा रहा आज का दिन?", te: "ఇంకా మేలుకునే ఉన్నారా? ఈ రోజు ఎలా గడిచింది?" },
  },
  story: {
    [day]: { en: "Quick pause in the story. How are you today?", hi: "कहानी में एक छोटा सा विराम। आप कैसे हैं आज?", te: "కథకు చిన్న విరామం. ఈ రోజు మీరు ఎలా ఉన్నారు?" },
    [night]: { en: "One pause before the next chapter. How was today?", hi: "अगले हिस्से से पहले एक पल। कैसा रहा आज का दिन?", te: "తర్వాతి భాగానికి ముందు ఒక్క క్షణం. ఈ రోజు ఎలా గడిచింది?" },
  },
  video: {
    [day]: { en: "Hello! What’s your day been like?", hi: "नमस्ते! क्या चल रहा है आज?", te: "హలో! ఈ రోజు ఏంటి విశేషాలు?" },
    [night]: { en: "One more video, right? So, how was today?", hi: "बस एक वीडियो और, है ना? तो, कैसा रहा आज?", te: "ఇంకొక్క వీడియో, అంతే కదా? ఇంతకీ ఈ రోజు ఎలా గడిచింది?" },
  },
  news: {
    [day]: { en: "What a match! And how are you?", hi: "क्या मैच था! आप कैसे हैं?", te: "ఏం మ్యాచ్ అండి! మీరు ఎలా ఉన్నారు?" },
    [night]: { en: "What a match! Did today treat you well too?", hi: "क्या मैच था! और आपका दिन कैसा रहा?", te: "ఏం మ్యాచ్ అండి! మరి మీ రోజు ఎలా గడిచింది?" },
  },
};
// who: "host" speaks before a shop is chosen, "shop" after.
export const HOUSE = {
  again: { who: "host", mood: "gentle", en: "I want to be sure I understood. Tell me a little more about today?", hi: "ठीक से समझना चाहते हैं। आज के बारे में थोड़ा और बताइए?", te: "సరిగ్గా అర్థం చేసుకోవాలని ఉంది. ఈ రోజు గురించి ఇంకొంచెం చెప్తారా?" },
  none: { who: "host", mood: "gentle", en: "Nothing here fits today, so I won’t push. Take care.", hi: "आज के लिए यहाँ कुछ ठीक नहीं बैठ रहा, तो रहने देते हैं। अपना ख़याल रखिए।", te: "ఈ రోజుకి సరిపోయేది ఏదీ లేదు, కాబట్టి వదిలేద్దాం. జాగ్రత్తగా ఉండండి." },
  bye: { who: "host", mood: "comfort", en: "Nothing to sell, then. Take care of yourself.", hi: "तो फिर आज कुछ नहीं बेचेंगे। अपना ख़याल रखिए।", te: "సరే, ఈ రోజు ఏమీ అమ్మము. మీరు జాగ్రత్తగా ఉండండి." },
  gentle: { who: "shop", mood: "gentle", en: "That’s a long day, that is.", hi: "लंबा दिन रहा, है ना?", te: "రోజంతా అలసిపోయారు కదా?" },
  cheerful: { who: "shop", mood: "cheerful", en: "Now that’s what I like to hear!", hi: "वाह, ये हुई ना बात!", te: "అబ్బ, అదీ మాట అంటే!" },
  straight: { who: "shop", mood: "straight", en: "Got it. I’ll be quick.", hi: "ठीक है, बस एक छोटी सी बात।", te: "సరే, ఒక్క చిన్న మాట." },
  comfort: { who: "shop", mood: "comfort", opening: true, en: "That sounds like a heavy day. No rush here.", hi: "आज का दिन भारी लग रहा है। कोई जल्दी नहीं।", te: "ఈ రోజు మనసుకు భారంగా ఉన్నట్టుంది. తొందరేమీ లేదు." },
  offerHelp: { who: "shop", mood: "comfort", en: "I could suggest one small thing, only if you want. Shall I, or shall I just leave the light on?", hi: "एक छोटी सी चीज़ बता सकते हैं, अगर आप चाहें। बताएँ, या बस बत्ती जलती छोड़ दें?", te: "మీకు కావాలంటేనే, ఒక చిన్న మాట చెప్తాము. చెప్పమంటారా, లేక దీపం మాత్రం వెలిగించి ఉంచమంటారా?" },
  close: { who: "shop", mood: "gentle", en: "That’s all from us. See you around.", hi: "बस इतना ही। फिर मिलेंगे।", te: "అంతే అండి. మళ్ళీ కలుద్దాం." },
  shut: { who: "shop", mood: "comfort", en: "No problem at all. Take care of yourself.", hi: "कोई बात नहीं। अपना ख़याल रखिए।", te: "ఏం పర్వాలేదు. మీరు జాగ్రత్తగా ఉండండి." },
  last: { who: "shop", mood: "gentle", en: "That’s everything we’d suggest today. Take care.", hi: "आज के लिए बस यही सुझाव थे। अपना ख़याल रखिए।", te: "ఈ రోజుకి మా దగ్గర ఇవే సూచనలు. జాగ్రత్తగా ఉండండి." },
};
export const DISTANCE = {
  en: (m) => (m < 1000 ? `About ${m} metres from you.` : `About ${m / 1000} kilometres from you.`),
  hi: (m) => (m < 1000 ? `आपसे क़रीब ${m} मीटर दूर।` : `आपसे क़रीब ${m / 1000} किलोमीटर दूर।`),
  te: (m) => (m < 1000 ? `మీ నుంచి సుమారు ${m} మీటర్ల దూరం.` : `మీ నుంచి సుమారు ${m / 1000} కిలోమీటర్ల దూరం.`),
};
export const PRICE = { en: (n) => `${n} rupees`, hi: (n) => `${n} रुपये`, te: (n) => `${n} రూపాయలు` };

// Why this product. Prism picks one of these from what the viewer said, so the reason shown is a real one.
export const REASONS = {
  no_cooking: { when: "does not want to cook, or has nothing ready to eat", en: "You said you didn’t want to cook.", hi: "आपने कहा कि खाना बनाने का मन नहीं है।", te: "మీకు వంట చేయాలని లేదన్నారు." },
  hungry: { when: "says they are hungry or have not eaten", en: "You said you were hungry.", hi: "आपने कहा कि भूख लगी है।", te: "మీకు ఆకలిగా ఉందన్నారు." },
  people: { when: "is with friends, family or guests, or people are coming over", en: "You mentioned the people with you.", hi: "आपने अपने साथ के लोगों का ज़िक्र किया।", te: "మీతో ఉన్న వాళ్ళ గురించి చెప్పారు." },
  good_news: { when: "names a specific piece of good news, such as a result, a job, a birthday or a win; not just feeling happy or having a good day", en: "You had good news to share.", hi: "आपने ख़ुशख़बरी सुनाई।", te: "మీరు శుభవార్త చెప్పారు." },
  late_work: { when: "is studying, working or awake late", en: "You said you were working or studying.", hi: "आपने काम या पढ़ाई की बात की।", te: "పని లేదా చదువు గురించి చెప్పారు." },
  hot: { when: "says it is hot, sunny, sweaty or they are thirsty", en: "You mentioned the heat.", hi: "आपने गर्मी की बात की।", te: "ఎండ లేదా వేడి గురించి చెప్పారు." },
  cold_rain: { when: "says it is raining or cold", en: "You mentioned the rain or cold.", hi: "आपने बारिश या ठंड की बात की।", te: "వాన లేదా చలి గురించి చెప్పారు." },
  tired: { when: "is tired, sleepy or had a long day", en: "You said you were tired.", hi: "आपने कहा कि आप थके हुए हैं।", te: "మీరు అలసిపోయానన్నారు." },
  watching: { when: "is watching a match, a film or a show", en: "You said you were watching something.", hi: "आपने कुछ देखने की बात की।", te: "మీరు ఏదో చూస్తున్నామన్నారు." },
  asked: { when: "names a food or drink they want", en: "You told us what you felt like having.", hi: "आपने बताया कि आपका क्या खाने-पीने का मन है।", te: "మీకు ఏం కావాలో చెప్పారు." },
};
export const REASON_OTHER = { en: "It was the closest fit to what you said.", hi: "आपकी बात से यही सबसे मेल खाता था।", te: "మీరు చెప్పినదానికి ఇదే దగ్గరగా ఉంది." };
export const REASON_ASKED_FIRST = { en: "You said it was a hard day, so we asked first. This is the shop’s regular item.", hi: "आपने कहा दिन मुश्किल था, इसलिए हमने पहले पूछा। यह दुकान की रोज़ की चीज़ है।", te: "ఈ రోజు కష్టంగా గడిచిందన్నారు, అందుకే ముందు అడిగాము. ఇది ఈ షాపులో ఎప్పుడూ దొరికేది." };

// What people ask for that nobody here sells: a short fixed list, so no one's own words are ever kept.
export const WISHES = {
  fruit: { when: "fresh fruit or juice", name: "Fresh fruit and juice" }, breakfast: { when: "breakfast such as idli, dosa, poha or paratha", name: "Breakfast" },
  icecream: { when: "ice cream, kulfi or cake", name: "Ice cream and cake" }, light: { when: "something light, a salad or healthy food", name: "Light meals and salads" },
  egg_meat: { when: "eggs, chicken, fish or meat", name: "Eggs, chicken and fish" }, bakery: { when: "bread, puffs or bakery items", name: "Bread and bakery" },
  staples: { when: "milk, vegetables, rice, oil or other groceries", name: "Milk, vegetables and staples" }, baby: { when: "things for a baby or child", name: "Baby and children’s things" },
  pets: { when: "food or things for a pet", name: "Pet food" }, home: { when: "cleaning or household things", name: "Household things" },
};
// Words shopkeepers use for people. A live line may only use the ones this shopkeeper kept.
export const ADDRESS = /\b(anna|akka|boss|bhai|bhaiya|bhaiyya|didi|yaar|yaaro|dude|bro|guru|sir|madam|beta|dost|macha|mama|chellam|dear)\b|भाई|भैया|दीदी|बॉस|यार|बेटा|दोस्त|सर जी|मैडम|अन्ना|అన్నా|అక్కా|బాస్|బాబు|గురూ|తమ్ముడూ|చెల్లీ|సార్|మేడమ్|మామా/giu;
