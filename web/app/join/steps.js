import { useEffect, useRef, useState } from "react";
import { BUILD, SLOTS } from "../scene/pieces";
import { Goods } from "../scene/Goods";
import { record } from "../shop/mic";
import { Icon, Lamp, Tick } from "./parts";
import { shrink } from "./photo";
import { Piece } from "./Piece";

const MOST_SECS = 20, MOST_TEXT = 400, MOST_NAME = 40;
// Each name in its own letters, as the server also asks.
const LETTERS = { en: /^[\p{Script=Latin}\p{M} .&’'-]+$/u, hi: /^[\u0900-\u0963\u0970-\u097f .&’'\u200c\u200d-]+$/, te: /^[\u0c00-\u0c65\u0c70-\u0c7f .&’'\u200c\u200d-]+$/ };
// The browsers disagree on "morning" and "night" in Hindi and Telugu, so the words are ours.
const DAY = { en: ["am", "pm"], hi: ["रात", "सुबह", "दोपहर", "शाम"], te: ["రాత్రి", "ఉదయం", "మధ్యాహ్నం", "సాయంత్రం"] };
const clock = (time, lang) => { const [h, m] = time.split(":"), n = Number(h), say = `${n % 12 || 12}:${m}`; return lang === "en" ? `${say} ${DAY.en[n < 12 ? 0 : 1]}` : `${DAY[lang][n < 4 || n > 19 ? 0 : n < 12 ? 1 : n < 16 ? 2 : 3]} ${say}`; };
const listed = (names, lang) => new Intl.ListFormat(lang, { type: "unit", style: "short" }).format(names);

export function Hello({ t, lang, by, head, brand, resume, go, shops, back }) {
  return (
    <>
      <h1 {...head}>{t.hello.title(brand)}</h1>
      {by && <p className="lead">{t.hello.by(by[lang] ?? by.en)}</p>}
      <p className="lead">{t.hello.what(brand)}</p>
      <ol>{t.hello.parts(brand).map((text) => <li key={text}>{text}</li>)}</ol>
      <div className="end stick">
        <button className="main" onClick={go}>{resume ? t.hello.resume : t.hello.start}</button>
        {shops.length > 0 ? <button className="quiet" onClick={back}>{t.sent.others}</button> : <p className="soft">{t.hello.time}</p>}
      </div>
    </>
  );
}

export function Show({ t, d, head, go, next }) {
  return (
    <>
      <h1 {...head}>{t.show.title}</h1>
      <p className="soft">{t.show.how}</p>
      <div className="ways">{[["photo", "camera"], ["say", "mic"], ["write", "pen"]].map(([way, icon]) => <button key={way} onClick={() => go(way)}><Icon id={icon} /><span><b>{t.show[way][0]}</b>{t.show[way][1]}</span></button>)}</div>
      {d.pieces && <button className="quiet" onClick={next}>{t.show.keep}</button>}
    </>
  );
}

export function Photo({ t, head, agreed, setAgreed, read, instead, setWrong }) {
  const [getting, setGetting] = useState(false), [none, setNone] = useState(false), camera = useRef(null), pictures = useRef(null), gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; }; }, []);
  useEffect(() => { const no = () => setNone(true), inputs = [camera.current, pictures.current]; inputs.forEach((i) => i.addEventListener("cancel", no)); return () => inputs.forEach((i) => i.removeEventListener("cancel", no)); }, []);
  async function take({ target }) {
    const file = target.files[0];
    if (!file) return setNone(true);
    setNone(false); setWrong(null); setGetting(true);
    try { const small = await shrink(file); if (!gone.current) read("photo", small); } catch (error) { setWrong(error); } finally { target.value = ""; if (!gone.current) setGetting(false); }
  }
  const input = { type: "file", accept: "image/*", hidden: true, disabled: !agreed, onChange: take };
  return (
    <>
      <h1 {...head}>{t.photo.title}</h1>
      <ul className="rules">{t.photo.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      <Tick checked={agreed} onChange={setAgreed}>{t.photo.agree}</Tick>
      <input ref={camera} data-from="camera" capture="environment" {...input} /><input ref={pictures} data-from="pictures" {...input} />
      <div className="end">
        <p className="soft" role="status">{getting ? t.photo.getting : none ? t.photo.none : agreed ? "" : t.photo.first}</p>
        <button className="main" disabled={!agreed || getting} onClick={() => camera.current.click()}><Icon id="camera" />{t.photo.open}</button>
        <button disabled={!agreed || getting} onClick={() => pictures.current.click()}><Icon id="pictures" />{t.photo.pick}</button>
        <button className="quiet" onClick={instead}>{t.photo.instead}</button>
      </div>
    </>
  );
}

