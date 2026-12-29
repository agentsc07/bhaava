"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { describe } from "../../lib/plain.js";
import { KINDS } from "../../lib/rules.js";
import { dressFor, styleOf } from "../../lib/style.js";
import { ask, useDesk } from "./Desk";
import { Icon, Pick, Sky, Stage, Wrong, standsAt, useVoice } from "./parts";
import { MOODS, OWN_NAMES, goalOf } from "./patterns";
import { campaignState, fault, sellsIn } from "./state";
import Check from "./Check";
import Free, { shuffled } from "./Free";
import Money from "./Money";
import Offers from "./Offers";
import Places from "./Places";
import Sound from "./Sound";
import Try from "./Try";
import What from "./What";
import Where from "./Where";
import Yours, { yoursInWords } from "./Yours";

const QUESTIONS = [["what", "What are you selling?", What], ["yours", "Make it yours", Yours], ["where", "Where and when?", Where], ["sound", "How should it sound?", Sound], ["offers", "Any offers?", Offers], ["money", "How much?", Money]];
const ANSWERS = { what: ["what"], yours: [], where: ["where", "when"], sound: ["sound"], offers: ["offers"], money: ["money"] };

// A link with a goal makes the draft once, then becomes that draft's own address. With neither, the newest campaign opens.
export default function Create({ id, goal, first }) {
  const { data, brand, act, base } = useDesk(), router = useRouter(), asked = useRef(false), [wrong, setWrong] = useState([]);
  const mine = data.campaigns.filter((c) => c.brand === brand.id), c = mine.find((x) => x.id === id), other = !c && data.campaigns.find((x) => x.id === id);
  useEffect(() => {
    if (id || asked.current) return;
    asked.current = true;
    const extra = first ? `&open=${encodeURIComponent(first)}` : "";
    if (!goal) return router.replace(mine.length ? `${base}/console/create?id=${mine.at(-1).id}${extra}` : `${base}/console`);
    act("start", { goal }).then((made) => (made.id ? router.replace(`${base}/console/create?id=${made.id}${extra}`) : setWrong(made.wrong)), (error) => setWrong([error.message]));
  }, [id, goal]); // eslint-disable-line react-hooks/exhaustive-deps
  if (c) return <Page c={c} first={first} />;
  return id || wrong.length ? <div className="gone"><h1>{other ? "This belongs to another brand" : "That campaign isn’t here"}</h1><Wrong list={wrong} /><p>{other ? `Choose ${data.brands.find((b) => b.id === other.brand)?.name} at the top to open it.` : "It may have been deleted."}</p><Link href={`${base}/console`}>Start from a goal</Link></div>
    : <div className="wait" aria-label="Setting it up"><i /><i /><i /></div>;
}

// Every change is shown at once and saved a moment later. One save runs at a time, so an older one can never undo a newer one.
function useSaving(server) {
  const { act } = useDesk(), [edits, setEdits] = useState({}), [saving, setSaving] = useState(false), [refused, setRefused] = useState([]);
  const now = useRef({}), timer = useRef(null), busy = useRef(false), c = useMemo(() => ({ ...server, ...edits }), [server, edits]);
  const faults = Object.fromEntries(Object.entries(edits).map(([k, v]) => [k, fault(k, v, c)]).filter(([, f]) => f));
  const latest = useRef(c); latest.current = c;
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (busy.current) return;
    const good = Object.fromEntries(Object.entries(now.current).filter(([k, v]) => !fault(k, v, latest.current)));
    if (!Object.keys(good).length) return;
    busy.current = true; setSaving(true);
    let ok = false;
    try { const done = await act("campaign", { campaign: { id: server.id, ...good } }); ok = !done.wrong.length; setRefused(done.wrong); } catch (error) { setRefused([error.message]); }
    // What was typed while this was saving stays, and goes next.
    const changed = Object.keys(good).some((k) => now.current[k] !== good[k]);
    if (ok) { for (const k of Object.keys(good)) if (now.current[k] === good[k]) delete now.current[k]; setEdits({ ...now.current }); }
    busy.current = false; setSaving(false);
    if (changed) flush();
  }, [act, server.id]);
  const put = useCallback((part) => {
    now.current = { ...now.current, ...part }; latest.current = { ...latest.current, ...part }; setEdits(now.current); clearTimeout(timer.current); timer.current = setTimeout(flush, 450); }, [flush]);
  useEffect(() => { const leave = () => flush(); addEventListener("pagehide", leave); return () => { removeEventListener("pagehide", leave); leave(); }; }, [flush]);
  return { c, put, faults, refused, saving: saving || Object.keys(edits).some((k) => !faults[k]), flush };
}

