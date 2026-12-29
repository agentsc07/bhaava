import { connection } from "next/server";
import Corner from "./Corner";
import { BrandDoor, ShopDoor } from "./Doors";
import Row from "./Row";
import "../scene/scene.css";
import "./home.css";

// One street, every size of seller, each in a world of its own. All invented.
const STREET = [
  { look: "counter", keeper: "young_man", street: "avenue", scene: "straight", signText: "Lakhmela", size: "An app", place: "doorstep", logo: "L", brandColours: { paint: "#0b5cad", cloth: "#d7263d" } },
  { look: "clothes", keeper: "student", street: "sea", scene: "cheerful", signText: "Reshma Textiles", size: "A clothes shop" },
  { look: "grocery", keeper: "woman", street: "lane", scene: "gentle", signText: "Lakshmi Stores", size: "A corner store" },
  { look: "tea", keeper: "apron", street: "platform", scene: "comfort", signText: "Chai Adda", size: "One tea stall" },
  { look: "flowers", keeper: "student", street: "sea", scene: "cheerful", signText: "Malligai Flowers", size: "A flower stall" },
  { look: "bakery", keeper: "hijab", street: "lane", scene: "straight", signText: "Noor Bakery", size: "A bakery" },
  { look: "repair", keeper: "young_man", street: "highway", scene: "gentle", signText: "Imran Mobiles", size: "A phone repair shop" },
  { look: "darshini", keeper: "man", street: "avenue", scene: "cheerful", signText: "Namma Darshini", size: "A dosa place" },
  { look: "fruit", keeper: "grandmother", street: "sea", scene: "straight", signText: "Selvi Fruits", size: "A fruit cart" },
  { look: "sweets", keeper: "turban", street: "platform", scene: "cheerful", signText: "Gulab Mithai Ghar", size: "A sweet shop" },
  { look: "stationery", keeper: "veshti", street: "lane", scene: "comfort", signText: "Saraswati Book Depot", size: "A book shop" },
  { look: "juice", keeper: "moustache", street: "highway", scene: "straight", signText: "Taaza Juice Corner", size: "A juice stall" },
  { look: "salon", keeper: "woman", street: "avenue", scene: "cheerful", signText: "Rani Beauty Parlour", size: "A salon" },
];
const SAY = ["I’m a bit hungry", "Going to a wedding", "I got the job!", "Long day, can’t cook"];

const indiaHour = () => new Date(Date.now() + 330 * 60_000).getUTCHours();

// The page itself is always warm paper. Time, weather and mood colour only the stalls, so the ad is the brightest thing here at any hour.
export default async function Home() {
  await connection();
  return (
    <main className="home">
      <header className="bar">
        <a className="mark" href="/" aria-label="Bhaava, home">Bhaava<i lang="sa" aria-hidden="true">भाव</i></a>
        <nav aria-label="Pages"><a href="#about">About</a><a href="/try/shop">For shops</a><a href="/try/console">For brands</a><a href="/demo">How it chose</a></nav>
      </header>

      <section className="front">
        <div className="name">
          <h1>Ads guess who you are. <em>Ours asks how you are.</em></h1>
          <p>A voice ad that asks how your day is, then offers one thing that fits, from an open shop near you. In five languages.</p>
          <div className="lines"><b>Tap the stall and say</b><ul>{SAY.map((line) => <li key={line}>{line}</li>)}</ul></div>
        </div>
        <Corner hour={indiaHour()} />
      </section>

      <section className="about" id="about">
        <h2>Why we made Bhaava</h2>
        <div>
          <p>We see advertisements every day, and most of them are repetitive, irrelevant and tiring. They guess who we are from the apps we use and the things we search for, but they have no idea how we are feeling at the moment they appear.</p>
          <p>Bhaava takes its name from the Sanskrit word <span lang="sa">भाव</span>, which means the feeling behind the words. Instead of guessing, it starts a conversation. A shopkeeper asks how your day has been, listens to your answer in your own language, and then suggests the product that suits your mood, from a shop near you that is open.</p>
          <p>You can ask a question, ask for something else, or simply say no, and the shopkeeper will respect your answer. If you are having a difficult day, it comforts you before it suggests anything, and if you are grieving, it does not sell to you at all. We believe an advertisement should be useful to the person who hears it, and not only to the person who pays for it.</p>
        </div>
      </section>

      <nav className="ways" aria-label="Two ways in">
        <a className="shop" href="/try/shop"><span><b>I run a shop</b><span>Say what is new today, and your ad changes. No forms, no designer.</span><i>Try a sample shop</i></span><ShopDoor /></a>
        <a className="brand" href="/try/console"><span><b>I run a brand or an app</b><span>Pick a goal, set your limits, and launch in every place at once.</span><i>Try the console</i></span><BrandDoor /></a>
      </nav>

      <section className="street">
        <h2>From an app with a million products to one tea stall on a street.</h2>
        <Row shops={STREET} />
        <a className="wall" href="/wall">See one ad break heard by four people</a>
      </section>

      <footer>
        <p>It never sells to someone who is grieving. Your mood never changes a price. Your answer is not kept.</p>
        <p>A working prototype. The listening, choosing and voices are real and run on Sarvam’s models. Every shop, brand, price and sample site is invented, and nothing can be bought.</p>
      </footer>
    </main>
  );
}
