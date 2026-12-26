"use client";
import { useEffect, useRef, useState } from "react";
import Stall from "../scene/Stall";
import { LANGS, LANGUAGES } from "./patterns";
import { ask, useDesk } from "./Desk";
import { play, stop, wake } from "./player";

const PATHS = {
  play: "M7 4.500v15l12-7.500z", stop: "M6 6h12v12H6z", pause: "M6 5h4v14H6zM14 5h4v14h-4z", check: "M5 12.500l4.500 4.500L19 7.500", alert: "M12 7.500v6M12 17v.01M12 3l9.500 17h-19z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1", upload: "M12 16V5M7.500 9.500L12 5l4.500 4.500M5 19.500h14",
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

// The way back on air, shown wherever a product is waiting. Each mark is one real recording.
export function Journey({ product, onDone }) {
  const { act, data, held, shops } = useDesk(), { busy, wrong, run } = useDoing(), voice = useVoice();
  const { progress: p, state } = product, drafts = product.lines.filter((l) => l.status === "draft").length;
  const mine = data.recordings.filter((r) => r.ref === product.id && !r.own), failed = mine.filter((r) => r.status === "failed");
  const step = { price: 1, words: 2, approval: 2, shops: 2, recording: 3, failed: 3, live: 4 }[state] ?? 0;
  const mark = (n) => (step > n || state === "live" ? "done" : step === n ? "now" : "later");
  return (
    <section className="journey" data-state={state} aria-label={`${product.name.en}: the way back on air`}>
      <ol>
        <li className="done"><b>Off air</b><p>{state === "live" ? "Nothing played while it waited." : "Nothing plays until every step is done."}</p></li>
        <li className={mark(1)}><b>Price</b>
          {state === "price" ? <><p>Is this what shoppers will pay?</p><button className="go" disabled={Boolean(busy)} onClick={() => run("confirm", () => act("confirm", { product: product.id, price: product.price }))}>{busy ? "Confirming" : `₹${product.price} is the right price`}</button></> : <p>₹{product.price}, confirmed by a person.</p>}
        </li>
        <li className={mark(2)}><b>Words</b>
          <p>{state === "approval" ? `${drafts} of 12 ${drafts === 1 ? "line needs" : "lines need"} approval.` : state === "words" ? `${12 - product.lines.length} lines are not written.` : state === "shops" ? "Choose a shop that sells it." : step > 2 ? "All 12 lines approved." : "Checked after the price."}</p>
        </li>
        <li className={mark(3)}><b>Record and check</b>
          {step >= 3 ? <div className="langs">{LANGS.map((lang) => {
            const some = mine.filter((r) => r.lang === lang), ready = some.filter((r) => r.status === "ready").length;
            return <div key={lang}><span>{LANGUAGES[lang]}</span><span className="marks" aria-hidden="true">{some.map((r) => <i key={r.id} className={r.status} />)}</span><span className="num">{ready} of {some.length}</span></div>;
          })}</div> : <p>Every line is recorded, then listened to by speech recognition.</p>}
        </li>
        <li className={mark(4)}><b>On air</b><p>{state === "live" ? "Back on air in all three languages." : "Returns by itself when every recording passes."}</p></li>
      </ol>
      {step >= 3 && <Heard mine={mine} shops={shops} price={product.price} voice={voice} />}
      {state === "failed" && <div className="note bad"><Icon id="alert" /><div><p><strong>{failed.length} {failed.length === 1 ? "recording" : "recordings"} did not pass.</strong> {failed[0].error}. Expected “{failed[0].text}” and heard “{failed[0].heard}”.</p>
        <p>Record again, or change the words of that line.</p><button disabled={Boolean(busy)} onClick={() => run("retry", () => act("retry", { product: product.id }))}>Record again</button></div></div>}
      {state === "recording" && held && <p className="note act">{held}</p>}
      <Wrong list={[...wrong, voice.trouble].filter(Boolean)} />
      {state === "live" && onDone && <button className="quiet" onClick={onDone}>Done</button>}
    </section>
  );
}
function Heard({ mine, price, voice }) {
  const rows = LANGS.map((lang) => [lang, mine.find((r) => r.kind === "offer" && r.lang === lang && r.status === "ready")]).filter(([, r]) => r);
  if (!rows.length) return null;
  return (
    <div className="heard"><p>What the speech check heard in the new recordings, ₹{price} included:</p>
      <ul>{rows.map(([lang, r]) => <li key={lang}><Play on={voice.now?.name === r.id} label={`Hear the ${LANGUAGES[lang]} recording`} onClick={() => (voice.now?.name === r.id ? voice.halt() : voice.say(r.id, [r.id]))}>{LANGUAGES[lang]}</Play><q lang={lang}>{r.heard}</q></li>)}</ul>
    </div>
  );
}
