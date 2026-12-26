"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ProductForm from "./ProductForm";
import { useDesk } from "./Desk";
import { Icon, Living, Pick, boardFor, useVoice } from "./parts";
import { LANGUAGES, TEMPLATES } from "./patterns";

const MOODS = [["gentle", "Soft"], ["cheerful", "Happy"], ["straight", "Quick"], ["comfort", "Comforting"]];
export default function Gallery() {
  const { data, shops } = useDesk(), router = useRouter(), voice = useVoice();
  const [mood, setMood] = useState("gentle"), [lang, setLang] = useState("en"), [using, setUsing] = useState(null), form = useRef(null);
  const use = (look) => { voice.halt(); setUsing(look); requestAnimationFrame(() => form.current?.scrollIntoView({ block: "start" })); };
  return (
    <>
      <div className="head"><div><h1>Pick a stall</h1><p>Four living ads. Tap one to hear it speak, then make it yours.</p></div>
        <div className="switches"><Pick label="Mood" options={MOODS} value={mood} onChange={(m) => { voice.halt(); setMood(m); }} /><Pick label="Language" options={Object.entries(LANGUAGES)} value={lang} onChange={(l) => { voice.halt(); setLang(l); }} /></div></div>
      <ul className="gallery">{TEMPLATES.map((t) => <Card key={t.look} {...{ t, mood, lang, voice, data, shop: shops.find((s) => s.id === t.shop), using: using === t.look }} onUse={() => use(t.look)} />)}</ul>
      {using && <section className="fill" ref={form}><h2>Make the {TEMPLATES.find((t) => t.look === using).name.toLowerCase()} yours</h2>
        <ProductForm key={using} look={using} onCancel={() => setUsing(null)} onMade={(done) => router.push(`/console/words?product=${done.id}`)} /></section>}
    </>
  );
}
function Card({ t, mood, lang, voice, data, shop, using, onUse }) {
  const inside = useRef(null), product = data.products.find((p) => p.id === shop.regular), playing = voice.now?.name === t.look;
  const find = (kind) => data.recordings.find((r) => r.kind === kind && r.ref === product.id && r.shop === shop.id && r.mood === mood && r.lang === lang && !r.own && r.status === "ready");
  const offer = find("offer"), first = mood === "comfort" ? data.soft[shop.id]?.[lang] : find("ask")?.id, ready = product.state === "live" && offer && first;
  const offering = playing && voice.now.step >= 1;
  const words = offering ? offer.text : mood === "comfort" ? "" : product.lines.find((l) => l.kind === mood && l.lang === lang)?.text;
  return (
    <li>
      <button className="stallcard" onClick={() => (playing ? voice.halt() : voice.say(t.look, [first, offer.id], inside))} disabled={!ready} aria-label={`${playing ? "Stop" : "Hear"} the ${t.name.toLowerCase()}`}>
        <Living inside={inside} look={t.look} keeper={shop.keeper} sign={shop.name[lang]} lang={lang} mood={mood} product={offering ? boardFor(product, shop, lang) : null} />
        <span className="hearit"><Icon id={playing ? "stop" : "play"} />{playing ? "Stop" : "Hear it"}</span>
      </button>
      <h2>{t.name}</h2>
      <p className="said" lang={lang} aria-live={playing ? "polite" : "off"}>{ready ? words || "A soft opening for a hard day, then the offer." : `${product.name.en} is off air, so this one can’t speak right now.`}</p>
      <p className="hint">{t.about} Recorded with {shop.name.en}.</p>
      <button className={using ? "" : "go"} onClick={onUse}>{using ? "Filling it in below" : "Use this template"}</button>
      {playing && voice.trouble && <p className="wrong">{voice.trouble}</p>}
    </li>
  );
}
