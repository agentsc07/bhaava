import { useEffect, useRef, useState } from "react";
import { Goods } from "../scene/Goods";
import { listen } from "./mic";
import { Icon, Lamp } from "./parts";

const TALK_S = 14, ANSWER_S = 6;
const said = (error) => (error?.name === "NotAllowedError" ? "blocked" : error?.name === "NotFoundError" ? "nomic" : error?.code ?? "sorry");

// One conversation: say it, hear it read back, say yes. Nothing changes before the yes.
export default function Tell({ t, lang, api, voice, start, text: tapped, names, onShow, onClose, onDone, making, live }) {
  const [phase, setPhase] = useState(start ? "answer" : tapped ? "thinking" : "idle"), [got, setGot] = useState(start ?? null), [wrong, setWrong] = useState(null), [typing, setTyping] = useState(false), [text, setText] = useState("");
  const box = useRef(null), hold = useRef({}), gone = useRef(false), turn = useRef(0), heard = useRef(null);
  const level = (n) => box.current?.style.setProperty("--level", n.toFixed(2));
  const quiet = () => { turn.current += 1; hold.current.stop?.(); hold.current = {}; voice.stop(); };
  useEffect(() => {
    gone.current = false; box.current.showModal();
    if (start) take(start); else if (tapped) send({ text: tapped }, null); else talk();
    return () => { gone.current = true; quiet(); };
  }, []);
  useEffect(() => { if (phase === "answer") heard.current?.focus({ preventScroll: true }); }, [phase, got]);

  async function take(answer) {
    if (gone.current) return;
    if (answer.step === "show") return onShow(answer.screen);
    const mine = ++turn.current;
    setGot(answer); setPhase("answer"); setWrong(null); setTyping(false); setText("");
    if (["done", "kept"].includes(answer.step)) onDone();
    if (answer.say) await voice.say({ token: answer.say }).catch(() => {});
    // After a question the microphone opens by itself, once. Silence leaves the buttons waiting. Someone who tapped a sentence can’t talk now, so it stays shut.
    if (tapped || mine !== turn.current || gone.current || answer.quiet || !["confirm", "again"].includes(answer.step)) return;
    talk(answer, true);
  }
  async function talk(answer = got, itself = false) {
    if (!itself) quiet();
    const mine = ++turn.current, mic = (hold.current = {});
    setWrong(null); if (!itself) setPhase("listening");
    try {
      const sound = await listen(answer?.step === "confirm" ? ANSWER_S : TALK_S, level, Object.assign(mic, { itself })).catch((error) => { throw ["NotAllowedError", "NotFoundError"].includes(error?.name) || error?.code ? error : { code: "nomic" }; });
      if (mine !== turn.current || gone.current) return;
      if (!sound) { setPhase(answer ? "answer" : "idle"); return itself ? undefined : setWrong("silent"); }
      await send({ audio: sound }, answer);
    } catch (error) { if (mine === turn.current && !gone.current) { setPhase(answer ? "answer" : "idle"); if (!itself) setWrong(said(error)); } }
  }
  async function send(what, answer = got) {
    const mine = ++turn.current, form = new FormData();
    if (what.audio) form.set("audio", what.audio, "said.wav"); else form.set("text", what.text);
    form.set("lang", lang);
    if (answer?.before && ["again", "confirm"].includes(answer.step)) form.set("before", answer.before);
    if (answer?.token) form.set("token", answer.token);
    setPhase("thinking"); setWrong(null);
    try { const ask = () => api("/tell", form), next = await ask().catch((error) => { if (!["sorry", "slow"].includes(error?.code ?? "sorry") || mine !== turn.current) throw error; return ask(); }); // hearing it again changes nothing, so one stumble is tried again
      if (mine === turn.current) await take(next.heard === "" ? { ...(answer ?? {}), ...next, quiet: true, ...(answer?.token && { step: "confirm" }) } : next); }
    catch (error) { if (mine === turn.current && !gone.current) { setPhase(answer ? "answer" : "idle"); setWrong(said(error)); } }
  }
  async function yes(token) {
    quiet(); const mine = turn.current;
    setPhase("thinking"); setWrong(null);
    try { const next = await api("/change", { token, lang: got.lang ?? lang }); if (mine === turn.current) await take(next); } catch (error) { setPhase("answer"); setWrong(said(error)); }
  }
  const step = got?.step, asks = phase === "answer" && step === "confirm", over = phase === "answer" && ["done", "kept"].includes(step);
  return (
    <dialog className="tell" ref={box} data-phase={phase} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-label={t.tell}>
      <button className="shut" onClick={onClose} aria-label={t.close}><Icon id="close" /></button>
      <div className="talk">
        <Lamp lit={phase === "listening" || asks} />
        <div className="words" role="status">
          {phase === "listening" ? <h2>{t.go}</h2> : phase === "thinking" ? <h2>{t.thinking}</h2> : phase === "idle" ? <h2>{t.say}</h2> : (
            <>
              {got?.heard && !over && <p className="soft">{t.you}: “{got.heard}”</p>}
              <h2 ref={heard} tabIndex={-1} lang={over && got.making && live ? undefined : got?.lang}>{over && got.making && live ? t.live : got?.text}</h2>
              {got?.prices && <ul className="prices">{got.prices.map((p) => <li key={p.id}><Goods id={p.id} size={40} /><span>{names(p.id)}</span><b>₹{p.price}</b></li>)}</ul>}
            </>
          )}
        </div>
        {over && got.making && making}
        {wrong && <p className="wrong" role="alert">{t.errors[wrong] ?? t.errors.sorry}</p>}
      </div>
      <div className="answers">
        {phase === "listening" && <button className="main big" onClick={() => hold.current.stop?.()}><Icon id="stop" />{t.stop}</button>}
        {asks && (
          <>
            <button className="main big" onClick={() => yes(got.token)}><Icon id="tick" />{got.asks ? t.askThem(got.asks) : t.yes}</button>
            {got.instead && <button className="other" onClick={() => yes(got.instead)}>{got.insteadText}</button>}
            <button className="big" onClick={onClose}>{t.no}</button>
            <p className="soft">{t.orSay}</p>
          </>
        )}
        {(phase === "idle" || (phase === "answer" && step === "again")) && !typing && <button className="main big" onClick={() => talk()}><Icon id="mic" />{phase === "idle" ? t.say : t.again}</button>}
        {over && <button className="main big" onClick={onClose}>{t.finished}</button>}
        {!over && phase !== "thinking" && (typing
          ? <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { quiet(); send({ text }); } }}><input autoFocus value={text} maxLength={240} onChange={(e) => setText(e.target.value)} placeholder={t.typeHere} aria-label={t.type} /><button className="main">{t.send}</button></form>
          : <button className="quiet" onClick={() => { quiet(); setTyping(true); setPhase(got ? "answer" : "idle"); }}>{t.type}</button>)}
      </div>
    </dialog>
  );
}
