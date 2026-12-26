// Invented sample data: two brands, four shops in two real neighbourhoods, twelve products.
const L = (en, hi, te) => ({ en, hi, te });
export const AREAS = [
  { id: "madhapur", name: L("Madhapur, Hyderabad", "माधापुर, हैदराबाद", "మాదాపూర్, హైదరాబాద్"), lat: 17.4483, lng: 78.3915 },
  { id: "indiranagar", name: L("Indiranagar, Bengaluru", "इंदिरानगर, बेंगलुरु", "ఇందిరానగర్, బెంగళూరు"), lat: 12.9784, lng: 77.6408 },
];
export const BRANDS = [
  { id: "chai-adda", name: "Chai Adda", tone: "Like a friend at a tea stall: warm, brief, never pushy.", never: ["best in town", "guaranteed", "healthy"], must: [] },
  { id: "ghar-jaisa", name: "Ghar Jaisa", tone: "Homely and plain. Says what it is and how long it takes.", never: ["homemade", "like your mother’s", "fresh from the farm"], must: [] },
];
const all = ["music", "story", "video", "news"];
// One shop in each area is open all night, with something small and warm to suggest.
export const SHOPS = [
  { id: "chai-adda", name: L("Chai Adda", "चाय अड्डा", "చాయ్ అడ్డా"), area: "madhapur", lat: 17.4519, lng: 78.3933, open: "06:00", close: "23:30", look: "tea", keeper: "woman", lang: "hi", voice: "roopa_hi_narration", regular: "chai-bun", manner: "Easy-going and teasing, talks like an old friend", words: ["boss"] },
  { id: "lakshmi", name: L("Lakshmi Stores", "लक्ष्मी स्टोर्स", "లక్ష్మీ స్టోర్స్"), area: "madhapur", lat: 17.4441, lng: 78.3951, open: "00:00", close: "24:00", look: "grocery", keeper: "woman", lang: "te", voice: "simran_hi_conversation", regular: "namkeen", manner: "Motherly, calm and practical, few words", words: [] },
  { id: "rasoi", name: L("Amma Rasoi", "अम्मा रसोई", "అమ్మ రసోయి"), area: "indiranagar", lat: 12.9811, lng: 77.6466, open: "00:00", close: "24:00", look: "restaurant", keeper: "man", lang: "hi", voice: "mohit_hi_conversational", regular: "curd-rice", manner: "Hearty and generous, a cook who loves feeding people", words: ["bhai"] },
  { id: "gulab", name: L("Gulab Mithai Ghar", "गुलाब मिठाई घर", "గులాబ్ మిఠాయి ఘర్"), area: "indiranagar", lat: 12.9748, lng: 77.6381, open: "09:00", close: "23:30", look: "sweets", keeper: "man", lang: "en", voice: "dev_en_conversational", regular: "gulab-jamun", manner: "Bright and a little theatrical, enjoys good news", words: [] },
];
// when: how Prism recognises a fit. offer: the locked words, {price} and {shop} filled by code. asks: one per mood.
const P = (id, brand, price, name, detail, when, offer, gentle, cheerful, straight) => ({ id, brand, price, name, detail, when, offer, asks: { gentle, cheerful, straight } });
export const PRODUCTS = [
  P("chai-bun", "chai-adda", 79, L("Masala chai and bun maska", "मसाला चाय और बन मस्का", "మసాలా చాయ్, బన్ మస్కా"), L("One cup, one buttered bun", "एक कप चाय, एक मक्खन वाला बन", "ఒక కప్పు చాయ్, ఒక వెన్న బన్"),
    "a warm small break: tired after work or travel, an evening chat, wants tea",
    L("Masala chai and bun maska, {price}, from {shop}.", "मसाला चाय और बन मस्का, {price}, {shop} से।", "మసాలా చాయ్, బన్ మస్కా, {price}, {shop} నుంచి."),
    L("A chai and a buttered bun, maybe?", "एक चाय और बन मस्का बताएँ?", "ఒక చాయ్, బన్ మస్కా చెప్పమంటారా?"), L("This calls for chai and bun maska. Shall I tell you?", "इस पर तो चाय और बन मस्का बनता है। बताएँ?", "దీనికి చాయ్, బన్ మస్కా ఉండాల్సిందే. చెప్పమంటారా?"), L("Chai and bun maska. Want the details?", "चाय और बन मस्का। सुनेंगे?", "చాయ్, బన్ మస్కా. వింటారా?")),
  P("ginger-tea", "chai-adda", 49, L("Ginger lemon tea", "अदरक नींबू चाय", "అల్లం నిమ్మ టీ"), L("Hot, without milk", "गरम, बिना दूध की", "వేడిగా, పాలు లేకుండా"),
    "rain or cold weather, or wants something hot to sip without milk",
    L("Ginger lemon tea, served hot, {price}, from {shop}.", "गरमागरम अदरक नींबू चाय, {price}, {shop} से।", "వేడి వేడి అల్లం నిమ్మ టీ, {price}, {shop} నుంచి."),
    L("Something hot to sip? Ginger lemon tea?", "कुछ गरम पीना चाहेंगे? अदरक नींबू चाय बताएँ?", "వేడిగా ఏదైనా తాగుతారా? అల్లం నిమ్మ టీ చెప్పమంటారా?"), L("Perfect weather for ginger lemon tea! Want to hear?", "अदरक नींबू चाय का मज़ा ही अलग है! बताएँ?", "అల్లం నిమ్మ టీ అయితే భలే ఉంటుంది! చెప్పమంటారా?"), L("Ginger lemon tea. Want the details?", "अदरक नींबू चाय। सुनेंगे?", "అల్లం నిమ్మ టీ. వింటారా?")),
  P("pakoda", "chai-adda", 69, L("Onion pakoda plate", "प्याज़ पकौड़ा प्लेट", "ఉల్లిపాయ పకోడీ ప్లేట్"), L("Fried when you order", "ऑर्डर पर तले हुए", "ఆర్డర్ ఇచ్చాక వేయించినవి"),
    "a rainy evening, snacks to share while chatting or watching something, craving something crisp",
    L("Onion pakoda, fried when you order, {price} a plate, from {shop}.", "प्याज़ के पकौड़े, ऑर्डर पर तले हुए, {price} प्लेट, {shop} से।", "ఉల్లిపాయ పకోడీ, ఆర్డర్ ఇచ్చాక వేయించినవి, ప్లేటు {price}, {shop} నుంచి."),
    L("A plate of hot pakoda, maybe?", "गरम पकौड़ों की एक प्लेट बताएँ?", "ఒక ప్లేటు వేడి పకోడీ చెప్పమంటారా?"), L("Hot pakoda for this one! Shall I tell you?", "इस पर तो गरम पकौड़े हो जाएँ! बताएँ?", "దీనికి వేడి వేడి పకోడీ ఉండాల్సిందే! చెప్పమంటారా?"), L("Hot onion pakoda. Want the details?", "गरम प्याज़ पकौड़े। सुनेंगे?", "వేడి ఉల్లిపాయ పకోడీ. వింటారా?")),
  P("cold-coffee", "chai-adda", 99, L("Cold coffee", "कोल्ड कॉफ़ी", "కోల్డ్ కాఫీ"), L("One tall glass", "एक बड़ा गिलास", "ఒక పెద్ద గ్లాసు"),
    "studying or working and needs to stay awake, or a hot afternoon and wants coffee",
    L("Cold coffee, one tall glass, {price}, from {shop}.", "कोल्ड कॉफ़ी, एक बड़ा गिलास, {price}, {shop} से।", "కోల్డ్ కాఫీ, ఒక పెద్ద గ్లాసు, {price}, {shop} నుంచి."),
    L("A tall cold coffee, maybe?", "एक ठंडी ठंडी कॉफ़ी बताएँ?", "ఒక చల్లటి కాఫీ చెప్పమంటారా?"), L("A cold coffee to go with that? Shall I tell you?", "साथ में एक कोल्ड कॉफ़ी हो जाए? बताएँ?", "దీనితో పాటు ఒక కోల్డ్ కాఫీ? చెప్పమంటారా?"), L("Cold coffee. Want the details?", "कोल्ड कॉफ़ी। सुनेंगे?", "కోల్డ్ కాఫీ. వింటారా?")),
  P("dal-makhani", "ghar-jaisa", 89, L("Dal makhani", "दाल मखनी", "దాల్ మఖనీ"), L("Ready in five minutes", "पाँच मिनट में तैयार", "ఐదు నిమిషాల్లో రెడీ"),
    "tired and does not want to cook, wants a proper hot dinner at home with little effort",
    L("Dal makhani, ready in five minutes, {price}, from {shop}.", "दाल मखनी, पाँच मिनट में तैयार, {price}, {shop} से।", "దాల్ మఖనీ, ఐదు నిమిషాల్లో రెడీ, {price}, {shop} నుంచి."),
    L("Some hot dal makhani, maybe?", "गरम दाल मखनी बताएँ?", "వేడి వేడి దాల్ మఖనీ చెప్పమంటారా?"), L("Hot dal makhani tonight? Shall I tell you?", "आज गरमागरम दाल मखनी हो जाए? बताएँ?", "ఈ రోజు వేడి వేడి దాల్ మఖనీ అయితే? చెప్పమంటారా?"), L("Dal makhani, five minutes. Want the details?", "दाल मखनी, पाँच मिनट में। सुनेंगे?", "దాల్ మఖనీ, ఐదు నిమిషాల్లో. వింటారా?")),
  P("curd-rice", "ghar-jaisa", 99, L("Curd rice bowl", "दही चावल", "పెరుగన్నం బౌల్"), L("Cool, with a little pickle", "ठंडा, थोड़े अचार के साथ", "చల్లగా, కొంచెం ఊరగాయతో"),
    "a hot day and wants a cool simple meal, or wants plain familiar food",
    L("Curd rice, cool, with a little pickle, {price}, from {shop}.", "दही चावल, ठंडा, थोड़े अचार के साथ, {price}, {shop} से।", "చల్లటి పెరుగన్నం, కొంచెం ఊరగాయతో, {price}, {shop} నుంచి."),
    L("A simple bowl of curd rice, maybe?", "सादा दही चावल बताएँ?", "చల్లటి పెరుగన్నం చెప్పమంటారా?"), L("Cool curd rice with pickle! Shall I tell you?", "अचार के साथ ठंडा दही चावल! बताएँ?", "ఊరగాయతో చల్లటి పెరుగన్నం! చెప్పమంటారా?"), L("Curd rice with pickle. Want the details?", "अचार के साथ दही चावल। सुनेंगे?", "ఊరగాయతో పెరుగన్నం. వింటారా?")),
  P("biryani", "ghar-jaisa", 149, L("Veg biryani", "वेज बिरयानी", "వెజ్ బిర్యానీ"), L("Enough for one", "एक व्यक्ति के लिए", "ఒకరికి సరిపోతుంది"),
    "very hungry, celebrating, friends or family over, or wants a full filling meal",
    L("Veg biryani, enough for one, {price}, from {shop}.", "वेज बिरयानी, एक व्यक्ति के लिए, {price}, {shop} से।", "వెజ్ బిర్యానీ, ఒకరికి సరిపోతుంది, {price}, {shop} నుంచి."),
    L("A proper plate of biryani, maybe?", "एक प्लेट बिरयानी बताएँ?", "ఒక ప్లేటు బిర్యానీ చెప్పమంటారా?"), L("That deserves biryani! Shall I tell you?", "इस पर तो बिरयानी बनती है! बताएँ?", "దీనికి బిర్యానీ ఉండాల్సిందే! చెప్పమంటారా?"), L("Veg biryani. Want the details?", "वेज बिरयानी। सुनेंगे?", "వెజ్ బిర్యానీ. వింటారా?")),
  P("khichdi", "ghar-jaisa", 45, L("Khichdi cup", "खिचड़ी कप", "కిచిడీ కప్పు"), L("Add hot water, wait three minutes", "गरम पानी डालिए, तीन मिनट रुकिए", "వేడి నీళ్ళు పోసి, మూడు నిమిషాలు ఆగండి"),
    "up late, alone or in a hostel, wants something small, warm and quick",
    L("Khichdi cup, just add hot water, {price}, from {shop}.", "खिचड़ी कप, बस गरम पानी डालिए, {price}, {shop} से।", "కిచిడీ కప్పు, వేడి నీళ్ళు పోస్తే చాలు, {price}, {shop} నుంచి."),
    L("Something small and warm? A khichdi cup?", "कुछ हल्का और गरम? खिचड़ी कप बताएँ?", "కొంచెం వేడిగా ఏదైనా? కిచిడీ కప్పు చెప్పమంటారా?"), L("A warm khichdi cup, three minutes! Shall I tell you?", "तीन मिनट में गरम खिचड़ी! बताएँ?", "మూడు నిమిషాల్లో వేడి కిచిడీ! చెప్పమంటారా?"), L("Khichdi cup, three minutes. Want the details?", "खिचड़ी कप, तीन मिनट में। सुनेंगे?", "కిచిడీ కప్పు, మూడు నిమిషాల్లో. వింటారా?")),
  P("nimbu-soda", "ghar-jaisa", 35, L("Nimbu soda", "नींबू सोडा", "నిమ్మ సోడా"), L("One chilled bottle", "एक ठंडी बोतल", "ఒక చల్లటి సీసా"),
    "hot, sweaty, thirsty, back from sport, the sun or a crowded journey",
    L("Nimbu soda, one chilled bottle, {price}, from {shop}.", "नींबू सोडा, एक ठंडी बोतल, {price}, {shop} से।", "నిమ్మ సోడా, ఒక చల్లటి సీసా, {price}, {shop} నుంచి."),
    L("A chilled nimbu soda, maybe?", "एक ठंडा नींबू सोडा बताएँ?", "ఒక చల్లటి నిమ్మ సోడా చెప్పమంటారా?"), L("Time for a chilled nimbu soda! Shall I tell you?", "अब एक ठंडा नींबू सोडा हो जाए! बताएँ?", "ఇప్పుడు ఒక చల్లటి నిమ్మ సోడా! చెప్పమంటారా?"), L("Chilled nimbu soda. Want the details?", "ठंडा नींबू सोडा। सुनेंगे?", "చల్లటి నిమ్మ సోడా. వింటారా?")),
  P("kaju-katli", "ghar-jaisa", 260, L("Kaju katli box", "काजू कतली का डिब्बा", "కాజు కత్లీ బాక్స్"), L("250 grams", "250 ग्राम", "250 గ్రాములు"),
    "good news to share, a result, a new job, a birthday, a festival or visiting someone with a gift",
    L("Kaju katli, a quarter kilo box, {price}, from {shop}.", "काजू कतली, पाव किलो का डिब्बा, {price}, {shop} से।", "కాజు కత్లీ, పావు కిలో బాక్స్, {price}, {shop} నుంచి."),
    L("A box of kaju katli to share, maybe?", "बाँटने के लिए काजू कतली का डिब्बा बताएँ?", "పంచుకోవడానికి కాజు కత్లీ బాక్స్ చెప్పమంటారా?"), L("News like that needs kaju katli! Shall I tell you?", "ऐसी ख़बर पर तो काजू कतली बनती है! बताएँ?", "ఇలాంటి వార్తకి కాజు కత్లీ ఉండాల్సిందే! చెప్పమంటారా?"), L("A box of kaju katli. Want the details?", "काजू कतली का डिब्बा। सुनेंगे?", "కాజు కత్లీ బాక్స్. వింటారా?")),
  P("gulab-jamun", "ghar-jaisa", 120, L("Gulab jamun tin", "गुलाब जामुन का टिन", "గులాబ్ జామున్ టిన్"), L("Eight pieces", "आठ पीस", "ఎనిమిది ముక్కలు"),
    "wants something sweet after a meal, a treat at home, a small celebration",
    L("Gulab jamun, a tin of eight, {price}, from {shop}.", "गुलाब जामुन, आठ पीस का टिन, {price}, {shop} से।", "గులాబ్ జామున్, ఎనిమిది ముక్కల టిన్, {price}, {shop} నుంచి."),
    L("Something sweet? Gulab jamun, maybe?", "कुछ मीठा? गुलाब जामुन बताएँ?", "ఏదైనా తీపి? గులాబ్ జామున్ చెప్పమంటారా?"), L("Let’s have something sweet! Gulab jamun, shall I tell you?", "इस पर मुँह मीठा हो जाए! गुलाब जामुन बताएँ?", "దీనికి నోరు తీపి చేసుకోవాలి! గులాబ్ జామున్ చెప్పమంటారా?"), L("Gulab jamun, a tin of eight. Want the details?", "गुलाब जामुन, आठ पीस। सुनेंगे?", "గులాబ్ జామున్, ఎనిమిది ముక్కలు. వింటారా?")),
  P("namkeen", "ghar-jaisa", 60, L("Namkeen mix", "नमकीन मिक्स", "నమ్కీన్ మిక్స్"), L("One big packet to share", "बाँटने लायक एक बड़ा पैकेट", "పంచుకోవడానికి ఒక పెద్ద ప్యాకెట్"),
    "watching a match, film or show, or bored and wants something to munch",
    L("Namkeen mix, one big packet, {price}, from {shop}.", "नमकीन मिक्स, एक बड़ा पैकेट, {price}, {shop} से।", "నమ్కీన్ మిక్స్, ఒక పెద్ద ప్యాకెట్, {price}, {shop} నుంచి."),
    L("Something to munch? Namkeen, maybe?", "कुछ चटपटा? नमकीन बताएँ?", "ఏదైనా కారంగా? నమ్కీన్ చెప్పమంటారా?"), L("You need namkeen for this! Shall I tell you?", "इसके साथ तो नमकीन चाहिए! बताएँ?", "దీనితో నమ్కీన్ ఉండాల్సిందే! చెప్పమంటారా?"), L("Namkeen, one big packet. Want the details?", "नमकीन, एक बड़ा पैकेट। सुनेंगे?", "నమ్కీన్, ఒక పెద్ద ప్యాకెట్. వింటారా?")),
];
export const STOCK = { "chai-adda": ["chai-bun", "ginger-tea", "pakoda", "cold-coffee"], lakshmi: ["dal-makhani", "khichdi", "nimbu-soda", "namkeen", "cold-coffee"], rasoi: ["dal-makhani", "curd-rice", "biryani", "chai-bun", "khichdi", "cold-coffee"], gulab: ["kaju-katli", "gulab-jamun", "namkeen", "ginger-tea"] };
export const CAMPAIGNS = [
  { id: "winter-evenings", brand: "chai-adda", name: "Winter evenings", areas: ["madhapur", "indiranagar"], shops: Object.keys(STOCK), sites: all, starts: "2026-12-01", ends: "2027-02-28", budget: 5000 },
  { id: "easy-dinners", brand: "ghar-jaisa", name: "Easy dinners and good news", areas: ["madhapur", "indiranagar"], shops: Object.keys(STOCK), sites: all, starts: "2026-12-01", ends: "2027-02-28", budget: 8000 },
];
