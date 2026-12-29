"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_AREA } from "../ask/words";
import { APPS } from "./content";
import { Music, News, Story, Video } from "./apps";
import { Icon } from "./art";
import How from "./How";
import { WORLDS, worldVars } from "../scene/worlds";

const SCREENS = { music: Music, story: Story, video: Video, news: News };
const WAIT = 6, TICK = 0.25, LEAVE = 520;
const SPEEDS = [1, 1.25, 1.5, 0.75];

const fresh = (id) => {
  if (!APPS[id].items) return { on: false, liked: [] };
  const i = APPS[id].items.findIndex((item) => item.start);
  return { i, t: APPS[id].items[i].start, on: true, liked: [], speed: 1 };
};

const TIMES = { now: "Now", afternoon: "Afternoon", night: "Late night" };
const FIXED = { afternoon: "15:10", night: "23:40" };
const clockNow = () => new Date().toTimeString().slice(0, 5);
const slotAt = (hhmm) => (Number(hhmm.slice(0, 2)) >= 20 || Number(hhmm.slice(0, 2)) < 5 ? "night" : "day");

const aboutOf = (id, i) => { const app = APPS[id], item = app.items?.[i]; return id === "story" ? app.title : id === "news" ? app.match.title : item ? `${item.title}, by ${item.by}` : ""; };

