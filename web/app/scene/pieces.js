// The drawn pieces a stall is put together from. Data only: the server reads this too, and only these ids are ever stored or sent.
// Every piece in a slot fits with every piece in the others. `when` is what the picture or description has to show.
// The Hindi and Telugu names are drafts until a fluent speaker has checked them.
const P = (en, hi, te, when) => ({ name: { en, hi, te }, when });
export const SLOTS = {
  colours: { name: { en: "Colours", hi: "रंग", te: "రంగులు" }, ask: "Which colours are closest to the painted parts of this shop: its counter, cloth and walls?", pieces: {
    red_green: P("Red and deep green", "लाल और गहरा हरा", "ఎరుపు, ముదురు ఆకుపచ్చ", "red with dark green or teal"),
    blue_clay: P("Blue and clay", "नीला और मिट्टी", "నీలం, మట్టి రంగు", "blue with brick, brown or clay"),
    green_mustard: P("Green and mustard", "हरा और सरसों", "ఆకుపచ్చ, ఆవ రంగు", "green with yellow or mustard"),
    pink_plum: P("Pink and plum", "गुलाबी और जामुनी", "గులాబీ, నేరేడు రంగు", "pink, magenta or purple"),
    orange_lime: P("Orange and lime", "नारंगी और नींबू", "నారింజ, నిమ్మ రంగు", "bright orange, often with light green"),
    cream_brown: P("Cream and brown", "क्रीम और भूरा", "క్రీమ్, గోధుమ రంగు", "cream, beige, white or plain wood brown"),
    sky_yellow: P("Sky blue and yellow", "आसमानी और पीला", "ఆకాశ నీలం, పసుపు", "light blue or turquoise with yellow"),
  } },
  roof: { name: { en: "Roof", hi: "छत", te: "పైకప్పు" }, ask: "What covers the front of this shop?", pieces: {
    stripes: P("Striped cloth", "धारीदार कपड़ा", "చారల గుడ్డ", "a striped cloth or plastic awning, or nothing clear"),
    plain: P("Plain cloth", "सादा कपड़ा", "సాదా గుడ్డ", "an awning or sheet in one plain colour, or a tarpaulin"),
    tiles: P("Clay tiles", "खपरैल", "పెంకులు", "sloping clay roof tiles"),
    tin: P("Tin sheet", "टीन की चादर", "రేకు", "a corrugated metal sheet"),
    thatch: P("Palm thatch", "छप्पर", "తాటాకు కప్పు", "straw, palm leaf or thatch"),
  } },
  shelf: { name: { en: "Shelf", hi: "शेल्फ़", te: "అర" }, ask: "What is kept on the shelves or hung behind the counter?", pieces: {
    jars: P("Glass jars", "काँच के मर्तबान", "గాజు సీసాలు", "glass jars of biscuits, tea or spices, as in a tea stall"),
    steel: P("Steel tins and ladles", "स्टील के डिब्बे", "స్టీలు డబ్బాలు", "steel containers, plates, ladles or cooking pots"),
    packets: P("Packets", "पैकेट", "ప్యాకెట్లు", "rows of packets, sachets, bottles or boxed groceries"),
    sweet_boxes: P("Sweet boxes and brass", "मिठाई के डिब्बे", "మిఠాయి డబ్బాలు", "gift boxes, brass pots or flower garlands"),
    bottles: P("Juice bottles", "जूस की बोतलें", "జ్యూస్ సీసాలు", "bottles of juice, syrup or soda, or glasses in a row"),
    loaves: P("Bread and cakes", "ब्रेड और केक", "బ్రెడ్, కేకులు", "loaves of bread, buns, cakes or pastries"),
    fruit_rows: P("Rows of fruit", "फलों की क़तारें", "పండ్ల వరుసలు", "fruit or vegetables stacked or hung, such as bananas"),
  } },
  front: { name: { en: "Counter front", hi: "काउंटर", te: "కౌంటర్" }, ask: "What does the front of the counter look like?", pieces: {
    panels: P("Painted panels", "रंगे हुए तख़्ते", "రంగు పలకలు", "plain painted wood or metal panels"),
    tiles: P("Patterned tiles", "नक़्क़ाशीदार टाइलें", "డిజైన్ టైల్స్", "ceramic or patterned tiles"),
    sacks: P("Sacks of grain", "अनाज की बोरियाँ", "ధాన్యం సంచులు", "open sacks or bins standing in front"),
    glass_case: P("Glass case", "काँच का शोकेस", "గాజు షోకేస్", "a glass display case with trays of sweets or snacks"),
    crates: P("Fruit crates", "फलों की पेटियाँ", "పండ్ల పెట్టెలు", "wooden or plastic crates of fruit in front"),
    baskets: P("Bread baskets", "ब्रेड की टोकरियाँ", "బ్రెడ్ బుట్టలు", "cane baskets or trays of bread and buns"),
    cart: P("Cart on wheels", "पहियों वाला ठेला", "చక్రాల బండి", "a handcart with wheels, pushed along the street"),
  } },
  making: { name: { en: "At work", hi: "काम", te: "పని" }, ask: "What is the shopkeeper working with on the counter?", pieces: {
    kettle: P("Kettle", "केतली", "కెటిల్", "a kettle, a tea pan or tea glasses"),
    pot: P("Cooking pot", "पतीला", "వంట గిన్నె", "a cooking pot, a griddle, a frying pan or a stove"),
    scales: P("Weighing scales", "तराज़ू", "తూకం", "weighing scales, or nothing clear"),
    laddus: P("Laddus", "लड्डू", "లడ్డూలు", "a pile of laddus or other Indian sweets"),
    juicer: P("Juicer", "जूसर", "జ్యూసర్", "a juicer, a mixer or a sugarcane press"),
    tray: P("Baking tray", "बेकिंग ट्रे", "బేకింగ్ ట్రే", "an oven or a tray of buns, puffs or biscuits"),
    cut_fruit: P("Cut fruit", "कटे हुए फल", "కోసిన పండ్లు", "fruit being cut or piled up for sale"),
  } },
  serving: { name: { en: "Small servings", hi: "छोटी प्लेटें", te: "చిన్న వడ్డనలు" }, ask: "What small things does this shop serve or hand over?", pieces: {
    tea_glasses: P("Tea glasses", "चाय के गिलास", "టీ గ్లాసులు", "small glasses of tea or coffee"),
    tumblers: P("Steel tumblers", "स्टील के गिलास", "స్టీలు గ్లాసులు", "steel tumblers, plates or bowls of food"),
    packs: P("Small packets", "छोटे पैकेट", "చిన్న ప్యాకెట్లు", "small packets or loose groceries"),
    sweet_cups: P("Sweets in paper cups", "काग़ज़ में मिठाई", "పేపర్ కప్పుల్లో మిఠాయి", "single sweets"),
    juice_glasses: P("Juice glasses", "जूस के गिलास", "జ్యూస్ గ్లాసులు", "tall glasses of juice, lassi or soda"),
    buns: P("Buns", "बन", "బన్నులు", "buns, puffs, cakes or biscuits"),
    fruit_cups: P("Fruit cups", "फलों के कप", "పండ్ల కప్పులు", "whole fruit, or cut fruit in cups"),
  } },
  vessel: { name: { en: "What you hand over", hi: "जो आप थमाते हैं", te: "మీరు చేతికిచ్చేది" }, ask: "What would this shop hand its customer?", pieces: {
    cup: P("Clay cup", "कुल्हड़", "మట్టి కప్పు", "a hot drink in a cup"),
    steel_pot: P("Steel pot", "स्टील का डिब्बा", "స్టీలు గిన్నె", "a cooked meal or curry in a container"),
    bag: P("Shopping bag", "थैला", "సంచి", "a bag of groceries or household things"),
    sweet_box: P("Sweet box", "मिठाई का डिब्बा", "మిఠాయి డబ్బా", "a box of sweets"),
    jug: P("Juice jug", "जूस का जग", "జ్యూస్ జగ్గు", "juice, lassi, soda or another cold drink"),
    bread_bag: P("Bread bag", "ब्रेड का पैकेट", "బ్రెడ్ సంచి", "bread, cake or bakery things in a paper bag"),
    fruit_basket: P("Fruit basket", "फलों की टोकरी", "పండ్ల బుట్ట", "whole fruit or vegetables"),
  } },
};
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
};
// The order the stall builds itself in.
export const BUILD = ["colours", "roof", "shelf", "front", "making", "serving", "vessel"];
// A stall is a preset's name or a full set of pieces. Anything unknown falls back to the tea stall's piece.
export function piecesOf(look) {
  const base = PRESETS.tea, given = typeof look === "string" ? (Object.hasOwn(PRESETS, look) ? PRESETS[look] : base) : look ?? base;
  return Object.fromEntries(BUILD.map((slot) => [slot, Object.hasOwn(SLOTS[slot].pieces, given[slot] ?? "") ? given[slot] : base[slot]]));
}
