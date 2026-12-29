// Colour is the mood. One place for every mood's world, so the sky, the street, the caption, the buttons and the page behind all move together.
// sky: top to bottom. glow: the lamp behind things. ink: text on the sky. accent and onAccent: the main button and what is written on it.
export const WORLDS = {
  opening: { sky: ["#16263a", "#5a3a66", "#d9607a"], glow: "#ffd58a", ink: "#fff1d8", accent: "#ffc875", onAccent: "#2a1a12" },
  gentle: { sky: ["#141b33", "#25304f", "#4a5a76"], glow: "#ffd07a", ink: "#f3f1ea", accent: "#ffd07a", onAccent: "#1b2036" },
  cheerful: { sky: ["#8e1f5f", "#e0407f", "#ffb02e"], glow: "#fff0c2", ink: "#fff8e8", accent: "#fff3d9", onAccent: "#7a164f" },
  straight: { sky: ["#8fd0d2", "#cfeeec", "#ffffff"], glow: "#ffffff", ink: "#0e3b40", accent: "#c8321f", onAccent: "#ffffff" },
  comfort: { sky: ["#1d1122", "#3a2138", "#5a3527"], glow: "#ff9a4a", ink: "#f8ebdd", accent: "#ff9a4a", onAccent: "#2a1510" },
  closed: { sky: ["#07070c", "#0e0d15", "#17131a"], glow: "#ffb65c", ink: "#d9d2c8", accent: "#ffb65c", onAccent: "#1a120c" },
};
// Before a mood is known, the time at the shop decides. Pass the time as well wherever writing lies on the opening sky: by day that writing is dark.
export const DAY = {
  morning: { sky: ["#a9d6e8", "#fbe0bd", "#fff1d8"], glow: "#fff0c2", ink: "#3a2416", accent: "#a8431f", onAccent: "#ffffff" },
  noon: { sky: ["#74bfe0", "#b9e0ec", "#fdf0cf"], glow: "#fff6d6", ink: "#17324a", accent: "#b03a1e", onAccent: "#ffffff" },
  dusk: WORLDS.opening,
  night: { sky: ["#0b1026", "#16203a", "#2c3560"], glow: "#ffd58a", ink: "#fff1d8", accent: "#ffc875", onAccent: "#2a1a12" },
};
export const worldOf = (mood, time) => (Object.hasOwn(WORLDS, mood ?? "") && mood !== "opening" ? WORLDS[mood] : DAY[time] ?? WORLDS.opening);
// As custom properties, for a style attribute. The change itself takes 900 ms in CSS, and none at all with reduced motion.
export const worldVars = (mood, time) => { const w = worldOf(mood, time); return { "--sky-1": w.sky[0], "--sky-2": w.sky[1], "--sky-3": w.sky[2], "--glow": w.glow, "--ink": w.ink, "--accent": w.accent, "--on-accent": w.onAccent }; };
export const FADE_MS = 900;

