"use client";
import { useEffect, useRef, useState } from "react";
import campaign from "../campaign.json";
import Stall from "../scene/Stall";
import { useScene } from "../scene/useScene";
import { createPlayer, record } from "./sound";
import "../scene/scene.css";

const SILENCE_MS = 5000;
const READ_MS_PER_WORD = 330;
const START = { step: "mode", mood: null };
const RAINY = ["gentle", "comfort"];
const any = (list) => Math.floor(Math.random() * list.length);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Code only selects. Every line comes from the approved library in campaign.json.
function linesFor({ step, mood, pick }) {
  if (step === "question") return [{ text: campaign.question, clip: "question" }];
  if (step === "closed") return [{ text: campaign.goodbye, clip: "goodbye", wait: 3000 }];
  const m = campaign.moods[mood];
  if (step === "asking") return [
    { text: m.openings[pick.opening], clip: `${mood}-opening-${pick.opening + 1}`, wait: 500 },
    { text: m.asks[pick.ask], clip: `${mood}-ask-${pick.ask + 1}`, wait: 350 },
  ];
  if (step === "offer") return [
    { text: campaign.offer, clip: `${mood}-offer`, wait: 500 },
    { text: m.closings[pick.closing], clip: `${mood}-closing-${pick.closing + 1}`, wait: 600 },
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
  const stage = useRef(null), player = useRef(null), turn = useRef(0), timer = useRef(null), stopMic = useRef(null);
  const { step, mood } = now;

  useEffect(() => {
    setReady(true);
    const what = new URLSearchParams(location.search).get("back");
    if (["music", "story", "video"].includes(what)) setBack(what);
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
  async function enter(next, talking = talk, again = false) {
    const id = interrupt();
    setMic((was) => (was === "off" ? "off" : "idle"));
    go(next);
    player.current?.rain(talking && (RAINY.includes(next.mood) && next.step !== "mode" || next.step === "closed"));
    const lines = linesFor(next);
    if (!talking) {
      setShown(lines.length);
      return waitFor(next, id, talking, lines.reduce((sum, line) => sum + words(line.text).length, 0) * READ_MS_PER_WORD);
    }
    setShown(0);
    for (const [i, line] of lines.entries()) {
      await pause(again ? 0 : line.wait ?? 0);
      if (id !== turn.current) return;
      setShown(i + 1);
      await player.current.play(line.clip);
      if (id !== turn.current) return;
    }
    waitFor(next, id, talking, 0);
  }
  // Silence never means yes. No reply to the first question gets the plain style, which still asks.
  function waitFor(at, id, talking, reading) {
    const next = at.step === "question" ? { ...at, step: "asking", mood: "straight", unsaid: true } : at.step === "asking" ? { ...at, step: "closed" } : null;
    if (next && id === turn.current) timer.current = setTimeout(() => enter(next, talking), reading + SILENCE_MS);
  }
  function choose(result) {
    if (result === "danger") enter({ step: "care", mood: null });
    else if (result === "leave" || result === "no") enter({ ...now, step: "closed" });
    else if (result === "yes") enter({ ...now, step: "offer" });
    else enter({ ...now, step: "asking", mood: result, unsaid: false });
  }
  function begin(talking) {
    if (talking) wakeSound();
    setTalk(talking);
    const pick = { opening: Math.floor(Math.random() * 3), ask: any(campaign.moods.gentle.asks), closing: any(campaign.moods.gentle.closings) };
    if (talking) fetch("/api/reply").catch(() => {});
    if (talking) for (const key of Object.keys(campaign.moods)) fetch(`/clips/${key}-opening-${pick.opening + 1}.mp3`).catch(() => {});
    enter({ step: "question", mood: null, pick }, talking);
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
    const giveUp = (state) => { if (id === turn.current) { setMic(state); waitFor(now, id, talk, 0); } };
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
    const body = new FormData();
    body.set("audio", audio);
    body.set("step", step === "asking" ? "permission" : "feeling");
    try {
      const { result } = await (await fetch("/api/reply", { method: "POST", body, signal: AbortSignal.timeout(4000) })).json();
      if (id !== turn.current) return;
      if (result) choose(result); else giveUp("idle");
    } catch { giveUp("idle"); }
  }
  function leave() {
    interrupt();
    player.current?.rain(false);
    if (window.parent !== window) window.parent.postMessage({ type: "andaaz:end" }, location.origin);
    else go(START);
  }

  const lines = linesFor(now).slice(0, shown);
  const style = step === "closed" ? "comfort" : mood ?? "";
  const scene = step === "closed" ? "closed" : mood ?? "opening";
  const talkButton = talk && mic !== "off" && (
    <button className="wide talk" data-mic={mic} disabled={mic === "thinking"} onClick={mic === "listening" ? () => stopMic.current?.() : reply}>
      {{ idle: step === "asking" ? "Say yes or no" : "Tap to talk", listening: "Listening. Tap when you’re done", thinking: "One moment" }[mic]}
    </button>
  );

  return (
    <main className="stage" ref={stage}>
      {step !== "care" && <Stall scene={scene} offer={step === "offer"} />}
      <div className="words" aria-live="polite">
        <p className="label">{step === "closed" || step === "care" ? "Ad ended" : talk ? "Ad, AI voice" : "Ad, made with AI"}</p>
        {step === "mode" && <h1 className="say">{campaign.invite}</h1>}
        {lines.map(({ text }, i) => (
          <div key={step + mood + i} className={i ? "more" : step === "closed" && !talk ? "late" : ""}>
            <Say text={text} style={style} as={i ? "p" : "h1"} start={i && !talk ? words(lines[0].text).length : 0} />
          </div>
        ))}
        {step === "closed" && <div className="after"><p>{campaign.ended}</p><button onClick={leave}>Back to your {back}</button></div>}
        {step === "care" && (
          <div className="care">
            <h1 className="say">You matter more than any ad.</h1>
            <p>If you’re in danger or thinking of hurting yourself, please talk to someone now. These numbers are for India.</p>
            <a href="tel:14416">Call Tele-MANAS, 14416</a>
            <a href="tel:112">Emergency, 112</a>
            <a href="https://findahelpline.com" target="_blank" rel="noreferrer">Find help in another country</a>
            <button onClick={leave}>Back to your {back}</button>
          </div>
        )}
      </div>
      {["question", "asking", "offer"].includes(step) && <button className="switch" onClick={switchMode}>{talk ? "Go silent" : "Hear it"}</button>}

      {ready && step === "mode" && (
        <div className="answers" key="mode">
          <button className="wide" onClick={() => begin(true)}>Talk to it</button>
          <button className="wide soft" onClick={() => begin(false)}>Keep it silent</button>
        </div>
      )}
      {step === "question" && (
        <div className="answers" key="question">
          {talkButton}
          {Object.entries(campaign.moods).map(([key, { tap }]) => <button key={key} onClick={() => choose(key)}>{tap}</button>)}
          <button className="wide soft" onClick={() => choose("leave")}>{campaign.leave}</button>
        </div>
      )}
      {step === "asking" && (
        <div className="answers" key="asking">
          {talkButton}
          <button onClick={() => choose("yes")}>Yes, tell me</button>
          <button className="soft" onClick={() => choose("no")}>No, leave me be</button>
        </div>
      )}
      {step === "offer" && (
        <div className="answers" key="offer">
          <p className="why"><b>Why this ad?</b> {now.unsaid ? "You didn’t say, so we kept it plain." : campaign.moods[mood].why} Price unchanged.{talk && " AI voice."}</p>
          <button className="wide" onClick={leave}>Back to your {back}</button>
        </div>
      )}
    </main>
  );
}