export default function Demo({ fonts }) {
  const [id, setId] = useState("music");
  const [time, setTime] = useState("now");
  const [clock, setClock] = useState("12:00"); // the viewer's own clock, read after the first render so the server's never shows
  const [states, setStates] = useState(() => Object.fromEntries(Object.keys(APPS).map((k) => [k, fresh(k)])));
  const [phase, setPhase] = useState("before"); // before, ad, leaving, after
  const [wait, setWait] = useState(WAIT);
  const [shut, setShut] = useState(false); // no shop is open, or every ad is paused: the slot stays empty
  const [told, setTold] = useState({ how: null, step: null, mood: undefined, run: 0 }); // what the ad says about its own choice, for the panel beside it
  const frame = useRef(null), screen = useRef(null), asked = useRef(false), held = useRef(false);

  const app = APPS[id], state = states[id], Screen = SCREENS[id];
  const items = app.items, hour = FIXED[time] ?? clock, when = slotAt(hour);
  const inAd = phase === "ad" || phase === "leaving";
  const about = aboutOf(id, state.i); // only the title on the page, so the hello can fit the moment

  const change = useCallback((patch) => setStates((all) => ({ ...all, [id]: { ...all[id], ...patch(all[id]) } })), [id]);
  const pick = (i) => change(() => ({ i, t: 0, on: true }));
  const s = {
    ...state,
    pick,
    go: (n) => pick((state.i + n + items.length) % items.length),
    seek: (t) => change(() => ({ t })),
    toggle: () => change((now) => ({ on: !now.on })),
    like: () => change((now) => ({ liked: now.liked.includes(now.i) ? now.liked.filter((k) => k !== now.i) : [...now.liked, now.i] })),
    faster: () => change((now) => ({ speed: SPEEDS[(SPEEDS.indexOf(now.speed) + 1) % SPEEDS.length] })),
  };

  // The console's preview opens straight on the kind of site the brand picked.
  useEffect(() => { const site = new URLSearchParams(location.search).get("site"); if (Object.hasOwn(APPS, site)) setId(site); }, []);

  // Content and the countdown only move while the app is playing, so the ad freezes both.
  useEffect(() => {
    if (inAd || !state.on || !items) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      change((now) => {
        const t = now.t + TICK * now.speed;
        return t < items[now.i].length ? { t } : { i: (now.i + 1) % items.length, t: 0 };
      });
      if (phase === "before") setWait((left) => Math.max(0, left - TICK));
    }, TICK * 1000);
    return () => clearInterval(timer);
  }, [inAd, phase, state.on, change, items]);

  useEffect(() => { if (phase === "before" && wait === 0) open(); }, [phase, wait]);

  // Held still during an ad, so passing 20:00 cannot restart it half way.
  useEffect(() => {
    if (inAd) return;
    const read = () => setClock(clockNow());
    read();
    const timer = setInterval(read, 5000);
    return () => clearInterval(timer);
  }, [inAd]);

  // In the article the ad opens out of its slot and folds back into it, or in from the edge when the slot is scrolled away.
  const aim = useCallback(() => {
    const spot = screen.current?.querySelector(".spot");
    if (!spot) return;
    const box = screen.current.getBoundingClientRect(), at = spot.getBoundingClientRect();
    const share = (n) => `${Math.min(100, Math.max(0, (n / box.height) * 100))}%`;
    screen.current.style.setProperty("--top", share(at.top - box.top));
    screen.current.style.setProperty("--bottom", share(box.bottom - at.bottom));
  }, []);

  // Asks first whether there is anything to show, so a closed street never opens an empty ad.
  const open = async () => {
    const got = await fetch(`/api/start?site=${id}&slot=${when}`).then((r) => r.json(), () => null), at = localStorage.getItem("andaaz:place") ?? SITE_AREA[id];
    const some = Boolean(got && !got.paused && got.areas?.some((a) => a.id === at));
    setShut(!some); setTold((was) => ({ how: null, step: null, mood: undefined, run: was.run + 1 })); setPhase(some ? "ad" : "after");
  };
  const start = () => { asked.current = true; aim(); open(); };
  const end = useCallback(() => { aim(); setPhase((now) => (now === "ad" ? "leaving" : now)); }, [aim]);

  useEffect(() => {
    const hear = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      const { type, how, step } = e.data ?? {};
      if (type === "andaaz:end") end();
      if (type === "andaaz:how" && how) setTold((was) => ({ ...was, how, run: was.run + 1 }));
      if (type === "andaaz:step") setTold((was) => ({ ...was, step, ...("mood" in e.data && { mood: e.data.mood }) }));
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [end]);

  // Move focus into the ad only if the viewer asked for it, and hand it back to the player afterwards.
  useEffect(() => {
    if (phase === "ad" && asked.current) frame.current?.focus();
    if (phase === "leaving") {
      held.current = document.activeElement === frame.current;
      const timer = setTimeout(() => {
        setPhase("after");
        asked.current = false;
      }, LEAVE);
      return () => clearTimeout(timer);
    }
    if (phase === "after" && held.current) screen.current?.querySelector("[data-play]")?.focus({ preventScroll: true });
  }, [phase]);

  const choose = (next) => {
    if (next === id && !inAd) return;
    asked.current = false;
    setId(next); setShut(false); setTold((was) => ({ how: null, step: null, mood: undefined, run: was.run + 1 })); setPhase("before"); setWait(WAIT);
  };

  // The page takes the ad's own world. The ad names it with each step; until it does, the mood in its reply is used.
  const said = told.mood === undefined ? told.how?.mood : told.mood, world = Object.hasOwn(WORLDS, said ?? "") ? said : "opening";

  const action = inAd ? "Close the ad" : phase === "after" ? "Replay the ad break" : "Skip to the ad break";
  const act = inAd ? end : start;

  const slot = (
    <div className="slot">
      <p role="status">{phase === "after" ? (shut ? "No shop is open right now, so there is no ad." : app.back) : ""}</p>
      {phase !== "after" && <p>{inAd ? "Ad break" : state.on ? `Ad break in ${Math.ceil(wait)} s` : "Paused"}<small>The shops are invented</small></p>}
      <button onClick={start}>{phase === "after" ? "Replay the ad break" : "Skip to the ad break"}</button>
    </div>
  );

  const spot = (
    <aside className="spot" aria-label="Advertisement">
      <b>Ad</b>
      <p role="status">{phase === "after" ? (shut ? "No shop is open right now, so there is no ad." : app.back) : ""}</p>
      {phase !== "after" && <p>A shopkeeper near you would like to ask you something.</p>}
      <button data-play onClick={start}>{phase === "after" ? "Replay the ad" : "Open the ad"}</button>
      <small>Silent until you tap. The shops are invented.</small>
    </aside>
  );

  return (
    <main className={`demo world ${fonts}`} data-app={id} data-phase={phase} data-world={world} style={worldVars(world)}>
      <div className="intro">
        <h1>Ads guess who you are. Ours asks how you are.</h1>
        <p className="lead">It asks how your day is, then answers with something that fits, from a shop near you, in your language. No tracking.</p>
        <div className="picker" role="group" aria-label="Choose a site">
          {Object.entries(APPS).map(([k, a]) => (
            <button key={k} aria-pressed={k === id} onClick={() => choose(k)}><b>{a.name}</b><i>{a.short}</i><span>{a.kind}</span></button>
          ))}
          {inAd && <button className="shut" aria-label="Close the ad" onClick={end}><Icon name="close" /></button>}
        </div>
        <div className="time" role="group" aria-label="Time of day">
          <p>Time of day</p>
          {Object.entries(TIMES).map(([k, words]) => <button key={k} aria-pressed={k === time} onClick={() => setTime(k)}>{words}</button>)}
        </div>
        <button className="act" onClick={act}>{action}</button>
        <nav className="more" aria-label="More of Bhaava"><a href="/wall">One ad break, four people</a><a href="/">Home</a><a href="/ad">Our first ad</a></nav>
        <p className="note">These four sites, the shops and the brands are all invented.</p>
      </div>
      <div className="phone">
        <div className="screen" ref={screen}>
          <div className="under" inert={inAd}>
            <div className="status" aria-hidden="true"><span>{hour}</span><svg viewBox="0 0 26 12" width="26" height="12"><rect x=".75" y=".75" width="21.500" height="10.500" rx="3" fill="none" stroke="currentColor" strokeWidth="1.500" /><path d="M3 3h13v6H3zM23.500 4h2v4h-2z" fill="currentColor" /></svg></div>
            <Screen s={s} slot={slot} spot={spot} night={when === "night"} />
          </div>
          {inAd && (
            <div className="break">
              <p>The ad is starting</p>
              <iframe key={when} ref={frame} src={`/ask?${new URLSearchParams({ site: id, slot: when, how: 1, about, hour: Number(hour.slice(0, 2)) })}`} title="An ad that asks how you are" allow="microphone; autoplay; geolocation" />
            </div>
          )}
        </div>
      </div>
      <How {...told} />
    </main>
  );
}