const Cues = ({ t }) => <ul className="cues">{t.tell.about.map((cue) => <li key={cue}>{cue}</li>)}</ul>;

export function Say({ t, head, read, instead, setWrong }) {
  const [phase, setPhase] = useState("idle"), [secs, setSecs] = useState(0), [bad, setBad] = useState(""), box = useRef(null), live = useRef(null), gone = useRef(false), on = phase === "on";
  useEffect(() => { gone.current = false; return () => { gone.current = true; live.current?.stop(); }; }, []);
  async function start() {
    setWrong(null); setBad(""); setSecs(0); setPhase("asking");
    let take = null;
    try {
      live.current = await record(MOST_SECS, (seconds, level) => { box.current?.style.setProperty("--level", level.toFixed(2)); setSecs(Math.floor(seconds * 5) / 5); });
      if (gone.current) return live.current.stop();
      setPhase("on");
      take = await live.current.done;
    } catch (error) { if (!gone.current) setBad(error.name === "NotAllowedError" ? "blocked" : error.name === "NotFoundError" || !navigator.mediaDevices ? "noMic" : "cut"); }
    live.current = null;
    if (gone.current) return;
    box.current?.style.setProperty("--level", "0"); setPhase("idle");
    if (!take) return;
    if (take.loud < 0.0015) setBad("quiet"); else if (take.seconds < 0.6) setBad("cut"); else read("audio", take.blob);
  }
  return (
    <>
      <h1 {...head}>{t.tell.sayTitle}</h1>
      <Cues t={t} />
      <div className="end mic" ref={box}>
        <Lamp lit={on} />
        <div className="time" aria-hidden="true"><i style={{ "--at": secs / MOST_SECS }} /></div>
        <p role="status">{on ? t.tell.go : phase === "asking" ? t.tell.asking : t.tell.sayHow}</p>
        {bad && <p className="wrong" role="alert">{t.tell[bad]}</p>}
        <button className="main" disabled={phase === "asking"} onClick={on ? () => live.current?.stop() : start}><Icon id={on ? "stop" : "mic"} />{on ? t.tell.stop : t.tell.start}</button>
        <button className="quiet" disabled={on} onClick={instead}>{t.show.write[0]}</button>
        <p className="fine">{t.tell.private}</p>
      </div>
    </>
  );
}

export function Write({ t, d, put, head, read }) {
  const left = MOST_TEXT - d.text.length, ok = /\p{L}[\p{L}\p{M}]/u.test(d.text);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) read("text", d.text.trim()); }}>
      <h1 {...head}>{t.tell.writeTitle}</h1>
      <Cues t={t} />
      <textarea rows="4" maxLength={MOST_TEXT} aria-label={t.tell.label} placeholder={t.tell.example} value={d.text} onChange={(e) => put({ text: e.target.value })} />
      <p className="fine count">{left < 100 ? t.tell.left(left) : ""}</p>
      <div className="end"><button className="main" disabled={!ok}>{t.tell.send}</button></div>
    </form>
  );
}