// Who keeps the shop. `who` is what the voice and the grammar need. “woman” and “man” are the first two, and stay valid.
export const KEEPERS = {
  woman: { who: "woman", name: { en: "Woman in a sari", hi: "साड़ी में महिला", te: "చీరలో మహిళ", ta: "புடவையில் பெண்", kn: "ಸೀರೆ ಉಟ್ಟ ಮಹಿಳೆ", bn: "শাড়ি পরা মহিলা" } },
  man: { who: "man", name: { en: "Man with a scarf", hi: "गमछे वाले भाई", te: "కండువా వేసుకున్న వ్యక్తి", ta: "துண்டு போட்டவர்", kn: "ಟವೆಲ್ ಹಾಕಿಕೊಂಡವರು", bn: "গামছা কাঁধে পুরুষ" } },
  grandmother: { who: "woman", name: { en: "Grandmother", hi: "दादी", te: "బామ్మ", ta: "பாட்டி", kn: "ಅಜ್ಜಿ", bn: "ঠাকুমা" } },
  young_man: { who: "man", name: { en: "Young man in a cap", hi: "टोपी वाला युवक", te: "టోపీ పెట్టుకున్న యువకుడు", ta: "தொப்பி போட்ட இளைஞர்", kn: "ಕ್ಯಾಪ್ ಹಾಕಿದ ಯುವಕ", bn: "টুপি পরা যুবক" } },
  hijab: { who: "woman", name: { en: "Woman in a hijab", hi: "हिजाब में महिला", te: "హిజాబ్‌లో మహిళ", ta: "ஹிஜாப் அணிந்த பெண்", kn: "ಹಿಜಾಬ್ ಧರಿಸಿದ ಮಹಿಳೆ", bn: "হিজাব পরা মহিলা" } },
  turban: { who: "man", name: { en: "Man in a turban", hi: "पगड़ी वाले सरदार जी", te: "తలపాగా పెట్టుకున్న వ్యక్తి", ta: "தலைப்பாகை அணிந்தவர்", kn: "ಪೇಟ ಕಟ್ಟಿದವರು", bn: "পাগড়ি পরা পুরুষ" } },
  moustache: { who: "man", name: { en: "Man with glasses and a grey moustache", hi: "चश्मे और सफ़ेद मूँछों वाले", te: "కళ్ళజోడు, నెరిసిన మీసాలు ఉన్న వ్యక్తి", ta: "கண்ணாடி, நரைத்த மீசை உள்ளவர்", kn: "ಕನ್ನಡಕ, ಬಿಳಿ ಮೀಸೆ ಇರುವವರು", bn: "চশমা আর পাকা গোঁফের ভদ্রলোক" } },
  student: { who: "woman", name: { en: "College student", hi: "कॉलेज की छात्रा", te: "కాలేజీ విద్యార్థిని", ta: "கல்லூரி மாணவி", kn: "ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿನಿ", bn: "কলেজের ছাত্রী" } },
  apron: { who: "woman", name: { en: "Woman in a shirt and apron", hi: "कमीज़ और एप्रन में महिला", te: "షర్ట్, ఏప్రన్‌లో మహిళ", ta: "சட்டை, ஏப்ரன் அணிந்த பெண்", kn: "ಶರ್ಟ್, ಏಪ್ರನ್ ಹಾಕಿದ ಮಹಿಳೆ", bn: "শার্ট আর অ্যাপ্রন পরা মহিলা" } },
  veshti: { who: "man", name: { en: "Man in a veshti", hi: "वेष्टि पहने व्यक्ति", te: "పంచె కట్టుకున్న వ్యక్తి", ta: "வேட்டி கட்டியவர்", kn: "ಪಂಚೆ ಉಟ್ಟವರು", bn: "ধুতি পরা পুরুষ" } },
};
export const whoOf = (keeper) => KEEPERS[keeper]?.who ?? "woman";

// The street behind the stall.
export const STREETS = {
  lane: { name: { en: "Old-city lane", hi: "पुराने शहर की गली", te: "పాత బస్తీ వీధి", ta: "பழைய நகரத் தெரு", kn: "ಹಳೇ ಊರಿನ ಗಲ್ಲಿ", bn: "পুরনো শহরের গলি" } },
  avenue: { name: { en: "Tree-lined road", hi: "पेड़ों वाली सड़क", te: "చెట్ల నీడ ఉన్న రోడ్డు", ta: "மரங்கள் நிறைந்த சாலை", kn: "ಮರಗಳಿರುವ ರಸ್ತೆ", bn: "গাছে ঢাকা রাস্তা" } },
  sea: { name: { en: "Street near the sea", hi: "समुद्र के पास की सड़क", te: "సముద్రం దగ్గర వీధి", ta: "கடற்கரைத் தெரு", kn: "ಕಡಲ ಹತ್ತಿರದ ಬೀದಿ", bn: "সমুদ্রের কাছের রাস্তা" } },
  highway: { name: { en: "Highway stop", hi: "हाईवे का पड़ाव", te: "హైవే పక్కన", ta: "நெடுஞ்சாலை ஓரம்", kn: "ಹೈವೇ ಪಕ್ಕ", bn: "হাইওয়ের ধারে" } },
  platform: { name: { en: "Railway platform", hi: "रेलवे प्लेटफ़ॉर्म", te: "రైల్వే ప్లాట్‌ఫాం", ta: "ரயில் நடைமேடை", kn: "ರೈಲ್ವೇ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್", bn: "রেল প্ল্যাটফর্ম" } },
};
export const AREA_STREET = { secunderabad: "lane", indiranagar: "avenue", besant: "sea" };
export const streetOf = (area, own) => (Object.hasOwn(STREETS, own ?? "") ? own : AREA_STREET[area] ?? Object.keys(STREETS)[[...(area ?? "")].reduce((n, c) => n + c.charCodeAt(0), 0) % 4]);
export const partOf = (hour) => (hour < 5 || hour >= 20 ? "night" : hour < 11 ? "morning" : hour < 17 ? "noon" : "dusk");
export const VIEWS = ["street", "stall", "counter"], SCENES = ["stall", "doorstep", "table"];
// Our question, in every script we speak: the pattern on the walls.
export const QUESTION = { en: "How are you?", hi: "कैसे हैं आप?", te: "ఎలా ఉన్నారు?", ta: "எப்படி இருக்கீங்க?", kn: "ಹೇಗಿದ್ದೀರಾ?", bn: "কেমন আছেন?" };
