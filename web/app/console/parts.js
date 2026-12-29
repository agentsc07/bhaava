"use client";
import { useEffect, useId, useRef, useState } from "react";
import Stall from "../scene/Stall";
import { partOf, streetOf, worldOf } from "../scene/worlds";
import { ask } from "./Desk";
import { record } from "../shop/mic";
import { play, stop, wake } from "./player";

const PATHS = {
  play: "M7 4.500v15l12-7.500z", stop: "M6 6h12v12H6z", pause: "M6 5h4v14H6zM14 5h4v14h-4z", check: "M5 12.500l4.500 4.500L19 7.500", alert: "M12 7.500v6M12 17v.01M12 3l9.500 17h-19z",
  mic: "M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3", next: "M5 12h13M12.500 6l6 6-6 6", down: "M6 9.500l6 6 6-6", plus: "M12 5v14M5 12h14",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1", lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2", shuffle: "M4 7h3.500l9 10H20M4 17h3.500l2.500-2.800M14 9.800L16.500 7H20M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500", undo: "M8.500 5L4.500 9l4 4M5 9h9a5 5 0 0 1 0 10h-3", upload: "M12 16V5M7.500 9.500L12 5l4.500 4.500M5 19.500h14",
};
const SOLID = new Set(["play", "stop", "pause"]);
export const Icon = ({ id }) => <svg className={`icon${SOLID.has(id) ? " solid" : ""}`} viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[id]} /></svg>;

// What each state means and the one thing to do next.
export const STATES = {
  live: ["On air", "good"], price: ["Off air: price to confirm", "act"], words: ["Off air: lines missing", "act"], approval: ["Off air: lines to approve", "act"], recording: ["Off air: recording", "busy"],
  failed: ["Off air: a recording failed", "bad"], shops: ["Off air: no shop sells it", "act"], off: ["Switched off", "idle"],
};
export const State = ({ of }) => <span className={`state ${STATES[of][1]}`}>{STATES[of][0]}</span>;

export function Pick({ label, options, value, onChange }) {
  return (
    <fieldset className="pick"><legend>{label}</legend>
      <div>{options.map(([id, name]) => <label key={id}><input type="radio" name={label} checked={value === id} onChange={() => onChange(id)} /><span>{name}</span></label>)}</div>
    </fieldset>
  );
}
export function Checks({ label, options, value, onChange, hint }) {
  return (
    <fieldset className="checks"><legend>{label}</legend>{hint && <p className="hint">{hint}</p>}
      {options.map(([id, name]) => <label key={id}><input type="checkbox" checked={value.includes(id)} onChange={(e) => onChange(e.target.checked ? [...value, id] : value.filter((v) => v !== id))} /><span>{name}</span></label>)}
    </fieldset>
  );
}
export const Wrong = ({ list }) => (list?.length ? <ul className="wrong" role="alert">{list.map((w) => <li key={w}>{w}</li>)}</ul> : null);

// Runs one change at a time for a control, and keeps what went wrong beside it.
export function useDoing() {
  const [busy, setBusy] = useState(""), [wrong, setWrong] = useState([]);
  const run = async (name, job) => {
    setBusy(name); setWrong([]);
    try { const done = await job(); if (done?.wrong?.length) setWrong(done.wrong); return done; } catch (error) { setWrong([error.message]); return null; } finally { setBusy(""); }
  };
  return { busy, wrong, run, setWrong };
}

export const hoursOf = (shop) => (shop.close === "24:00" ? "Open all night" : `${shop.open} to ${shop.close}`);
export function Living({ look, keeper, sign, lang, mood, product, inside, brand }) {
  return <div className="living" ref={inside} lang={lang}><div><Stall look={look} keeper={keeper} signText={sign} lang={lang} scene={mood} product={product} brand={brand} /></div></div>;
}
export const boardFor = (product, shop, lang) => ({ icon: product.icon, name: product.name[lang], price: product.price, lines: [product.detail[lang], shop.name[lang]] });
const stallIn = (ref) => ref.current?.querySelector(".stall");
// The stall itself, as close as a square lets it stand. Never a control: whatever it can do is a button beside it.
const indiaHour = () => new Date(Date.now() + 330 * 60_000).getUTCHours();
// Where a stall stands: its own street, the time there now, and a doorstep instead of a street for a shop that delivers.
export const standsAt = (shop, look = shop.look) => ({ street: streetOf(shop.area, shop.street), time: partOf(indiaHour()), place: (look?.front ?? look) === "scooter" || look === "delivery" ? "doorstep" : "stall" });
export function Stage({ inside, shop, look, lang, mood, className = "", ...more }) {
  const set = Object.fromEntries(Object.entries(more).filter(([, v]) => v !== undefined));
  return <div className={`stage ${className}`} ref={inside} lang={lang}><Stall shape="card" look={look ?? shop.look} keeper={shop.keeper} signText={shop.name[lang]} lang={lang} scene={mood} {...standsAt(shop, look)} {...set} /></div>;
}
// A thin strip of the mood's own sky, behind the preview and nowhere else on the desk.
export const Sky = ({ mood, children }) => { const [a, b, c] = worldOf(mood).sky; return <div className="skystrip" style={{ "--strip-1": a, "--strip-2": b, "--strip-3": c }}>{children}</div>; };
// What the stall does on its own while it is in view: look up, get to work, put the thing on the counter. One still picture with reduced motion.
const SHOW = [["waiting", 2400], ["thinking", 3000], ["offering", 4600]];
export function useShow(ref, start = 0, on = true) {
  const [step, setStep] = useState(2);
  useEffect(() => {
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return setStep(2);
    let at = start % 3, timer = null;
    const go = () => { setStep(at); timer = setTimeout(() => { at = (at + 1) % 3; go(); }, SHOW[at][1] + start * 170); };
    const eye = new IntersectionObserver(([seen]) => { clearTimeout(timer); if (seen.isIntersecting) go(); }, { threshold: 0.2 });
    if (ref.current) eye.observe(ref.current);
    return () => { clearTimeout(timer); eye.disconnect(); };
  }, [ref, start, on]);
  return SHOW[step][0];
}

