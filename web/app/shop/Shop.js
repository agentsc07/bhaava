"use client";
import { useEffect, useRef, useState } from "react";
import { record } from "./mic";
import { LANGUAGES, MOODS, WORDS, whyNot } from "./words";

const PATHS = {
  back: "M15 5l-7 7 7 7", play: "M7 5l12 7-12 7z", stop: "M7 7h10v10H7z", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4", tick: "M5 12.5l4.5 4.5L19 7.5",
};
const Icon = ({ id }) => <svg className="icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={PATHS[id]} /></svg>;

// The stall's own lamp: it burns brighter the louder you speak.
const Lamp = ({ lit }) => (
  <svg className="lamp" data-lit={lit} viewBox="0 0 200 150" aria-hidden="true">
    <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffc774" stopOpacity=".95" /><stop offset=".45" stopColor="#ffb14e" stopOpacity=".38" /><stop offset="1" stopColor="#ffb14e" stopOpacity="0" /></radialGradient></defs>
    <circle className="glow" cx="100" cy="82" r="66" fill="url(#glow)" />
    <path className="cord" d="M100 0v48" /><circle className="bulb" cx="100" cy="80" r="15" /><path className="shade" d="M88 46h24l22 30H66z" />
  </svg>
);

// One player for the page. It is woken inside the tap, so iPhone lets it play once the sound arrives a moment later.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
function usePlayer() {
  const audio = useRef(null), url = useRef(null), turn = useRef(0), [playing, setPlaying] = useState(null);
  useEffect(() => () => { turn.current += 1; audio.current?.pause(); if (url.current) URL.revokeObjectURL(url.current); }, []);
  const stop = () => { turn.current += 1; audio.current?.pause(); setPlaying(null); };
  async function play(id, get) {
    if (playing?.id === id) return stop();
    stop();
    const mine = turn.current, player = (audio.current ??= new Audio());
    player.onended = null; player.src = SILENCE; player.play().catch(() => {});
    setPlaying({ id, waiting: true });
    try {
      const blob = await get();
      if (mine !== turn.current) return;
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = player.src = URL.createObjectURL(blob);
      player.onended = () => mine === turn.current && setPlaying(null);
      await player.play();
      if (mine === turn.current) setPlaying({ id });
    } catch (error) { if (mine === turn.current) { setPlaying(null); throw error; } }
  }
  return { playing, play, stop };
}

// Record, play back, record again or send. `least` is when a recording is long enough, `most` is when it stops by itself.
function Mic({ t, least, most, disabled, note, send, sending, busy, onStart, onSend }) {
  const [phase, setPhase] = useState("idle"), [secs, setSecs] = useState(0), [take, setTake] = useState(null), [wrong, setWrong] = useState("");
  const box = useRef(null), live = useRef(null), gone = useRef(false), player = usePlayer(), long = least >= 5;
  useEffect(() => { gone.current = false; return () => { gone.current = true; live.current?.stop(); }; }, []);
  async function start() {
    player.stop(); setTake(null); setWrong(""); setSecs(0); setPhase("asking"); onStart?.();
    try {
      live.current = await record(most, (seconds, level) => { box.current?.style.setProperty("--level", level.toFixed(2)); setSecs(Math.floor(seconds * 5) / 5); });
      if (gone.current) return live.current.stop();
      setPhase("on");
      const made = await live.current.done;
      if (gone.current) return;
      if (made.loud < 0.0015) setWrong(t.mic.quiet); else if (made.seconds < least) setWrong(long ? t.errors.short : t.mic.cut); else setTake(made);
    } catch (error) { setWrong(error.name === "NotAllowedError" ? t.mic.blocked : error.name === "NotFoundError" ? t.mic.none : t.mic.cut); }
    live.current = null; box.current?.style.setProperty("--level", "0"); setPhase("idle");
  }
  const on = phase === "on", enough = secs >= least, status = busy ? sending : on ? (long && !enough ? (secs < 1 ? t.mic.go : t.mic.soon(Math.ceil(least - secs))) : long ? t.mic.ready : t.mic.go) : phase === "asking" ? t.mic.asking : take ? t.consent.heard : note;
  return (
    <div className="mic" ref={box} data-on={on}>
      <Lamp lit={on} />
      {long && <div className="time"><div className="bar" style={{ "--at": Math.min(1, (take ? take.seconds : secs) / most), "--least": least / most }} data-enough={enough}><i /></div><b>{Math.floor(take ? take.seconds : secs)}<span> / {most}</span></b></div>}
      <p role="status">{status}</p>
      {wrong && <p className="wrong" role="alert">{wrong}</p>}
      {take && !on ? (
        <div className="pair">
          <button className="main" disabled={busy} onClick={() => { player.stop(); onSend(take.blob); }}>{busy ? sending : send}</button>
          <button disabled={busy} onClick={() => player.play("take", async () => take.blob).catch(() => setWrong(t.errors.play))}><Icon id={player.playing ? "stop" : "play"} />{player.playing ? t.mic.pause : t.mic.play}</button>
          <button disabled={busy} onClick={start}><Icon id="mic" />{t.mic.again}</button>
        </div>
      ) : (
        <button className="main big" disabled={disabled || phase === "asking" || (on && long && !enough)} onClick={on ? () => live.current?.stop() : start}><Icon id={on ? "stop" : "mic"} />{on ? t.mic.stop : t.mic.start}</button>
      )}
    </div>
  );
}