// The stall is in the picture above. Here are its seven parts, and the choices for the one that was tapped.
export function Tray({ t, d, put, head, lang, built, picked, setPicked, wiped, restart, next }) {
  const row = useRef(null), choices = useRef(null), [seen, setSeen] = useState([]), last = built?.at(-1);
  const unsure = built ? [] : BUILD.filter((slot) => (d.sure[slot] ?? 1) < 0.5 && !seen.includes(slot)), name = (slot) => SLOTS[slot].name[lang], piece = (slot) => SLOTS[slot].pieces[d.pieces[slot]].name[lang];
  const middle = (box, smooth) => { const one = box?.querySelector("[aria-pressed=true], :has(> :checked)"); if (one) box.scrollTo({ left: one.offsetLeft - (box.clientWidth - one.offsetWidth) / 2, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); };
  useEffect(() => { middle(row.current, true); middle(choices.current); if (picked) setSeen((was) => [...new Set([...was, picked])]); }, [picked, lang]);
  const note = d.heard && !seen.length ? t.stall.heard(d.heard) : unsure.length && unsure.length < 4 ? t.stall.check(listed(unsure.map(name), lang)) : "";
  return (
    <>
      <h1 {...head} className={picked || built ? "unseen" : ""}>{built ? t.stall.building : t.stall.ask}</h1>
      {built ? <p className="landing" key={last}>{last ? <><small>{name(last)}</small>{piece(last)}</> : t.stall.building}</p> : picked ? (
        <fieldset className="choices" ref={choices} key={picked}>
          <legend className="unseen">{t.stall.choose(name(picked))}</legend>
          {Object.entries(SLOTS[picked].pieces).map(([id, p]) => (
            <label key={id}><input type="radio" name={picked} checked={d.pieces[picked] === id} onChange={() => put({ pieces: { ...d.pieces, [picked]: id } })} /><Piece slot={picked} id={id} colours={d.pieces.colours} /><span>{p.name[lang]}</span></label>
          ))}
        </fieldset>
      ) : (
        <div className="hint"><p>{t.stall.how}</p>{wiped && <p className="wiped"><Icon id="tick" />{t.photo.wiped}</p>}{note && <p className="soft">{note}</p>}</div>
      )}
      <div className="slots" ref={row} role="group" aria-label={t.stall.parts}>{BUILD.map((slot) => {
        const doubt = unsure.length < 4 && unsure.includes(slot);
        return <button key={slot} disabled={Boolean(built)} data-in={!built || built.includes(slot)} data-doubt={doubt} aria-pressed={picked === slot} aria-label={`${name(slot)}: ${piece(slot)}${doubt ? `, ${t.stall.unsure}` : ""}`} onClick={() => setPicked(picked === slot ? null : slot)}>{name(slot)}</button>;
      })}</div>
      <div className="two"><button disabled={Boolean(built)} onClick={restart}>{t.stall.again}</button><button className="main" disabled={Boolean(built)} onClick={next}>{t.stall.yes}</button></div>
    </>
  );
}

export function Name({ t, d, put, head, brand, lang, setSignLang, setTyping, act, call, setWrong, busy, slow, next, edit }) {
  const { names, from } = d, all = ["en", "hi", "te"], [open, setOpen] = useState(() => all.every((l) => names[l])), order = [lang, ...all.filter((l) => l !== lang)], asking = busy === "names", form = useRef(null);
  const set = (l, value) => put((was) => ({ names: { ...was.names, [l]: value } }));
  useEffect(() => () => setSignLang(null), []);
  const go = (event) => {
    event.preventDefault();
    const source = order.find((l) => names[l].trim()), name = names[source]?.trim();
    if (!name) { setWrong({ code: "one" }); return form.current.querySelector("input").focus(); }
    const fresh = from?.lang === source && from.name === name, missing = order.find((l) => !names[l].trim());
    if (open && !missing && (fresh || from?.lang !== source)) {
      const odd = order.find((l) => !LETTERS[l].test(names[l].trim()));
      if (odd) { setWrong({ code: odd }); return form.current.querySelector(`[name=${odd}]`).focus(); }
      put({ names: Object.fromEntries(all.map((l) => [l, names[l].trim()])) });
      return next();
    }
    if (open && missing && from?.asked && fresh) { setWrong({ code: "empty" }); return form.current.querySelector(`[name=${missing}]`).focus(); }
    act("names", async () => {
      try {
        setTyping(false);
        const { names: got } = await call("/names", { name, lang: source });
        // Spellings the shopkeeper changed by hand stay as they are.
        const mine = from?.got ?? {}, use = Object.fromEntries(all.map((l) => [l, names[l].trim() && l !== source && names[l] !== mine[l] ? names[l] : got[l] || (l === source && LETTERS[l].test(name) ? name : "")]));
        put({ names: use, from: { lang: source, name: use[source], got, asked: true } }); setOpen(true);
        if (all.some((l) => !use[l])) throw { code: "failed" };
      } catch (error) {
        if (["name", "left"].includes(error.code)) throw error;
        put({ from: { lang: source, name, got: {}, asked: ["failed", "limit"].includes(error.code) } }); setOpen(true);
        throw error.code === "limit" ? { code: "failed" } : error;
      }
    });
  };
  return (
    <form ref={form} onSubmit={go} noValidate>
      <h1 {...head}>{t.name.title}</h1>
      <p className="soft" role="status">{asking ? (slow ? t.wait.slow : t.name.asking) : open ? t.name.check : t.name.how}</p>
      {(open ? order : [lang]).map((l) => (
        <label key={l} className="field">{open && <span>{t.name.fields[l]}</span>}<input name={l} lang={l} type="text" maxLength={MOST_NAME} autoComplete="off" autoCapitalize="words" spellCheck="false" enterKeyHint="next" readOnly={asking} aria-label={open ? undefined : t.name.title} value={names[l]} onFocus={() => { setTyping(false); setSignLang(l); }} onChange={(e) => { setWrong(null); setTyping(true); set(l, e.target.value); }} /></label>
      ))}
      <p className="fine">{t.name.strip(brand)}</p>
      <div className="end stick"><button className="main" disabled={asking}>{asking ? t.name.asking : open && edit ? t.done : t.next}</button></div>
    </form>
  );
}

export function Place({ t, d, put, head, areas, lang, setWrong, next, edit }) {
  const [finding, setFinding] = useState(""), night = d.allNight, late = !night && d.open && d.close && d.close < d.open, gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; }; }, []);
  const go = (e) => { e.preventDefault(); const code = !d.area ? "noArea" : night ? "" : !d.open || !d.close ? "noHours" : d.open === d.close ? "same" : ""; code ? setWrong({ code }) : next(); };
  const change = (more) => { setWrong(null); put(more); };
  function here() {
    setFinding("finding");
    const no = (error) => !gone.current && setFinding(error.code === 1 ? "refused" : "lost");
    if (!navigator.geolocation) return no({ code: 2 });
    navigator.geolocation.getCurrentPosition(({ coords }) => { if (!gone.current) { setFinding(""); change({ place: { lat: +coords.latitude.toFixed(5), lng: +coords.longitude.toFixed(5) } }); } }, no, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 });
  }
  return (
    <form onSubmit={go} noValidate>
      <h1 {...head}>{t.place.title}</h1>
      <fieldset className="pills"><legend>{t.place.area}</legend>{areas.map((a) => <label key={a.id}><input type="radio" name="area" checked={d.area === a.id} onChange={() => change({ area: a.id })} /><span>{a.name[lang]}</span></label>)}</fieldset>
      <fieldset className="hours"><legend>{t.place.hours}</legend>
        {!night && <div>{[["open", "opens"], ["close", "closes"]].map(([id, word]) => <label key={id} className="field"><span>{t.place[word]}</span><input type="time" value={d[id]} onChange={(e) => change({ [id]: e.target.value })} /></label>)}</div>}
        {late && <p className="soft" role="status">{t.place.late(clock(d.close, lang))}</p>}
        <button type="button" className="flick" role="switch" aria-checked={night} onClick={() => change({ allNight: !night })}><i /><span>{t.place.night}<small>{t.place.nightHow}</small></span></button>
      </fieldset>
      <div className="here">
        {d.place ? <><p className="wiped" role="status"><Icon id="tick" />{t.place.got}</p><button type="button" className="quiet" onClick={() => change({ place: null })}>{t.place.drop}</button></>
          : <button type="button" disabled={finding === "finding"} onClick={here}><Icon id="pin" />{finding === "finding" ? t.place.finding : t.place.here}</button>}
        <p className="fine" role="status">{["refused", "lost"].includes(finding) && !d.place ? t.place[finding] : t.place.why}</p>
      </div>
      <div className="end stick"><button className="main">{edit ? t.done : t.next}</button></div>
    </form>
  );
}

