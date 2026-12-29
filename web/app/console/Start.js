"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KINDS } from "../../lib/rules.js";
import { sentence } from "../../lib/plain.js";
import { PRESETS } from "../scene/pieces";
import { ask, useDesk } from "./Desk";
import { Icon, Pick, Sky, Stage, Wrong, useDoing, useShow, useVoice } from "./parts";
import { GALLERY, GOALS, LOOK_NAMES, MOODS, OWN_NAMES } from "./patterns";
import { campaignState } from "./state";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// One stall shows whatever is picked beside it, in the same place it stands on the next page.
export default function Start() {
  const { data, brand, act, base } = useDesk(), router = useRouter(), voice = useVoice(), { busy, wrong, run } = useDoing();
  const [mood, setMood] = useState("cheerful"), [lang, setLang] = useState("en"), [look, setLook] = useState(null), [goal, setGoal] = useState(GOALS[0].id);
  const g = GOALS.find((x) => x.id === goal), change = (set) => (value) => { voice.halt(); set(value); };
  const begin = async () => {
    voice.halt();
    const made = await run(goal, () => act("start", { goal, look }));
    if (made?.id) router.push(`${base}/console/create?id=${made.id}`);
  };
  const mine = data.campaigns.filter((c) => c.brand === brand.id).sort((a, b) => a.launched - b.launched || b.starts.localeCompare(a.starts));
  return (
    <div className="start">
      <h1>What do you want?</h1>
      <Wrong list={[...wrong, voice.trouble].filter(Boolean)} />
      <div className="floor">
        <div className="front">
          <Shown key={`${goal}${look}`} {...{ g, mood, lang, look, voice }} />
          <div className="switches"><Pick label="Mood" options={Object.entries(MOODS)} value={mood} onChange={change(setMood)} /><Pick label="Language" options={Object.entries(OWN_NAMES)} value={lang} onChange={change(setLang)} /></div>
        </div>
        <div className="side">
          <fieldset className="goals"><legend className="unseen">What do you want?</legend>{GOALS.map((x) => (
            <label key={x.id} className="goal"><input type="radio" name="goal" checked={goal === x.id} onChange={() => change(setGoal)(x.id)} /><span className="name"><b>{x.name}</b><small>{x.about}</small></span></label>))}</fieldset>
          <section className="looks"><div className="row spread"><h2>Every kind of shop</h2>{look && <button className="quiet" onClick={() => setLook(null)}>Back to the sample shop</button>}</div>
            <ul>{Object.keys(PRESETS).map((id) => <Look key={id} id={id} on={look === id} onPick={() => { voice.halt(); setLook(look === id ? null : id); if (look !== id) setLang(shopOf(data, id).lang); if (innerWidth < 901) scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" }); }} />)}</ul></section>
          <div className="onward"><button className="go" onClick={begin} disabled={Boolean(busy)}>{busy ? "Setting it up" : "Continue"}<Icon id="next" /></button></div>
        </div>
      </div>
      {mine.length > 0 && <section className="yours"><h2>Your campaigns</h2><ul>{mine.map((c) => <Row key={c.id} c={c} />)}</ul></section>}
    </div>
  );
}
// Who stands in the gallery under this look: the sample shop itself, or one drawn only for the gallery.
function shopOf(data, id) {
  const g = GALLERY[id], real = g.shop && (data.shops.find((s) => s.id === g.shop) ?? data.shops.find((s) => s.look === id));
  return real ? { ...real, time: g.time, real: true } : { look: id, area: "", ...g, name: g.name ?? Object.fromEntries(Object.keys(OWN_NAMES).map((l) => [l, LOOK_NAMES[id]])), lang: g.lang ?? "en" };
}
function Shown({ g, mood, lang, look, voice }) {
  const { data } = useDesk(), inside = useRef(null), shop = look ? shopOf(data, look) : data.shops.find((s) => s.id === g.show.shop) ?? data.shops[0], playing = voice.now?.name === g.id, sold = data.products.filter((p) => p.shops.includes(shop.id));
  // On a hard day a shop is only ever kind, and offers its usual thing.
  const product = shop.product ?? data.products.find((p) => p.id === (mood === "comfort" ? shop.regular : look ? sold[0]?.id : g.show.product)) ?? sold[0] ?? data.products[0], doing = useShow(inside, 2, !playing);
  const price = Math.ceil(product.price * (1 - g.offer.percent / 100)), off = `₹${product.price - price}`, deal = mood !== "comfort";
  const board = { icon: product.icon, name: product.name[lang], price: product.price, lines: [product.detail[lang], shop.name[lang]] };
  const hear = () => {
    if (playing) return voice.halt();
    const soft = mood === "comfort" && data.soft[shop.id]?.[lang];
    voice.say(g.id, [...(soft ? [soft] : []), async () => (await ask("/hear", { product: product.id, shop: shop.id, lang, mood })).id], inside);
  };
  return (
    <>
      <Sky mood={mood}><Stage inside={inside} shop={shop} look={look ?? undefined} lang={lang} mood={mood} goal={g.id} doing={playing ? "" : doing}
        product={playing ? board : doing !== "offering" ? null : deal ? { ...board, price, was: product.price, reason: KINDS[g.offer.kind].say[lang].replace("{off}", off) } : board} /></Sky>
      <div className="play"><button className="hearit" onClick={hear} disabled={Boolean(look) && !shop.real} aria-label={`${playing ? "Stop" : "Hear"}: ${g.name}`}><Icon id={playing ? "stop" : "play"} />{playing ? (voice.now.step < 0 ? "One moment" : "Stop") : "Hear it"}</button>
        <p className="caption" lang={lang}>{product.name[lang]}, {shop.name[lang]}{look && !shop.real && <small lang="en">A drawn example, so it has no voice yet.</small>}</p></div>
    </>
  );
}
// Each one in its own first language, at its own time of day, so no two look alike.
function Look({ id, on, onPick }) {
  const { data } = useDesk(), shop = shopOf(data, id);
  return <li><button aria-pressed={on} onClick={onPick}><Stage shop={shop} look={id} lang={shop.lang} mood="opening" time={shop.time} product={null} /><span>{LOOK_NAMES[id]}</span></button></li>;
}
function Row({ c }) {
  const { data, products, act, base } = useDesk(), { busy, wrong, run } = useDoing(), [sure, setSure] = useState(false), [name, kind] = campaignState(c, data.paused);
  return (
    <li><Link href={`${base}/console/create?id=${c.id}`}><b>{c.name}</b><span className={`state ${kind}`}>{name}</span><span className="says">{sentence({ campaign: c, products, rules: data.rules, shops: data.shops, areas: data.areas })}</span></Link>
      {!c.launched && (sure ? <span className="row"><button className="stop" disabled={Boolean(busy)} onClick={() => run("drop", () => act("drop", { campaign: c.id }))}>Delete draft</button><button className="quiet" onClick={() => setSure(false)}>Keep</button></span> : <button className="quiet" onClick={() => setSure(true)} aria-label={`Delete ${c.name}`}>Delete</button>)}
      <Wrong list={wrong} /></li>
  );
}
