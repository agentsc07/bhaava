// Everything the page itself says. Product and shop names come from the listing.
const at = (hhmm) => { const [h, min] = hhmm.split(":").map(Number); return { h: h % 24, clock: h % 12 || 12, min, mm: String(min).padStart(2, "0") }; };
const part = (h, [morning, noon, evening, night]) => (h >= 4 && h < 12 ? morning : h >= 12 && h < 16 ? noon : h >= 16 && h < 20 ? evening : night);
const HI = ["सुबह", "दोपहर", "शाम", "रात"], TE = ["ఉదయం", "మధ్యాహ్నం", "సాయంత్రం", "రాత్రి"];
const en = (t) => { const { h, clock, min, mm } = at(t); return `${clock}${min ? `:${mm}` : ""} ${h < 12 ? "am" : "pm"}`; };
const hi = (t) => { const { h, clock, min, mm } = at(t); return `${part(h, HI)} ${clock}${min ? `:${mm}` : ""} बजे`; };
const te = (t) => { const { h, clock, min, mm } = at(t); return `${part(h, TE)} ${min ? `${clock}:${mm}` : `${clock} గంటల`}`; };
const km = (m) => (Math.round(m / 100) / 10).toString();

export const WORDS = {
  en: {
    loading: "Getting this ready", away: (m) => (m < 1000 ? `${m} m away` : `${km(m)} km away`),
    open: "Open now", closed: "Closed now", hours: (a, b) => (b === "24:00" ? "all day and all night" : `${en(a)} to ${en(b)}`),
    quantity: "Quantity", less: "One less", more: "One more", add: "Add to bag", added: "In your bag", total: "Total", remove: "Take it out",
    demo: "This is a demo. No order is placed and nothing is charged.",
    gone: "This isn’t available right now", goneWhy: "The shop may have run out, or may not be selling it at the moment.",
    failed: "This page didn’t load", failedWhy: "Check your internet connection, then try again.", retry: "Try again",
    back: "Back to the demo", invented: "Jholabaari, the shop and the brand are invented.",
  },
  hi: {
    loading: "तैयार हो रहा है", away: (m) => (m < 1000 ? `${m} मीटर दूर` : `${km(m)} किमी दूर`),
    open: "अभी खुला है", closed: "अभी बंद है", hours: (a, b) => (b === "24:00" ? "दिन रात खुला" : `${hi(a)} से ${hi(b)} तक`),
    quantity: "मात्रा", less: "एक कम करें", more: "एक और बढ़ाएँ", add: "झोले में डालें", added: "आपके झोले में", total: "कुल", remove: "झोले से निकालें",
    demo: "यह सिर्फ़ डेमो है। कोई ऑर्डर नहीं होगा और कोई पैसा नहीं कटेगा।",
    gone: "यह अभी उपलब्ध नहीं है", goneWhy: "हो सकता है दुकान में यह ख़त्म हो गया हो, या अभी न मिल रहा हो।",
    failed: "यह पेज नहीं खुल पाया", failedWhy: "अपना इंटरनेट देख लें, फिर दोबारा कोशिश करें।", retry: "दोबारा कोशिश करें",
    back: "डेमो पर वापस जाएँ", invented: "Jholabaari, यह दुकान और इसका ब्रांड काल्पनिक हैं।",
  },
  te: {
    loading: "సిద్ధం చేస్తున్నాం", away: (m) => (m < 1000 ? `${m} మీటర్ల దూరంలో` : `${km(m)} కి.మీ. దూరంలో`),
    open: "ఇప్పుడు తెరిచి ఉంది", closed: "ఇప్పుడు మూసి ఉంది", hours: (a, b) => (b === "24:00" ? "రాత్రి పగలు తెరిచే ఉంటుంది" : `${te(a)} నుండి ${te(b)} వరకు`),
    quantity: "ఎన్ని కావాలి", less: "ఒకటి తగ్గించండి", more: "ఒకటి పెంచండి", add: "సంచిలో వేయండి", added: "మీ సంచిలో ఉంది", total: "మొత్తం", remove: "సంచిలోంచి తీసేయండి",
    demo: "ఇది డెమో మాత్రమే. ఆర్డర్ వెళ్లదు, డబ్బులు కట్ అవ్వవు.",
    gone: "ఇది ప్రస్తుతం అందుబాటులో లేదు", goneWhy: "దుకాణంలో అయిపోయి ఉండవచ్చు, లేదా ప్రస్తుతం అమ్మకపోవచ్చు.",
    failed: "ఈ పేజీ తెరుచుకోలేదు", failedWhy: "మీ ఇంటర్నెట్ చూసుకుని, మళ్లీ ప్రయత్నించండి.", retry: "మళ్లీ ప్రయత్నించండి",
    back: "డెమోకు తిరిగి వెళ్లండి", invented: "Jholabaari, ఈ దుకాణం, దీని బ్రాండ్ అన్నీ కల్పితం.",
  },
};
