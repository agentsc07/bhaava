"use client";
import { useEffect, useRef, useState } from "react";
import { metres, straight } from "../../lib/metres";
import { Say, lineReader, pause, useFit, words } from "../ad/parts";
import { createPlayer } from "../ad/sound";
import Street from "../scene/Street";
import { useScene } from "../scene/useScene";
import { partOf, streetOf, worldVars } from "../scene/worlds";
import { SAMPLE } from "../../lib/street";
import { listen } from "./listen";
import { NAMES, SIGN, UI } from "./words";
import "../scene/scene.css";
import "./ask.css";

const HELLO_MS = 1500, FAR_M = 15_000, SAME_M = 100;
const READ_MS_PER_WORD = { en: 330, hi: 330, te: 480, ta: 480 };
const LANGS = ["en", "hi", "te", "ta", "kn"], SITES = ["music", "story", "video", "news"], PLACES = [...SITES, "web", "link", "poster", "sound"];
const DARK_MS = 380, FLIP_MS = 700, SLIDE_MS = 950; // the same shop in another language: dark for a moment, then the sign turns. Another shop: the street slides along to it
const PLAIN_HOST = { id: "host", look: "tea", keeper: "apron", street: "platform" }; // only until the real shops are known
const START = { step: "start", mood: null, lang: "en", shop: null, product: null, thing: null, line: null };
const PLAY = { soft: { volume: 0.8 }, quick: { rate: 1.07 }, normal: {} };
const clip = (line) => line && { text: line.text, src: line.clip && `/api/clip/${line.clip}` };
const post = (what, more) => fetch("/api/count", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ what, ...more }) }).catch(() => {});
const tell = (message) => { if (window.parent !== window) window.parent.postMessage(message, "*"); };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Storage can be shut in a frame on someone else's site. Then the ad simply remembers nothing.
const kept = { get: (key) => { try { return localStorage.getItem(key); } catch { return null; } }, set: (key, value) => { try { localStorage.setItem(key, value); } catch { /* not allowed here */ } } };
const remembered = () => { try { return JSON.parse(kept.get("andaaz:known")) ?? { shops: [] }; } catch { return { shops: [] }; } };

// Which mood’s colours the picture and the page around it are in.
const worldOfStep = ({ step, mood }) => (["closed", "care", "off"].includes(step) ? "closed" : mood ?? null);

