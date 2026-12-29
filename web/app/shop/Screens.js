import { TRY_SHOP } from "./sample";
import { useEffect, useRef, useState } from "react";
import qrcode from "qrcode-generator";
import { Goods } from "../scene/Goods";
import { listen } from "./mic";
import { Icon, Lamp, Tick } from "./parts";
import { clock, dayName } from "./said";

const LANGUAGE = { en: "English", hi: "हिन्दी", te: "తెలుగు", ta: "தமிழ்" };
const Switch = ({ on, label, busy, onFlip }) => <button className="switch small" role="switch" aria-checked={on} disabled={busy} onClick={onFlip}><i /><span>{label}</span></button>;
const Pick = ({ label, value, options, onPick }) => <fieldset className="pick"><legend>{label}</legend>{options.map(([id, text]) => <button type="button" key={id} aria-pressed={id === value} onClick={() => onPick(id)}>{text}</button>)}</fieldset>;

export function Sell({ t, lang, board, busy, change, go, sample }) {
  const name = (p) => p.name[lang] ?? p.name.en, pushed = board.items.find((p) => p.push);
  return (
    <>
      <ul className="rows">{board.items.map((p) => (
        <li key={p.id}><Goods id={p.icon} size={52} /><div><b>{name(p)}</b><span>₹{p.price}{p.draft ? ` · ${t.sell.draft}` : !p.here && p.back ? ` · ${t.sell.until(dayName(p.back, board.today, lang))}` : ""}</span></div>
          <Switch on={p.here} busy={busy} label={p.here ? t.sell.here : t.sell.gone} onFlip={() => change({ change: p.here ? "sold_out" : "available", product: p.id })} /></li>
      ))}</ul>
      {!sample && <button className="big" onClick={() => go("add")}>{t.sell.add}</button>}
      <Pick label={t.sell.push} value={pushed?.id ?? ""} options={[...board.items.filter((p) => p.here && !p.draft).map((p) => [p.id, name(p)]), ["", t.sell.pushNone]]} onPick={(id) => change(id ? { change: "push", product: id } : { change: "unpush" })} />
    </>
  );
}

const TIMES = Array.from({ length: 24 }, (_, i) => `${String(i + 1).padStart(2, "0")}:00`);
export function Offers({ t, lang, board, busy, change }) {
  const can = board.items.filter((p) => !p.draft && p.least && p.least < p.price), soon = () => { const now = new Date(Date.now() + 330 * 60_000).toISOString().slice(11, 16); return TIMES.filter((x) => x > now); };
  const [open, setOpen] = useState(false), [f, setF] = useState({ product: "", price: 0, kind: "hours", until: "", units: 5 }), put = (more) => setF((was) => ({ ...was, ...more })), p = can.find((x) => x.id === f.product), times = soon();
  const start = async () => { if (await change({ change: "offer", product: f.product, price: f.price, why: f.kind, until: f.kind === "hours" ? f.until || times[0] : null, units: f.kind === "stock" ? f.units : null })) setOpen(false); };
  return (
    <>
      {board.offers.length ? <ul className="rows">{board.offers.map((o) => <li key={o.id}><Goods id={o.icon} size={52} /><div><b>{o.text}</b><span>{o.from ? t.offers.from(o.from) : `₹${o.was}`}</span></div>{o.mine && <button disabled={busy} onClick={() => change({ change: "stop_offer", rule: o.id })}>{t.offers.stop}</button>}</li>)}</ul> : <p>{t.offers.none}</p>}
      {!open ? can.length > 0 && <button className="big" onClick={() => setOpen(true)}>{t.offers.add}</button> : (
        <div className="maker">
          <Pick label={t.offers.what} value={f.product} options={can.map((x) => [x.id, x.name[lang] ?? x.name.en])} onPick={(id) => put({ product: id, price: can.find((x) => x.id === id).least })} />
          {p && (
            <>
              <fieldset className="pick"><legend>{t.offers.price}</legend><div className="step"><button type="button" aria-label="−" disabled={f.price <= p.least} onClick={() => put({ price: f.price - 1 })}>−</button><output><s>₹{p.price}</s> ₹{f.price}</output><button type="button" aria-label="+" disabled={f.price >= p.price - 1} onClick={() => put({ price: f.price + 1 })}>+</button></div><p className="soft">{t.offers.least(p.least)}</p></fieldset>
              <Pick label={t.offers.why} value={f.kind} options={Object.entries(t.offers.kinds).filter(([k]) => k !== "lasthour" || board.hours.close !== "24:00")} onPick={(kind) => put({ kind })} />
              {f.kind === "hours" && <Pick label={t.offers.until} value={f.until || times[0]} options={times.slice(0, 8).map((x) => [x, clock(x, lang)])} onPick={(until) => put({ until })} />}
              {f.kind === "stock" && <fieldset className="pick"><legend>{t.offers.left}</legend><div className="step"><button type="button" aria-label="−" disabled={f.units < 2} onClick={() => put({ units: f.units - 1 })}>−</button><output>{f.units}</output><button type="button" aria-label="+" onClick={() => put({ units: f.units + 1 })}>+</button></div></fieldset>}
              <button className="main big" disabled={busy} onClick={start}>{t.offers.start}</button>
            </>
          )}
        </div>
      )}
    </>
  );
}

