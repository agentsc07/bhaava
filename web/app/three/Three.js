"use client";
import { useEffect, useRef, useState } from "react";
import campaign from "../campaign.json";
import { createPlayer } from "../ad/sound";
import Stall from "../scene/Stall";
import { worldVars } from "../scene/worlds";
import "../scene/scene.css";
import "./three.css";

const PEOPLE = [
  { name: "Asha", city: "Hyderabad", about: "student", life: "student", lang: "te", mood: "gentle", stall: { look: "tea", keeper: "student", street: "lane" } },
  { name: "Ravi", city: "Bengaluru", about: "at work", life: "work", lang: "hi", mood: "straight", stall: { look: "restaurant", keeper: "moustache", street: "avenue" } },
  { name: "Meera", city: "Vijayawada", about: "at home", life: "home", lang: "en", mood: "cheerful", stall: { look: "bakery", keeper: "grandmother", street: "platform" } },
];
const { en } = campaign.languages;
const BEFORE = { lang: "en", scene: "opening", offer: false, line: "", reply: "", run: 0 };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The item, price and hours, marked wherever they fall in the sentence.
function Offer({ words }) {
  const parts = words.offer.split(new RegExp(`(${words.same.join("|")})`));
  return parts.map((part, i) => (words.same.includes(part) ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>));
}

export default function Three() {
  const [panels, setPanels] = useState(() => PEOPLE.map(() => BEFORE));
  const [playing, setPlaying] = useState(null);
  const turn = useRef(0), player = useRef(null), row = useRef(null), active = useRef(0);
  useEffect(() => () => { turn.current += 1; player.current?.close(); player.current = null; }, []);

  const show = (i, change) => setPanels((all) => all.map((panel, n) => (n === i ? { ...panel, ...change } : panel)));
  const panelAt = (i) => row.current?.children[i];

  // One person at a time: their reply, the stall turning to them, then the whole approved ad.
  async function play(i, id) {
    const { lang, mood, life } = PEOPLE[i], L = campaign.languages[lang], m = L.moods[mood];
    const alive = () => id === turn.current;
    active.current = i;
    setPlaying(i);
    setPanels((all) => all.map((panel, n) => (n === i ? { ...BEFORE, run: panel.run + 1, reply: m.tap } : panel.scene !== "opening" && !panel.done ? BEFORE : panel)));
    const { left, width } = panelAt(i).getBoundingClientRect();
    row.current.scrollBy({ left: left + width / 2 - innerWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    player.current.place("opening");
    await pause(1300);
    if (!alive()) return false;
    show(i, { lang, scene: mood });
    player.current.place(mood);
    await pause(1200);
    const say = async (line, clip, change = {}) => {
      if (!alive()) return false;
      show(i, { line, ...change });
      await player.current.play(`/clips/${lang}/${mood}-${clip}.mp3`);
      await pause(350);
      return alive();
    };
    if (!(await say(m.openings[0], "opening-1")) || !(await say(m.asks[0], "ask-1"))) return false;
    show(i, { reply: L.ui.yes, line: "" });
    await pause(800);
    if (!(await say(L.leads[life], `lead-${life}`, { offer: true })) || !(await say("offer", "offer")) || !(await say(m.closings[0], "closing-1"))) return false;
    show(i, { line: "offer", done: true });
    player.current.place("none");
    await pause(900);
    return alive();
  }
  async function start(which) {
    const id = ++turn.current;
    (player.current ??= createPlayer(() => panelAt(active.current)?.querySelector(".stall"))).wake();
    player.current.stop();
    if (which.length > 1) setPanels(PEOPLE.map((_, n) => ({ ...BEFORE, run: panels[n].run + 1 })));
    for (const i of which) if (!(await play(i, id))) return;
    setPlaying(null);
  }
  function stop() {
    turn.current += 1;
    player.current?.stop(); player.current?.place("none");
    setPanels((all) => all.map((panel) => (panel.done ? panel : { ...BEFORE, run: panel.run + 1 })));
    setPlaying(null);
  }

  const heard = panels.some((panel) => panel.done || panel.line === "offer");
  return (
    <main className="three">
      <header>
        <div>
          <h1>Three people, one ad.</h1>
          <p>The language, voice, light and small talk change. The offer doesn’t.</p>
        </div>
        <button className="main" onClick={() => (playing === null ? start([0, 1, 2]) : stop())}>{playing === null ? "Play all three" : "Stop"}</button>
      </header>
      <div className="row" ref={row}>
        {PEOPLE.map((person, i) => {
          const panel = panels[i], words = campaign.languages[panel.lang], own = campaign.languages[person.lang];
          return (
            <section key={person.name} data-playing={playing === i} data-rest={playing !== null && playing !== i} aria-label={`${person.name}, ${own.name}`}>
              <div className="who">
                <div><h2>{person.name}</h2><p>{person.city}, {person.about}. {own.name}.</p></div>
                <button onClick={() => (playing === i ? stop() : start([i]))} aria-label={playing === i ? `Stop ${person.name}’s ad` : `Play ${person.name}’s ad`}>{playing === i ? "Stop" : "Play"}</button>
              </div>
              <p className="reply" lang={person.lang}>{panel.reply && <q key={panel.reply}>{panel.reply}</q>}</p>
              <div className="stage world" style={worldVars(panel.scene)} lang={panel.lang} data-lang={panel.lang}>
                <Stall key={panel.run} {...person.stall} scene={panel.scene} offer={panel.offer} lang={panel.lang} name={person.name} />
                <div className="words" aria-live={playing === i ? "polite" : "off"}>
                  <p className="label">{words.ui.label.voice}</p>
                  {panel.line && <p key={panel.line} className={`say ${person.mood}`} data-done={Boolean(panel.done)}>{panel.line === "offer" ? <Offer words={words} /> : panel.line}</p>}
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <footer data-heard={heard}>
        <p>The same for everyone</p>
        <ul><li>{en.same[0]}</li><li>₹79</li><li>Every day till 9 at night</li></ul>
        <small>Chai Adda and these three people are invented.</small>
      </footer>
    </main>
  );
}
