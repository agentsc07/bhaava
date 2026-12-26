"use client";
import { useEffect, useState } from "react";
import campaign from "../campaign.json";
import Stall from "../scene/Stall";
import { useScene } from "../scene/useScene";
import "../scene/scene.css";

const SILENCE_MS = 8000; // time for the lettering to finish, then 5 seconds of silence

function Say({ text, style, start = 0, as: Tag = "h1" }) {
  return (
    <Tag className={`say ${style}`} key={text}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{text.split(" ").map((word, i) => <span key={i} className="word" style={{ "--i": i + start }}>{word + " "}</span>)}</span>
    </Tag>
  );
}

export default function Ad() {
  // step: opening -> asking -> offer, or closed
  const [{ step, mood }, go] = useScene({ step: "opening", mood: null });
  const lines = campaign.moods[mood];
  const [back, setBack] = useState("music"); // the app says what was playing
  const [ready, setReady] = useState(false); // no buttons until taps will be heard
  useEffect(() => {
    setReady(true);
    const what = new URLSearchParams(location.search).get("back");
    if (["music", "story", "video"].includes(what)) setBack(what);
  }, []);

  useEffect(() => {
    if (step !== "asking") return;
    const silence = setTimeout(() => go({ step: "closed", mood }), SILENCE_MS);
    return () => clearTimeout(silence);
  }, [step, mood]);

  function leave() {
    if (window.parent !== window) window.parent.postMessage({ type: "andaaz:end" }, location.origin);
    else go({ step: "opening", mood: null });
  }

  return (
    <main className="stage">
      <Stall scene={step === "opening" ? "opening" : step === "closed" ? "closed" : mood} offer={step === "offer"} />
      <div className="words" aria-live="polite">
        <p className="label">{step === "closed" ? "AI-made ad, ended" : "Ad, made with AI"}</p>
        {step === "opening" && <Say text={campaign.opening} style="" />}
        {step === "asking" && <><Say text={lines.opening} style={mood} /><div className="more"><Say as="p" text={lines.ask} style={mood} start={lines.opening.split(" ").length} /></div></>}
        {step === "offer" && <Say text={campaign.offer} style={mood} />}
        {step === "closed" && <><Say text={campaign.closing} style="comfort" /><div className="after"><p>{campaign.ended}</p><button onClick={leave}>Back to your {back}</button></div></>}
      </div>
      {ready && step === "opening" && (
        <div className="answers" key="opening">
          {Object.entries(campaign.moods).map(([key, { tap }]) => <button key={key} onClick={() => go({ step: "asking", mood: key })}>{tap}</button>)}
          <button className="wide soft" onClick={() => go({ step: "closed", mood: null })}>{campaign.leave}</button>
        </div>
      )}
      {step === "asking" && (
        <div className="answers" key="asking">
          <button onClick={() => go({ step: "offer", mood })}>Yes, tell me</button>
          <button className="soft" onClick={() => go({ step: "closed", mood })}>No, leave me be</button>
        </div>
      )}
      {step === "offer" && (
        <div className="answers" key="offer">
          <p className="why"><b>Why this ad?</b> {lines.why} Price unchanged.</p>
          <button className="wide" onClick={leave}>Back to your {back}</button>
        </div>
      )}
    </main>
  );
}
