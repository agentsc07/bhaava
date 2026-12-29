"use client";
import { useEffect, useRef, useState } from "react";
import { BUILD, PRESETS, SLOTS } from "../scene/pieces";
import { Icon, Street } from "./parts";
import { kept } from "./kept";
import { Drawn, Hello, Keeper, Look, Name, Photo, Place, Say, Sell, Sent, Show, Tray, Write } from "./steps";
import { LANGUAGES, WORDS } from "./words";
import { TRY_JOIN } from "./sample";
import "../scene/scene.css";

const BLANK = { pieces: null, sure: {}, heard: "", text: "", names: { en: "", hi: "", te: "" }, from: null, area: "", open: "08:00", close: "22:00", allNight: false, place: null, keeper: "", products: [] };
const PIECE_MS = 400, SLOW_MS = 6000, GIVE_UP_MS = 45_000;
const SENT = 9, LAST = 7;
const STEP_OF = { names: 3, area: 4, hours: 4, place: 4, keeper: 5, products: 6 };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// `sample` is the try-out at /try/join: the same steps, with nothing sent at the end and nothing remembered.
const NOWHERE = { draft: () => null, saveDraft() {}, shops: () => [], saveShops() {} };
export default function Join({ secret, invite, first, sample = false }) {
  const { brand, areas, products } = invite, store = useRef(null);
  store.current ??= sample ? NOWHERE : kept(secret);
  const [lang, setLang] = useState(first), t = sample ? TRY_JOIN[lang] : WORDS[lang];
  const [d, setD] = useState(() => ({ ...BLANK, area: areas.length === 1 ? areas[0].id : "" })), put = (more) => setD((was) => ({ ...was, ...(typeof more === "function" ? more(was) : more) }));
  const [at, setAt] = useState({ step: 0 }), [ready, setReady] = useState(false), [far, setFar] = useState(0); // `far` is the furthest step reached
  const [busy, setBusy] = useState(""), [slow, setSlow] = useState(false), [wrong, setWrong] = useState(null), [again, setAgain] = useState(null), [wiped, setWiped] = useState(false), [agreed, setAgreed] = useState(false);
  const [built, setBuilt] = useState(null), [picked, setPicked] = useState(null), [signLang, setSignLang] = useState(null), [typing, setTyping] = useState(false);
  const [shops, setShops] = useState([]), [state, setState] = useState(null);
  const top = useRef(null), moved = useRef(false), job = useRef(null), done = useRef(false);

  // ---- Moving about. Every screen is a step in the phone's own history, so its back button works too ----
  const clear = () => { job.current?.abort("left"); setWrong(null); setAgain(null); setPicked(null); setSignLang(null); };
  function show(next, how = "push") {
    clear(); moved.current = true;
    const deep = (history.state?.deep ?? 0) + (how === "push" ? 1 : 0);
    history[`${how}State`]({ ...history.state, join: next, deep }, "");
    setAt(next); setFar((was) => (next.step > LAST ? 0 : Math.max(was, next.step)));
  }
  const back = () => ((history.state?.deep ?? 0) > 0 ? history.back() : show(at.way ? { step: 1 } : { step: at.step - 1 }, "replace"));
  const onward = () => (at.edit ? show({ step: LAST }) : show({ step: at.step + 1 }));
  useEffect(() => {
    const draft = store.current.draft(), sent = store.current.shops(), here = history.state?.join;
    if (draft) { const { lang: l, far: f, ...rest } = draft; setD((was) => ({ ...was, ...rest })); if (WORDS[l]) setLang(l); setFar(f ?? 0); }
    setShops(sent); done.current = sent.length > 0 && !draft?.pieces;
    const start = done.current ? { step: SENT } : here && here.step <= LAST && (here.step < 2 || draft?.pieces) ? here : { step: 0 };
    history.replaceState({ ...history.state, join: start, deep: history.state?.deep ?? 0 }, "");
    setAt(start); setReady(true);
    const pop = ({ state: s }) => { if (done.current || !s?.join) return; clear(); setBuilt(null); moved.current = true; setAt(s.join); };
    addEventListener("popstate", pop);
    return () => { removeEventListener("popstate", pop); job.current?.abort("left"); };
  }, []);
  useEffect(() => { if (ready && at.step <= LAST) store.current.saveDraft({ ...d, lang, far }); }, [d, lang, far, ready]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // After a step, the new heading is where reading starts.
  useEffect(() => { if (!moved.current) return; window.scrollTo(0, 0); top.current?.focus({ preventScroll: true }); }, [at, busy === "look"]);

  // ---- Talking to the server ----
  async function call(path, body) {
    const stop = (job.current = new AbortController()), form = body instanceof FormData;
    const timers = [setTimeout(() => setSlow(true), SLOW_MS), setTimeout(() => stop.abort("slow"), GIVE_UP_MS)];
    try {
      const reply = await fetch(`/api${sample ? "/try" : ""}/join${path}`, { method: "POST", signal: stop.signal, headers: { ...(!sample && { "x-invite": secret }), ...(!form && { "content-type": "application/json" }) }, body: form ? body : JSON.stringify(body) });
      const answer = await reply.json().catch(() => ({ code: "sorry" }));
      if (stop.signal.aborted) throw 0;
      if (!reply.ok || answer.code) throw { ...answer, code: answer.code ?? "sorry", answered: true };
      return answer;
    } catch (error) { throw error?.code && error.answered ? error : { code: stop.signal.aborted ? (stop.signal.reason === "slow" ? "slow" : "left") : "offline" }; }
    finally { timers.forEach(clearTimeout); setSlow(false); if (job.current === stop) job.current = null; }
  }
  async function act(name, work) {
    if (busy) return;
    setBusy(name); setWrong(null); setAgain(null);
    try { await work(); } catch (error) { if (error?.code !== "left") setWrong(error?.code ? error : { code: "sorry" }); } finally { setBusy(""); }
  }
  // A photo, a recording or a few words go out, and only the names of our pieces come back.
  const read = (kind, value) => act("look", async () => {
    const form = new FormData();
    if (kind === "photo") { form.set("photo", value, "shop.jpg"); form.set("agreed", "yes"); } else form.set(kind, value, ...(kind === "audio" ? ["shop.wav"] : []));
    if (kind !== "photo") form.set("lang", lang);
    setWiped(false);
    try {
      const { pieces, sure, heard } = await call("/look", form);
      put({ pieces, sure: sure ?? {}, heard: heard ?? "" }); setWiped(kind === "photo");
      show({ step: 2 }); if (!still()) setBuilt([]);
    } catch (error) {
      if (kind === "photo" && ["notShop", "unclear"].includes(error.code)) setWiped(true);
      // Nothing came back, so there is one more try before the photo or recording is let go.
      if (kind !== "text" && !error.answered && error.code !== "left") setAgain({ kind, value });
      throw error;
    }
  });
  const plain = () => { put({ pieces: PRESETS.tea, sure: {}, heard: "" }); setWiped(false); show({ step: 2 }); if (!still()) setBuilt([]); };
  const restart = () => { put({ pieces: null, sure: {}, heard: "" }); setWiped(false); setBuilt(null); show({ step: 1 }); };
  useEffect(() => {
    if (!built) return;
    const timer = setTimeout(() => setBuilt(built.length < BUILD.length ? BUILD.slice(0, built.length + 1) : null), built.length < BUILD.length ? (built.length ? PIECE_MS : 600) : 900);
    return () => clearTimeout(timer);
  }, [built]);

  const finish = () => {
    done.current = true; setShops([{ key: "drawn", ...d }]);
    const deep = history.state?.deep ?? 0;
    moved.current = true; setAt({ step: SENT }); setFar(0);
    if (deep) history.go(-deep);
  };
  const send = () => (sample ? finish() : act("send", async () => {
    const { pieces, names, area, open, close, allNight, keeper, products: ids, place } = d;
    try {
      const { key } = await call("", { pieces, names, area, open, close, allNight, keeper, products: ids, lang, ...(place && { place }) });
      const list = [...store.current.shops().filter((s) => s.key !== d.replaces), { key, pieces, names, area, open, close, allNight, keeper, products: ids }];
      store.current.saveShops(list); store.current.saveDraft(null);
      done.current = true; setShops(list); setState({ key, state: "waiting" }); setD({ ...BLANK, area: areas.length === 1 ? areas[0].id : "" });
      const deep = history.state?.deep ?? 0;
      moved.current = true; setAt({ step: SENT }); setFar(0);
      if (deep) history.go(-deep); // the phone's back button now leaves, instead of walking through a form that is gone
    } catch (error) {
      if (error.code === "limit") throw { code: "limitSend" };
      const step = error.code === "fields" && Math.min(...(error.fields ?? []).map((f) => STEP_OF[f] ?? LAST));
      if (step && step < LAST) { show({ step, edit: true }); throw { code: step === 3 ? "name" : error.fields.includes("place") ? "far" : "fields" }; }
      throw error;
    }
  }));
  function begin(from) {
    done.current = false;
    setD({ ...BLANK, area: areas.length === 1 ? areas[0].id : "", ...from }); setWiped(false);
    show({ step: from ? LAST : 0 });
  }

  const { step, way, edit } = at, sent = step === SENT, [current, setCurrent] = useState(null);
  const shop = sent ? shops.find((s) => s.key === current) ?? shops.at(-1) : null, now = state?.key === shop?.key ? state?.state : undefined;
  const box = useRef(null), why = wrong && (t.errors[wrong.code] ?? t.place[wrong.code] ?? t.name[wrong.code] ?? t.name.letters[wrong.code] ?? t.errors.sorry);
  useEffect(() => { if (wrong) box.current?.scrollIntoView({ block: "nearest" }); }, [wrong]);
  const common = { t, d, put, busy, setWrong, head: { ref: top, tabIndex: -1 }, brand: brand.name, areas, products, lang, next: onward, edit };
  const looking = busy === "look", shot = looking || step === 0 ? "whole" : { 2: "whole", 3: "sign", 5: "keeper", 7: "whole", [SENT]: "whole" }[step];
  const pieces = (sent ? shop?.pieces : d.pieces) ?? "tea", names = sent ? shop?.names ?? {} : d.names, tongue = (step === 3 && signLang) || lang;
  const parts = looking || step === 0 ? [] : built ?? undefined;

  return (
    <main className="join" lang={lang} data-step={looking ? "looking" : step} data-stage={shot} data-typing={typing} data-now={sent ? now : undefined} data-ready={ready}>
      <header>
        <div className="where">
          {step > 0 && !sent ? <button className="back" onClick={looking ? () => job.current?.abort("left") : back} disabled={busy === "send"}><Icon id="back" />{looking ? t.cancel : t.back}</button> : <span />}
          <div className="langs" role="group" aria-label={t.language}>{Object.entries(LANGUAGES).map(([id, name]) => <button key={id} lang={id} aria-pressed={id === lang} onClick={() => setLang(id)}>{name}</button>)}</div>
        </div>
        {step > 0 && !sent && <div className="along"><p>{t.step(step, LAST, t.steps[step - 1])}</p><div className="bars" aria-hidden="true">{t.steps.map((name, i) => <i key={name} data-full={i < step} />)}</div></div>}
        {[4, 6].includes(step) && <div className="board-name"><p>{d.names[lang]}</p><p>{brand.name}</p></div>}
      </header>

      {shot && <Street shot={shot} look={pieces} built={parts} keeper={(sent ? shop?.keeper : d.keeper) || "woman"} lang={tongue} brand={brand.name}
        signText={names[tongue] || (step < 3 && !sent ? t.yourShop : "")} scene={now === "live" || (sample && sent) ? "cheerful" : "opening"}
        onPick={step === 2 && !built && !looking ? setPicked : undefined} picked={picked ?? undefined} pickLabel={(slot) => `${SLOTS[slot].name[lang]}: ${SLOTS[slot].pieces[d.pieces?.[slot]]?.name[lang] ?? ""}`} />}

      <section className="step" key={looking ? "looking" : `${step}-${way ?? ""}`} data-ready={ready}>
        {looking ? <div className="reading"><h1 {...common.head}>{way === "say" ? t.tell.reading : way === "write" ? t.tell.drawing : t.photo.reading}</h1><i className="run" aria-hidden="true" /><p role="status">{slow ? t.wait.slow : t.wait.hold}</p></div> : (
          <>
            {step === 0 && <Hello {...common} by={invite.by?.name} resume={far > 0 && d.pieces} go={() => show({ step: far > 1 && d.pieces ? far : 1 })} shops={shops} back={() => { done.current = true; show({ step: SENT }); }} />}
            {step === 1 && !way && <Show {...common} go={(w) => show({ step: 1, way: w })} />}
            {step === 1 && way === "photo" && <Photo {...common} {...{ agreed, setAgreed }} read={read} instead={() => show({ step: 1, way: "say" })} />}
            {step === 1 && way === "say" && <Say {...common} read={read} instead={() => show({ step: 1, way: "write" })} />}
            {step === 1 && way === "write" && <Write {...common} read={read} />}
            {step === 2 && <Tray {...common} {...{ built, picked, setPicked, wiped, restart }} />}
            {step === 3 && <Name {...common} {...{ setSignLang, setTyping, act, call, slow }} />}
            {step === 4 && <Place {...common} />}
            {step === 5 && <Keeper {...common} />}
            {step === 6 && <Sell {...common} />}
            {step === 7 && <Look {...common} {...{ send, slow }} go={(n) => show({ step: n, edit: true })} />}
            {sent && sample && <Drawn {...common} again={() => begin()} />}
            {sent && shop && !sample && <Sent {...common} {...{ shop, shops, state: state?.key === shop.key ? state : null, setState, open: (key) => { moved.current = true; setCurrent(key); }, add: () => begin(), fix: () => { const { key, ...rest } = shop; begin({ ...rest, from: { lang, name: rest.names[lang] }, replaces: key }); } }} />}
            {why && (
              <div className="wrong" role="alert" ref={box}>
                <p>{why}</p>
                {step === 1 && wiped && <p>{t.photo.wiped}</p>}
                {again && <button onClick={() => read(again.kind, again.value)}>{t.retry}</button>}
              </div>
            )}
            {step === 1 && wrong?.answered && wrong.code !== "key" && <button className="quiet" onClick={plain}>{t.show.plain}</button>}
          </>
        )}
      </section>
    </main>
  );
}
