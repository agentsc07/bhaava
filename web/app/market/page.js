import Market from "./Market";
import "./market.css";

export const metadata = { title: "Jholabaari", description: "An invented food app, with one product from one shop." };

// Opened with the sealed note of a yes (o), or by an old link that only names a product and a shop.
export default async function Page({ searchParams }) {
  const { o, product, shop, lang, m, site } = await searchParams;
  const metres = Number(m);
  return (
    <Market token={String(o ?? "")} product={String(product ?? "")} shop={String(shop ?? "")}
      lang={["en", "hi", "te", "ta", "kn", "bn"].includes(lang) ? lang : null} site={["music", "story", "video", "news"].includes(site) ? site : "other"} metres={metres > 0 && metres < 100000 ? Math.round(metres) : null} />
  );
}
