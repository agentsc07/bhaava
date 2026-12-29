import { Hind, Hind_Guntur, Hind_Madurai } from "next/font/google";
import Market from "./Market";
import "./market.css";

// One family in every script, so the page keeps its voice when the language changes.
const latin = Hind({ weight: ["400", "600", "700"], subsets: ["latin", "devanagari"], variable: "--font-market" });
const telugu = Hind_Guntur({ weight: ["400", "600", "700"], subsets: ["telugu"], variable: "--font-market-te", preload: false });
const tamil = Hind_Madurai({ weight: ["400", "600", "700"], subsets: ["tamil"], variable: "--font-market-ta", preload: false });

export const metadata = { title: "Jholabaari", description: "An invented food app, with one product from one shop." };

// Opened with the sealed note of a yes (o), or by an old link that only names a product and a shop.
export default async function Page({ searchParams }) {
  const { o, product, shop, lang, m, site } = await searchParams;
  const metres = Number(m);
  return (
    <Market fonts={`${latin.variable} ${telugu.variable} ${tamil.variable}`} token={String(o ?? "")} product={String(product ?? "")} shop={String(shop ?? "")}
      lang={["en", "hi", "te", "ta"].includes(lang) ? lang : null} site={["music", "story", "video", "news"].includes(site) ? site : "other"} metres={metres > 0 && metres < 100000 ? Math.round(metres) : null} />
  );
}
