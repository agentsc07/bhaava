"use client";
import { useEffect, useRef, useState } from "react";
import campaign from "../campaign.json";
import { metres, straight } from "../../lib/metres";
import { Say, lineReader, pause, useFit, words } from "../ad/parts";
import { createPlayer, record } from "../ad/sound";
import Stall from "../scene/Stall";
import { useScene } from "../scene/useScene";
import { SIGN, SITE_AREA, SITE_BACK, TAPS, UI } from "./words";
import "../scene/scene.css";
import "./ask.css";

const SILENCE_MS = 7000, FAR_M = 15_000, SAME_M = 100;
const READ_MS_PER_WORD = { en: 330, hi: 330, te: 480 };
const TURN = [["rain", 450], ["look", 400]], FLIP_MS = 900;
const LANGS = ["en", "hi", "te"], NAMES = { en: "English", hi: "हिन्दी", te: "తెలుగు" };
const START = { step: "start", mood: null, lang: "en", shop: null, product: null, thing: null, lines: [] };
const clip = (line, wait) => line && { text: line.text, src: line.clip && `/api/clip/${line.clip}`, wait };
const post = (what, more) => fetch("/api/count", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ what, ...more }) }).catch(() => {});

export default function Ask() {
  const [now, go] = useScene(START);
  const [set, setSet] = useState(null); // areas, shops and the recorded opening
  const [where, setWhere] = useState({ site: "music", slot: "day" });
  const [area, setArea] = useState("");
  const [here, setHere] = useState(null); // the viewer's own location, only after they ask for it, and only in this page
  const [note, setNote] = useState("");
  const [more, setMore] = useState(false); // area and language, behind one small link
  const [talk, setTalk] = useState(false);
  const [mic, setMic] = useState("idle"); // idle, listening, thinking, off
  const [shown, setShown] = useState(1);
  const [typed, setTyped] = useState("");
  const stage = useRef(null), player = useRef(null), turn = useRef(0), timer = useRef(null), stopMic = useRef(null);
  const { step, mood, lang, shop, product } = now, L = campaign.languages[lang], ui = { ...L.ui, ...UI[lang] };

  useEffect(() => {
    const q = new URLSearchParams(location.search), site = ["music", "story", "video", "news"].includes(q.get("site")) ? q.get("site") : "music";
    const hour = new Date().getHours(), slot = ["day", "night"].includes(q.get("slot")) ? q.get("slot") : hour >= 20 || hour < 5 ? "night" : "day";
    setWhere({ site, slot });
    if (LANGS.includes(q.get("lang"))) go({ ...START, lang: q.get("lang") });
    fetch(`/api/start?site=${site}&slot=${slot}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((data) => {
      // The place this viewer chose before, or the usual one for this site. No open shop there means no ad.
      const at = localStorage.getItem("andaaz:place") ?? SITE_AREA[site];
      if (data.paused || !data.areas.some((a) => a.id === at)) throw new Error("nothing to show");
      setSet(data); setArea(at);
    }).catch(() => { go({ ...START, step: "off" }); if (window.parent !== window) window.parent.postMessage({ type: "andaaz:end" }, location.origin); });
    return () => { interrupt(); player.current?.close(); player.current = null; };
  }, []);

  function interrupt() {
    clearTimeout(timer.current);
    const id = ++turn.current;
    stopMic.current?.(); stopMic.current = null;
    player.current?.stop();
    return id;
  }
  function choose(id) { setArea(id); setHere(null); setNote(""); localStorage.setItem("andaaz:place", id); }
  function locate() {
    setNote("locating");
    navigator.geolocation?.getCurrentPosition(({ coords }) => {
      const at = { lat: coords.latitude, lng: coords.longitude }, near = [...set.areas].sort((a, b) => straight(at, a) - straight(at, b))[0];
      if (straight(at, near) > FAR_M) return setNote("far");
      choose(near.id); setHere(at);
    }, () => setNote("denied"), { timeout: 8000 });
    if (!navigator.geolocation) setNote("denied");
  }
  // Null when a shop has not said where it stands: then no distance is claimed, and it comes after the ones that have.
  const away = (id) => { const at = set.shops.find((s) => s.id === id); return typeof at?.lat === "number" ? metres(here ?? set.areas.find((a) => a.id === area), at) : null; };
  // Shop ids from nearest to farthest. Shops about as near as each other are tied, and the server picks the one shown least.
  function order() {
    const groups = [];
    for (const s of set.shops.filter((s) => s.area === area).map(({ id }) => ({ id, m: away(id) })).sort((a, b) => (a.m ?? Infinity) - (b.m ?? Infinity) || 0)) {
      const last = groups.at(-1);
      if (last && (s.m === last.m || (s.m !== null && s.m - last.m < SAME_M))) last.ids.push(s.id); else groups.push({ m: s.m, ids: [s.id] });
    }
    return groups.map((g) => g.ids);
  }

  // Shows a step, then speaks its lines one after another. `reaction` is a live first line that may still be on its way.
  async function enter(next, { talking = talk, again = false, reaction = null, then = null } = {}) {
    const id = interrupt();
    setMic((was) => (was === "off" ? "off" : "idle"));
    setShown(0);
    const turned = next.shop && !again && (next.shop.id !== now.shop?.id || next.lang !== now.lang);
    // The general stall becomes this shopkeeper's: only rain, the owner looks up, then the sign changes letter by letter.
    if (turned && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      player.current?.place(talking ? "rain" : "none");
      for (const [turning, ms] of TURN) { go({ ...now, step: "turning", lines: [], thing: null, product: null, turning }); await pause(ms); if (id !== turn.current) return; }
      go({ ...next, step: "turning", lines: [], thing: null, product: null, turning: "flip" });
      await pause(FLIP_MS);
      if (id !== turn.current) return;
    }
    go(next);
    player.current?.place(!talking || next.step === "care" ? "none" : next.step === "closed" ? "closed" : next.mood ?? "opening");
    if (talking && next.thing && !again) player.current.thing(next.thing);
    if (reaction) {
      const live = await reaction;
      if (id !== turn.current) return;
      if (live) { next = { ...next, lines: [{ ...next.lines[0], text: live.text, src: `/api/say?t=${live.token}`, spare: next.lines[0] }, ...next.lines.slice(1)] }; go(next); }
    }
    const { lines } = next;
    if (!talking) {
      setShown(lines.length);
      return waitFor(next, id, talking, lines.reduce((sum, line) => sum + words(line.text).length, 0) * READ_MS_PER_WORD[next.lang]);
    }
    for (const [i, line] of lines.entries()) {
      await pause(again ? 0 : line.wait ?? 0);
      if (id !== turn.current) return;
      setShown(i + 1);
      const heard = line.src ? await player.current.play(line.src) : await pause(words(line.text).length * READ_MS_PER_WORD[next.lang]);
      if (id !== turn.current) return;
      if (!heard && line.spare) return enter({ ...next, lines: [line.spare, ...lines.slice(1)] }, { talking, again: true }); // the live voice failed: say the approved line
    }
    then?.();
    waitFor(next, id, talking, 0);
  }
  // Silence never means yes: it closes the stall kindly.
  function waitFor(at, id, talking, reading) {
    if (id !== turn.current) return;
    if (at.step === "question" || at.step === "suggest") timer.current = setTimeout(() => close(at, talking), reading + SILENCE_MS);
    if (at.step === "offer") timer.current = setTimeout(() => player.current?.place("none"), 8000);
  }
  const close = (at = now, talking = talk, line = at.shut ?? set.bye[at.lang]) => enter({ ...at, step: "closed", mood: null, product: null, thing: null, lines: [clip(line, at.shop ? 900 : 2200)] }, { talking });
  function missed(id, at = now) { if (id !== turn.current) return; setMic((was) => (was === "off" ? "off" : "idle")); waitFor(at, id, talk, talk ? 0 : SILENCE_MS); }

  async function ask(sent) {
    const body = new FormData();
    for (const [key, value] of Object.entries({ step: step === "suggest" || step === "offer" ? "answer" : "feeling", lang, area, site: where.site, order: JSON.stringify(order()), context: now.context ?? "", again: now.again ?? "", ...sent })) body.set(key, value);
    const answer = await fetch("/api/ask", { method: "POST", body, signal: AbortSignal.timeout(6000) });
    const line = lineReader(answer);
    return { ...(await line()), next: line };
  }
  // Every path a reply can take. Nothing is offered unless the reply was understood.
  async function understand(sent, id) {
    let got;
    try { got = await ask(sent); } catch { return missed(id); }
    if (id !== turn.current) return;
    if (!got.result) return missed(id);
    setTyped("");
    const at = { ...now, lang: got.lang ?? lang };
    if (got.result === "danger") return enter({ ...START, step: "care", lang: at.lang });
    if (got.result === "leave" || got.result === "no") return close(at);
    // Not understood, or nothing clearly fits: one more question, and after that a kind goodbye.
    if (got.result === "again") return enter({ ...at, step: "question", again: got.again, lines: [clip(got.line, 300)] });
    if (got.result === "none" || got.result === "last") return close(at, talk, got.line);
    if (got.result === "yes") return offer();
    if (got.result === "else") return another();
    enter({ ...at, step: "suggest", again: null, mood: got.mood, shop: got.shop, product: null, thing: got.thing ?? null, context: got.context, shut: got.shut, label: got.label ?? now.label, twice: sent.step === "else", lines: [got.react && clip(got.react, 400), clip(got.ask, 300)].filter(Boolean) },
      { reaction: got.mood !== "comfort" && got.react ? got.next().then((l) => l.live ?? null, () => null) : null });
  }
  async function offer() {
    const id = interrupt();
    setMic("thinking");
    try {
      const answer = await fetch("/api/offer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ context: now.context }), signal: AbortSignal.timeout(6000) });
      if (id !== turn.current) return;
      if (!answer.ok) return close(now, talk, { text: ui.gone, clip: null });
      const got = await answer.json(), m = away(now.shop.id);
      if (id !== turn.current) return;
      // The recorded distance is from the middle of the area, so it is only spoken when that is where we measured from.
      enter({ ...now, step: "offer", product: got.product, metres: m, why: got.why, lines: [clip(got.offer, 700), !here && m !== null && got.distance?.metres === m && clip(got.distance, 250), clip(got.close, 500)].filter(Boolean) });
    } catch { missed(id); }
  }
  function another() { const id = interrupt(); setMic("thinking"); return understand({ step: "else" }, id); }

  async function reply() {
    const id = interrupt();
    setShown(9);
    let audio;
    try { audio = await record((stop) => { if (id !== turn.current) return stop(); stopMic.current = stop; setMic("listening"); }); }
    catch { if (id === turn.current) { setMic("off"); waitFor(now, id, talk, SILENCE_MS); } return; }
    if (id !== turn.current) return;
    stopMic.current = null;
    setMic("thinking");
    understand({ audio }, id);
  }
  function send(event) {
    event.preventDefault();
    if (!typed.trim()) return;
    const id = interrupt();
    setMic("thinking");
    understand({ text: typed }, id);
  }
  function tap(key) { const id = interrupt(); setMic("thinking"); setShown(9); understand({ tap: key }, id); }

  function wakeSound() { (player.current ??= createPlayer(() => stage.current?.querySelector(".stall"))).wake(); }
  function begin(talking) {
    if (talking) wakeSound();
    setTalk(talking);
    for (const part of [".say", ".label"]) document.fonts?.load(`20px ${getComputedStyle(stage.current.querySelector(part)).fontFamily}`, "चाअఅ").catch(() => {});
    post("heard", { site: where.site, lang });
    enter({ ...now, step: "question", lines: [clip(set.opening[lang])] }, { talking });
  }
  function switchMode() {
    if (!talk) wakeSound();
    setTalk(!talk);
    enter(now, { talking: !talk, again: true });
  }
  function leave() {
    interrupt();
    player.current?.place("none");
    if (window.parent !== window) window.parent.postMessage({ type: "andaaz:end" }, location.origin);
    else go({ ...START, lang });
  }
  useFit(stage, [step, mood, lang, now.lines, set]);

  const back = SITE_BACK[where.site]?.[lang] ?? ui.back[where.site], busy = mic === "thinking";
  const style = step === "closed" ? "comfort" : mood ?? "";
  const lines = step === "turning" ? [] : now.lines;
  const talkButton = talk && mic !== "off" && (
    <button className="wide talk" data-mic={mic} disabled={busy} onClick={mic === "listening" ? () => stopMic.current?.() : reply}>
      {{ idle: step === "suggest" ? ui.answer : ui.talk, listening: ui.listening, thinking: ui.thinking }[mic]}
      {step === "question" && mic === "idle" && <small>English, <span lang="hi">हिन्दी</span> or <span lang="te">తెలుగు</span></small>}
    </button>
  );

  return (
    <main className="stage ask" ref={stage} lang={lang} data-lang={lang} data-step={step}>
      {step !== "care" && (
        <Stall scene={step === "closed" ? "closed" : mood ?? "opening"} lang={lang} turning={step === "turning" ? now.turning : ""}
          look={shop?.look ?? "tea"} keeper={shop?.keeper ?? "woman"} signText={shop ? shop.name[lang] : SIGN[lang]} thing={now.thing}
          product={product && { icon: product.icon, name: product.name[lang], price: product.price, lines: [product.detail[lang], shop.name[lang], now.metres !== null && ui.away(now.metres)].filter(Boolean) }} brand={shop?.brand} />
      )}
      <div className="words" aria-live="polite">
        <p className="label">{["closed", "care", "off"].includes(step) ? ui.label.ended : talk || step === "start" ? ui.label.voice : ui.label.silent}</p>
        {step === "start" && <h1 className="say">{ui.invite}</h1>}
        {lines.map(({ text }, i) => (
          <div key={`${step}${product?.id ?? ""}${i}${i < shown}${text}`} aria-hidden={i >= shown} className={`${i ? "more" : step === "closed" && !talk ? "late" : ""} ${i < shown ? "" : "unsaid"}`}>
            <Say text={text} style={style} as={i ? "p" : "h1"} start={i && !talk ? words(lines[0].text).length : 0} />
          </div>
        ))}
        {step === "closed" && <div className="after"><button onClick={leave}>{back}</button></div>}
        {step === "care" && (
          <div className="care">
            <h1 className="say">{ui.care[0]}</h1><p>{ui.care[1]}</p>
            <a href="tel:14416">{ui.care[2]}</a><a href="tel:112">{ui.care[3]}</a>
            <a href="https://findahelpline.com" target="_blank" rel="noreferrer">{ui.care[4]}</a>
            <button onClick={leave}>{back}</button>
          </div>
        )}
        {step === "off" && <button onClick={leave}>{back}</button>}
      </div>
      {["question", "suggest", "offer"].includes(step) && <button className="switch" onClick={switchMode}>{talk ? ui.silent : ui.hear}</button>}

      {step === "start" && set && (
        <div className="answers" key="start">
          {more && (
            <div className="choices" id="choices">
              <div className="tongues" role="group" aria-label={ui.language}>{LANGS.map((l) => <button key={l} lang={l} aria-pressed={l === lang} onClick={() => go({ ...now, lang: l })}>{NAMES[l]}</button>)}</div>
              <div className="place">
                <select aria-label={ui.area} value={area} onChange={(e) => choose(e.target.value)}>{set.areas.map((a) => <option key={a.id} value={a.id}>{a.name[lang]}</option>)}</select>
                <button className="soft" onClick={locate} disabled={note === "locating"}>{note === "locating" ? ui.locating : ui.locate}</button>
              </div>
            </div>
          )}
          <button className="wide talk" onClick={() => begin(true)}>{ui.start}</button>
          <div className="small">
            <div className="links"><button aria-expanded={more} aria-controls="choices" onClick={() => setMore(!more)}>{set.areas.find((a) => a.id === area).name[lang].split(",")[0]}, <u>{ui.change}</u></button>
            <button onClick={() => begin(false)}><u>{ui.quiet}</u></button></div>
            <p role="status">{note === "far" || note === "denied" ? ui[note] : ui.promise}</p>
          </div>
        </div>
      )}
      {step === "question" && (
        <div className="answers" key="question">
          {talkButton}
          <form className="type" onSubmit={send}>
            <input value={typed} maxLength={200} aria-label={ui.type} placeholder={ui.type} autoComplete="off" onFocus={() => clearTimeout(timer.current)} onChange={(e) => { clearTimeout(timer.current); setTyped(e.target.value); }} />
            <button disabled={busy}>{busy && !talk ? ui.thinking : ui.send}</button>
          </form>
          {Object.entries(TAPS).map(([key, line]) => <button key={key} disabled={busy} onClick={() => tap(key)}>{line[lang]}</button>)}
          <button className="wide soft" onClick={() => close()}>{L.leave}</button>
        </div>
      )}
      {step === "suggest" && (
        <div className="answers" key="suggest">
          {now.label && <p className="why">{ui.ingredients}</p>}
          {talkButton}
          <button disabled={busy} onClick={offer}>{ui.yes}</button>
          <button className="soft" onClick={() => close()}>{ui.no}</button>
          {mood !== "comfort" && !now.twice && <button className="wide soft" disabled={busy} onClick={another}>{ui.else}</button>}
        </div>
      )}
      {step === "offer" && (
        <div className="answers" key="offer">
          {now.label && <p className="why">{ui.ingredients}</p>}
          <a className="open" target="_blank" rel="noreferrer" href={`/market?product=${product.id}&shop=${shop.id}&lang=${lang}${now.metres === null ? "" : `&m=${now.metres}`}`} onClick={() => post("opened", { context: now.context })}>{ui.open}</a>
          <details className="why"><summary>{ui.why}</summary>{now.why} {now.metres !== null && ui.nearest} {ui.same}</details>
          {mood !== "comfort" && !now.twice && <button className="soft" disabled={busy} onClick={another}>{ui.else}</button>}
          <button className="soft" onClick={leave}>{back}</button>
        </div>
      )}
    </main>
  );
}
