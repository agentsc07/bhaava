// The drawn pieces a stall is put together from. Data only: the server reads this too, and only these ids are ever stored or sent.
// Every piece in a slot fits with every piece in the others. `when` is what the picture or description has to show.
// The Hindi, Telugu, Tamil and Kannada names are drafts until a fluent speaker has checked them.
const P = (en, hi, te, ta, when) => ({ name: { en, hi, te, ta }, when });
export const SLOTS = {
  colours: { name: { en: "Colours", hi: "रंग", te: "రంగులు", ta: "நிறங்கள்" }, ask: "Which colours are closest to the painted parts of this shop: its counter, cloth and walls?", pieces: {
    red_green: P("Red and deep green", "लाल और गहरा हरा", "ఎరుపు, ముదురు ఆకుపచ్చ", "சிவப்பு, அடர் பச்சை", "red with dark green or teal"),
    blue_clay: P("Blue and clay", "नीला और मिट्टी", "నీలం, మట్టి రంగు", "நீலம், செம்மண் நிறம்", "blue with brick, brown or clay"),
    green_mustard: P("Green and mustard", "हरा और सरसों", "ఆకుపచ్చ, ఆవ రంగు", "பச்சை, கடுகு நிறம்", "green with yellow or mustard"),
    pink_plum: P("Pink and plum", "गुलाबी और जामुनी", "గులాబీ, నేరేడు రంగు", "இளஞ்சிவப்பு, நாவல் நிறம்", "pink, magenta or purple"),
    orange_lime: P("Orange and lime", "नारंगी और नींबू", "నారింజ, నిమ్మ రంగు", "ஆரஞ்சு, எலுமிச்சை நிறம்", "bright orange, often with light green"),
    cream_brown: P("Cream and brown", "क्रीम और भूरा", "క్రీమ్, గోధుమ రంగు", "கிரீம், பழுப்பு", "cream, beige, white or plain wood brown"),
    sky_yellow: P("Sky blue and yellow", "आसमानी और पीला", "ఆకాశ నీలం, పసుపు", "வான நீலம், மஞ்சள்", "light blue or turquoise with yellow"),
    rose_leaf: P("Rose and leaf green", "गुलाबी लाल और पत्ता हरा", "గులాబీ ఎరుపు, ఆకు పచ్చ", "ரோஜா சிவப்பு, இலைப் பச்சை", "rose red with leaf green"),
    indigo_rose: P("Indigo and rose", "नील और गुलाब", "నీలిమందు, గులాబీ రంగు", "இண்டிகோ, ரோஜா நிறம்", "indigo or violet blue with rose or maroon"),
    navy_orange: P("Navy and orange", "गहरा नीला और नारंगी", "ముదురు నీలం, నారింజ", "அடர் நீலம், ஆரஞ்சு", "navy or dark blue with bright orange"),
    slate_teal: P("Grey and teal", "स्लेटी और फ़िरोज़ी", "బూడిద, నీలి ఆకుపచ్చ", "சாம்பல், நீலப் பச்சை", "grey or steel with teal"),
    mint_coral: P("Mint and coral", "पुदीना और मूँगा", "పుదీనా, పగడం రంగు", "புதினா, பவள நிறம்", "pale green or mint with coral or salmon"),
    plain_white: P("White and one colour", "सफ़ेद और एक रंग", "తెలుపు, ఇంకో రంగు", "வெள்ளை, இன்னொரு நிறம்", "white or off-white with one dark colour, as in a modern shop"),
  } },
  roof: { name: { en: "Roof", hi: "छत", te: "పైకప్పు", ta: "கூரை" }, ask: "What covers the front of this shop?", pieces: {
    stripes: P("Striped cloth", "धारीदार कपड़ा", "చారల గుడ్డ", "கோடு போட்ட துணி", "a striped cloth or plastic awning, or nothing clear"),
    plain: P("Plain cloth", "सादा कपड़ा", "సాదా గుడ్డ", "ஒரே நிறத் துணி", "an awning or sheet in one plain colour, or a tarpaulin"),
    tiles: P("Clay tiles", "खपरैल", "పెంకులు", "ஓடுகள்", "sloping clay roof tiles"),
    tin: P("Tin sheet", "टीन की चादर", "రేకు", "தகரக் கூரை", "a corrugated metal sheet"),
    thatch: P("Palm thatch", "छप्पर", "తాటాకు కప్పు", "ஓலைக் கூரை", "straw, palm leaf or thatch"),
    flower_strings: P("Strings of flowers", "फूलों की लड़ियाँ", "పూల దండలు", "பூச்சரங்கள்", "strings or garlands of flowers hanging along the front"),
    fascia: P("Flat shop front", "सपाट शॉप बोर्ड", "షాప్ బోర్డు", "கடை முகப்பு", "a flat modern shop front or a lit board, with no awning"),
  } },
  shelf: { name: { en: "Shelf", hi: "शेल्फ़", te: "అర", ta: "அலமாரி" }, ask: "What is kept on the shelves or hung behind the counter?", pieces: {
    jars: P("Glass jars", "काँच के मर्तबान", "గాజు సీసాలు", "கண்ணாடி ஜாடிகள்", "glass jars of biscuits, tea or spices, as in a tea stall"),
    steel: P("Steel tins and ladles", "स्टील के डिब्बे", "స్టీలు డబ్బాలు", "ஸ்டீல் டப்பாக்கள்", "steel containers, plates, ladles or cooking pots"),
    packets: P("Packets", "पैकेट", "ప్యాకెట్లు", "பாக்கெட்டுகள்", "rows of packets, sachets, bottles or boxed groceries"),
    sweet_boxes: P("Sweet boxes and brass", "मिठाई के डिब्बे", "మిఠాయి డబ్బాలు", "ஸ்வீட் பெட்டிகள்", "gift boxes, brass pots or flower garlands"),
    bottles: P("Juice bottles", "जूस की बोतलें", "జ్యూస్ సీసాలు", "ஜூஸ் பாட்டில்கள்", "bottles of juice, syrup or soda, or glasses in a row"),
    loaves: P("Bread and cakes", "ब्रेड और केक", "బ్రెడ్, కేకులు", "பிரெட், கேக்", "loaves of bread, buns, cakes or pastries"),
    fruit_rows: P("Rows of fruit", "फलों की क़तारें", "పండ్ల వరుసలు", "பழ வரிசைகள்", "fruit or vegetables stacked or hung, such as bananas"),
    blooms: P("Flowers in vases", "फूलदान", "పూల కుండీలు", "பூ ஜாடிகள்", "flowers in vases, or garlands hung up"),
    clothes_rail: P("Shirts and folded cloth", "कमीज़ें और तह किए कपड़े", "షర్టులు, మడత బట్టలు", "சட்டைகள், மடித்த துணிகள்", "clothes on hangers, saris or rolls of cloth"),
    books: P("Notebooks and pens", "कॉपियाँ और पेन", "నోట్ పుస్తకాలు, పెన్నులు", "நோட்டுகள், பேனாக்கள்", "books, notebooks, pens or school things"),
    phones: P("Phones and covers", "फ़ोन और कवर", "ఫోన్లు, కవర్లు", "போன்கள், கவர்கள்", "phones, phone covers, chargers or earphones"),
    mirror: P("Mirror and bottles", "आईना और बोतलें", "అద్దం, సీసాలు", "கண்ணாடி, பாட்டில்கள்", "a salon mirror, shampoo, creams or make-up"),
    parcels: P("Parcels", "पार्सल", "పార్సిళ్లు", "பார்சல்கள்", "brown cardboard boxes or parcels"),
    plain_boxes: P("Boxes in shop colours", "दुकान के रंग के डिब्बे", "షాపు రంగు డబ్బాలు", "கடை நிறப் பெட்டிகள்", "neat boxes all in the same colours, as in a chain store"),
  } },
  front: { name: { en: "Counter front", hi: "काउंटर", te: "కౌంటర్", ta: "கவுண்டர்" }, ask: "What does the front of the counter look like?", pieces: {
    panels: P("Painted panels", "रंगे हुए तख़्ते", "రంగు పలకలు", "வண்ணப் பலகைகள்", "plain painted wood or metal panels"),
    tiles: P("Patterned tiles", "नक़्क़ाशीदार टाइलें", "డిజైన్ టైల్స్", "டிசைன் டைல்ஸ்", "ceramic or patterned tiles"),
    sacks: P("Sacks of grain", "अनाज की बोरियाँ", "ధాన్యం సంచులు", "தானிய மூட்டைகள்", "open sacks or bins standing in front"),
    glass_case: P("Glass case", "काँच का शोकेस", "గాజు షోకేస్", "கண்ணாடி ஷோகேஸ்", "a glass display case with trays of sweets or snacks"),
    crates: P("Fruit crates", "फलों की पेटियाँ", "పండ్ల పెట్టెలు", "பழப் பெட்டிகள்", "wooden or plastic crates of fruit in front"),
    baskets: P("Bread baskets", "ब्रेड की टोकरियाँ", "బ్రెడ్ బుట్టలు", "பிரெட் கூடைகள்", "cane baskets or trays of bread and buns"),
    cart: P("Cart on wheels", "पहियों वाला ठेला", "చక్రాల బండి", "தள்ளுவண்டி", "a handcart with wheels, pushed along the street"),
    buckets: P("Flower buckets", "फूलों की बाल्टियाँ", "పూల బకెట్లు", "பூ வாளிகள்", "buckets of flowers in front"),
    cloth_stacks: P("Stacks of cloth", "कपड़ों की तहें", "బట్టల దొంతరలు", "துணி அடுக்குகள்", "folded saris, shirts or cloth in stacks"),
    drawers: P("Small drawers", "छोटी दराज़ें", "చిన్న సొరుగులు", "சின்ன இழுப்பறைகள்", "many small drawers or pigeonholes"),
    phone_case: P("Phone case", "फ़ोन का शोकेस", "ఫోన్ షోకేస్", "போன் ஷோகேஸ்", "a glass counter with phones or gadgets"),
    chair: P("Salon chair", "सैलून की कुर्सी", "సెలూన్ కుర్చీ", "சலூன் நாற்காலி", "a barber or salon chair"),
    scooter: P("Delivery scooter", "डिलीवरी स्कूटर", "డెలివరీ స్కూటర్", "டெலிவரி ஸ்கூட்டர்", "a delivery scooter or bike, or a shop that only delivers"),
    steel_counter: P("Steel counter", "स्टील काउंटर", "స్టీల్ కౌంటర్", "ஸ்டீல் கவுண்டர்", "a stand-up steel counter, as in a small eatery with no seats"),
    brand_front: P("Plain front with a logo", "लोगो वाला सादा काउंटर", "లోగో ఉన్న సాదా కౌంటర్", "லோகோ உள்ள கவுண்டர்", "a plain modern counter with a logo on it"),
  } },
  making: { name: { en: "At work", hi: "काम", te: "పని", ta: "வேலை" }, ask: "What is the shopkeeper working with on the counter?", pieces: {
    kettle: P("Kettle", "केतली", "కెటిల్", "கெட்டில்", "a kettle, a tea pan or tea glasses"),
    pot: P("Cooking pot", "पतीला", "వంట గిన్నె", "சமையல் பாத்திரம்", "a cooking pot, a griddle, a frying pan or a stove"),
    scales: P("Weighing scales", "तराज़ू", "తూకం", "தராசு", "weighing scales, or nothing clear"),
    laddus: P("Laddus", "लड्डू", "లడ్డూలు", "லட்டு", "a pile of laddus or other Indian sweets"),
    juicer: P("Juicer", "जूसर", "జ్యూసర్", "ஜூஸர்", "a juicer, a mixer or a sugarcane press"),
    tray: P("Baking tray", "बेकिंग ट्रे", "బేకింగ్ ట్రే", "பேக்கிங் ட்ரே", "an oven or a tray of buns, puffs or biscuits"),
    cut_fruit: P("Cut fruit", "कटे हुए फल", "కోసిన పండ్లు", "நறுக்கிய பழங்கள்", "fruit being cut or piled up for sale"),
    garland: P("Stringing flowers", "फूल पिरोना", "పూలు గుచ్చడం", "பூ கட்டுதல்", "flowers being strung or tied"),
    cloth_cutting: P("Cutting cloth", "कपड़ा काटना", "బట్ట కత్తిరించడం", "துணி வெட்டுதல்", "cloth being cut, measured or sewn"),
    writing: P("Bill book", "बिल बुक", "బిల్ బుక్", "பில் புக்", "writing in a book, or books being wrapped"),
    phone_fix: P("Fixing a phone", "फ़ोन ठीक करना", "ఫోన్ రిపేరు", "போன் ரிப்பேர்", "a phone or gadget being repaired"),
    haircut: P("Scissors and comb", "कैंची और कंघी", "కత్తెర, దువ్వెన", "கத்தரி, சீப்பு", "hair being cut, combs, or a beauty treatment"),
    packing: P("Packing a box", "डिब्बा पैक करना", "డబ్బా ప్యాకింగ్", "பெட்டி பேக்கிங்", "boxes being packed or taped"),
    griddle: P("Dosa griddle", "डोसा तवा", "దోశ పెనం", "தோசைக் கல்", "a wide flat griddle with dosas on it"),
    till: P("Billing screen", "बिलिंग स्क्रीन", "బిల్లింగ్ స్క్రీన్", "பில்லிங் திரை", "a till, a billing computer or a card machine"),
  } },
  serving: { name: { en: "Small servings", hi: "छोटी प्लेटें", te: "చిన్న వడ్డనలు", ta: "சின்னப் பரிமாறல்கள்" }, ask: "What small things does this shop serve or hand over?", pieces: {
    tea_glasses: P("Tea glasses", "चाय के गिलास", "టీ గ్లాసులు", "டீ கிளாஸ்கள்", "small glasses of tea or coffee"),
    tumblers: P("Steel tumblers", "स्टील के गिलास", "స్టీలు గ్లాసులు", "ஸ்டீல் டம்ளர்கள்", "steel tumblers, plates or bowls of food"),
    packs: P("Small packets", "छोटे पैकेट", "చిన్న ప్యాకెట్లు", "சின்ன பாக்கெட்டுகள்", "small packets or loose groceries"),
    sweet_cups: P("Sweets in paper cups", "काग़ज़ में मिठाई", "పేపర్ కప్పుల్లో మిఠాయి", "காகிதக் கப்பில் ஸ்வீட்", "single sweets"),
    juice_glasses: P("Juice glasses", "जूस के गिलास", "జ్యూస్ గ్లాసులు", "ஜூஸ் கிளாஸ்கள்", "tall glasses of juice, lassi or soda"),
    buns: P("Buns", "बन", "బన్నులు", "பன்", "buns, puffs, cakes or biscuits"),
    fruit_cups: P("Fruit cups", "फलों के कप", "పండ్ల కప్పులు", "பழக் கப்புகள்", "whole fruit, or cut fruit in cups"),
    posies: P("Small posies", "छोटे गुलदस्ते", "చిన్న పూల గుత్తులు", "சின்ன பூங்கொத்துகள்", "small bunches of flowers"),
    folded_cloths: P("Folded cloths", "तह किए कपड़े", "మడత బట్టలు", "மடித்த துணிகள்", "handkerchiefs, scarves or small clothes"),
    pens: P("Pens in a cup", "कप में पेन", "కప్పులో పెన్నులు", "கப்பில் பேனாக்கள்", "pens, pencils or small stationery"),
    phone_covers: P("Phone covers", "फ़ोन के कवर", "ఫోన్ కవర్లు", "போன் கவர்கள்", "phone covers, chargers or small gadgets"),
    salon_bottles: P("Oil and cream", "तेल और क्रीम", "నూనె, క్రీమ్", "எண்ணெய், கிரீம்", "bottles of oil, shampoo or cream"),
    small_boxes: P("Small boxes", "छोटे डिब्बे", "చిన్న డబ్బాలు", "சின்னப் பெட்டிகள்", "small boxes or parcels"),
  } },
  vessel: { name: { en: "What you hand over", hi: "जो आप थमाते हैं", te: "మీరు చేతికిచ్చేది", ta: "நீங்கள் கையில் கொடுப்பது" }, ask: "What would this shop hand its customer?", pieces: {
    cup: P("Clay cup", "कुल्हड़", "మట్టి కప్పు", "மண் குவளை", "a hot drink in a cup"),
    steel_pot: P("Steel pot", "स्टील का डिब्बा", "స్టీలు గిన్నె", "ஸ்டீல் பாத்திரம்", "a cooked meal or curry in a container"),
    bag: P("Shopping bag", "थैला", "సంచి", "பை", "a bag of groceries or household things"),
    sweet_box: P("Sweet box", "मिठाई का डिब्बा", "మిఠాయి డబ్బా", "ஸ்வீட் பெட்டி", "a box of sweets"),
    jug: P("Juice jug", "जूस का जग", "జ్యూస్ జగ్గు", "ஜூஸ் ஜக்", "juice, lassi, soda or another cold drink"),
    bread_bag: P("Bread bag", "ब्रेड का पैकेट", "బ్రెడ్ సంచి", "பிரெட் பை", "bread, cake or bakery things in a paper bag"),
    fruit_basket: P("Fruit basket", "फलों की टोकरी", "పండ్ల బుట్ట", "பழக் கூடை", "whole fruit or vegetables"),
    bouquet: P("Bouquet", "गुलदस्ता", "పూలగుత్తి", "பூங்கொத்து", "a bouquet or a garland"),
    carry_bag: P("Carry bag", "हैंडल वाला बैग", "హ్యాండిల్ ఉన్న సంచి", "கைப்பிடிப் பை", "a shop bag with handles, as for clothes"),
    book_bundle: P("Notebooks", "कॉपियाँ", "నోట్ పుస్తకాలు", "நோட்டுப் புத்தகங்கள்", "books, notebooks or stationery"),
    phone_box: P("Phone box", "फ़ोन का डिब्बा", "ఫోన్ డబ్బా", "போன் பெட்டி", "a phone or a boxed gadget"),
    towel: P("Fresh towels", "साफ़ तौलिए", "శుభ్రమైన తువ్వాళ్లు", "சுத்தமான துண்டுகள்", "a haircut, a shave or a beauty service"),
    parcel: P("Parcel", "पार्सल", "పార్సిల్", "பார்சல்", "a parcel or a delivery box"),
    brand_bag: P("Bag with a logo", "लोगो वाला बैग", "లోగో ఉన్న బ్యాగ్", "லோகோ உள்ள பை", "a printed paper bag from a chain store"),
  } },
};
// The Kannada names, drafts as well.
const KANNADA = {
  colours: { _: "ಬಣ್ಣಗಳು", red_green: "ಕೆಂಪು, ಕಡು ಹಸಿರು", blue_clay: "ನೀಲಿ, ಮಣ್ಣಿನ ಬಣ್ಣ", green_mustard: "ಹಸಿರು, ಸಾಸಿವೆ ಬಣ್ಣ", pink_plum: "ಗುಲಾಬಿ, ನೇರಳೆ", orange_lime: "ಕಿತ್ತಳೆ, ನಿಂಬೆ ಬಣ್ಣ", cream_brown: "ಕ್ರೀಮ್, ಕಂದು", sky_yellow: "ಆಕಾಶ ನೀಲಿ, ಹಳದಿ", rose_leaf: "ಗುಲಾಬಿ ಕೆಂಪು, ಎಲೆ ಹಸಿರು", indigo_rose: "ಇಂಡಿಗೊ, ಗುಲಾಬಿ", navy_orange: "ಕಡು ನೀಲಿ, ಕಿತ್ತಳೆ", slate_teal: "ಬೂದು, ನೀಲಿ ಹಸಿರು", mint_coral: "ಪುದೀನ, ಹವಳದ ಬಣ್ಣ", plain_white: "ಬಿಳಿ, ಇನ್ನೊಂದು ಬಣ್ಣ" },
  roof: { _: "ಮೇಲ್ಛಾವಣಿ", stripes: "ಪಟ್ಟೆ ಬಟ್ಟೆ", plain: "ಒಂದೇ ಬಣ್ಣದ ಬಟ್ಟೆ", tiles: "ಹೆಂಚು", tin: "ತಗಡಿನ ಶೀಟ್", thatch: "ತೆಂಗಿನ ಗರಿ", flower_strings: "ಹೂವಿನ ಮಾಲೆಗಳು", fascia: "ಅಂಗಡಿ ಬೋರ್ಡ್" },
  shelf: { _: "ಶೆಲ್ಫ್", jars: "ಗಾಜಿನ ಜಾಡಿಗಳು", steel: "ಸ್ಟೀಲ್ ಡಬ್ಬಗಳು", packets: "ಪ್ಯಾಕೆಟ್‌ಗಳು", sweet_boxes: "ಸ್ವೀಟ್ ಬಾಕ್ಸ್‌ಗಳು", bottles: "ಜ್ಯೂಸ್ ಬಾಟಲಿಗಳು", loaves: "ಬ್ರೆಡ್, ಕೇಕ್", fruit_rows: "ಹಣ್ಣಿನ ಸಾಲು", blooms: "ಹೂದಾನಿಗಳು", clothes_rail: "ಶರ್ಟ್, ಮಡಚಿದ ಬಟ್ಟೆ", books: "ನೋಟ್‌ಬುಕ್, ಪೆನ್ನು", phones: "ಫೋನ್, ಕವರ್", mirror: "ಕನ್ನಡಿ, ಬಾಟಲಿ", parcels: "ಪಾರ್ಸೆಲ್‌ಗಳು", plain_boxes: "ಅಂಗಡಿ ಬಣ್ಣದ ಡಬ್ಬಗಳು" },
  front: { _: "ಕೌಂಟರ್", panels: "ಬಣ್ಣದ ಹಲಗೆಗಳು", tiles: "ಡಿಸೈನ್ ಟೈಲ್ಸ್", sacks: "ಧಾನ್ಯದ ಮೂಟೆಗಳು", glass_case: "ಗಾಜಿನ ಶೋಕೇಸ್", crates: "ಹಣ್ಣಿನ ಪೆಟ್ಟಿಗೆಗಳು", baskets: "ಬ್ರೆಡ್ ಬುಟ್ಟಿಗಳು", cart: "ತಳ್ಳುಗಾಡಿ", buckets: "ಹೂವಿನ ಬಕೆಟ್‌ಗಳು", cloth_stacks: "ಬಟ್ಟೆ ರಾಶಿ", drawers: "ಚಿಕ್ಕ ಡ್ರಾಯರ್‌ಗಳು", phone_case: "ಫೋನ್ ಶೋಕೇಸ್", chair: "ಸಲೂನ್ ಕುರ್ಚಿ", scooter: "ಡೆಲಿವರಿ ಸ್ಕೂಟರ್", steel_counter: "ಸ್ಟೀಲ್ ಕೌಂಟರ್", brand_front: "ಲೋಗೊ ಇರುವ ಕೌಂಟರ್" },
  making: { _: "ಏನು ತಯಾರಾಗ್ತಿದೆ", kettle: "ಕೆಟಲ್", pot: "ಅಡುಗೆ ಪಾತ್ರೆ", scales: "ತಕ್ಕಡಿ", laddus: "ಲಡ್ಡು", juicer: "ಜ್ಯೂಸರ್", tray: "ಬೇಕಿಂಗ್ ಟ್ರೇ", cut_fruit: "ಹೆಚ್ಚಿದ ಹಣ್ಣು", garland: "ಹೂ ಕಟ್ಟೋದು", cloth_cutting: "ಬಟ್ಟೆ ಕತ್ತರಿಸೋದು", writing: "ಬಿಲ್ ಬುಕ್", phone_fix: "ಫೋನ್ ರಿಪೇರಿ", haircut: "ಕತ್ತರಿ, ಬಾಚಣಿಗೆ", packing: "ಬಾಕ್ಸ್ ಪ್ಯಾಕಿಂಗ್", griddle: "ದೋಸೆ ಕಾವಲಿ", till: "ಬಿಲ್ಲಿಂಗ್ ಸ್ಕ್ರೀನ್" },
  serving: { _: "ಬಡಿಸೋದು", tea_glasses: "ಟೀ ಗ್ಲಾಸ್‌ಗಳು", tumblers: "ಸ್ಟೀಲ್ ಲೋಟಗಳು", packs: "ಚಿಕ್ಕ ಪ್ಯಾಕೆಟ್‌ಗಳು", sweet_cups: "ಪೇಪರ್ ಕಪ್‌ನಲ್ಲಿ ಸ್ವೀಟ್", juice_glasses: "ಜ್ಯೂಸ್ ಗ್ಲಾಸ್‌ಗಳು", buns: "ಬನ್", fruit_cups: "ಹಣ್ಣಿನ ಕಪ್‌ಗಳು", posies: "ಚಿಕ್ಕ ಹೂಗುಚ್ಛಗಳು", folded_cloths: "ಮಡಚಿದ ಬಟ್ಟೆಗಳು", pens: "ಕಪ್‌ನಲ್ಲಿ ಪೆನ್ನು", phone_covers: "ಫೋನ್ ಕವರ್‌ಗಳು", salon_bottles: "ಎಣ್ಣೆ, ಕ್ರೀಮ್", small_boxes: "ಚಿಕ್ಕ ಬಾಕ್ಸ್‌ಗಳು" },
  vessel: { _: "ಪಾತ್ರೆ ಅಥವಾ ಬ್ಯಾಗ್", cup: "ಮಣ್ಣಿನ ಕಪ್", steel_pot: "ಸ್ಟೀಲ್ ಪಾತ್ರೆ", bag: "ಚೀಲ", sweet_box: "ಸ್ವೀಟ್ ಬಾಕ್ಸ್", jug: "ಜ್ಯೂಸ್ ಜಗ್", bread_bag: "ಬ್ರೆಡ್ ಚೀಲ", fruit_basket: "ಹಣ್ಣಿನ ಬುಟ್ಟಿ", bouquet: "ಹೂಗುಚ್ಛ", carry_bag: "ಹ್ಯಾಂಡಲ್ ಬ್ಯಾಗ್", book_bundle: "ನೋಟ್‌ಬುಕ್‌ಗಳು", phone_box: "ಫೋನ್ ಬಾಕ್ಸ್", towel: "ಶುಭ್ರ ಟವೆಲ್‌ಗಳು", parcel: "ಪಾರ್ಸೆಲ್", brand_bag: "ಲೋಗೊ ಇರುವ ಬ್ಯಾಗ್" },
};
for (const [slot, { _: name, ...pieces }] of Object.entries(KANNADA)) {
  SLOTS[slot].name.kn = name;
  for (const [id, words] of Object.entries(pieces)) SLOTS[slot].pieces[id].name.kn = words;
}
const S = (colours, roof, shelf, front, making, serving, vessel) => ({ colours, roof, shelf, front, making, serving, vessel });
// Whole stalls made of these pieces. The first four are the console's templates.
export const PRESETS = {
  tea: S("red_green", "stripes", "jars", "panels", "kettle", "tea_glasses", "cup"),
  restaurant: S("blue_clay", "stripes", "steel", "tiles", "pot", "tumblers", "steel_pot"),
  grocery: S("green_mustard", "stripes", "packets", "sacks", "scales", "packs", "bag"),
  sweets: S("pink_plum", "stripes", "sweet_boxes", "glass_case", "laddus", "sweet_cups", "sweet_box"),
  juice: S("orange_lime", "plain", "bottles", "crates", "juicer", "juice_glasses", "jug"),
  bakery: S("cream_brown", "plain", "loaves", "baskets", "tray", "buns", "bread_bag"),
  fruit: S("sky_yellow", "thatch", "fruit_rows", "cart", "cut_fruit", "fruit_cups", "fruit_basket"),
  flowers: S("rose_leaf", "flower_strings", "blooms", "buckets", "garland", "posies", "bouquet"),
  clothes: S("indigo_rose", "plain", "clothes_rail", "cloth_stacks", "cloth_cutting", "folded_cloths", "carry_bag"),
  stationery: S("sky_yellow", "stripes", "books", "drawers", "writing", "pens", "book_bundle"),
  repair: S("slate_teal", "tin", "phones", "phone_case", "phone_fix", "phone_covers", "phone_box"),
  salon: S("mint_coral", "fascia", "mirror", "chair", "haircut", "salon_bottles", "towel"),
  darshini: S("slate_teal", "fascia", "steel", "steel_counter", "griddle", "tumblers", "steel_pot"),
  // For large sellers: a hatch the scooter leaves from, and a plain counter in the brand's own colours.
  delivery: S("navy_orange", "fascia", "parcels", "scooter", "packing", "small_boxes", "parcel"),
  counter: S("plain_white", "fascia", "plain_boxes", "brand_front", "till", "small_boxes", "brand_bag"),
};
// The order the stall builds itself in.
export const BUILD = ["colours", "roof", "shelf", "front", "making", "serving", "vessel"];
// A stall is a preset's name or a full set of pieces. Anything unknown falls back to the tea stall's piece.
export function piecesOf(look) {
  const base = PRESETS.tea, given = typeof look === "string" ? (Object.hasOwn(PRESETS, look) ? PRESETS[look] : base) : look ?? base;
  return Object.fromEntries(BUILD.map((slot) => [slot, Object.hasOwn(SLOTS[slot].pieces, given[slot] ?? "") ? given[slot] : base[slot]]));
}