// How the stall looks, with a way back. Dragging through one colour is one step, not fifty.
function useDress(c, put) {
  const style = styleOf(c), past = useRef([]), last = useRef(null), [slot, setSlot] = useState(null), [whole, setWhole] = useState(true), [, look] = useState(0);
  const restyle = (part, group) => { if (!group || last.current !== group) past.current = [...past.current.slice(-29), style]; last.current = group ?? null; put({ style: { ...style, ...part } }); };
  const undo = () => { const before = past.current.pop(); last.current = null; if (before) put({ style: before }); look((n) => n + 1); };
  return { style, restyle, undo, canUndo: past.current.length > 0, slot, setSlot, whole, setWhole };
}

function Page({ c: server, first }) {
  const { data, products, shops, sample, base: root } = useDesk(), { c, put, faults, refused, saving, flush } = useSaving(server), voice = useVoice(), inside = useRef(null), top = useRef(null);
  const [open, setOpen] = useState(QUESTIONS.some(([q]) => q === first) ? first : "what"), [check, setCheck] = useState(Boolean(server.launched) && !first);
  const [mood, setMood] = useState(c.moods[0]), [lang, setLang] = useState(c.langs[0]), [seen, setSeen] = useState({}), [tried, setTried] = useState(null);
  const selling = sellsIn(c, products), sold = selling.filter((p) => p.shops.some((s) => c.shops.includes(s)));
  // The stall shows what the last customer got, or the thing and shop picked here.
  const product = products.find((p) => p.id === (tried?.product ?? seen.product)) ?? sold[0] ?? selling[0], sellers = shops.filter((s) => c.shops.includes(s.id) && (!product || product.shops.includes(s.id)));
  const shop = shops.find((s) => s.id === (tried?.shop ?? seen.shop)) ?? sellers[0] ?? shops[0], shownLang = tried?.lang ?? lang, shownMood = tried ? (MOODS[tried.mood] ? tried.mood : "opening") : mood;
  const parts = describe({ campaign: { ...c, products: selling.length ? c.products : ["none"] }, products, rules: data.rules, shops: data.shops, areas: data.areas }), [state, kind] = campaignState(c, data.paused);
  const dress = useDress(c, put), making = !check && open === "yours" && (dress.whole || c.shops.length === 1), stands = shop && standsAt(shop), [side, setSide] = useState("fixed"), [loose, setLoose] = useState(null);
  const hard = (m) => m !== "comfort" || (shop && shop.regular === product?.id), choices = { moods: c.moods.filter(hard), langs: c.langs.filter((l) => product?.lines.some((x) => x.kind === "offer" && x.lang === l)) };
  const base = dressFor(c, making ? null : shop), free = { keeper: base.keeper ?? shop?.keeper, street: base.street ?? stands?.street, time: stands?.time, rain: false, site: "music", ...loose, mood: MOODS[shownMood] ? shownMood : c.moods[0], lang: shownLang };
  const shuffle = () => { const next = shuffled(free, { moods: choices.moods.length ? choices.moods : c.moods, langs: choices.langs.length ? choices.langs : c.langs }); view(next); setLoose({ keeper: next.keeper, street: next.street, time: next.time, rain: next.rain, site: next.site }); };
  const showing = side === "free" && loose && !making && !tried;
  const go = (part) => {
    const q = Object.keys(ANSWERS).find((k) => ANSWERS[k].includes(part)) ?? part;
    setCheck(false); setOpen(q);
    requestAnimationFrame(() => { const at = document.getElementById(`q-${q}`); at?.focus({ preventScroll: true }); at?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  };
  const view = (next) => { voice.halt(); setTried(null); if (next.mood) setMood(next.mood); if (next.lang) setLang(next.lang); if (next.product || next.shop) setSeen((s) => ({ ...s, ...next })); };
  // The stall stays under the sentence, however many lines the sentence takes.
  const head = useRef(null);
  useEffect(() => { const look = new ResizeObserver(([seen]) => top.current?.style.setProperty("--said", `${Math.round(seen.borderBoxSize[0].blockSize)}px`)); look.observe(head.current); return () => look.disconnect(); }, []);
  useEffect(() => { const row = head.current.querySelector(".plain"), on = row.querySelector("[aria-current]"); if (on) row.scrollTo({ left: on.offsetLeft - 16 }); }, [open, check]);
  const line = product?.lines.find((l) => l.kind === "offer" && l.lang === shownLang), playing = voice.now?.name === "stage", canHear = product && line && shop && product.shops.includes(shop.id) && MOODS[shownMood] && (shownMood !== "comfort" || shop.regular === product.id);
  const hear = () => (playing ? voice.halt() : voice.say("stage", [async () => (await ask("/hear", { product: product.id, shop: shop.id, lang: shownLang, mood: shownMood, ...(tried?.rule && { kind: "deal", rule: tried.rule.id }) })).id], inside));
  const nothing = tried && !tried.product;
  const board = !product || nothing ? null : { icon: product.icon, name: product.name[shownLang], price: tried?.price ?? product.price, was: tried?.was ?? undefined, reason: tried?.was ? KINDS[tried.rule.kind].say[shownLang].replace("{off}", `₹${tried.was - tried.price}`) : undefined, lines: [product.detail[shownLang], shop.name[shownLang]] };
  const shared = { c, put, faults, voice, view, go, seen: { product, shop, mood: shownMood, lang: shownLang, street: stands?.street }, stage: inside, dress };
  const tryIt = <Try c={c} inside={inside} onAnswer={(a) => { voice.halt(); setTried(a); }} onHear={canHear ? hear : null} playing={playing} go={go} flush={flush} />;
  return (
    <div className="create" data-check={check || undefined} ref={top}>
      <header className="sentence" ref={head}>
        <p className="plain">{parts.map(({ part, text }) => <button key={part} aria-current={!check && ANSWERS[open]?.includes(part) ? "true" : undefined} onClick={() => go(part)}>{text}</button>).reduce((all, x) => (all.length ? [...all, " ", x] : [x]), [])}</p>
        <p className="kept"><span className={`state ${kind}`}>{state}</span><span role="status">{saving && !sample ? "Saving" : Object.keys(faults).length ? "One answer needs you" : sample ? "Nothing is saved" : "Saved"}</span></p>
      </header>
      <div className="floor">
        <div className="front">
          <Sky mood={shownMood}><Stage inside={inside} shop={shop} lang={shownLang} mood={shownMood} goal={c.goal} rain={tried?.weather === "rain"} product={making && dress.slot ? null : board} doing={tried?.asking ? "thinking" : playing ? "" : board ? "offering" : "waiting"} {...base}
            {...(making && { place: "stall" })} {...(showing && { keeper: free.keeper, street: free.street, time: free.time, rain: free.rain })} /></Sky>
          <div className="play"><button className="hearit" onClick={hear} disabled={!canHear}><Icon id={playing ? "stop" : "play"} />{playing ? (voice.now.step < 0 ? "One moment" : "Stop") : "Hear it"}</button>
            <p className="caption" lang={shownLang}>{nothing ? "" : line ? line.text.replace("{price}", `₹${board?.price}`).replace("{shop}", shop.name[shownLang]) : product ? "No words in this language yet." : "Nothing to say yet."}</p></div>
          {voice.trouble && <p className="fault" role="alert">{voice.trouble}</p>}
          <div className="switches"><Pick label="Mood" options={Object.entries(MOODS).filter(([m]) => c.moods.includes(m))} value={shownMood} onChange={(m) => view({ mood: m })} /><Pick label="Language" options={Object.entries(OWN_NAMES).filter(([l]) => c.langs.includes(l))} value={shownLang} onChange={(l) => view({ lang: l })} /></div>
          {!check && <Free {...{ c, product, shop, free, side, setSide }} onShuffle={shuffle} />}
          {!check && tryIt}
        </div>
        <div className="side">
          {check ? <Check c={c} selling={selling} go={go} flush={flush} tryIt={tryIt} faults={faults} edit={() => setCheck(false)} /> : <>
            <p className="aim"><b>{goalOf(c.goal).name}</b><Link href={`${root}/console`}>Change</Link></p>
            <Wrong list={refused} />
            <ol className="questions">{QUESTIONS.map(([q, asks, Answer]) => (
              <li key={q} data-open={open === q || undefined} data-wrong={Object.keys(faults).some((f) => WHERE[f] === q) || undefined}>
                <h2><button id={`q-${q}`} aria-expanded={open === q} aria-controls={`a-${q}`} onClick={() => setOpen(open === q ? null : q)}><span>{asks}</span>{open !== q && <small>{q === "yours" ? yoursInWords(c, shops) : parts.filter((p) => ANSWERS[q].includes(p.part)).map((p) => p.text).join(" ").replace(/[,.]$/, "")}</small>}<Icon id="down" /></button></h2>
                {open === q && <div className="answer" id={`a-${q}`} role="region" aria-labelledby={`q-${q}`}><Answer {...shared} /></div>}
              </li>))}</ol>
            <div className="onward"><button className="go" onClick={async () => { await flush(); setCheck(true); top.current?.scrollIntoView({ block: "start" }); }}>{server.launched ? "See it all" : "Check and launch"}<Icon id="next" /></button></div>
          </>}
        </div>
      </div>
      {check && Boolean(server.launched) && <Places campaign={server} />}
    </div>
  );
}
const WHERE = { budget: "money", daily: "money", per_yes: "money", most: "offers", money: "offers", hours: "where", starts: "where", ends: "where" };
