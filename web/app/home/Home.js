"use client";
import { useEffect, useRef, useState } from "react";
import AskedWall from "../AskedWall";
import Stall from "../scene/Stall";
import { QUESTION } from "../scene/worlds";
import { BrandDoor, ShopDoor } from "./Doors";
import "../scene/scene.css";
import "./home.css";

const EMPTY_MS = 2500; // an ad that ends this soon had nothing to show
const TURN_MS = 4500; // the sign stays long enough to be read before its letters turn to the next language
const TONGUES = Object.keys(QUESTION);
const HOST = { look: "tea", keeper: "apron", street: "platform", product: null };
// One street, every size of seller, each in a world of its own. All invented.
const STREET = [
  { look: "counter", keeper: "young_man", street: "avenue", place: "doorstep", scene: "straight", signText: "Lakhmela", logo: "L", brandColours: { paint: "#0b5cad", cloth: "#d7263d" }, size: "An app" },
  { look: "clothes", keeper: "student", street: "sea", scene: "cheerful", signText: "Reshma Textiles", size: "A clothes shop" },
  { look: "grocery", keeper: "woman", street: "lane", scene: "gentle", signText: "Lakshmi Stores", size: "A corner store" },
  { look: "tea", keeper: "apron", street: "platform", scene: "comfort", signText: "Chai Adda", size: "One tea stall" },
];
const PAYS = [["The seller", "pays only when someone says yes."], ["The shop", "joins free."], ["The website", "gets a share. That is a plan, not working payments."]];

// The stall between two talks. Its sign turns through every language we speak, and stands still with reduced motion.
function Resting({ shut }) {
  const [n, setN] = useState(0), lang = TONGUES[n];
  useEffect(() => {
    if (shut || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setN((was) => (was + 1) % TONGUES.length), TURN_MS);
    return () => clearInterval(timer);
  }, [shut]);
  return <Stall {...HOST} lang={lang} signText={QUESTION[lang]} doing="waiting" scene={shut ? "closed" : "opening"} />;
}

// The real ad, standing beside the name. When it closes, the stall stays and can be asked again.
function Corner() {
  const [on, setOn] = useState(true), [runs, setRuns] = useState(0), [shut, setShut] = useState(false);
  const frame = useRef(null), since = useRef(0);
  useEffect(() => {
    since.current = Date.now();
    const hear = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== "andaaz:end") return;
      setShut(Date.now() - since.current < EMPTY_MS); setOn(false);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);
  const again = () => { since.current = Date.now(); setRuns(runs + 1); setOn(true); };
  return (
    <div className="corner"><div className="pane">
      {on ? <iframe key={runs} ref={frame} src="/ask?site=music&turn=1" title="A shopkeeper who asks how you are. You can answer." allow="microphone; autoplay; geolocation" />
        : <div className="stage"><Resting shut={shut} /><p className="rest">{shut ? "No shop is open right now." : "Come by any time."} <button onClick={again}>{shut ? "Try again" : "Ask me again"}</button></p></div>}
    </div></div>
  );
}

export default function Home() {
  return (
    <main className="home">
      <section className="front">
        <AskedWall />
        <div className="name">
          <h1><b>Bhaava<i lang="sa" aria-hidden="true">भाव</i></b> <span>The feeling behind the words.</span></h1>
          <p>Ads guess who you are.<br />Ours asks how you are.</p>
        </div>
        <Corner />
        <nav className="doors" aria-label="Two ways in">
          <a href="/join"><span><b>I run a shop</b>By phone and by voice. Come in with your invite. Already joined? Your shop page opens from its private link.</span><ShopDoor /></a>
          <a href="/console"><span><b>I run a brand or an app</b>Say what you sell, set your limits, and choose where it runs.</span><BrandDoor /></a>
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