export function Hours({ t, lang, board, busy, change }) {
  const { open, close, closed } = board.hours, always = open === "00:00" && close === "24:00", [f, setF] = useState({ open: always ? "08:00" : open, close: always || close === "24:00" ? "22:00" : close });
  return (
    <>
      <p className="scene">{always ? t.hours.always : `${clock(open, lang)} – ${clock(close, lang)}`}</p>
      {closed ? <div className="have"><Icon id="tick" /><p>{t.hours.is(dayName(closed, board.today, lang))}</p><button disabled={busy} onClick={() => change({ change: "open" })}>{t.hours.again}</button></div>
        : <div className="two"><button disabled={busy} onClick={() => change({ change: "closed", day: "today" })}>{t.hours.today}</button><button disabled={busy} onClick={() => change({ change: "closed", day: "tomorrow" })}>{t.hours.tomorrow}</button></div>}
      <div className="two">{["open", "close"].map((k) => <label key={k}>{t.hours[k]}<input type="time" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}</div>
      <button className="big" disabled={busy || !f.open || !f.close || f.open === f.close} onClick={() => change({ change: "hours", ...f })}>{t.hours.save}</button>
      {!always && <button className="quiet" disabled={busy} onClick={() => change({ change: "hours", open: "00:00", close: "24:00" })}>{t.hours.always}</button>}
    </>
  );
}

export const Neighbours = ({ t, lang, board, busy, change }) => (
  <>
    <p className="soft">{t.neighbours.why}</p>
    {board.near.length ? <ul className="rows">{board.near.map((s) => <li key={s.id}><div><b>{s.name[lang] ?? s.name.en}</b></div><Switch on={!s.blocked} busy={busy} label={s.blocked ? t.neighbours.no : t.neighbours.yes} onFlip={() => change({ change: s.blocked ? "allow" : "block", shop: s.id })} /></li>)}</ul> : <p>{t.neighbours.none}</p>}
  </>
);

export function Limit({ t, board, busy, change }) {
  const [other, setOther] = useState(""), set = [50, 100, 200, 500];
  return (
    <>
      <p className="scene">{board.daily === null ? t.limit.none : `₹${board.daily}`}</p>
      <div className="two">{set.map((n) => <button key={n} aria-pressed={board.daily === n} disabled={busy} onClick={() => change({ change: "limit", amount: n })}>₹{n}</button>)}</div>
      <button disabled={busy} aria-pressed={board.daily === null} onClick={() => change({ change: "limit", amount: 0 })}>{t.limit.none}</button>
      <form className="line" onSubmit={(e) => { e.preventDefault(); if (Number(other) > 0) change({ change: "limit", amount: Number(other) }).then(() => setOther("")); }}><label>{t.limit.other}<input inputMode="numeric" value={other} maxLength={6} onChange={(e) => setOther(e.target.value.replace(/\D/g, ""))} placeholder="₹" /></label><button disabled={busy || !Number(other)}>{t.limit.save}</button></form>
    </>
  );
}

export const Languages = ({ board, busy, change }) => (
  <div className="words">{Object.entries(LANGUAGE).map(([id, name]) => { const on = board.langs.includes(id); return <Tick key={id} checked={on} onChange={() => !busy && (!on || board.langs.length > 1) && change({ change: "languages", langs: on ? board.langs.filter((l) => l !== id) : [...board.langs, id] })}><span lang={id} className="plain">{name}</span></Tick>; })}</div>
);

function Code({ text, label }) {
  const qr = qrcode(0, "M");
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), dark = [];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) dark.push(`M${x + 4} ${y + 4}h1v1h-1z`);
  return <svg className="qr" viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={`M0 0h${n + 8}v${n + 8}H0z`} fill="#fff" /><path d={dark.join("")} fill="#17151c" /></svg>;
}
export function Bring({ t, api, setWrong }) {
  const [link, setLink] = useState(""), [copied, setCopied] = useState(false);
  useEffect(() => { api("/invite").then((r) => setLink(location.origin + r.link)).catch(setWrong); }, []);
  async function share() {
    if (navigator.share) { try { await navigator.share({ text: t.bring.text, url: link }); return; } catch (error) { if (error.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setWrong({ code: "sorry" }); }
  }
  return (
    <>
      <p>{t.bring.why}</p>
      {link && <><figure><Code text={link} label={t.bring.scan} /><figcaption>{t.bring.scan}</figcaption></figure><button className="main big" onClick={share}>{copied ? t.bring.copied : t.bring.share}</button></>}
    </>
  );
}

// Something new to sell: said or typed, read by the shopkeeper, then sent. It never goes on air from here.
export function Add({ t, lang, topic, api, setWrong, done }) {
  const [f, setF] = useState(null), [phase, setPhase] = useState(""), [sent, setSent] = useState(null), box = useRef(null), hold = useRef({}), put = (more) => setF((was) => ({ ...was, ...more }));
  useEffect(() => () => hold.current.stop?.(), []);
  async function talk() {
    setWrong(null); setPhase("listening");
    try {
      const sound = await listen(15, (n) => box.current?.style.setProperty("--level", n.toFixed(2)), hold.current);
      if (!sound) throw { code: "silent" };
      setPhase("thinking");
      const form = new FormData();
      form.set("audio", sound, "said.wav");
      const got = await api("/new", form);
      setF({ name: got.name, price: got.price ?? "", fact: got.facts.join(". "), missed: got.price === null });
    } catch (error) { setWrong(error.name === "NotAllowedError" ? { code: "blocked" } : error.name === "NotFoundError" ? { code: "nomic" } : error); }
    setPhase("");
  }
  async function send(e) {
    e.preventDefault(); setWrong(null); setPhase("thinking");
    try { setSent(await api("/new", { name: f.name, price: Number(f.price), facts: f.fact ? [f.fact] : [], topic, lang })); } catch (error) { setWrong(error); }
    setPhase("");
  }
  if (sent) return <><p className="have"><Icon id="tick" />{sent.sample ? TRY_SHOP[lang].added : sent.own ? t.add_.own : t.add_.asked(sent.brand)}</p><button className="main big" onClick={done}>{t.back}</button></>;
  return (
    <div className="adding" ref={box}>
      {!f && <><p className="scene">{t.add_.how}</p><Lamp lit={phase === "listening"} /></>}
      {!f && (phase === "listening" ? <button className="main big" onClick={() => hold.current.stop?.()}><Icon id="stop" />{t.stop}</button> : <button className="main big" disabled={phase === "thinking"} onClick={talk}><Icon id="mic" />{phase ? t.thinking : t.add_.talk}</button>)}
      {!f && !phase && <button className="quiet" onClick={() => setF({ name: { en: "", hi: "", te: "" }, price: "", fact: "" })}>{t.type}</button>}
      {f && (
        <form onSubmit={send}>
          {lang !== "en" && f.name[lang] && <p className="scene">{f.name[lang]}</p>}
          <label>{t.add_.name}<input required maxLength={60} value={f.name.en} onChange={(e) => put({ name: { ...f.name, en: e.target.value } })} /></label>
          <label>{t.add_.price}<input required inputMode="numeric" maxLength={5} value={f.price} onChange={(e) => put({ price: e.target.value.replace(/\D/g, "") })} /></label>
          {f.missed && !f.price && <p className="soft">{t.add_.noPrice}</p>}
          <label>{t.add_.fact}<input maxLength={140} value={f.fact} onChange={(e) => put({ fact: e.target.value })} /></label>
          <button className="main big" disabled={Boolean(phase)}>{phase ? t.thinking : t.add_.send}</button>
          <button type="button" className="quiet" onClick={() => setF(null)}>{t.again}</button>
        </form>
      )}
    </div>
  );
}
