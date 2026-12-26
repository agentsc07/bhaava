"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import campaign from "../campaign.json";
import Stall from "../scene/Stall";
import { useScene } from "../scene/useScene";
import { cleanName } from "./name";
import { createPlayer, record } from "./sound";
import "../scene/scene.css";

const SILENCE_MS = 5000;
const READ_MS_PER_WORD = { en: 330, hi: 330, te: 480 }; // Telugu says more in each word
const START = { step: "mode", mood: null, lang: "en" };
const RAIN_MS = 500, LOOK_MS = 450, FLIP_MS = 950; // the switch to a new language
const any = (list) => Math.floor(Math.random() * list.length);
const NOBODY = { name: "", city: "", life: "" };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Every word about the brand is selected from the approved library in campaign.json, never written.
// Only the first reaction can be live, and it is checked on the server before it gets here.
function linesFor({ step, mood, pick, life, topic, live, lang }) {
  const L = campaign.languages[lang], clip = (name) => `/clips/${lang}/${name}.mp3`;
  const one = (kind) => { const list = L.moods[mood][`${kind}s`], n = pick[kind] % list.length; return { text: list[n], clip: clip(`${mood}-${kind}-${n + 1}`) }; };
  if (step === "question") return [L.lives[life] ? { text: L.lives[life].question, clip: clip(`question-${life}`) } : { text: L.question, clip: clip("question") }];
  if (step === "closed") return [{ text: L.goodbye, clip: clip("goodbye"), wait: 3000 }];
  if (step === "asking") {
    const sorrow = mood === "comfort" && L.comforts[topic];
    const opening = sorrow ? { text: sorrow.opening, clip: clip(`comfort-about-${topic}`) } : { ...one("opening"), ...(mood !== "comfort" && live && { text: live.text, token: live.token }) };
    return [{ ...opening, wait: 500 }, { ...one("ask"), wait: 350 }];
  }
  // Lead-in, then the locked offer, then a closing. The offer is the same clip whoever is listening.
  const who = mood !== "comfort" && L.leads[life] ? life : "none";
  if (step === "offer") return [
    { text: L.leads[who], clip: clip(`${mood}-lead-${who}`), wait: 500 },
    { text: L.offer, clip: clip(`${mood}-offer`), wait: 250 },
    { ...one("closing"), wait: 600 },
  ];
  return [];
}
const words = (text) => text.split(" ");

function Say({ text, style, start, as: Tag }) {
  return (
    <Tag className={`say ${style}`}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{words(text).map((word, i) => <span key={i} className="word" style={{ "--i": i + start }}>{word + " "}</span>)}</span>
    </Tag>
  );
}

