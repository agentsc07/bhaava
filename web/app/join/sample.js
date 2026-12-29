import { WORDS } from "./words";

// The try-out of drawing a shop says a few things differently. The Hindi and Telugu are drafts until a fluent speaker has checked them.
const OWN = {
  en: {
    hello: { title: () => "Draw your own shop", what: () => "See your shop as a stall in an ad.", parts: (brand) => ["Show us your shop. We draw the stall.", `Pick what it sells from ${brand}, a sample brand.`, "Nothing is sent or saved."] },
    look: { how: () => "Have a last look, then see your stall.", send: () => "See my shop" }, step: "Check it",
    drawn: { title: "Here is your shop", next: "In a real launch, the brand would check your shop now.", gone: "Nothing was sent or saved.", again: "Draw another", console: "See the brand’s side", home: "Home" },
  },
  hi: {
    hello: { title: () => "अपनी दुकान का चित्र बनाइए", what: () => "देखिए, विज्ञापन में आपकी दुकान कैसी दिखेगी।", parts: (brand) => ["आप दुकान दिखाइए, चित्र हम बनाएँगे।", `चुनिए कि ${brand} का क्या बेचते हैं। यह नमूने का ब्रांड है।`, "कुछ भी भेजा या रखा नहीं जाता।"] },
    look: { how: () => "एक बार देख लीजिए, फिर अपनी दुकान देखिए।", send: () => "मेरी दुकान दिखाइए" }, step: "देख लें",
    drawn: { title: "यह रही आपकी दुकान", next: "असल में, अब ब्रांड आपकी दुकान को देखता।", gone: "कुछ भी भेजा या रखा नहीं गया।", again: "एक और बनाएँ", console: "ब्रांड की तरफ़ देखें", home: "होम" },
  },
  te: {
    hello: { title: () => "మీ షాపు బొమ్మ గీయండి", what: () => "ప్రకటనలో మీ షాపు ఎలా ఉంటుందో చూడండి.", parts: (brand) => ["మీరు షాపు చూపించండి, బొమ్మ మేం గీస్తాం.", `${brand} వస్తువుల్లో ఏం అమ్ముతారో ఎంచుకోండి. ఇది నమూనా బ్రాండ్.`, "ఏదీ పంపం, ఏదీ దాచం."] },
    look: { how: () => "ఒకసారి చూసుకోండి, తర్వాత మీ షాపు చూడండి.", send: () => "నా షాపు చూపించండి" }, step: "చూసుకోండి",
    drawn: { title: "ఇదిగో మీ షాపు", next: "నిజంగా అయితే, ఇప్పుడు బ్రాండ్ మీ షాపును చూస్తుంది.", gone: "ఏదీ పంపలేదు, ఏదీ దాచలేదు.", again: "ఇంకొకటి గీయండి", console: "బ్రాండ్ వైపు చూడండి", home: "హోమ్" },
  },
};
export const TRY_JOIN = Object.fromEntries(Object.entries(WORDS).map(([lang, w]) => { const { hello, look, step, drawn } = OWN[lang]; return [lang, { ...w, hello: { ...w.hello, ...hello }, look: { ...w.look, ...look }, steps: [...w.steps.slice(0, -1), step], drawn }]; }));