export default function Shop({ secret, first }) {
  const [shop, setShop] = useState(first), [lang, setLang] = useState(first.lang), t = WORDS[lang];
  const missing = (s) => MOODS.findIndex((m) => !s.voices.includes(m));
  const [at, setAt] = useState(() => ({ step: !first.consent ? 0 : missing(first) >= 0 ? 1 : 4, clip: Math.max(0, missing(first)) }));
  const [busy, setBusy] = useState(false), [wrong, setWrong] = useState(null), [note, setNote] = useState("");
  const [gone, setGone] = useState(first.off && !first.consent), dialog = useRef(null), top = useRef(null), moved = useRef(false);

  // Every answer brings the shop's current state, so the page always shows what the server really has.
  async function call(path, body, raw) {
    let reply;
    try { reply = await fetch(`/api/shop${path}`, { method: body === undefined ? "GET" : "POST", headers: { "x-shop-key": secret, ...(!(body instanceof FormData) && body !== undefined && { "content-type": "application/json" }) }, body: body === undefined || body instanceof FormData ? body : JSON.stringify(body) }); }
    catch { throw { code: "offline" }; }
    if (!reply.ok) throw await reply.json().catch(() => ({ code: "sorry" }));
    if (raw) return reply;
    const answer = await reply.json();
    setShop(answer.shop);
    return answer;
  }
  async function act(job) {
    setBusy(true); setWrong(null); setNote("");
    try { return await job(); } catch (error) { setWrong(error.code ? error : { code: "sorry" }); return null; } finally { setBusy(false); }
  }
  const form = (blob, more) => { const f = new FormData(); f.set("audio", blob, "clip.wav"); f.set("lang", lang); for (const [k, v] of Object.entries(more ?? {})) f.set(k, v); return f; };
  function go(step, clip = 0) { setWrong(null); setNote(""); setAt({ step, clip }); moved.current = true; }
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // After a step, the new heading is where reading starts.
  useEffect(() => { if (!moved.current) return; window.scrollTo(0, 0); top.current?.focus({ preventScroll: true }); }, [at, gone]);

  const { step, clip } = at, mood = MOODS[clip], some = shop.voices.length > 0 || shop.undeleted > 0;
  const back = step === 1 && clip > 0 ? () => go(1, clip - 1) : step === 2 ? () => go(1, 3) : step > 0 ? () => go(step - 1) : null;
  const onward = () => (clip < 3 ? go(1, clip + 1) : go(2));
  const head = { ref: top, tabIndex: -1 };
  async function drop() {
    const had = some;
    const answer = await act(() => call("/forget", {}));
    dialog.current?.close();
    if (!answer) return;
    moved.current = true;
    if (had) setGone(true); else go(0);
  }

  return (
    <main className="keeper" lang={lang}>
      <header>
        <p className="sign">{shop.name[lang]}</p>
        <div className="langs" role="group" aria-label={t.language}>{Object.entries(LANGUAGES).map(([id, name]) => <button key={id} lang={id} aria-pressed={id === lang} onClick={() => setLang(id)}>{name}</button>)}</div>
      </header>

      {gone ? (
        <section className="step">
          <h1 {...head}>{shop.undeleted ? t.drop.offTitle : t.drop.gone}</h1>
          <p>{shop.undeleted ? t.drop.offText : shop.off ? t.drop.goneText : t.drop.backDone}</p>
          {shop.undeleted > 0 && <div className="alarm" role="alert"><p>{t.drop.left(shop.undeleted)}</p><button disabled={busy} onClick={() => act(() => call("/forget", { retry: true }))}>{busy ? t.drop.doing : t.drop.retry}</button></div>}
          <div className="pair">
            {shop.off && <button className="main" disabled={busy} onClick={() => act(() => call("/back", {}))}>{t.drop.back}</button>}
            <button disabled={busy} onClick={() => { setGone(false); go(0); }}>{t.drop.again}</button>
          </div>
        </section>
      ) : (
        <>
          <nav className="where" aria-label={t.step(step + 1, 5, t.steps[step])}>
            {back ? <button className="back" onClick={back} disabled={busy}><Icon id="back" />{t.back}</button> : <span />}
            <p>{t.step(step + 1, 5, t.steps[step])}</p>
            <div className="bars" aria-hidden="true">{t.steps.map((name, i) => <i key={name} style={{ "--full": i < step ? 1 : i > step ? 0 : i === 1 ? (clip + 1) / 5 : 0.5 }} />)}</div>
          </nav>
          <section className="step" key={`${step}-${clip}`}>
            {step === 0 && <Consent {...{ t, head, busy, shop }} send={(blob, more) => act(async () => { const s = (await call("/consent", form(blob, more))).shop; go(1, Math.max(0, missing(s))); })} on={() => go(1, Math.max(0, missing(shop)))} start={() => setWrong(null)} />}
            {step === 1 && (
              <>
                <h1 {...head}>{t.clips[mood][0]}<small>{t.clips.count(clip + 1)}</small></h1>
                <p className="scene">{t.clips[mood][1]}</p>
                <p className="soft">{t.clips.how}</p>
                {shop.voices.includes(mood) && <div className="have"><Icon id="tick" /><p>{t.clips.have}</p><button disabled={busy} onClick={onward}>{t.clips.keep}</button></div>}
                <Mic key={mood} t={t} least={10} most={15} send={t.clips.use} sending={t.clips.making} busy={busy} onStart={() => setWrong(null)} onSend={(blob) => act(async () => { await call("/clip", form(blob, { mood })); onward(); })} />
                {!shop.voices.includes(mood) && <button className="quiet" disabled={busy} onClick={onward}>{t.later}</button>}
              </>
            )}
            {step === 2 && <Talk {...{ t, head, busy, shop, act, call, form }} on={() => go(3)} start={() => setWrong(null)} />}
            {step === 3 && <Hear {...{ t, head, shop, lang, call, setWrong }} on={() => go(4)} />}
            {step === 4 && <Use {...{ t, head, busy, shop, act, call, note }} back={async () => { if (await act(() => call("/back", {}))) setNote(t.drop.backDone); }} />}
            {wrong && <p className="wrong" role="alert">{whyNot(t.errors, wrong)}</p>}
          </section>
        </>
      )}

      <footer>
        {!gone && (some || shop.consent) && <button className="drop" disabled={busy} onClick={() => dialog.current.showModal()}>{some ? t.drop.button : t.drop.takeBack}</button>}
        <p>{t.invented(shop.name[lang])}</p>
      </footer>
      <dialog ref={dialog} aria-labelledby="drop-title" onCancel={(event) => busy && event.preventDefault()}>
        <h2 id="drop-title">{some ? t.drop.title : t.drop.takeBack}</h2>
        <p>{some ? t.drop.what : t.drop.whatNone}</p>
        {wrong && <p className="wrong" role="alert">{whyNot(t.errors, wrong)}</p>}
        <div className="pair"><button className="danger" disabled={busy} onClick={drop}>{busy ? t.drop.doing : some ? t.drop.yes : t.drop.yesNone}</button><button disabled={busy} autoFocus onClick={() => dialog.current.close()}>{t.drop.no}</button></div>
      </dialog>
    </main>
  );
}