export default function Ad() {
  const [now, go] = useScene(START);
  const [talk, setTalk] = useState(false);
  const [mic, setMic] = useState("idle"); // idle, listening, thinking, off
  const [shown, setShown] = useState(1);
  const [back, setBack] = useState("music"); // the app says what was playing
  const [ready, setReady] = useState(false); // no buttons until taps will be heard
  const [me, setMe] = useState(NOBODY); // only what the viewer chose to share; the city and life go to our server and Sarvam to help write one line
  const [typed, setTyped] = useState("");
  const stage = useRef(null), player = useRef(null), turn = useRef(0), timer = useRef(null), stopMic = useRef(null), sign = useRef("en");
  const { step, mood, lang } = now, L = campaign.languages[lang], ui = L.ui;

  useEffect(() => {
    setReady(true);
    const what = new URLSearchParams(location.search).get("back");
    if (["music", "story", "video"].includes(what)) setBack(what);
    try { setMe({ ...NOBODY, ...JSON.parse(sessionStorage.getItem("andaaz:me") ?? "{}") }); } catch {}
    return () => { interrupt(); player.current?.close(); player.current = null; };
  }, []);

  // Every new step cancels the one before it, so a late reply can never interrupt the ad.
  function interrupt() {
    clearTimeout(timer.current);
    const id = ++turn.current;
    stopMic.current?.(); stopMic.current = null;
    player.current?.stop();
    return id;
  }
  const share = (change) => setMe((was) => { const now = { ...was, ...change }; sessionStorage.setItem("andaaz:me", JSON.stringify(now)); return now; });
  // The first reply in Hindi or Telugu turns the whole stall: only rain, the owner looks up, then the sign changes letter by letter.
  async function turnSign(next, id, talking) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return true; // one cross-fade instead
    if (talking) for (const { clip } of linesFor(next)) fetch(clip).catch(() => {});
    player.current?.place(talking ? "rain" : "none");
    for (const [change, ms] of [[{ turning: "rain" }, RAIN_MS], [{ turning: "look" }, LOOK_MS], [{ turning: "flip", lang: next.lang }, FLIP_MS]]) {
      go({ ...now, step: "turning", topic: null, ...change });
      await pause(ms);
      if (id !== turn.current) return false;
    }
    return true;
  }
  // `reaction` is a live line that may still be on its way; the stall changes without waiting for it.
  async function enter(next, talking = talk, again = false, reaction = null) {
    const id = interrupt();
    setMic((was) => (was === "off" ? "off" : "idle"));
    setShown(0);
    const switched = next.lang !== sign.current;
    sign.current = next.lang;
    if (switched && ["asking", "offer"].includes(next.step) && !(await turnSign(next, id, talking))) return;
    go(next);
    player.current?.place(!talking || ["mode", "care"].includes(next.step) ? "none" : next.step === "closed" ? "closed" : next.mood ?? "opening");
    if (reaction) {
      setShown(0);
      const live = await reaction;
      if (id !== turn.current) return;
      if (live) { next = { ...next, live }; go(next); }
    }
    const lines = linesFor(next);
    if (!talking) {
      setShown(lines.length);
      return waitFor(next, id, talking, lines.reduce((sum, line) => sum + words(line.text).length, 0) * READ_MS_PER_WORD[next.lang]);
    }
    setShown(0);
    for (const [i, line] of lines.entries()) {
      await pause(again ? 0 : line.wait ?? 0);
      if (id !== turn.current) return;
      setShown(i + 1);
      const heard = await player.current.play(line.token ? `/api/say?t=${line.token}` : line.clip);
      if (id !== turn.current) return;
      if (!heard && line.token) { // the live voice failed: say the approved opening instead
        const { live, ...plain } = next;
        return enter(plain, talking, true);
      }
      if (id !== turn.current) return;
    }
    waitFor(next, id, talking, 0);
  }
  // Silence never means yes. Complete silence gets the plain style, which still asks permission.
  // A reply we could not understand may have been about something serious, so silence after one closes the stall.
  function waitFor(at, id, talking, reading) {
    const next = at.step === "question" ? (at.tried ? { ...at, step: "closed" } : { ...at, step: "asking", mood: "straight", unsaid: true }) : at.step === "asking" ? { ...at, step: "closed" } : null;
    if (at.step === "offer") timer.current = setTimeout(() => player.current?.place("none"), 8000); // the street fades once the ad is over
    if (next && id === turn.current) timer.current = setTimeout(() => enter(next, talking), reading + SILENCE_MS);
  }
  function missed(id) {
    const at = { ...now, tried: true };
    go(at);
    waitFor(at, id, talk, talk ? 0 : SILENCE_MS);
  }
  // `spoken` is the language of the reply. A tap keeps the language on screen.
  function choose(result, { topic = null, reaction = null, spoken = lang } = {}) {
    const at = { ...now, lang: spoken };
    if (result === "danger") enter({ step: "care", mood: null, lang: spoken });
    else if (result === "leave" || result === "no") enter({ ...at, step: "closed" });
    else if (result === "yes") enter({ ...at, step: "offer" });
    else enter({ ...at, step: "asking", mood: result, topic, unsaid: false }, talk, false, reaction);
  }
  function begin(talking) {
    if (talking) wakeSound();
    setTalk(talking);
    const pick = { opening: Math.floor(Math.random() * 3), ask: any(L.moods.gentle.asks), closing: any(L.moods.gentle.closings) };
    // The other scripts are ready before they are needed, so the sign never turns to a plain font.
    for (const part of [".say", ".label"]) document.fonts?.load(`20px ${getComputedStyle(stage.current.querySelector(part)).fontFamily}`, "चాअఅ").catch(() => {});
    if (talking) fetch("/api/reply").catch(() => {});
    if (talking) for (const key of Object.keys(L.moods)) fetch(`/clips/en/${key}-opening-${pick.opening + 1}.mp3`).catch(() => {});
    enter({ step: "question", mood: null, pick, life: me.life, lang: "en" }, talking);
  }
  function wakeSound() { (player.current ??= createPlayer(() => stage.current?.querySelector(".stall"))).wake(); }
  function switchMode() {
    if (!talk) wakeSound();
    setTalk(!talk);
    enter(now, !talk, true);
  }

  async function reply() {
    const id = interrupt();
    setShown(9);
    const giveUp = (state) => { if (id === turn.current) { setMic(state); missed(id); } };
    let audio;
    try {
      audio = await record((stop) => {
        if (id !== turn.current) return stop();
        stopMic.current = stop;
        setMic("listening");
      });
    } catch { return giveUp("off"); } // no microphone: the lines to tap are already there
    if (id !== turn.current) return;
    stopMic.current = null;
    setMic("thinking");
    if (!(await understand({ audio }, id))) giveUp("idle");
  }
  // The server answers twice: the mood first, then the live reaction.
  async function understand(said, id) {
    const body = new FormData();
    for (const [key, value] of Object.entries({ ...said, step: step === "asking" ? "permission" : "feeling", city: me.city, life: me.life, lang })) body.set(key, value);
    try {
      const answer = await fetch("/api/reply", { method: "POST", body, signal: AbortSignal.timeout(5000) });
      const reader = answer.body.pipeThrough(new TextDecoderStream()).getReader();
      let text = "";
      const line = async () => {
        while (!text.includes("\n")) { const { value, done } = await reader.read(); if (done) return {}; text += value; }
        const end = text.indexOf("\n"), first = text.slice(0, end);
        text = text.slice(end + 1);
        return JSON.parse(first);
      };
      const { result, topic, lang: spoken } = await line();
      if (id !== turn.current) return true;
      if (result) choose(result, { topic, spoken, reaction: L.moods[result] && result !== "comfort" && line().then((next) => next.live ?? null, () => null) });
      return Boolean(result);
    } catch { return id !== turn.current; }
  }
  async function send(event) {
    event.preventDefault();
    if (!typed.trim()) return;
    const id = interrupt(), text = typed;
    setMic("thinking");
    const ok = await understand({ text }, id);
    if (id === turn.current) setMic("idle");
    if (ok) setTyped(""); else if (id === turn.current) missed(id);
  }
  function leave() {
    interrupt();
    player.current?.place("none");
    if (window.parent !== window) window.parent.postMessage({ type: "andaaz:end" }, location.origin);
    else { sign.current = "en"; go(START); }
  }

  // Every line takes its space from the start, so nothing jumps and the lettering can be sized to clear the signboard.
  useLayoutEffect(() => {
    const words = stage.current?.querySelector(".words");
    function fit() {
      const below = stage.current?.querySelector(innerWidth >= innerHeight ? ".answers" : ".sign");
      const limit = below ? below.getBoundingClientRect().top - 8 : innerHeight;
      let size = 1;
      do words.style.setProperty("--fit", size.toFixed(2)); while (words.getBoundingClientRect().bottom > limit && (size -= 0.04) > 0.55);
    }
    fit();
    document.fonts?.ready.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [step, mood, lang, now.live, now.topic]);

  const lines = linesFor(now);
  const style = step === "closed" ? "comfort" : mood ?? "";
  const scene = step === "closed" ? "closed" : mood ?? "opening";
  const reasons = step === "offer" ? [
    now.unsaid ? ui.unsaid : now.topic ? (mood === "comfort" ? L.comforts : L.topics)[now.topic].why : L.moods[mood].why,
    now.live && ui.live, ui.unchanged, talk && ui.ai].filter(Boolean) : [];
  const talkButton = talk && mic !== "off" && (
    <button className="wide talk" data-mic={mic} disabled={mic === "thinking"} onClick={mic === "listening" ? () => stopMic.current?.() : reply}>
      {{ idle: step === "asking" ? ui.answer : ui.talk, listening: ui.listening, thinking: ui.thinking }[mic]}
      {step === "question" && mic === "idle" && <small>English, <span lang="hi">हिन्दी</span> or <span lang="te">తెలుగు</span></small>}
    </button>
  );

  return (
    <main className="stage" ref={stage} lang={lang} data-lang={lang}>
      {step !== "care" && <Stall name={cleanName(me.name).trim()} cup={mood !== "comfort" && L.topics[now.topic]?.cup} scene={scene} offer={step === "offer"} lang={lang} turning={step === "turning" ? now.turning : ""} />}
      <div className="words" aria-live="polite">
        <p className="label">{step === "closed" || step === "care" ? ui.label.ended : talk ? ui.label.voice : ui.label.silent}</p>
        {step === "mode" && <h1 className="say">{L.invite}</h1>}
        {lines.map(({ text }, i) => (
          <div key={`${step}${mood}${i}${i < shown}`} aria-hidden={i >= shown} className={`${i ? "more" : step === "closed" && !talk ? "late" : ""} ${i < shown ? "" : "unsaid"}`}>
            <Say text={text} style={style} as={i ? "p" : "h1"} start={i && !talk ? words(lines[0].text).length : 0} />
          </div>
        ))}
        {step === "closed" && <div className="after"><p>{L.ended}</p><button onClick={leave}>{ui.back[back]}</button></div>}
        {step === "care" && (
          <div className="care">
            <h1 className="say">{ui.care[0]}</h1>
            <p>{ui.care[1]}</p>
            <a href="tel:14416">{ui.care[2]}</a>
            <a href="tel:112">{ui.care[3]}</a>
            <a href="https://findahelpline.com" target="_blank" rel="noreferrer">{ui.care[4]}</a>
            <button onClick={leave}>{ui.back[back]}</button>
          </div>
        )}
      </div>
      {["question", "asking", "offer"].includes(step) && <button className="switch" onClick={switchMode}>{talk ? ui.silent : ui.hear}</button>}

      {ready && step === "mode" && (
        <div className="answers" key="mode">
          <details className="mine">
            <summary>{me.name || me.life || me.city ? `Made for ${me.name || "you"}. Change` : "Make it yours (optional)"}</summary>
            <label>Name for your cup<input value={me.name} maxLength={16} autoComplete="off" onChange={(e) => share({ name: cleanName(e.target.value) })} /></label>
            <label>City<input value={me.city} maxLength={24} autoComplete="off" onChange={(e) => share({ city: e.target.value })} /></label>
            <div role="group" aria-label="Your day">
              {Object.entries(L.lives).map(([key, { label }]) => <button key={key} type="button" aria-pressed={me.life === key} onClick={() => share({ life: me.life === key ? "" : key })}>{label}</button>)}
            </div>
            <p>Your city and what you do help write one line. The brand never sees them.</p>
          </details>
          <button className="wide" onClick={() => begin(true)}>Talk to it</button>
          <button className="wide soft" onClick={() => begin(false)}>Keep it silent</button>
        </div>
      )}
      {step === "question" && (
        <div className="answers" key="question">
          {talkButton}
          {!talk && (
            <form className="type" onSubmit={send}>
              <input value={typed} maxLength={160} aria-label={ui.type} placeholder={`${ui.type}, हिन्दी or తెలుగు too`} autoComplete="off" onFocus={() => clearTimeout(timer.current)} onChange={(e) => { clearTimeout(timer.current); setTyped(e.target.value); }} />
              <button disabled={mic === "thinking"}>{mic === "thinking" ? ui.thinking : ui.send}</button>
            </form>
          )}
          {Object.entries(L.moods).map(([key, { tap }]) => <button key={key} onClick={() => choose(key)}>{tap}</button>)}
          <button className="wide soft" onClick={() => choose("leave")}>{L.leave}</button>
        </div>
      )}
      {step === "asking" && (
        <div className="answers" key="asking">
          {talkButton}
          <button onClick={() => choose("yes")}>{ui.yes}</button>
          <button className="soft" onClick={() => choose("no")}>{ui.no}</button>
        </div>
      )}
      {step === "offer" && (
        <div className="answers" key="offer">
          <p className="why"><b>{ui.why}</b> {reasons.join(" ")}</p>
          <button className="wide" onClick={leave}>{ui.back[back]}</button>
        </div>
      )}
    </main>
  );
}