export function Keeper({ t, d, put, head, setWrong, next, edit }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); next(); }}>
      <h1 {...head}>{t.keeper.title}</h1>
      <fieldset className="pair"><legend className="unseen">{t.keeper.title}</legend>{["woman", "man"].map((who) => <label key={who}><input type="radio" name="keeper" checked={d.keeper === who} onChange={() => { setWrong(null); put({ keeper: who }); }} /><span>{t.keeper[who]}</span></label>)}</fieldset>
      <div className="end"><button className="main" disabled={!d.keeper}>{d.keeper ? (edit ? t.done : t.next) : t.keeper.pick}</button></div>
    </form>
  );
}

export function Sell({ t, d, put, head, brand, products, lang, setWrong, next, edit }) {
  const flip = (id) => { setWrong(null); put((was) => ({ products: was.products.includes(id) ? was.products.filter((p) => p !== id) : [...was.products, id] })); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); next(); }}>
      <h1 {...head}>{t.sell.title(brand)}</h1>
      <p className="soft">{t.sell.how}</p>
      <div className="goods-list">{products.map((p) => <Tick key={p.id} checked={d.products.includes(p.id)} onChange={() => flip(p.id)}><Goods id={p.icon} size={60} /><span className="what"><b>{p.name[lang]}</b><small>{p.detail[lang]}</small></span><b className="cost">₹{p.price}</b></Tick>)}</div>
      <div className="end stick"><p className="fine">{t.sell.price(brand)}</p><button className="main" disabled={!d.products.length}>{!d.products.length ? t.sell.none : edit ? t.done : t.next}</button></div>
    </form>
  );
}