const Tick = ({ checked, onChange, children }) => <label className="tick"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span><Icon id="tick" /></span>{children}</label>;

function Consent({ t, head, busy, shop, send, on, start }) {
  const [own, setOwn] = useState(shop.consent), [read, setRead] = useState(shop.consent), both = own && read;
  return (
    <>
      <h1 {...head}>{t.consent.title}</h1>
      <dl>{t.consent.parts.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
      {shop.consent ? <button className="main big" onClick={on}>{t.next}</button> : (
        <>
          <Tick checked={own} onChange={setOwn}>{t.consent.own}</Tick>
          <Tick checked={read} onChange={setRead}>{t.consent.read}</Tick>
          <h2>{t.consent.aloud}</h2>
          <Mic t={t} least={0.5} most={6} disabled={!both} note={both ? t.consent.say : t.consent.first} send={t.consent.send} sending={t.consent.sending} busy={busy} onStart={start} onSend={(blob) => (both ? send(blob, { own: "yes", read: "yes" }) : null)} />
        </>
      )}
    </>
  );
}

function Talk({ t, head, busy, shop, act, call, form, on, start }) {
  const [found, setFound] = useState(null), [off, setOff] = useState(new Set());
  const known = shop.words.map((word) => ({ word })), list = [...known, ...(found ?? []).filter((f) => !shop.words.includes(f.word))];
  const flip = (word) => setOff((was) => { const now = new Set(was); if (!now.delete(word)) now.add(word); return now; });
  const save = () => act(async () => { await call("/words", { words: list.filter((w) => !off.has(w.word)) }); on(); });
  const words = <div className="words">{list.map(({ word }) => <Tick key={word} checked={!off.has(word)} onChange={() => flip(word)}>{word}</Tick>)}</div>;
  if (found) return (
    <>
      <h1 {...head}>{t.talk.found}</h1>
      <p>{found.length ? t.talk.choose : t.talk.none}</p>
      {words}
      <p className="soft">{t.talk.gone}</p>
      <div className="pair"><button className="main" disabled={busy} onClick={save}>{list.length ? t.talk.save : t.next}</button><button disabled={busy} onClick={() => setFound(null)}><Icon id="mic" />{t.mic.again}</button></div>
    </>
  );
  return (
    <>
      <h1 {...head}>{t.talk.title}</h1>
      <p className="scene">{t.talk.how}</p>
      <Mic t={t} least={10} most={60} send={t.talk.send} sending={t.talk.sending} busy={busy} onStart={start} onSend={(blob) => act(async () => setFound((await call("/talk", form(blob))).words))} />
      <button className="quiet" disabled={busy} onClick={on}>{t.later}</button>
    </>
  );
}

function Hear({ t, head, shop, lang, call, setWrong, on }) {
  const [say, setSay] = useState(lang), [seen, setSeen] = useState({}), player = usePlayer(), cache = useRef({});
  function hear(mood, who) {
    const id = `${say}-${mood}-${who}`;
    setWrong(null);
    player.play(id, async () => {
      if (cache.current[id]) return cache.current[id];
      const reply = await call(`/hear?mood=${mood}&lang=${say}&who=${who}`, undefined, true);
      setSeen((was) => ({ ...was, [id]: { ok: reply.headers.get("x-check") === "ok", text: decodeURIComponent(reply.headers.get("x-text")) } }));
      return (cache.current[id] = await reply.blob());
    }).catch((error) => setWrong(error.code && typeof error.code === "string" ? error : { code: "play" }));
  }
  return (
    <>
      <h1 {...head}>{t.hear.title}</h1>
      <p className="soft">{t.hear.how}</p>
      <div className="langs" role="group" aria-label={t.hear.in}>{Object.entries(LANGUAGES).map(([id, name]) => <button key={id} lang={id} aria-pressed={id === say} onClick={() => { player.stop(); setSay(id); }}>{name}</button>)}</div>
      <ul className="moods">{MOODS.map((mood) => {
        const mine = seen[`${say}-${mood}-mine`], text = (mine ?? seen[`${say}-${mood}-usual`])?.text;
        return (
          <li key={mood}>
            <h2>{t.hear.moods[mood]}</h2>
            <div>{["mine", "usual"].map((who) => {
              const id = `${say}-${mood}-${who}`, now = player.playing?.id === id, none = who === "mine" && !shop.voices.includes(mood);
              return <button key={who} disabled={none} aria-pressed={now} aria-label={`${t.hear.moods[mood]}: ${none ? t.hear.missing : t.hear[who]}`} onClick={() => hear(mood, who)}>{!none && <Icon id={now ? "stop" : "play"} />}{now && player.playing.waiting ? t.hear.wait : none ? t.hear.missing : t.hear[who]}</button>;
            })}</div>
            {text && <p lang={say}>{text}</p>}
            {mine && !mine.ok && <p className="caution">{t.hear.failed}</p>}
          </li>
        );
      })}</ul>
      <button className="main big" onClick={on}>{t.next}</button>
    </>
  );
}

function Use({ t, head, busy, shop, act, call, note, back }) {
  const { total, ready, failed } = shop.recorded, left = total - ready - failed, [stopped, setStopped] = useState(false), asked = useRef(call);
  asked.current = call;
  // Nothing records in the background: while this page is open it keeps asking for a few more seconds of work.
  useEffect(() => {
    if (!shop.own || shop.off || left < 1) return;
    let end = false;
    (async () => {
      while (!end) {
        try { const answer = await asked.current("/work", {}); if (end) return; setStopped(answer.stopped); await new Promise((r) => setTimeout(r, answer.stopped ? 30_000 : 1000)); }
        catch { await new Promise((r) => setTimeout(r, 5000)); }
      }
    })();
    return () => { end = true; };
  }, [shop.own, shop.off, left < 1]);
  return (
    <>
      <h1 {...head}>{t.use.title}</h1>
      {shop.off && <div className="alarm"><p>{t.use.adsOff}</p><button disabled={busy} onClick={back}>{t.drop.back}</button></div>}
      {note && <p className="have" role="status"><Icon id="tick" />{note}</p>}
      <button className="switch" role="switch" aria-checked={shop.own} disabled={busy || !shop.voices.length} onClick={() => act(() => call("/own", { on: !shop.own }))}><i /><span>{!shop.voices.length ? t.errors.noVoice : shop.own ? t.use.on : t.use.off}</span></button>
      <p className="soft">{t.use.what}{shop.voices.length < 4 && ` ${t.use.missing}`}</p>
      {shop.own && total > 0 && (
        <div className="progress">
          <p role="status">{left ? t.use.done(ready, total) : failed ? t.use.done(ready, total) : t.use.all}</p>
          <div className="bar" data-enough="true" style={{ "--at": (ready + failed) / total }}><i /></div>
          {failed > 0 && <p>{t.use.failed(failed)}</p>}
          {left > 0 && <p className="soft">{stopped ? t.use.stopped : t.use.wait}</p>}
        </div>
      )}
    </>
  );
}
