"use client";
import { useEffect, useRef, useState } from "react";
import Stall from "../scene/Stall";
import "../scene/scene.css";
import "./home.css";

const TURN = [["rain", 380], ["look", 380], ["flip", 850]];
// Four real outcomes of the ad, played here without sound or any call to a server.
const ANSWERS = [
  { said: "Long day. I can’t cook tonight.", lang: "en", scene: "gentle", look: "grocery", keeper: "woman", sign: "Lakshmi Stores", thing: null, react: "That’s a long day, that is.", ask: "Some hot dal makhani, maybe?", yes: "Yes, tell me", offer: "Dal makhani, ready in five minutes, 89 rupees, from Lakshmi Stores.", product: { icon: "dal-makhani", name: "Dal makhani", price: 89, lines: ["Ready in five minutes", "Lakshmi Stores", "600 m away"] } },
  { said: "I got the job!", lang: "en", scene: "cheerful", look: "sweets", keeper: "man", sign: "Gulab Mithai Ghar", thing: "medal", react: "Now that’s what I like to hear!", ask: "News like that needs kaju katli! Shall I tell you?", yes: "Yes, tell me", offer: "Kaju katli, a quarter kilo box, 260 rupees, from Gulab Mithai Ghar.", product: { icon: "kaju-katli", name: "Kaju katli box", price: 260, lines: ["250 grams", "Gulab Mithai Ghar", "500 m away"] } },
  { said: "बारिश में पूरा भीग गया", lang: "hi", scene: "gentle", look: "tea", keeper: "woman", sign: "चाय अड्डा", thing: "umbrella", react: "लंबा दिन रहा, है ना?", ask: "कुछ गरम पीना चाहेंगे? अदरक नींबू चाय बताएँ?", yes: "हाँ, सुनाइए", offer: "गरमागरम अदरक नींबू चाय, 49 रुपये, चाय अड्डा से।", product: { icon: "ginger-tea", name: "अदरक नींबू चाय", price: 49, lines: ["गरम, बिना दूध की", "चाय अड्डा", "400 मी दूर"] } },
  { said: "I lost someone today.", lang: "en", scene: "closed", look: "tea", keeper: "woman", sign: "How are you?", thing: null, react: "Nothing to sell, then. Take care of yourself.", ask: "" },
];
const STEPS = [
  ["It asks", "One question that suits the page and the hour. After a cricket report: “What a match! And how are you?” The ad stays silent until you tap."],
  ["You answer anything", "Talk, type or tap, in English, Hindi or Telugu. It need not be about food."],
  ["A shopkeeper replies", "They react to what you said, then name one thing from the nearest open shop that has it, and ask if you want to hear more."],
  ["You decide", "Say yes and you hear the price and distance, in words the brand approved. Say no, or nothing, and the stall closes."],
];
const PEOPLE = [
  { who: "Brands", what: "Start from a living stall, not a blank form. Approve every word and price once, choose where it runs, and pause everything with one button.", href: "/console", go: "Open the brand console" },
  { who: "Websites and apps", what: "An ad slot people answer. It asks nothing about your readers except what kind of page they are on and the local time.", href: "/demo", go: "See it on four sample sites" },
  { who: "Shopkeepers", what: "Lend your own voice and your own sayings, with your spoken consent. Delete it whenever you like and your ads come down with it.", note: "Each shop gets a private link from the console." },
];
const NEVER = ["Sell to someone who is grieving, in crisis or asking to be left alone", "Change the price because of who you are or how you feel", "Follow you around, or keep your answer after the ad", "Show a brand anyone’s mood, words or location", "Say anything about a product that the brand has not approved"];

export default function Home() {
  const [at, setAt] = useState({ scene: "opening", look: "tea", keeper: "woman", sign: "How are you?", lang: "en", thing: null });
  const [picked, setPicked] = useState(null), [told, setTold] = useState(false);
  const turn = useRef(0), answer = picked === null ? null : ANSWERS[picked];
  useEffect(() => () => { turn.current += 1; }, []);
  async function pick(i) {
    const id = ++turn.current, next = ANSWERS[i];
    setPicked(i); setTold(false);
    if (next.scene !== "closed" && !matchMedia("(prefers-reduced-motion: reduce)").matches) for (const [turning, ms] of TURN) {
      setAt((was) => ({ ...(turning === "flip" ? next : was), thing: null, turning }));
      await new Promise((resolve) => setTimeout(resolve, ms));
      if (id !== turn.current) return;
    }
    setAt({ ...next, turning: "" });
  }

  return (
    <main className="home">
      <section className="hero">
        <div className="stage" data-lang={at.lang}>
          <Stall scene={at.scene} look={at.look} keeper={at.keeper} signText={at.sign} lang={at.lang} turning={at.turning ?? ""} thing={at.thing} product={told && answer?.product ? answer.product : null} />
        </div>
        <div className="pitch">
          <p className="brand">Bhaava</p>
          <h1>Ads guess who you are. Ours asks how you are.</h1>
          <p>You say one sentence. A shopkeeper near you answers with something that fits your day, in your language.</p>
          <p className="links"><a className="main" href="/demo">See it on a website</a><a href="/console">Open the brand console</a></p>
        </div>
        <div className="try">
          <div className="heard" aria-live="polite" lang={answer?.lang}>
            {answer ? <><p>{told ? answer.offer : answer.react}</p>{answer.ask && !told && <p>{answer.ask}</p>}{answer.product && !told && <button className="yes" onClick={() => setTold(true)}>{answer.yes}</button>}</> : <p>How’s your day going?</p>}
          </div>
          <div className="replies" role="group" aria-label="Answer the ad">{ANSWERS.map((a, i) => <button key={a.said} lang={a.lang} aria-pressed={picked === i} onClick={() => pick(i)}>{a.said}</button>)}</div>
        </div>
      </section>

      <section className="how">
        <h2>One sentence in, one suggestion out</h2>
        <ol>{STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>

      <section className="people">
        <h2>Who it works for</h2>
        {PEOPLE.map(({ who, what, href, go, note }) => <article key={who}><h3>{who}</h3><p>{what}</p>{href ? <a href={href}>{go}</a> : <span>{note}</span>}</article>)}
      </section>

      <section className="never">
        <h2>What it will never do</h2>
        <ul>{NEVER.map((line) => <li key={line}>{line}</li>)}</ul>
      </section>

      <footer>
        <p><b>This is a working prototype.</b> The listening, choosing and voices are real and run on Sarvam’s models. The brands, shops, products, prices and sample websites are invented, and nothing can be bought.</p>
        <p><a href="/three">One ad, three people</a><a href="/ad">The original chai stall ad</a></p>
      </footer>
    </main>
  );
}
