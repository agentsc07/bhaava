import { shopFor, stateOf } from "../../lib/voices";
import Shop from "./Shop";
import { NO_KEY } from "./words";
import Shut from "../Shut";
import "../scene/scene.css";
import "./shop.css";
import "./paper.css";

// The link holds the shop's secret, so it is never passed on to another site.
export const metadata = { title: "Your shop | Bhaava", description: "One shop’s orders, offers and voice.", referrer: "no-referrer", robots: { index: false } };

export default async function Page({ searchParams }) {
  const { key } = await searchParams, shop = await shopFor(key);
  if (shop) return <Shop secret={key} first={{ ...(await stateOf(shop)), face: shop.face }} />;
  return (
    <main className="keeper nokey">
      <Shut />
      <p className="onward"><a className="try" href="/try/shop">Try a sample shop</a><a className="home" href="/">Home</a></p>
      <h1 className="unseen">{NO_KEY.en[0]}</h1>
      {Object.entries(NO_KEY).map(([lang, [title, text]]) => <section key={lang} lang={lang}><h2>{title}</h2><p>{text}</p></section>)}
    </main>
  );
}