export function Look({ t, d, head, brand, areas, products, lang, busy, slow, send, go }) {
  const { allNight, open, close } = d, sending = busy === "send";
  const rows = [
    [t.look.stall, t.look.stallHow, 2], [t.look.name, <>{["en", "hi", "te"].map((l) => <span key={l} lang={l}>{d.names[l]}</span>)}</>, 3], [t.look.area, <><span>{areas.find((a) => a.id === d.area)?.name[lang]}</span>{d.place && <span>{t.look.placed}</span>}</>, 4],
    [t.look.hours, allNight ? t.place.night : `${clock(open, lang)} – ${clock(close, lang)}`, 4], [t.look.keeper, t.keeper[d.keeper], 5], [t.look.sells, listed(products.filter((p) => d.products.includes(p.id)).map((p) => p.name[lang]), lang), 6],
  ];
  return (
    <>
      <h1 {...head}>{t.look.title}</h1>
      <p className="soft">{t.look.how(brand)}</p>
      <dl>{rows.map(([name, value, step]) => <div key={name}><dt>{name}</dt><dd>{value}</dd><button disabled={sending} aria-label={`${t.look.change}: ${name}`} onClick={() => go(step)}>{t.look.change}</button></div>)}</dl>
      <div className="end stick"><button className="main" disabled={sending} onClick={send}>{sending ? (slow ? t.wait.slow : t.look.sending) : t.look.send(brand)}</button></div>
    </>
  );
}

// The end of the try-out: the finished stall is in the picture above.
export function Drawn({ t, head, again }) {
  return (
    <>
      <div className="standing" role="status"><h1 {...head}>{t.drawn.title}</h1><p className="lead">{t.drawn.next}</p><p className="soft">{t.drawn.gone}</p></div>
      <div className="end"><button className="main" onClick={again}>{t.drawn.again}</button><a className="quiet" href="/try/console">{t.drawn.console}</a><a className="quiet" href="/">{t.drawn.home}</a></div>
    </>
  );
}

export function Sent({ t, head, brand, lang, shop, shops, state, setState, open, add, fix }) {
  const [offline, setOffline] = useState(false), now = state?.state;
  // Asks again every few seconds, only while someone is looking.
  useEffect(() => {
    let end = false, timer, asking = false;
    async function ask() {
      clearTimeout(timer);
      if (end || asking || document.hidden) return;
      asking = true;
      let wait = 5000;
      try {
        const reply = await fetch("/api/join/state", { headers: { "x-shop-key": shop.key }, cache: "no-store" }), answer = await reply.json().catch(() => ({}));
        if (end) return;
        setOffline(false);
        if (reply.ok) { setState({ key: shop.key, ...answer }); if (!["waiting", "recording"].includes(answer.state)) wait = 30_000; }
        else if (answer.code === "key") { setState({ key: shop.key, state: "gone" }); return; }
      } catch { if (!end) setOffline(true); } finally { asking = false; }
      timer = setTimeout(ask, wait);
    }
    ask();
    document.addEventListener("visibilitychange", ask); addEventListener("online", ask);
    return () => { end = true; clearTimeout(timer); document.removeEventListener("visibilitychange", ask); removeEventListener("online", ask); };
  }, [shop.key]);
  const [title, text] = t.sent[now] ?? [t.sent.loading, null], again = now === "refused" || now === "gone";
  return (
    <>
      <div className="standing" role="status" data-state={now}>
        <h1 {...head}>{typeof title === "function" ? title(brand) : title}</h1>
        {text && <p className="lead">{text(brand)}</p>}
        {now === "recording" && state.total > 0 && <><div className="time"><i style={{ "--at": state.ready / state.total }} /></div><p>{t.sent.ready(state.ready, state.total)}</p></>}
      </div>
      {offline && <p className="soft" role="status">{t.sent.offline}</p>}
      {["waiting", "recording"].includes(now) && <p className="soft">{t.sent.open}</p>}
      {shops.length > 1 && <div className="yours"><h2>{t.sent.others}</h2>{shops.map((s) => <button key={s.key} aria-pressed={s.key === shop.key} onClick={() => open(s.key)}>{s.names[lang]}</button>)}</div>}
      {!again && now && <a className="mine" href={`/shop?key=${encodeURIComponent(shop.key)}`}>{t.sent.mine}</a>}
      <div className="end">{again && <button className="main" onClick={fix}>{t.sent.fix}</button>}<button onClick={add}>{t.sent.another}</button></div>
    </>
  );
}
