import { connection } from "next/server";
import AskedWall from "../AskedWall";
import { partOf, worldVars } from "../scene/worlds";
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

const indiaHour = () => new Date(Date.now() + 330 * 60_000).getUTCHours();

// Drawn for each visit, not once at build, so the first screen already has the sky of this hour when it arrives.
export default async function Home() {
  await connection();
  const hour = indiaHour(), time = partOf(hour);
  return (
    <main className="home">
      <section className="front" data-time={time} style={worldVars("opening", time)}>
        <div className="name">
          <h1><b>Bhaava<i lang="sa" aria-hidden="true">भाव</i></b> <span>The feeling behind the words.</span></h1>
          <p>Ads guess who you are.<br />Ours asks how you are.</p>
          <p className="what">A voice ad that asks how your day is, then offers one thing that fits, from an open shop near you. In five languages.</p>
        </div>
        <Corner hour={hour} />
        <nav className="doors" aria-label="Two ways in">
          <a href="/try/shop"><ShopDoor /><span><b>I run a shop</b>Try a sample shop</span></a>
          <a href="/try/console"><BrandDoor /><span><b>I run a brand or an app</b>Try the console</span></a>
        </nav>
      </section>

      <section className="street">
        <h2>It fits any size, from an app with a million products to one tea stall on a street.</h2>
        <div className="sizes">{STREET.map(({ size, ...stall }) => <figure key={size}><div className="pane"><Stall {...stall} lang="en" shape="card" doing="waiting" product={null} /></div><figcaption>{size}</figcaption></figure>)}</div>
      </section>

      <section className="pays">
        <AskedWall />
        <dl>{PAYS.map(([who, how]) => <div key={who}><dt>{who}</dt><dd>{how}</dd></div>)}</dl>
        <nav aria-label="See it work"><a href="/wall">One ad break, four people</a><a href="/demo">See how it chose</a></nav>
      </section>

      <footer>
        <p>It never sells to someone who is grieving. Your mood never changes a price. Your answer is not kept.</p>
        <p>A working prototype. The listening, choosing and voices are real and run on Sarvam’s models. Every shop, brand, price and sample site is invented, and nothing can be bought.</p>
      </footer>
    </main>
  );
}
