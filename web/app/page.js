"use client";
import { useEffect, useRef, useState } from "react";

const MOODS = {
  happy: { label: "Happy", how: "We shared the good mood." },
  normal: { label: "Normal", how: "We gave you just the facts." },
  sad: { label: "A bit low", how: "We spoke gently and didn’t push." },
  emotional: { label: "Missing home", how: "We spoke warmly." },
  no_ad: { label: "Terrible day", how: "So we sold nothing." },
};
const REPLY_MS = 4000;
const IDLE_MS = 5000;

export default function AdBreak() {
  const [stage, setStage] = useState("ready"); // ready, asking, waiting, listening, thinking, playing, done, off
  const [mood, setMood] = useState(null);
  const [why, setWhy] = useState("");
  const [note, setNote] = useState("");
  const audio = useRef(null), recorder = useRef(null), timer = useRef(null), turn = useRef(0);

  // Every new action cancels the one before it, so a late reply can never interrupt an ad.
  function begin() {
    clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    recorder.current = null;
    audio.current?.pause();
    return ++turn.current;
  }
  useEffect(() => {
    if (sessionStorage.getItem("ads") === "off") setStage("off");
    return () => { begin(); };
  }, []);

  function sound(name, id, onEnd) {
    const player = (audio.current ??= new Audio());
    player.src = `/clips/${name}.mp3`;
    player.onended = () => id === turn.current && onEnd();
    player.play().catch(() => { if (id === turn.current) { setNote("The sound could not play. Tap a mood to try again."); setStage("waiting"); } });
  }
  function ask() {
    const id = begin();
    setNote(""); setStage("asking");
    sound("question", id, () => {
      setStage("waiting");
      timer.current = setTimeout(() => play("normal", "You didn’t reply, so we played the plain version."), IDLE_MS);
    });
  }
  function play(next, reason) {
    const id = begin();
    setNote(""); setMood(next); setWhy(reason); setStage("playing");
    sound(next, id, () => setStage("done"));
  }
  const pick = (next) => play(next, `You chose “${MOODS[next].label}”. ${MOODS[next].how}`);

  function fallBack(id, text) {
    if (id !== turn.current) return;
    setNote(text); setStage("waiting");
  }
  async function reply() {
    const id = begin();
    setNote("");
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return fallBack(id, "No microphone. Tap how you feel instead."); }
    const close = () => stream.getTracks().forEach((track) => track.stop());
    if (id !== turn.current) return close();
    const chunks = [], mic = new MediaRecorder(stream);
    recorder.current = mic;
    mic.ondataavailable = (event) => chunks.push(event.data);
    mic.onstop = async () => {
      close();
      if (id !== turn.current) return;
      setStage("thinking");
      const body = new FormData();
      body.set("audio", new Blob(chunks, { type: mic.mimeType }));
      try {
        const answer = await (await fetch("/api/reply", { method: "POST", body, signal: AbortSignal.timeout(4000) })).json();
        if (id !== turn.current) return;
        if (answer.mood) play(answer.mood, `You said “${answer.heard.replace(/[.।]+$/, "")}”. ${MOODS[answer.mood].how}`);
        else fallBack(id, "We didn’t quite catch that. Tap how you feel instead.");
      } catch { fallBack(id, "We didn’t quite catch that. Tap how you feel instead."); }
    };
    mic.start();
    setStage("listening");
    timer.current = setTimeout(() => mic.state === "recording" && mic.stop(), REPLY_MS);
  }
  function finishReply() { clearTimeout(timer.current); recorder.current?.stop(); }
  function adsOff() { begin(); sessionStorage.setItem("ads", "off"); setStage("off"); }

  if (stage === "off") return <main><h1>Ads are off for this session.</h1><p>Back to your music.</p></main>;
  if (stage === "ready") return (
    <main>
      <p className="tag">Ad break · AI voice</p>
      <h1>Ads guess who you are. Ours asks how you are.</h1>
      <button className="main" onClick={ask}>Start the ad break</button>
    </main>
  );
  const noAd = mood === "no_ad";
  const heading = { asking: "How’s your day going?", waiting: "How’s your day going?", listening: "Listening…", thinking: "One moment…",
    playing: noAd ? "No ad today." : "Chai Adda", done: noAd ? "No ad today." : "Chai Adda" }[stage];
  const over = stage === "playing" || stage === "done";
  return (
    <main>
      <p className="tag">{noAd && over ? "AI voice" : "Ad · Chai Adda · AI voice"}</p>
      <h1 aria-live="polite">{heading}</h1>
      {over && !noAd && <p className="offer">Masala chai and bun maska, <b>₹79</b>, till 9 pm today</p>}
      {note && <p role="status">{note}</p>}
      {(stage === "asking" || stage === "waiting") && <button className="main" onClick={reply}>Reply</button>}
      {stage === "listening" && <button className="main live" onClick={finishReply}>Done talking</button>}
      {over && (
        <section>
          <h2>{noAd ? "Why no ad?" : "Why this ad?"}</h2>
          <p>{why} {!noAd && "Price unchanged. "}AI voice.</p>
        </section>
      )}
      <p className="hint">{over ? "Change the mood" : "Or tap how you feel"}</p>
      <div className="moods">
        {Object.entries(MOODS).map(([key, { label }]) => (
          <button key={key} aria-pressed={over && mood === key} onClick={() => pick(key)}>{label}</button>
        ))}
      </div>
      {over && (
        <div className="moods quiet">
          <button onClick={() => play("normal", "You asked for the plain version.")}>Play the plain version</button>
          <button onClick={adsOff}>Turn ads off</button>
        </div>
      )}
      {stage === "done" && <button className="main" onClick={ask}>Ask me again</button>}
    </main>
  );
}
