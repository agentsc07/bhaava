"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HOUSE, OPENINGS } from "../../lib/words.js";
import { KEEPERS, STREETS } from "../scene/worlds";
import { useDesk } from "./Desk";
import { Icon, Pick } from "./parts";
import { MOODS, OWN_NAMES } from "./patterns";

const VOICES = { gentle: "Low and unhurried", cheerful: "Bright, with a smile", straight: "Brisk and plain", comfort: "Quiet and slow" }, TIMES = { morning: "morning", noon: "afternoon", dusk: "evening", night: "night" };
const FOOT = 28, MORE = 54; // px: the faded foot of the column, and "Show more" with the gap above it
const other = (list, not) => { const rest = list.filter((x) => x !== not), from = rest.length ? rest : list; return from[Math.floor(Math.random() * from.length)]; };
// Everything the ad may change by itself, each one different from last time where there is a choice.
export function shuffled(was, { moods, langs }) {
  const time = other(Object.keys(TIMES), was.time);
  return { mood: other(moods, was.mood), lang: other(langs, was.lang), keeper: other(Object.keys(KEEPERS), was.keeper), street: other(Object.keys(STREETS), was.street), time, rain: Math.random() < (was.rain ? 0.2 : 0.5), site: other(Object.keys(OPENINGS), was.site) };
}

// What an owner locks, and what the ad may choose. The locked offer stands in the middle and never moves, changes or redraws, whichever side is shown.
export default function Free({ c, product, shop, free, side, setSide, onShuffle }) {
  const { brand } = useDesk(), line = product?.lines.find((l) => l.kind === "offer" && l.lang === "en") ?? product?.lines.find((l) => l.kind === "offer" && c.langs.includes(l.lang)), [turns, setTurns] = useState(0), box = useRef(null);
  const approved = product?.lines.filter((l) => l.kind === "offer" && l.status === "approved" && c.langs.includes(l.lang)).map((l) => l.lang) ?? [];
  const hello = OPENINGS[free.site][free.time === "night" ? "night" : "day"][free.lang], small = HOUSE[free.mood][free.lang];
  const loose = [["Mood", MOODS[free.mood]], ["Voice", VOICES[free.mood]], ["Language", OWN_NAMES[free.lang], free.lang], ["Street", STREETS[free.street].name.en], ["Weather", `${free.rain ? "Rain" : "Clear"}, ${TIMES[free.time]}`], ["Shopkeeper", KEEPERS[free.keeper].name.en]];
  useEffect(() => { setTurns(0); }, [product?.id]);
  // The column scrolls by itself on a wide screen. Whatever would be cut by its foot waits, whole, behind "Show more", until the column is scrolled for the first time.
  const [cut, setCut] = useState(null), [opened, setOpened] = useState(false), ready = Boolean(product && line && shop);
  useLayoutEffect(() => {
    const front = box.current?.closest(".front");
    if (!front || opened) { setCut(null); return; }
    const fit = () => {
      if (getComputedStyle(front).overflowY !== "auto") return setCut(null);
      const from = front.getBoundingClientRect().top - front.scrollTop, top = box.current.getBoundingClientRect().top, rows = [...box.current.children].filter((el) => !el.matches(".showmore")).map((el) => el.getBoundingClientRect()), room = front.clientHeight;
      if (rows.at(-1).bottom - from <= room - FOOT) return setCut(null);
      const at = rows.findIndex((r) => r.bottom - from > room - MORE), n = at === 3 ? 2 : at; // the line about the box goes with the box
      setCut(n < 1 ? null : { n, top: rows[n].top - top });
    };
    const open = () => { if (front.scrollTop > 4) setOpened(true); }, sizes = new ResizeObserver(fit);
    fit(); sizes.observe(front); sizes.observe(box.current); front.addEventListener("scroll", open, { passive: true });
    return () => { sizes.disconnect(); front.removeEventListener("scroll", open); };
  }, [opened, ready]);
  const waits = (n) => (cut && n >= cut.n ? { visibility: "hidden" } : undefined);
  const showAll = () => { setOpened(true); requestAnimationFrame(() => box.current?.lastElementChild.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })); };
  // The stall stays on top and this comes up under it, so both are in view. After that nothing scrolls, and the box is still.
  const show = () => { const front = box.current?.closest(".front"), stall = front?.querySelector(".skystrip"); if (front && getComputedStyle(front).overflowY === "auto") front.scrollBy({ top: box.current.getBoundingClientRect().top - stall.getBoundingClientRect().bottom - 4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  if (!ready) return null;
  const shuffle = () => { setTurns((n) => n + 1); setSide("free"); onShuffle(); show(); };
  return (
    <section className="fixfree" ref={box} data-side={side} data-cut={cut ? "" : undefined} aria-label="What is fixed and what is free">
      <div className="row spread" style={waits(0)}><Pick label="Fixed or free" options={[["fixed", "Fixed"], ["free", "Free"]]} value={side} onChange={(v) => { setSide(v); show(); }} /><button className="shuffle" onClick={shuffle}><Icon id="shuffle" />Shuffle</button></div>
      <p className="motto" style={waits(1)}><b>The offer never changes.</b> Everything around it does.</p>
      <div className="around above" style={waits(2)}>{side === "free" ? <Turn label="Hello" text={hello} lang={free.lang} turn={turns} /> : <p className="quietly">Only you can change what is in the box.</p>}</div>
      <div className="locked" style={waits(3)}><Icon id="lock" /><div><p className="offer"><b>{product.name.en}</b><b className="num">₹{product.price}</b></p><p className="fixedwords">{line.text.replace("{price}", `₹${product.price}`).replace("{shop}", shop.name[line.lang])}</p>
        <small>{approved.length ? <>Approved in {approved.map((l, i) => <span key={l} lang={l}>{i ? ", " : ""}{OWN_NAMES[l]}</span>)}</> : "Waiting for you to approve these words"}</small></div></div>
      <div className="around below" style={waits(4)}>{side === "free" ? <><Turn label="Small talk" text={small} lang={free.lang} turn={turns} />
        <dl>{loose.map(([name, value, lang]) => <div key={name}><dt>{name}</dt><dd key={`${turns}${value}`} lang={lang} className={turns ? "turning" : undefined}>{value}</dd></div>)}</dl></>
        : <dl className="kept2"><div><dt>Facts it may state</dt><dd>{product.facts.length ? product.facts.map((f) => f.text.en ?? Object.values(f.text)[0]).join(" ") : "None yet, so it says to ask the shop."}</dd></div><div><dt>Words it never says</dt><dd>{brand.never.length ? brand.never.map((w) => `“${w}”`).join(", ") : "None listed yet."}</dd></div></dl>}</div>
      {cut && <button className="showmore" style={{ top: cut.top }} onClick={showAll}>Show more</button>}
    </section>
  );
}
const Turn = ({ label, text, lang, turn }) => <p className="say2"><small>{label}</small><span key={`${turn}${text}`} lang={lang} className={turn ? "turning" : undefined}>{text}</span></p>;
