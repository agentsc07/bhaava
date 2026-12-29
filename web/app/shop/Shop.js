"use client";
import { useEffect, useRef, useState } from "react";
import { describe } from "../../lib/plain";
import { Goods } from "../scene/Goods";
import Stall from "../scene/Stall";
import { Icon } from "./parts";
import { PLAIN } from "./plainwords";
import { Add, Bring, Hours, Languages, Limit, Neighbours, Offers, Sell } from "./Screens";
import { TRY_SHOP } from "./sample";
import Tell from "./Tell";
import Voice from "./Voice";
import { LANGUAGES } from "./words";

const EVERY_MS = 2000, SCREENS = ["sell", "offers", "hours", "neighbours", "limit", "languages", "voice", "bring"];
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

// `sample` is the shop anyone may try, at /try/shop. What they change is sealed by the server and held in this tab; nothing is written down anywhere.
const TAB = "bhaava-try-shop", ALONE = ["voice", "bring"];
const kept = { read: () => { try { return sessionStorage.getItem(TAB) ?? ""; } catch { return ""; } }, write: (state) => { try { sessionStorage.setItem(TAB, state); } catch { /* private window: it lasts until the page is left */ } } };

export default function Shop({ secret, first, sample = false }) {
  const [lang, setLang] = useState(PLAIN[first.lang] ? first.lang : "en"), t = PLAIN[lang], spoken = PLAIN[first.lang] || ["ta", "kn"].includes(first.lang) ? first.lang : "en";
  const [now, setNow] = useState(null), [board, setBoard] = useState(null), [screen, setScreen] = useState("today"), [topic, setTopic] = useState("");
  const [wrong, setWrong] = useState(null), [offline, setOffline] = useState(false), [note, setNote] = useState(null), [busy, setBusy] = useState(false), [tell, setTell] = useState(null), [sound, setSound] = useState(false), [later, setLater] = useState([]), [readying, setReadying] = useState([]);
  const top = useRef(null), audio = useRef(null), queue = useRef([]), playing = useRef(false), known = useRef(null), poll = useRef(null), telling = useRef(false), language = useRef(lang), me = useRef(first), mine = useRef(null);
  telling.current = Boolean(tell); language.current = lang;

  async function api(path, body, raw) {
    const form = body instanceof FormData;
    let reply;
    if (sample) return trying(path, body, raw);
    try { reply = await fetch(`/api/shop${path}`, { method: body === undefined ? "GET" : "POST", cache: "no-store", headers: { "x-shop-key": secret, ...(!form && body !== undefined && { "content-type": "application/json" }) }, body: body === undefined || form ? body : JSON.stringify(body) }); }
    catch { throw { code: "offline" }; }
    if (!reply.ok) throw await reply.json().catch(() => ({ code: "sorry" }));
    return raw ? reply.blob() : reply.json();
  }

  async function trying(path, body, raw) {
    const [at, query] = path.split("?"), form = body instanceof FormData ? body : null, sent = { ...body, ...Object.fromEntries(new URLSearchParams(query)), tab: (mine.current ??= kept.read()) };
    form?.set("tab", sent.tab);
    let reply;
    try { reply = await fetch(`/api/try/shop${at}`, { method: "POST", cache: "no-store", ...(form ? { body: form } : { headers: { "content-type": "application/json" }, body: JSON.stringify(sent) }) }); } catch { throw { code: "offline" }; }
    if (!reply.ok) throw await reply.json().catch(() => ({ code: "sorry" }));
    if (raw) return reply.blob();
    const { tab, ...answer } = await reply.json();
    // Only a change moves what this tab holds: a slower look at the page must never put an older one back.
    if (["/tell", "/change", "/undo"].includes(at)) { mine.current = tab; kept.write(tab); }
    return answer;
  }

  // ---- Sound. One player, woken by the first tap, so a phone lets it speak later ----
  function wake() {
    if (audio.current) return;
    audio.current = new Audio(SILENCE); audio.current.play().catch(() => {}); setSound(true);
  }
  const voice = {
    stop() { voice.turn.current += 1; const player = audio.current; if (player) { player.pause(); player.onended?.(); } },
    async say(body) {
      if (!audio.current) return;
      const player = audio.current, mine = (voice.turn.current += 1), url = URL.createObjectURL(await api("/say", body, true));
      if (mine !== voice.turn.current) return URL.revokeObjectURL(url);
      await new Promise((resolve) => { player.onended = () => { player.onended = null; resolve(); }; player.onerror = resolve; player.src = url; player.play().catch(resolve); });
      URL.revokeObjectURL(url);
    },
    turn: useRef(0),
  };
  // New orders are read out one after another, never over a conversation.
  async function announce() {
    if (playing.current || !audio.current) return;
    playing.current = true;
    while (queue.current.length && !telling.current) await voice.say({ order: queue.current.shift(), lang: spoken }).catch(() => {});
    playing.current = false;
  }

  // ---- Today, asked for every two seconds while someone is looking ----
  function got(next) {
    setNow(next); setOffline(false);
    const fresh = next.orders.filter((o) => o.state === "new").map((o) => o.id).reverse();
    if (known.current) queue.current.push(...fresh.filter((id) => !known.current.has(id)));
    known.current = new Set([...(known.current ?? []), ...fresh]);
    announce();
  }
  useEffect(() => {
    let end = false, timer, asking = false;
    async function ask() {
      clearTimeout(timer);
      if (end || asking || document.hidden) return;
      asking = true;
      try { const next = await api(`/today?lang=${language.current}`); if (!end) got(next); } catch (error) { if (!end) { if (error.code === "offline") setOffline(true); else if (error.code === "key") setWrong(error); } } finally { asking = false; }
      if (!sample) timer = setTimeout(ask, EVERY_MS); // the sample shop has no orders to wait for
    }
    poll.current = ask; ask();
    if (!sample) document.addEventListener("visibilitychange", ask);
    return () => { end = true; clearTimeout(timer); document.removeEventListener("visibilitychange", ask); };
  }, []);
  const look = () => api(`/board?lang=${language.current}`).then(setBoard).catch(setWrong);
  const again = () => { look(); poll.current?.(); };
  useEffect(() => { document.documentElement.lang = lang; again(); }, [lang]);
  useEffect(() => { if (now?.last) look(); }, [now?.last?.id, now?.last?.state]);
  useEffect(() => { if (!tell) announce(); }, [tell]);
  // A new offer is recorded while this page is open.
  const making = now?.last?.making, left = making ? making.total - making.ready - making.failed : 0, joining = now?.joining, work = left > 0 || (joining ? joining.total - joining.ready - joining.failed > 0 : false);
  useEffect(() => {
    if (!work) return;
    let end = false;
    (async () => { while (!end) { let rest = 500; try { if ((await api("/make", {})).stopped) rest = 30_000; } catch { rest = 5000; } await new Promise((r) => setTimeout(r, rest)); } })();
    return () => { end = true; };
  }, [work]);

  // ---- Moving about: every screen is a step in the phone's own history, so its back button works ----
  const put = (to) => { setScreen(to); setWrong(null); setNote(null); setTell(null); window.scrollTo(0, 0); requestAnimationFrame(() => top.current?.focus({ preventScroll: true })); };
  const go = (to) => { if (to === screen) return put(to); if (to === "today" && history.state?.screen) return history.back(); history[screen === "today" ? "pushState" : "replaceState"]({ ...history.state, screen: to }, ""); put(to); };
  useEffect(() => {
    if (history.state?.screen) setScreen(history.state.screen);
    const pop = ({ state }) => put(state?.screen ?? "today");
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);

  // A button on a plain screen. The server checks it the same way it checks a spoken change.
  async function change(what) {
    wake(); setBusy(true); setWrong(null); setNote(null);
    try {
      const answer = await api("/change", { change: what, lang });
      if (answer.step === "confirm") setTell(answer); else setNote(answer);
      await look(); poll.current?.();
      return answer.step === "done";
    } catch (error) { setWrong(error); return false; } finally { setBusy(false); }
  }
  async function undo() { setBusy(true); setNote(null); try { setNote(await api("/undo", { lang, id: now.last.id })); await look(); poll.current?.(); } catch (error) { setWrong(error); } finally { setBusy(false); } }
  async function ready(id) {
    setReadying((was) => [...was, id]);
    try { got(await api("/ready", { id, lang })); } catch (error) { setWrong(error); } finally { setReadying((was) => was.filter((x) => x !== id)); }
  }
  const speak = () => { wake(); setTell({}); }, tap = (text) => { wake(); setTell({ text }); };
  const product = (id) => { const p = board?.items.find((x) => x.id === id); return p?.name[lang] ?? p?.name.en ?? id; };
  const own = sample && TRY_SHOP[lang];
  const waiting = now?.orders.filter((o) => o.state === "new") ?? [], done = now?.orders.filter((o) => o.state !== "new") ?? [], last = now?.last;
  const lines = board?.plan && describe({ ...board.plan, lang }).filter((p) => p.part !== "money" || board.daily !== null).map((p) => p.text).join(" "), wish = !sample && now?.wants.find((w) => t.topics[w.topic] && !later.includes(w.topic));
  const Making = last && (
    <div className="change" data-state={last.state}>
      <p><b>{last.text}</b></p>
      <p role="status">{last.state === "asked" ? t.asked(last.brand) : last.state === "refused" ? t.refused(last.brand) : last.state === "drafted" || last.kind === "product" ? t.drafted : making?.total ? (left > 0 ? t.making(making.ready, making.total) : making.failed ? t.failed : t.live) : sample ? own.only : null}</p>
      {making?.total > 0 && left > 0 && <div className="bar" data-enough="true" style={{ "--at": (making.ready + making.failed) / making.total }}><i /></div>}
      <div className="act">{last.state === "done" && last.kind !== "product" && <button disabled={busy} onClick={undo}><Icon id="undo" />{t.undo}</button>}{making?.failed > 0 && left < 1 && <button disabled={busy} onClick={() => api("/make", { retry: true }).then(() => poll.current?.()).catch(setWrong)}>{t.retry}</button>}</div>
    </div>
  );
  // The shop itself stands on its own page. Its board shows what changed last, so a shopkeeper sees the change where a customer will.
  const offer = board?.offers.find((o) => o.mine) ?? null, shown = board && (board.items.find((x) => offer && x.icon === offer.icon && x.here) ?? board.items.find((x) => x.here)), cut = offer && shown && offer.icon === shown.icon ? /\d+/.exec(offer.text.slice(offer.text.indexOf(",")))?.[0] : null;
  const Window = first.face && (
    <aside className="window" aria-hidden="true"><Stall shape="card" scene={board && !shown ? "closed" : cut ? "cheerful" : "opening"} time="noon" look={first.face.look} keeper={first.face.keeper} street={first.face.street} lang={lang} signText={first.name[lang] ?? first.name.en}
      product={shown ? { icon: shown.icon, name: shown.name[lang] ?? shown.name.en, price: cut ? Number(cut) : shown.price, ...(cut && { was: shown.price }), lines: [first.name[lang] ?? first.name.en] } : null} /></aside>
  );
  const parts = { sample, t, lang, board, busy, change, api, go, setWrong }, Part = { sell: Sell, offers: Offers, hours: Hours, neighbours: Neighbours, limit: Limit, languages: Languages, bring: Bring, add: Add }[screen];
  const title = screen === "today" ? null : screen === "voice" ? null : screen === "add" ? t.add_.title : t[screen].title;

  return (
    <main className="keeper" lang={lang} data-screen={screen} data-sample={sample || undefined}>
      <header>
        <p className="sign">{first.name[lang] ?? first.name.en}</p>
        <div className="langs" role="group" aria-label={t.page}>{Object.entries(LANGUAGES).map(([id, name]) => <button key={id} lang={id} aria-pressed={id === lang} onClick={() => setLang(id)}>{name}</button>)}</div>
      </header>
      {Window}
      {screen !== "today" && <button className="back home" onClick={() => go("today")}><Icon id="back" />{t.back}</button>}

      {screen === "voice" ? <Voice secret={secret} first={me.current} keep={(s) => { me.current = s; }} lang={lang} /> : (
        <section className="step" key={screen}>
          {title && <h1 ref={top} tabIndex={-1}>{title}</h1>}
          {offline && <p className="wrong" role="alert">{t.errors.offline}</p>}
          {wrong && <p className="wrong" role="alert">{t.errors[wrong.code] ?? t.errors.sorry}</p>}
          {note && <p className="have" role="status"><Icon id="tick" />{note.text}</p>}
          {screen === "today" ? (
            <>
              <h1 ref={top} tabIndex={-1} className={waiting.length ? "" : "calm"}>{waiting.length ? t.waiting(waiting.length) : now ? t.none : t.today}</h1>
              {now && now.state !== "live" && <p className="alarm">{t.wait}</p>}
              {now?.state === "live" && now.off && <div className="alarm"><p>{t.off}</p><button disabled={busy} onClick={() => api("/back", {}).then(again).catch(setWrong)}>{t.putBack}</button></div>}
              {joining && <div className="change"><p role="status">{t.first(joining.ready, joining.total)}</p><div className="bar" data-enough="true" style={{ "--at": (joining.ready + joining.failed) / joining.total }}><i /></div>{!work && <button disabled={busy} onClick={() => api("/make", { retry: true }).then(() => poll.current?.()).catch(setWrong)}>{t.retry}</button>}</div>}
              {now?.closed && <div className="alarm"><p>{t.closed}</p><button disabled={busy} onClick={() => change({ change: "open" })}>{t.open}</button></div>}
              {!sound && !sample && <button className="hearing" onClick={wake}><Icon id="sound" /><span>{t.sound}</span></button>}
              <ul className="orders" aria-live="polite">{waiting.map((o) => (
                <li key={o.id}>
                  <Goods id={o.icon} size={72} />
                  <div><b>{o.n} × {o.name[lang] ?? o.name.en}</b><span>₹{o.price * o.n} · {ago(t, o.made, now.now)}</span>{o.via && <span className="via">{t.from(o.via[lang] ?? o.via.en)}</span>}</div>
                  <button className="main big" disabled={readying.includes(o.id)} onClick={() => ready(o.id)}><Icon id="tick" />{t.ready}</button>
                </li>
              ))}</ul>
              {now && !waiting.length && !done.length && <p className="soft">{sample ? own.about : t.noneMore}</p>}
              {last && Making}
              {sample && <section className="taps"><h2>{own.title}</h2>{own.say(late()).map((text) => <button key={text} onClick={() => tap(text)}>{text}</button>)}</section>}
              {wish && <div className="wish"><p>{t.wants(wish.n, t.topics[wish.topic])}</p><div className="two"><button className="main" onClick={() => { setTopic(wish.topic); go("add"); }}>{t.add}</button><button onClick={() => setLater([...later, wish.topic])}>{t.notNow}</button></div></div>}
              {now?.free > 0 && <p className="free"><b>{t.free(now.free)}</b> <span>{t.freeWhy}</span></p>}
              {done.length > 0 && <ul className="done">{done.slice(0, 5).map((o) => <li key={o.id}><Icon id="tick" /><span>{o.n} × {o.name[lang] ?? o.name.en}</span><em>{t.isReady}</em></li>)}</ul>}
              <nav className="menu" aria-label={t.more}>
                <h2>{t.more}</h2>
                {lines && <p className="soft">{lines}</p>}
                <div>{SCREENS.filter((id) => !sample || !ALONE.includes(id)).map((id) => <button key={id} onClick={() => go(id)}><Icon id={id} />{t.screens[id]}</button>)}</div>
              </nav>
            </>
          ) : Part && (board || ["bring", "add"].includes(screen)) ? <Part {...parts} topic={topic} done={() => { setTopic(""); go("today"); }} /> : <p role="status">{t.thinking}</p>}
          {screen !== "today" && t.hint[screen] && <p className="soft hint">{t.or}: “{t.hint[screen]}”</p>}
        </section>
      )}
      {!["voice", "add"].includes(screen) && <div className="ask"><button className="main" onClick={speak}><Icon id="mic" />{t.tell}</button>{sample && <a href="/try/join">{own.draw}</a>}</div>}
      {tell && <Tell {...{ t, lang, api, voice }} start={tell.step ? tell : null} text={tell.text} names={product} making={Making} live={making?.total > 0 && left < 1 && !making.failed} onShow={(to) => (to === "orders" ? put("today") : go(to))} onClose={() => { voice.stop(); setTell(null); }} onDone={again} />}
      {screen === "today" && <footer>{sample ? <a href="/">{own.home}</a> : <p>{t.sample}</p>}</footer>}
    </main>
  );
}
// After about half past eight “till 9 tonight” is over or nearly so.
const late = () => { const now = new Date(Date.now() + 330 * 60_000).toISOString().slice(11, 16); return now >= "20:30" || now < "04:00"; };
const ago = (t, made, now) => { const n = Math.floor((now - made) / 60_000); return n < 1 ? t.now : t.ago(n); };
