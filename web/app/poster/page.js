import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { launchOf, originOf, shopIn } from "../../lib/places.js";
import { dressFor } from "../../lib/style.js";
import AskedWall from "../AskedWall";
import { streetOf } from "../scene/worlds";
import Stall from "./Drawing";
import Code from "./Code";
import Print from "./Print";
import "../scene/scene.css";
import "./poster.css";

export const metadata = { title: "Counter poster · Bhaava" };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#fbf7ef" };

// Hindi, Telugu, Tamil, Kannada and Bengali are drafts until a fluent speaker has checked them.
const WORDS = {
  en: { ask: "Can I ask you something?", how: "Scan this with your phone camera and tell me how your day is." },
  hi: { ask: "एक बात पूछें?", how: "फ़ोन के कैमरे से स्कैन कीजिए और बताइए, आज का दिन कैसा है।" },
  te: { ask: "ఒక మాట అడగొచ్చా?", how: "ఫోన్ కెమెరాతో స్కాన్ చేసి, ఈ రోజు ఎలా ఉందో చెప్పండి." },
  ta: { ask: "ஒண்ணு கேக்கலாமா?", how: "ஃபோன் கேமராவால ஸ்கேன் பண்ணி, இன்னைக்கு நாள் எப்படி இருக்குன்னு சொல்லுங்க." },
  kn: { ask: "ಒಂದು ಮಾತು ಕೇಳ್ಲಾ?", how: "ಫೋನ್ ಕ್ಯಾಮೆರಾದಲ್ಲಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ, ಇವತ್ತಿನ ದಿನ ಹೇಗಿದೆ ಅಂತ ಹೇಳಿ." },
  bn: { ask: "একটা কথা জিজ্ঞেস করব?", how: "ফোনের ক্যামেরা দিয়ে স্ক্যান করে বলুন, আজকের দিনটা কেমন।" },
};

// One A4 sheet for a shop's counter. The code opens the ad already standing at this shop.
export default async function Poster({ searchParams }) {
  const { c, shop: id, lang: asked, small } = await searchParams, launch = await launchOf(c);
  if (!launch) notFound();
  const shop = await shopIn(launch, id);
  if (id && !shop) notFound();
  const lang = Object.hasOwn(WORDS, asked ?? "") ? asked : Object.hasOwn(WORDS, shop?.lang ?? "") ? shop.lang : "en", words = WORDS[lang];
  const dress = dressFor(launch, shop), look = dress.look ?? shop?.look ?? "tea", place = look === "delivery" || look.front === "scooter" ? "doorstep" : "stall"; // a delivery shop stands at a door, as in the ad
  const to = `${originOf(await headers())}/ask?${new URLSearchParams({ c: launch.key, ...(shop && { shop: shop.id }), site: "poster" })}`;
  return (
    <main className="poster" data-small={small === "1" || undefined}>
      <Print />
      <div className="sheet" lang={lang}>
        <Stall look={look} keeper={shop?.keeper ?? "woman"} signText={shop ? shop.name[lang] ?? shop.name.en : launch.brandName} street={streetOf(shop?.area, shop?.street)} place={place} lang={lang} scene="cheerful" product={null} {...dress} />
        <AskedWall />
        <div className="ask"><h1>{words.ask}</h1></div>
        <div className="scan">
          <Code text={to} label="QR code that opens the ad for this shop" />
          <div><p className="how">{words.how}</p>{lang !== "en" && <p lang="en">{WORDS.en.how}</p>}
            <small lang="en">Ad for {launch.brandName}. What you say is used once, then forgotten.{shop && !shop.brand && " Sample shop, invented for this demo."}</small></div>
        </div>
      </div>
    </main>
  );
}