// Plays a short run of clips. Each step gives a clip id, or a function that fetches one.
export function useVoice() {
  const [now, setNow] = useState(null), [trouble, setTrouble] = useState(""), run = useRef(0);
  useEffect(() => () => { run.current += 1; stop(); }, []);
  const halt = () => { run.current += 1; stop(); setNow(null); };
  const say = async (name, steps, ref) => {
    wake();
    const mine = ++run.current;
    setTrouble(""); setNow({ name, step: -1 });
    try {
      for (let step = 0; step < steps.length; step += 1) {
        const id = typeof steps[step] === "function" ? await steps[step]() : steps[step];
        if (mine !== run.current) return;
        setNow({ name, step });
        if (!(await play(id, ref && stallIn(ref)))) return;
      }
    } catch (error) { if (mine === run.current) setTrouble(error.message); }
    if (mine === run.current) setNow(null);
  };
  return { now, trouble, say, halt };
}
export const lineClip = (sent) => async () => (await ask("/hear", sent)).id;

export function Play({ on, onClick, children, label }) {
  return <button className="quiet" onClick={onClick} aria-label={label}><Icon id={on ? "stop" : "play"} />{on ? "Stop" : children}</button>;
}

// A way of saying something: tap to talk, tap again to stop. `onSound` gets the recording; nothing is kept.
export function Say({ onSound, label = "Say it", busy, most = 30 }) {
  const [on, setOn] = useState(false), [level, setLevel] = useState(0), [trouble, setTrouble] = useState(""), now = useRef(null), gone = useRef(false);
  useEffect(() => () => { gone.current = true; now.current?.stop(); }, []);
  const tap = async () => {
    if (on) return now.current?.stop();
    setTrouble(""); stop();
    try {
      now.current = await record(most, (_, loud) => setLevel(loud));
      if (gone.current) return now.current.stop();
      setOn(true);
      const { blob, loud } = await now.current.done;
      if (gone.current) return;
      if (loud < 0.002) setTrouble("Nothing was heard. Try again, a little closer."); else onSound(blob);
    } catch { if (!gone.current) setTrouble("The microphone isn’t available. Type it instead."); }
    setOn(false); setLevel(0); now.current = null;
  };
  return (
    <span className="say"><button type="button" className="mic" data-on={on || undefined} style={{ "--loud": level.toFixed(2) }} onClick={tap} disabled={Boolean(busy)}><Icon id={on ? "stop" : "mic"} />{busy ? "Listening back" : on ? "Tap when done" : label}</button>
      {trouble && <span className="fault" role="alert">{trouble}</span>}</span>
  );
}
export const soundForm = (blob) => { const form = new FormData(); form.set("audio", blob, "said.wav"); return form; };

// One answer with its error beside it.
export function Field({ label, error, hint, suffix, prefix, className = "", ...input }) {
  const id = useId();
  return (
    <div className={`field ${className}`}><label htmlFor={id}>{label}</label>
      <span className="box" data-wrong={Boolean(error) || undefined}>{prefix && <i aria-hidden="true">{prefix}</i>}<input id={id} aria-invalid={Boolean(error) || undefined} aria-describedby={error || hint ? `${id}-about` : undefined} {...input} />{suffix && <i>{suffix}</i>}</span>
      {(error || hint) && <p id={`${id}-about`} className={error ? "fault" : "hint"} role={error ? "alert" : undefined}>{error || hint}</p>}</div>
  );
}
// Several answers may be on. The last one left cannot be switched off when `least` is 1.
export function Chips({ label, options, value, onChange, least = 0, hint }) {
  const [held, setHeld] = useState(false);
  return (
    <fieldset className="chips"><legend>{label}</legend>{hint && <p className="hint">{hint}</p>}
      <div>{options.map(([id, name, more]) => <label key={id}><input type="checkbox" checked={value.includes(id)} onChange={(e) => {
        const next = e.target.checked ? options.map(([o]) => o).filter((o) => o === id || value.includes(o)) : value.filter((v) => v !== id);
        setHeld(next.length < least); if (next.length >= least) onChange(next);
      }} /><span lang={more}>{name}</span></label>)}</div>
      {held && <p className="fault" role="alert">Keep at least one.</p>}
    </fieldset>
  );
}
