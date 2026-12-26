"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { APPS } from "./content";
import { Clips, Music, Story } from "./apps";
import { Icon } from "./art";

const SCREENS = { music: Music, story: Story, clips: Clips };
const WAIT = 6, TICK = 0.25, LEAVE = 520;
const SPEEDS = [1, 1.25, 1.5, 0.75];

const fresh = (id) => {
  const i = APPS[id].items.findIndex((item) => item.start);
  return { i, t: APPS[id].items[i].start, on: true, liked: [], speed: 1 };
};

const LISTENERS = [
  { name: "Asha", city: "Hyderabad", life: "student" },
  { name: "Ravi", city: "Bengaluru", life: "work" },
  { name: "Meera", city: "Vijayawada", life: "home" },
];

export default function Demo({ fonts }) {
  const [id, setId] = useState("music");
  const [listener, setListener] = useState(null); // an invented person who has shared a few details
  const [states, setStates] = useState(() => Object.fromEntries(Object.keys(APPS).map((k) => [k, fresh(k)])));
  const [phase, setPhase] = useState("before"); // before, ad, leaving, after
  const [wait, setWait] = useState(WAIT);
  const frame = useRef(null), screen = useRef(null), asked = useRef(false);

  const app = APPS[id], state = states[id], Screen = SCREENS[id];
  const items = app.items;
  const inAd = phase === "ad" || phase === "leaving";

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

  // Content and the countdown only move while the app is playing, so the ad freezes both.
  useEffect(() => {
    if (inAd || !state.on) return;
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

  useEffect(() => { if (phase === "before" && wait === 0) setPhase("ad"); }, [phase, wait]);

  const start = () => { asked.current = true; setPhase("ad"); };
  const end = useCallback(() => setPhase((now) => (now === "ad" ? "leaving" : now)), []);

  useEffect(() => {
    const hear = (e) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === "andaaz:end") end();
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [end]);

  // Move focus into the ad only if the viewer asked for it, and hand it back to the player afterwards.
  useEffect(() => {
    if (phase === "ad" && asked.current) frame.current?.focus();
    if (phase === "leaving") {
      const held = document.activeElement === frame.current;
      const timer = setTimeout(() => {
        setPhase("after");
        asked.current = false;
        if (held) requestAnimationFrame(() => screen.current?.querySelector("[data-play]")?.focus({ preventScroll: true }));
      }, LEAVE);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const choose = (next) => {
    if (next === id && !inAd) return;
    asked.current = false;
    setId(next); setPhase("before"); setWait(WAIT);
  };

  const action = inAd ? "Close the ad" : phase === "after" ? "Replay the ad break" : "Skip to the ad break";
  const act = inAd ? end : start;

  const slot = (
    <div className="slot">
      <p role="status">{phase === "after" ? app.back : ""}</p>
      {phase !== "after" && <p>{inAd ? "Ad break" : state.on ? `Ad break in ${Math.ceil(wait)} s` : "Paused"}<small>Chai Adda is an invented brand</small></p>}
      <button onClick={start}>{phase === "after" ? "Replay the ad break" : "Skip to the ad break"}</button>
    </div>
  );

  return (
    <main className={`demo ${fonts}`} data-app={id} data-phase={phase}>
      <div className="intro">
        <h1>Ads guess who you are. Ours asks how you are.</h1>
        <p className="lead">This one waits its turn in an ordinary ad break, asks about your day, and shuts its shop if you say no.</p>
        <div className="picker" role="group" aria-label="Choose an app">
          {Object.entries(APPS).map(([k, a]) => (
            <button key={k} aria-pressed={k === id} onClick={() => choose(k)}><b>{a.name}</b><span>{a.kind}</span></button>
          ))}
          {inAd && <button className="shut" aria-label="Close the ad" onClick={end}><Icon name="close" /></button>}
        </div>
        <div className="people" role="group" aria-label="Who is listening?">
          <p>Who is listening?</p>
          {LISTENERS.map((person) => (
            <button key={person.name} aria-pressed={listener === person.name} onClick={() => {
              const same = listener === person.name;
              sessionStorage.setItem("andaaz:me", JSON.stringify(same ? {} : person));
              setListener(same ? null : person.name);
            }}><b>{person.name}</b> {person.city}</button>
          ))}
        </div>
        <button className="act" onClick={act}>{action}</button>
        <a className="trio" href="/three">See three people get the same offer</a>
        <p className="note">Chai Adda is an invented brand. So are the three apps and everything playing in them.</p>
      </div>
      <div className="phone">
        <div className="screen" ref={screen}>
          <div className="under" inert={inAd}>
            <div className="status" aria-hidden="true"><span>7:42</span><svg viewBox="0 0 26 12" width="26" height="12"><rect x=".75" y=".75" width="21.500" height="10.500" rx="3" fill="none" stroke="currentColor" strokeWidth="1.500" /><path d="M3 3h13v6H3zM23.500 4h2v4h-2z" fill="currentColor" /></svg></div>
            <Screen s={s} slot={slot} />
          </div>
          {inAd && (
            <div className="break">
              <p>The ad is starting</p>
              <iframe key={listener ?? ""} ref={frame} src={`/ad?back=${app.what}`} title="Chai Adda ad" allow="microphone; autoplay" />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
