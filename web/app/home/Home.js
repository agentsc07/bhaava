import { connection } from "next/server";
import Corner, { Stall } from "./Corner";
import { BrandDoor, ShopDoor } from "./Doors";
import "../scene/scene.css";
import "./home.css";

// One street, every size of seller, each in a world of its own. All invented.
const STREET = [
  { look: "counter", keeper: "young_man", street: "avenue", place: "doorstep", scene: "straight", signText: "Lakhmela", logo: "L", brandColours: { paint: "#0b5cad", cloth: "#d7263d" }, size: "An app" },
  { look: "clothes", keeper: "student", street: "sea", scene: "cheerful", signText: "Reshma Textiles", size: "A clothes shop" },
  { look: "grocery", keeper: "woman", street: "lane", scene: "gentle", signText: "Lakshmi Stores", size: "A corner store" },
  { look: "tea", keeper: "apron", street: "platform", scene: "comfort", signText: "Chai Adda", size: "One tea stall" },
];
const PAYS = [["The seller", "pays only when someone says yes."], ["The shop", "joins free."], ["The website", "gets a share. That is a plan, not working payments."]];
const SAY = ["I’m a bit hungry", "Going to a wedding", "I got the job!", "Long day, can’t cook"];

const indiaHour = () => new Date(Date.now() + 330 * 60_000).getUTCHours();

// The page itself is always warm paper. Time, weather and mood colour only the stalls, so the ad is the brightest thing here at any hour.
export default async function Home() {
  await connection();
  return (
    <main className="home">
      <header className="bar">
        <a className="mark" href="/" aria-label="Bhaava, home">Bhaava<i lang="sa" aria-hidden="true">भाव</i></a>
        <nav aria-label="Pages"><a href="/try/shop">For shops</a><a href="/try/console">For brands</a><a href="/demo">How it chose</a></nav>
      </header>

      <section className="front">
        <div className="name">
          <h1>Ads guess who you are. <em>Ours asks how you are.</em></h1>
          <p>A voice ad that asks how your day is, then offers one thing that fits, from an open shop near you. In five languages.</p>
          <div className="lines"><b>Tap the stall and say</b><ul>{SAY.map((line) => <li key={line}>{line}</li>)}</ul></div>
        </div>
        <Corner hour={indiaHour()} />
      </section>

      <nav className="ways" aria-label="Two ways in">
        <a className="shop" href="/try/shop"><span><b>I run a shop</b><span>Say what is new today, and your ad changes. No forms, no designer.</span><i>Try a sample shop</i></span><ShopDoor /></a>
        <a className="brand" href="/try/console"><span><b>I run a brand or an app</b><span>Pick a goal, set your limits, and launch in every place at once.</span><i>Try the console</i></span><BrandDoor /></a>
      </nav>

      <section className="street">
        <h2>From an app with a million products to one tea stall on a street.</h2>
        <div className="sizes">{STREET.map(({ size, ...stall }) => <figure key={size}><div className="pane"><Stall {...stall} lang="en" shape="card" doing="waiting" product={null} /></div><figcaption>{size}</figcaption></figure>)}</div>
      </section>

      <section className="pays">
        <dl>{PAYS.map(([who, how]) => <div key={who}><dt>{who}</dt><dd>{how}</dd></div>)}</dl>
        <a href="/wall">See one ad break heard by four people</a>
      </section>

      <footer>
        <p>It never sells to someone who is grieving. Your mood never changes a price. Your answer is not kept.</p>
        <p>A working prototype. The listening, choosing and voices are real and run on Sarvam’s models. Every shop, brand, price and sample site is invented, and nothing can be bought.</p>
      </footer>
    </main>
  );
}
