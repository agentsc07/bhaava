// What was added to the sample data later: Tamil, facts an ad may state, the needs each product serves, lowest prices and sample offers.
// All Tamil, and the Hindi and Telugu facts, are drafts until a fluent speaker has checked them.
const L = (en, hi, te, ta) => ({ en, hi, te, ta });
export const TAMIL = {
  areas: { madhapur: "மாதாப்பூர், ஹைதராபாத்", indiranagar: "இந்திராநகர், பெங்களூரு" },
  shops: { "chai-adda": "சாய் அட்டா", lakshmi: "லக்ஷ்மி ஸ்டோர்ஸ்", rasoi: "அம்மா ரசோய்", gulab: "குலாப் மிட்டாய் கர்" },
};
// Two pairs of shops stand next door to each other, so one can send people to the other.
export const PLACES = { "chai-adda": [17.4519, 78.3933], lakshmi: [17.4516, 78.3944], rasoi: [12.9811, 77.6466], gulab: [12.9806, 77.6456] };
export const OWNERS = { rasoi: { lang: "ta", words: ["anna"] } };
const P = (lowest, push, needs, name, detail, offer, facts) => ({ lowest, push, needs, name, detail, offer, facts: facts.map(([id, ...text]) => ({ id, text: L(...text) })) });
export const MORE = {
  "chai-bun": P(60, 2, ["hot_drink", "light_bite"], "மசாலா சாய், பன் மஸ்கா", "ஒரு கப் சாய், ஒரு வெண்ணெய் பன்", "மசாலா சாய், பன் மஸ்கா, {price}, {shop}ல இருந்து.", [
    ["size", "It’s one cup of chai and one buttered bun.", "एक कप चाय और एक मक्खन वाला बन है।", "ఒక కప్పు చాయ్, ఒక వెన్న బన్ ఉంటాయి.", "ஒரு கப் சாய், ஒரு வெண்ணெய் பன் இருக்கும்."],
    ["sugar", "Yes, the chai has sugar in it.", "हाँ, चाय में चीनी है।", "అవును, చాయ్‌లో చక్కెర ఉంటుంది.", "ஆமா, சாய்ல சர்க்கரை இருக்கு."],
    ["spice", "Mild. Just ginger and cardamom in the chai.", "हल्की है। चाय में बस अदरक और इलायची है।", "ఘాటు తక్కువే. చాయ్‌లో అల్లం, యాలకులు మాత్రమే.", "காரம் கம்மி. சாய்ல இஞ்சி, ஏலக்காய் மட்டும்தான்."]]),
  "ginger-tea": P(35, 0, ["hot_drink"], "இஞ்சி எலுமிச்சை டீ", "சூடா, பால் இல்லாம", "சூடான இஞ்சி எலுமிச்சை டீ, {price}, {shop}ல இருந்து.", [
    ["milk", "No milk in it. Only ginger, lemon and tea.", "इसमें दूध नहीं है। बस अदरक, नींबू और चाय।", "ఇందులో పాలు ఉండవు. అల్లం, నిమ్మ, టీ మాత్రమే.", "இதுல பால் இல்ல. இஞ்சி, எலுமிச்சை, டீ மட்டும்தான்."],
    ["sugar", "There’s a little sugar in it.", "इसमें थोड़ी चीनी है।", "కొంచెం చక్కెర ఉంటుంది.", "கொஞ்சம் சர்க்கரை இருக்கு."]]),
  pakoda: P(50, 1, ["light_bite", "share", "munch"], "வெங்காய பக்கோடா பிளேட்", "ஆர்டர் பண்ணதும் பொரிச்சு தருவோம்", "வெங்காய பக்கோடா, ஆர்டர் பண்ணதும் பொரிச்சது, ஒரு பிளேட் {price}, {shop}ல இருந்து.", [
    ["spice", "Yes, a little spicy. There’s green chilli in it.", "हाँ, थोड़ा तीखा है। इसमें हरी मिर्च है।", "అవును, కొంచెం కారంగా ఉంటుంది. పచ్చిమిర్చి వేస్తాం.", "ஆமா, கொஞ்சம் காரம். பச்சை மிளகாய் இருக்கு."],
    ["size", "One plate is about eight pieces.", "एक प्लेट में क़रीब आठ पकौड़े होते हैं।", "ఒక ప్లేటులో సుమారు ఎనిమిది ఉంటాయి.", "ஒரு பிளேட்ல கிட்டத்தட்ட எட்டு இருக்கும்."]]),
  "cold-coffee": P(80, 0, ["cold_drink", "stay_awake"], "கோல்ட் காபி", "ஒரு பெரிய கிளாஸ்", "கோல்ட் காபி, ஒரு பெரிய கிளாஸ், {price}, {shop}ல இருந்து.", [
    ["sugar", "Yes, it’s sweet. There’s sugar and milk in it.", "हाँ, मीठी है। इसमें चीनी और दूध है।", "అవును, తీపిగా ఉంటుంది. చక్కెర, పాలు ఉంటాయి.", "ஆமா, இனிப்பா இருக்கும். சர்க்கரை, பால் இருக்கு."],
    ["size", "One tall glass, about 300 millilitres.", "एक बड़ा गिलास, क़रीब 300 मिलीलीटर।", "ఒక పెద్ద గ్లాసు, సుమారు 300 మిల్లీలీటర్లు.", "ஒரு பெரிய கிளாஸ், கிட்டத்தட்ட 300 மில்லி."]]),
  "dal-makhani": P(75, 2, ["quick_dinner", "full_meal"], "தால் மக்கனி", "அஞ்சு நிமிஷத்துல ரெடி", "தால் மக்கனி, அஞ்சு நிமிஷத்துல ரெடி, {price}, {shop}ல இருந்து.", [
    ["spice", "Not very spicy. It’s creamy, with a little chilli.", "ज़्यादा तीखी नहीं है। मलाईदार है, थोड़ी सी मिर्च है।", "పెద్దగా కారం ఉండదు. క్రీమ్‌తో, కొంచెం మిర్చి ఉంటుంది.", "ரொம்ப காரம் இல்ல. க்ரீமியா, கொஞ்சம் மிளகாய் இருக்கும்."],
    ["size", "One pack is enough for one person, with rice or roti.", "एक पैक एक व्यक्ति के लिए है, चावल या रोटी के साथ।", "ఒక ప్యాక్ ఒకరికి సరిపోతుంది, అన్నం లేదా రొట్టెతో.", "ஒரு பேக் ஒருத்தருக்கு போதும், சாதம் இல்ல ரொட்டியோட."],
    ["cook", "Just heat it for five minutes. Nothing to cut or cook.", "बस पाँच मिनट गरम कीजिए। न काटना, न पकाना।", "ఐదు నిమిషాలు వేడి చేస్తే చాలు. తరగాల్సిన పని లేదు.", "அஞ்சு நிமிஷம் சூடு பண்ணா போதும். வெட்டவோ சமைக்கவோ வேண்டாம்."]]),
  "curd-rice": P(85, 1, ["full_meal", "comfort_food", "light_bite"], "தயிர் சாதம்", "குளிர்ச்சியா, கொஞ்சம் ஊறுகாயோட", "தயிர் சாதம், குளிர்ச்சியா, கொஞ்சம் ஊறுகாயோட, {price}, {shop}ல இருந்து.", [
    ["spice", "The rice is mild. Only the pickle is spicy.", "चावल सादा है। बस अचार तीखा है।", "అన్నం కారంగా ఉండదు. ఊరగాయ మాత్రమే కారం.", "சாதம் காரமில்ல. ஊறுகாய் மட்டும்தான் காரம்."],
    ["size", "One bowl, enough for one person.", "एक कटोरा, एक व्यक्ति के लिए।", "ఒక బౌల్, ఒకరికి సరిపోతుంది.", "ஒரு பௌல், ஒருத்தருக்கு போதும்."]]),
  biryani: P(120, 2, ["full_meal", "share", "celebrate"], "வெஜ் பிரியாணி", "ஒருத்தருக்கு போதும்", "வெஜ் பிரியாணி, ஒருத்தருக்கு போதும், {price}, {shop}ல இருந்து.", [
    ["spice", "Yes, it’s spicy. There’s raita with it.", "हाँ, तीखी है। साथ में रायता है।", "అవును, కారంగా ఉంటుంది. తోడుగా రైతా ఇస్తాం.", "ஆமா, காரமா இருக்கும். கூட ராய்தா தருவோம்."],
    ["size", "One pack is enough for one person.", "एक पैक एक व्यक्ति के लिए है।", "ఒక ప్యాక్ ఒకరికి సరిపోతుంది.", "ஒரு பேக் ஒருத்தருக்கு போதும்."]]),
  khichdi: P(38, 0, ["quick_dinner", "light_bite", "comfort_food"], "கிச்சடி கப்", "வெந்நீர் ஊத்தி மூணு நிமிஷம் விடுங்க", "கிச்சடி கப், வெந்நீர் ஊத்தினா போதும், {price}, {shop}ல இருந்து.", [
    ["spice", "Mild. Just salt, turmeric and a little pepper.", "हल्की है। बस नमक, हल्दी और थोड़ी काली मिर्च।", "కారం తక్కువే. ఉప్పు, పసుపు, కొంచెం మిరియాలు.", "காரம் கம்மி. உப்பு, மஞ்சள், கொஞ்சம் மிளகு."],
    ["size", "One cup, for one person.", "एक कप, एक व्यक्ति के लिए।", "ఒక కప్పు, ఒకరికి.", "ஒரு கப், ஒருத்தருக்கு."]]),
  "nimbu-soda": P(30, 0, ["cold_drink"], "எலுமிச்சை சோடா", "ஒரு குளிர்ந்த பாட்டில்", "எலுமிச்சை சோடா, ஒரு குளிர்ந்த பாட்டில், {price}, {shop}ல இருந்து.", [
    ["sugar", "Yes, it’s sweet and salty.", "हाँ, खट्टा मीठा है, चीनी और नमक दोनों हैं।", "అవును, చక్కెర, ఉప్పు రెండూ ఉంటాయి.", "ஆமா, சர்க்கரை, உப்பு ரெண்டும் இருக்கு."],
    ["size", "One bottle, 300 millilitres.", "एक बोतल, 300 मिलीलीटर।", "ఒక సీసా, 300 మిల్లీలీటర్లు.", "ஒரு பாட்டில், 300 மில்லி."]]),
  "kaju-katli": P(225, 1, ["sweet", "gift", "celebrate"], "காஜு கத்லி பாக்ஸ்", "250 கிராம்", "காஜு கத்லி, கால் கிலோ பாக்ஸ், {price}, {shop}ல இருந்து.", [
    ["size", "A quarter kilo box, about twenty pieces.", "पाव किलो का डिब्बा, क़रीब बीस पीस।", "పావు కిలో బాక్స్, సుమారు ఇరవై ముక్కలు.", "கால் கிலோ பாக்ஸ், கிட்டத்தட்ட இருபது பீஸ்."],
    ["contains", "It’s made with cashews, sugar and ghee.", "यह काजू, चीनी और घी से बनी है।", "ఇది జీడిపప్పు, చక్కెర, నెయ్యితో చేస్తారు.", "இது முந்திரி, சர்க்கரை, நெய்ல செஞ்சது."]]),
  "gulab-jamun": P(100, 1, ["sweet", "celebrate", "share"], "குலாப் ஜாமுன் டின்", "எட்டு பீஸ்", "குலாப் ஜாமுன், எட்டு பீஸ் டின், {price}, {shop}ல இருந்து.", [
    ["sugar", "Yes, very sweet. It sits in sugar syrup.", "हाँ, बहुत मीठा है। चाशनी में डूबा है।", "అవును, చాలా తీపి. చక్కెర పాకంలో ఉంటుంది.", "ஆமா, ரொம்ப இனிப்பு. சர்க்கரை பாகுல இருக்கும்."],
    ["size", "Eight pieces in one tin.", "एक टिन में आठ पीस।", "ఒక టిన్‌లో ఎనిమిది ముక్కలు.", "ஒரு டின்ல எட்டு பீஸ்."]]),
  namkeen: P(45, 0, ["munch", "share"], "நம்கீன் மிக்ஸ்", "பகிர்ந்துக்க ஒரு பெரிய பாக்கெட்", "நம்கீன் மிக்ஸ், ஒரு பெரிய பாக்கெட், {price}, {shop}ல இருந்து.", [
    ["spice", "Yes, a little spicy.", "हाँ, थोड़ी तीखी है।", "అవును, కొంచెం కారంగా ఉంటుంది.", "ஆமா, கொஞ்சம் காரம்."],
    ["size", "One big packet, 200 grams. Enough for three or four.", "एक बड़ा पैकेट, 200 ग्राम। तीन चार लोगों के लिए।", "ఒక పెద్ద ప్యాకెట్, 200 గ్రాములు. ముగ్గురు నలుగురికి సరిపోతుంది.", "ஒரு பெரிய பாக்கெட், 200 கிராம். மூணு நாலு பேருக்கு போதும்."]]),
};
const R = (id, campaign, product, kind, price, more = {}) => ({ id, campaign, shop: "", product, kind, price, starts: "", ends: "", units: 0, used: 0, day: "", on_: 1, ...more });
export const RULES = [
  R("tea-rain", "winter-evenings", "ginger-tea", "rain", 39), R("pakoda-rain", "winter-evenings", "pakoda", "rain", 55), R("chai-last", "winter-evenings", "chai-bun", "lasthour", 65),
  R("biryani-more", "easy-dinners", "biryani", "more", 129), R("dal-regular", "easy-dinners", "dal-makhani", "regular", 79), R("katli-first", "easy-dinners", "kaju-katli", "first", 230), R("namkeen-stock", "easy-dinners", "namkeen", "stock", 45, { units: 20 }),
];
export const PLANS = {
  "winter-evenings": { goal: "today", most: 25, money: 1000, daily: 300, per_yes: 2 },
  "easy-dinners": { goal: "slow", most: 25, money: 1500, daily: 400, per_yes: 2 },
};
