import { Hind, Hind_Guntur } from "next/font/google";
import Market from "./Market";
import "./market.css";

// One family in all three scripts, so the page keeps its voice when the language changes.
const latin = Hind({ weight: ["400", "600", "700"], subsets: ["latin", "devanagari"], variable: "--font-market" });
const telugu = Hind_Guntur({ weight: ["400", "600", "700"], subsets: ["telugu"], variable: "--font-market-te", preload: false });

export const metadata = { title: "Jholabaari", description: "An invented food app, with one product from one shop ready to add." };

export default async function Page({ searchParams }) {
  const { product, shop, lang, m } = await searchParams;
  const metres = Number(m);
  return (
    <Market fonts={`${latin.variable} ${telugu.variable}`} product={String(product ?? "")} shop={String(shop ?? "")}
      lang={["en", "hi", "te"].includes(lang) ? lang : "en"} metres={metres > 0 && metres < 100000 ? Math.round(metres) : null} />
  );
}