export default function Ask() {
  const [now, go] = useScene(START), at = useRef(START);
  const [set, setSet] = useState(null); // areas, shops, weather and the recorded opening
  const [where, setWhere] = useState({ site: "music", place: "music", slot: "day", shape: "full" });
  const [area, setArea] = useState(""), [here, setHere] = useState(null); // the viewer's own location, only after they ask for it, and only in this page
  const [note, setNote] = useState(""), [more, setMore] = useState(false);
  const [talk, setTalk] = useState(true), [typing, setTyping] = useState(false), [mic, setMic] = useState("idle"); // idle, listening, thinking, off
  const [typed, setTyped] = useState(""), [why, setWhy] = useState(false);
  const stage = useRef(null), player = useRef(null), turn = useRef(0), stopMic = useRef(null), mode = useRef({ talk: true, typing: false, off: false }), place = useRef({}), missedOnce = useRef(false), hello = useRef(null);
  const [greet, setGreet] = useState(null), [host, setHost] = useState(null), greeter = useRef(null), [turned, setTurned] = useState(0); // the hello for this visit, and the open shop it comes from
  const { step, mood, lang, shop, product } = now, world = worldOfStep(now.beside ? { ...now, mood: now.beside.mood } : now), home = where.home, ui = UI[lang], strip = where.shape === "strip", sound = where.shape === "sound";
  const show = (next) => { at.current = next; go(next); if (place.current.how) tell({ type: "andaaz:step", step: next.step, mood: worldOfStep(next) }); };
  const mode_ = (more) => { Object.assign(mode.current, more); if ("talk" in more) setTalk(more.talk); if ("typing" in more) setTyping(more.typing); };

  useEffect(() => {
    const q = new URLSearchParams(location.search), from = PLACES.includes(q.get("site")) ? q.get("site") : q.get("c") ? "link" : "music", site = SITES.includes(from) ? from : "video";
    const hour = new Date().getHours(), slot = ["day", "night"].includes(q.get("slot")) ? q.get("slot") : hour >= 20 || hour < 5 ? "night" : "day", shape = ["card", "strip", "sound"].includes(q.get("shape")) ? q.get("shape") : "full";
    const about = { site, place: from, slot, shape, c: q.get("c") ?? "", shop: q.get("shop") ?? "", how: q.get("how") === "1", about: (q.get("about") ?? "").slice(0, 90), hour: /^\d{1,2}$/.test(q.get("hour") ?? "") ? Number(q.get("hour")) : hour, home: q.get("turn") === "1", sample: !q.get("c") };
    place.current = about; setWhere(about);
    const first = LANGS.includes(q.get("lang")) ? { ...START, lang: q.get("lang") } : START;
    show(first);
    greeting(first.lang, about.sample ? SAMPLE : kept.get("andaaz:place") ?? "");
    fetch(`/api/start?${new URLSearchParams({ site: from, slot, ...(about.sample && { street: SAMPLE }), ...(about.c && { c: about.c }), ...(about.shop && { shop: about.shop }) })}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((data) => {
      // Our own pages have the sample street. A real launch has the place this viewer chose before, or any with an open shop. No open shop anywhere means no ad.
      const wanted = data.entry?.area ?? kept.get("andaaz:place"), spot = data.areas.some((a) => a.id === wanted) ? wanted : data.areas[0]?.id;
      if (data.paused || !spot) throw new Error("nothing to show");
      setSet(data); setArea(spot); Object.assign(place.current, { set: data, area: spot }); welcome();
      hello.current.then((g) => { if (at.current.lang === g.lang) setGreet(g.text ? g : clip(data.opening[g.lang])); });
      // Start by itself where the browser lets sound play. Otherwise the first tap anywhere starts sound and microphone together.
      if (shape === "full" && navigator.userActivation?.hasBeenActive) begin(true);
    }).catch(() => { show({ ...first, step: "off" }); tell({ type: "andaaz:end" }); });
    return () => { interrupt(); player.current?.close(); player.current = null; };
  }, []);

  // A number below `count`, never the same as last time in this browser.
  function another(key, count) {
    const last = Number(kept.get(key) ?? -1), n = Math.floor(Math.random() * (last >= 0 ? count - 1 : count)), next = last >= 0 && n >= last ? n + 1 : n;
    kept.set(key, String(next)); return next;
  }
  // The stall that says hello is one of the shops that are open here, another one each time, so it can also sell.
  function welcome() {
    const { set: s, area: a } = place.current, near = s.shops.filter((x) => x.area === a), one = s.entry ?? near[another("bhaava:host", near.length)] ?? PLAIN_HOST;
    greeter.current = one; setHost(one);
  }
  // A hello written for this moment. If it is late, or did not pass its checks, the recorded one is said.
  function greeting(l, spot) {
    const { place: from, about, hour } = place.current, asked = { site: from, about, hour, day: new Date().getDay(), lang: l, area: spot, angle: another("bhaava:hello", 7) };
    hello.current = Promise.race([fetch(`/api/hello?${new URLSearchParams(asked)}`).then((r) => r.json()).then(({ hello: h }) => (h ? { lang: l, text: h.text, src: `/api/say?t=${h.token}` } : { lang: l })).catch(() => ({ lang: l })), pause(HELLO_MS).then(() => ({ lang: l }))]);
    return hello.current;
  }
  async function speak(l) { // another language, chosen before the first word
    show({ ...at.current, lang: l }); setGreet(null);
    const g = await greeting(l, place.current.area);
    if (at.current.lang === l) setGreet(g.text ? g : clip(place.current.set.opening[l]));
  }
  // On the home page the sign turns through the languages we speak, until someone starts to talk.
  useEffect(() => {
    if (step !== "start" || still() || new URLSearchParams(location.search).get("turn") !== "1") return;
    const every = setInterval(() => setTurned((n) => (n + 1) % LANGS.length), 4500);
    return () => { clearInterval(every); setTurned(0); };
  }, [step]);
  const stall = () => stage.current?.querySelector(".stall");
  function interrupt() {
    const id = ++turn.current;
    stopMic.current?.(); stopMic.current = null;
    player.current?.stop();
    stall()?.style.setProperty("--heard", "0");
    return id;
  }
  function choose(id) { setArea(id); place.current.area = id; setHere(null); place.current.here = null; setNote(""); kept.set("andaaz:place", id); welcome(); }
  function locate() {
    setNote("locating");
    if (!navigator.geolocation) return setNote("denied");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const spot = { lat: coords.latitude, lng: coords.longitude }, near = [...set.areas].sort((a, b) => straight(spot, a) - straight(spot, b))[0];
      if (straight(spot, near) > FAR_M) return setNote("far");
      choose(near.id); setHere(spot); place.current.here = spot;
    }, () => setNote("denied"), { timeout: 8000 });
  }
  // Null when a shop has not said where it stands: then no distance is claimed, and it comes after the ones that have.
  const away = (id) => { const { set: s, area: a, here: h } = place.current, spot = s.shops.find((x) => x.id === id); return typeof spot?.lat === "number" ? metres(h ?? s.areas.find((x) => x.id === a), spot) : null; };
  // Said on screen while the street slides along: which shop this is, and how far.
  const arrival = (one, l) => { const { set: s, area: a, here: h } = place.current, spot = s.shops.find((x) => x.id === one.id); return [one.name[l], typeof spot?.lat === "number" && UI[l].away(Math.round(straight(h ?? s.areas.find((x) => x.id === a), spot)))].filter(Boolean).join(", "); };
  // Shop ids from nearest to farthest, without the ones out of the owner's reach. Shops about as near as each other are tied, and the server picks the one shown least.
  function order() {
    const groups = [], { set: s, area: a } = place.current;
    for (const one of s.shops.filter((x) => x.area === a).map(({ id, reach }) => ({ id, reach, m: away(id) })).filter(({ m, reach }) => !reach || m === null || m <= reach).sort((x, y) => (x.m ?? Infinity) - (y.m ?? Infinity) || 0)) {
      const last = groups.at(-1);
      if (last && (one.m === last.m || (one.m !== null && one.m - last.m < SAME_M))) last.ids.push(one.id); else groups.push({ m: one.m, ids: [one.id] });
    }
    return groups.map((g) => g.ids);
  }

  // Says one line. The words are on screen the moment it starts; without sound, they stay long enough to be read.
  async function say(line, id, { energy = "normal", gap = 0 } = {}) {
    if (!line || id !== turn.current) return true;
    if (gap && mode.current.talk) await pause(gap);
    if (id !== turn.current) return true;
    show({ ...at.current, line: line.text });
    const { lang: l } = at.current, read = words(line.text).length * READ_MS_PER_WORD[l];
    if (!mode.current.talk) { await pause(read); return true; }
    if (!line.src) { await pause(read); return true; }
    return player.current.play(line.src, PLAY[energy]);
  }
  // The words written for this person, or the approved ones if there are none or their voice fails.
  async function aloud({ live, line }, id, energy) {
    const said = live && (await say({ text: live.text, src: `/api/say?t=${live.token}` }, id));
    if (!said && id === turn.current) await say(clip(line), id, { energy });
  }
  // Typing takes as long as it takes. Listening ends after a few quiet seconds, and then the stall simply stays open.
  function wait(id) { if (id === turn.current && mode.current.talk && !mode.current.typing && !mode.current.off) hear(id); }
  // Silence, or something that was not caught. Nothing is sold and nothing closes: they can tap and go on, or type.
  function rest() { setMic(mode.current.off ? "off" : "idle"); show({ ...at.current, idle: true }); }
  function resume() { const id = interrupt(); mode_({ typing: false }); show({ ...at.current, idle: false }); hear(id); }
  async function hear(id) {
    let got;
    if (at.current.idle) show({ ...at.current, idle: false });
    try { got = await listen({ onOpen: (stop) => { if (id !== turn.current) return stop(); stopMic.current = stop; setMic("listening"); }, onLevel: (level) => stall()?.style.setProperty("--heard", level.toFixed(2)) }); }
    catch { // no microphone, or it was refused: writing takes over, without an error message
      if (id !== turn.current) return;
      mode_({ typing: true, off: true }); setMic("off");
      return;
    }
    if (id !== turn.current) return;
    stopMic.current = null;
    if (!got) return rest(); // complete silence
    setMic("thinking");
    understand({ audio: got.audio, energy: got.energy }, id);
  }

  async function ask(sent) {
    const body = new FormData(), { area: a, ...p } = place.current, { step: st, lang: l, context, again } = at.current;
    for (const [key, value] of Object.entries({ step: st === "question" ? "feeling" : "answer", lang: l, area: a, site: p.place, c: p.c, shop: p.shop, how: p.how ? "1" : "", order: JSON.stringify(order()), known: JSON.stringify(remembered()), context: context ?? "", again: again ?? "", host: greeter.current?.id ?? "", ...sent })) body.set(key, value);
    const answer = await fetch("/api/ask", { method: "POST", body, signal: AbortSignal.timeout(7000) }), line = lineReader(answer);
    return { ...(await line()), next: line };
  }
  // Every path a reply can take. Nothing is offered unless the reply was understood.
  async function understand(sent, id) {
    let got;
    try { got = await ask(sent); } catch { return missed(id); }
    if (id !== turn.current) return;
    if (got.how) tell({ type: "andaaz:how", how: got.how });
    if (!got.result) return missed(id);
    setTyped(""); setMic(mode.current.off ? "off" : "idle"); setWhy(false); missedOnce.current = false;
    const was = at.current, l = got.lang ?? was.lang, energy = sent.energy;
    if (got.result === "danger") { interrupt(); return show({ ...START, step: "care", lang: l }); }
    if (was.usual && ["no", "else"].includes(got.result)) return question({ ...START, lang: l });
    if (got.result === "leave" || got.result === "no") return close(null, l);
    if (got.result === "last") return close(got.line, l);
    if (got.result === "shelf") {
      // Nothing clearly fits: say so, and show a few things that are on sale here. A tap is the only way one of them is offered.
      show({ ...was, step: "question", mood: null, lang: l, product: null, thing: null, near: false, again: got.again, shelf: got.things });
      await say(clip(got.line), id, { energy }); return wait(id);
    }
    if (got.result === "again") { show({ ...was, step: "question", lang: l, again: got.again, shelf: null }); await aloud(got, id); return wait(id); }
    if (got.result === "told") {
      show({ ...was, context: got.context });
      await aloud(got, id, energy);
      return wait(id);
    }
    if (got.result === "yes") return accept(got, id);
    if (got.result === "ask") {
      await arrive({ ...was, step: "ask", again: null, shelf: null, mood: got.mood, lang: l, shop: got.shop, product: null, thing: null, shut: got.shut, context: got.context, usual: false }, id);
      await say(clip(got.react), id, { energy }); await say(clip(got.line), id, { energy, gap: 250 });
      return wait(id);
    }
    offer(got, id, energy);
  }
  // To another shop: one shot along the street, with its name and distance on screen. The words stay until someone speaks.
  async function walk(next, id) {
    const line = arrival(next.shop, next.lang);
    if (next.shop.id === (at.current.shop ?? greeter.current)?.id) return show({ ...next, line: at.current.line });
    show({ ...at.current, line, product: null, thing: null, near: false, turning: "", beside: { shop: next.shop, mood: next.mood, lang: next.lang } });
    await pause(60); // the next stall is drawn, just out of sight, before the street moves
    if (id !== turn.current) return;
    show({ ...at.current, sliding: true });
    await pause(still() ? 450 : SLIDE_MS);
    if (id === turn.current) show({ ...next, line, beside: null, sliding: false, turning: "" });
  }
  // The stall that asked becomes this shopkeeper's. If it is the same shop, only its sign turns; in a new language it goes dark for a moment first.
  async function arrive(next, id) {
    const here = (at.current.shop ?? greeter.current)?.id === next.shop.id, spoke = next.lang !== at.current.lang, turns = here && (spoke || !at.current.shop) && !still();
    player.current?.place(mode.current.talk ? next.mood : "none");
    if (!here) return walk(next, id);
    if (spoke && turns) { show({ ...at.current, line: null, product: null, turning: "rain" }); await pause(DARK_MS); if (id !== turn.current) return; }
    show({ ...next, line: null, turning: turns ? "flip" : "" });
    if (turns) setTimeout(() => { if (id === turn.current && at.current.turning === "flip") show({ ...at.current, turning: "" }); }, FLIP_MS + 700);
  }
  async function offer(got, id, energy) {
    const was = at.current, base = { ...was, step: "offer", again: null, shelf: null, idle: false, usual: false, mood: got.mood, lang: got.lang, context: got.context, shut: got.shut, why: got.why, label: got.label ?? was.label, from: got.from?.shop ?? null, line: null };
    if (mode.current.talk) for (const part of [got.line, got.react, got.from?.line]) if (part?.clip) fetch(clip(part).src).catch(() => {}); // so the offer follows without a gap
    const live = got.react || got.lively ? got.next().then((l) => l.live ?? null, () => null) : null;
    if (got.from) {
      // Not here, but next door: the first shopkeeper says so, and the street slides across.
      await arrive({ ...base, step: "react", shop: got.from.shop, product: null, thing: null }, id);
      if (id !== turn.current) return;
      await say(clip(got.from.line), id, { energy });
      if (id !== turn.current) return;
      await walk({ ...at.current, shop: got.shop }, id);
    } else await arrive({ ...base, step: "react", shop: got.shop, product: null, thing: got.thing ?? null }, id);
    if (id !== turn.current) return;
    if (mode.current.talk && got.thing) player.current.thing(got.thing);
    if (live) {
      const said = await live;
      if (id !== turn.current) return;
      const heard = said && (await say({ text: said.text, src: `/api/say?t=${said.token}` }, id));
      if (id !== turn.current) return;
      if (!heard && got.react) await say(clip(got.react), id, { energy }); // no live line, or its voice failed: the approved one
    }
    if (id !== turn.current) return;
    // Close to the counter while the offer is said, then back.
    show({ ...at.current, ...base, shop: got.shop, product: got.product, metres: away(got.shop.id), near: true });
    await say(clip(got.line), id, { energy, gap: 150 });
    if (id === turn.current) show({ ...at.current, near: false });
    wait(id);
  }
  async function accept(got, id) {
    post("opened", { context: at.current.context });
    show({ ...at.current, step: "yes" });
    await say(clip(got.line), id);
    if (id !== turn.current) return;
    location.assign(`/market?o=${got.go}&site=${place.current.place}`); // the food app's page, with this product at this price
  }
  function missed(id) {
    if (id !== turn.current) return;
    // Not heard or not answered. Never a sale, and never a goodbye: once more, with writing beside it, and then the stall waits.
    if (missedOnce.current) return rest();
    missedOnce.current = true;
    setMic(mode.current.off ? "off" : "idle"); setTyping(true);
    wait(id);
  }
  async function close(line, l = at.current.lang) {
    const id = interrupt(), was = at.current, last = line ?? was.shut ?? place.current.set.bye[l];
    setMic("idle"); setTyping(false);
    player.current?.place(mode.current.talk ? "closed" : "none");
    show({ ...was, lang: l, step: "closed", mood: null, product: null, thing: null, line: null, shelf: null, idle: false });
    await pause(was.shop ? 700 : 1500);
    if (id !== turn.current) return;
    await say(clip(last), id);
  }
  async function question(from, id = interrupt()) {
    show({ ...from, step: "question" });
    player.current?.place(mode.current.talk ? "opening" : "none");
    const g = await hello.current;
    if (id !== turn.current) return;
    const heard = g?.text && g.lang === from.lang && (await say(g, id));
    if (!heard) await say(clip(place.current.set.opening[from.lang]), id);
    wait(id);
  }
  async function begin(talking, typing = !talking) {
    if (!place.current.set || at.current.step !== "start") return;
    if (strip) tell({ type: "andaaz:open" });
    if (where.shape === "strip" || place.current.shape === "strip") { place.current.shape = "card"; setWhere({ ...place.current }); }
    if (talking) (player.current ??= createPlayer(stall)).wake();
    mode_({ talk: talking, typing });
    setMore(false);
    for (const part of [".say", ".label"]) { const seen = stage.current?.querySelector(part); if (seen) document.fonts?.load(`20px ${getComputedStyle(seen).fontFamily}`, "चाअఅஅ").catch(() => {}); }
    post("heard", { site: place.current.place, lang: at.current.lang });
    const id = interrupt(), { usual } = remembered();
    if (usual) {
      // Someone who chose to be remembered here.
      const got = await ask({ step: "usual" }).catch(() => ({}));
      if (id !== turn.current) return;
      if (got.result === "ask") {
        await arrive({ ...at.current, step: "ask", mood: got.mood, shop: got.shop, shut: got.shut, context: got.context, usual: true }, id);
        await say(clip(got.line), id);
        return wait(id);
      }
    }
    question(at.current, id);
  }
  function switchMode() {
    const next = !mode.current.talk, id = interrupt();
    if (next) (player.current ??= createPlayer(stall)).wake();
    mode_({ talk: next, typing: !next || mode.current.off }); setMic(mode.current.off ? "off" : "idle");
    player.current?.place(next ? mood ?? "opening" : "none");
    if (["question", "ask", "offer"].includes(step)) wait(id);
  }
  function write() { const id = interrupt(); mode_({ typing: true }); setMic("idle"); if (step === "start") return begin(true, true); wait(id); }
  function send(event) {
    event?.preventDefault();
    if (!typed.trim()) return;
    const id = interrupt(); setMic("thinking"); understand({ text: typed }, id);
  }
  function answer(text) { const id = interrupt(); setMic("thinking"); understand({ text }, id); }
  function pickFrom(i) { const id = interrupt(); setMic("thinking"); understand({ step: "pick", pick: i }, id); }
  // On our own home page nothing ends: another shop says hello, and we start again.
  async function talkAgain() {
    interrupt(); missedOnce.current = false; setTyped(""); setGreet(null);
    show({ ...START, lang: at.current.lang }); welcome(); greeting(at.current.lang, place.current.area);
    begin(mode.current.talk);
  }
  function leave() { interrupt(); player.current?.place("none"); tell({ type: "andaaz:end" }); if (window.parent === window) show({ ...START, lang }); }
  useEffect(() => { if (place.current.how && ["listening", "thinking"].includes(mic)) tell({ type: "andaaz:step", step: mic, mood: worldOfStep(at.current) }); }, [mic]);
  useFit(stage, [step, mood, lang, now.line, set, typing, now.shelf, now.idle]);

  const back = ui.back[SITES.includes(where.place) ? where.place : "other"], busy = mic === "thinking", asking = ["question", "ask", "offer"].includes(step), here_ = set?.areas.find((a) => a.id === area);
  const opening = greet?.text, line = step === "start" ? opening : now.line, entry = set?.entry;
  const doing = busy ? "thinking" : mic === "listening" ? "listening" : step === "start" ? "waiting" : step === "offer" && product && !now.line ? "offering" : "";
  const picture = { scene: step === "closed" ? "closed" : mood ?? "opening", lang, turning: now.turning ?? "", rain: Boolean(set?.weather?.[area]?.rain), goal: set?.goal, shape: strip ? "strip" : where.shape === "card" ? "card" : "full", doing, time: partOf(where.hour ?? 18), view: now.near ? "counter" : step === "start" || step === "question" ? "street" : "stall" };
  const host_ = LANGS[(LANGS.indexOf(lang) + turned) % LANGS.length];
  const dress = entry ?? set?.dress; // how the campaign was made to look, before any shop is chosen
  const asks = host ?? PLAIN_HOST; // the open shop that says hello
  const drawn = (s) => ({ ...picture, lang: s ? lang : host_, id: (s ?? asks).id, look: s?.look ?? dress?.look ?? asks.look, keeper: s?.keeper ?? dress?.keeper ?? asks.keeper, street: s?.street ?? dress?.street ?? asks.street ?? streetOf(area), place: (s ?? asks).place ?? "stall", logo: (s ?? dress)?.logo, brandColours: (s ?? dress)?.brandColours, mark: s?.mark, signText: s ? s.name[lang] : SIGN[host_], brand: s?.brand });
  const deal = product && { icon: product.icon, name: product.name[lang], price: product.price, was: product.was, reason: product.reason, lines: [product.detail[lang], shop.name[lang], now.metres !== null && ui.away(now.metres)].filter(Boolean) };

  return (
    <main className="stage ask" style={worldVars(world)} data-world={world ?? "opening"} ref={stage} lang={lang} data-lang={lang} data-step={step} data-shape={where.shape} data-mic={mic} data-typing={typing || undefined} data-dry={(set?.weather?.[area] && !set.weather[area].rain) || undefined}>
      {step !== "care" && !sound && (host || step === "off") && <Street from={{ ...drawn(shop), thing: now.thing, product: deal || null }} to={now.beside ? { ...drawn(now.beside.shop), scene: now.beside.mood ?? "opening", lang: now.beside.lang, signText: now.beside.shop.name[now.beside.lang], view: "stall", doing: "", turning: "", product: null } : undefined} sliding={Boolean(now.sliding)} />}
      {sound && <div className="stall pulse" aria-hidden="true"><i /><i /><i /></div>}
      {step === "start" && set && <button className="start" onClick={() => begin(true)}><span>{ui.tap}</span></button>}
      <div className="words" aria-live="polite">
        <p className="label">{["closed", "care", "off"].includes(step) && !home ? ui.label.ended : talk ? ui.label.voice : ui.label.silent}{step === "start" && here_ && !strip && <> · {here_.name[lang].split(",")[0]}, <button aria-expanded={more} aria-controls="choices" onClick={() => setMore(!more)}>{ui.change}</button></>}</p>
        {line && step !== "care" && <Say key={`${step}${line}`} text={line} style={step === "closed" ? "comfort" : mood ?? ""} as="h1" start={0} />}
        {step === "closed" && <div className="after"><button onClick={home ? talkAgain : leave}>{home ? ui.talkAgain : back}</button></div>}
        {step === "care" && (
          <div className="care">
            <h1 className="say">{ui.care[0]}</h1><p>{ui.care[1]}</p>
            <a href="tel:14416">{ui.care[2]}</a><a href="tel:112">{ui.care[3]}</a>
            <a href="https://findahelpline.com" target="_blank" rel="noreferrer">{ui.care[4]}</a>
            <button onClick={leave}>{back}</button>
          </div>
        )}
        {step === "off" && <button onClick={leave}>{back}</button>}
      </div>
      {!["closed", "care", "off"].includes(step) && <button className="out" onClick={leave} aria-label={ui.close}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg></button>}

      {!["closed", "care", "off", "yes"].includes(step) && set && !strip && (
        <div className="answers">
          {more && step === "start" && (
            <div className="choices" id="choices">
              <div className="tongues" role="group" aria-label={ui.language}>{LANGS.map((l) => <button key={l} lang={l} aria-pressed={l === lang} onClick={() => speak(l)}>{NAMES[l]}</button>)}</div>
              {!set.sample && <div className="place">
                <select aria-label={ui.area} value={area} onChange={(e) => choose(e.target.value)}>{set.areas.map((a) => <option key={a.id} value={a.id}>{a.name[lang]}</option>)}</select>
                <button className="soft" onClick={locate} disabled={note === "locating"}>{note === "locating" ? ui.locating : ui.locate}</button>
              </div>}
              <p className="small" role="status">{note === "far" || note === "denied" ? ui[note] : ui.promise}</p>
            </div>
          )}
          {why && <p className="why">{now.why} {now.from ? ui.next : now.metres !== null && ui.nearest} {product?.reason} {ui.same}</p>}
          {now.label && step === "offer" && <p className="why">{ui.ingredients}</p>}
          {now.shelf && step === "question" && <div className="shelf" role="group">{now.shelf.map((t, i) => <button key={t.name} disabled={busy} onClick={() => pickFrom(i)}><b>{t.name}</b><span>{t.shop}</span><i>₹{t.price}</i></button>)}</div>}
          {now.idle && talk && mic !== "off" && asking && <button className="resume" onClick={resume}>{ui.resume}</button>}
          {typing && asking && (
            <form className="type" onSubmit={send}>
              <input value={typed} maxLength={200} aria-label={ui.type} placeholder={step === "question" ? ui.type : ui.yesno} autoComplete="off" onChange={(e) => setTyped(e.target.value)} />
              <button disabled={busy}>{ui.send}</button>
            </form>
          )}
          {/* Without sound there is no voice to say yes with, so the two words stand here. */}
          {!talk && (step === "ask" || step === "offer") && !typed && <div className="yesno"><button disabled={busy} onClick={() => answer(ui.yes)}>{ui.yes}</button><button className="soft" onClick={() => close()}>{ui.no}</button></div>}
          <div className="links">
            <span role="status">{busy ? ui.thinking : mic === "listening" ? ui.listening : ""}</span>
            {step === "offer" && now.why && <button aria-expanded={why} onClick={() => setWhy(!why)}>{ui.why}</button>}
            {!typing && step !== "react" && <button onClick={write}>{ui.typing}</button>}
            <button onClick={step === "start" ? () => begin(false) : switchMode}>{talk ? ui.quiet : ui.hear}</button>
          </div>
        </div>
      )}
    </main>
  );
}
