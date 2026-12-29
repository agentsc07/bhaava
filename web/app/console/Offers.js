"use client";
import { useState } from "react";
import { KINDS, MOST_RULES, lowestOf } from "../../lib/rules.js";
import { percentOf } from "../../lib/plain.js";
import { useDesk } from "./Desk";
import { Field, Wrong, useDoing } from "./parts";
import { sellsIn } from "./state";

// Set once here, worked out for every product: one known price each, never below the owner's own limits.
const ABOUT = {
  lasthour: "The hour before a shop closes.", hours: "Only between the two times.", stock: "Until this many are sold.", first: "Their first order at this shop.", regular: "Someone who came back.", more: "They mention friends, family or guests.",
  rain: "It is raining in the area.", hot: "33 degrees or more.", cold: "17 degrees or less.",
};
export default function Offers({ c, put, faults, go }) {
  const { data, products } = useDesk(), selling = sellsIn(c, products), rules = data.rules.filter((r) => r.campaign === c.id && !r.shop), on = Object.keys(KINDS).filter((k) => rules.some((r) => r.kind === k));
  const [held, setHeld] = useState("");
  if (!selling.length) return <p className="hint">First choose <button className="link" onClick={() => go("what")}>what you are selling</button>.</p>;
  return (
    <>
      <ul className="offers">{Object.keys(KINDS).map((kind) => <Offer key={kind} {...{ kind, c, selling }} mine={rules.filter((r) => r.kind === kind)} full={on.length >= MOST_RULES} held={held === kind} hold={(yes) => setHeld(yes ? kind : "")} />)}</ul>
      <p className="hint">One at a time: each customer gets the one that is best for them.</p>
      <h3>Your limits</h3>
      <div className="pair"><Field label="Biggest discount" suffix="%" inputMode="numeric" value={c.most} error={faults.most} onChange={(e) => put({ most: e.target.value.trim() })} />
        <Field label="Money for discounts" prefix="₹" inputMode="numeric" value={c.money} error={faults.money} hint={c.given > 0 ? `₹${Math.round(c.given)} given so far` : undefined} onChange={(e) => put({ money: e.target.value.trim() })} /></div>
      <ul className="lowest" aria-label="Lowest prices">{selling.map((p) => <Lowest key={p.id} p={p} />)}</ul>
    </>
  );
}
function Offer({ kind, c, selling, mine, full, held, hold }) {
  const { act } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), on = mine.length > 0, like = mine[0];
  const cut = Math.max(0, ...mine.map((r) => { const p = selling.find((x) => x.id === r.product); return p ? percentOf(p.price, r.price) : 0; }));
  const [form, setForm] = useState({ way: "percent", amount: String(cut || 10), starts: like?.starts || c.hours[0], ends: like?.ends || (c.hours[1] === "24:00" ? "23:59" : c.hours[1]), units: String(like?.units || 20) }), [left, setLeft] = useState([]);
  const send = async (next = form) => {
    if (!/^\d+$/.test(next.amount) || Number(next.amount) < 1) return setWrong(["Enter how much to take off."]);
    const done = await run("save", () => act("offer", { campaign: c.id, kind, [next.way === "percent" ? "percent" : "off"]: Number(next.amount), ...(kind === "hours" && { starts: next.starts, ends: next.ends }), ...(kind === "stock" && { units: Number(next.units) }) }));
    if (done) setLeft(done.wrong.length ? [] : done.held ?? []);
  };
  const put = (part, now) => { const next = { ...form, ...part }; setForm(next); if (now && on) send(next); };
  const flip = () => { if (on) { hold(false); setLeft([]); return run("off", () => act("offer", { campaign: c.id, kind, on: false })); } if (full) return hold(true); hold(false); return send(); };
  const enter = { onBlur: () => on && send(), onKeyDown: (e) => { if (e.key === "Enter") { e.preventDefault(); send(); } } };
  return (
    <li data-on={on || undefined}>
      <button className="flip" role="switch" aria-checked={on} disabled={Boolean(busy)} onClick={flip}><i aria-hidden="true" /><span><b>{KINDS[kind].name}</b><small>{ABOUT[kind]}</small></span></button>
      {(on || wrong.length > 0) && <div className="terms">
        <Field label="Take off" inputMode="numeric" className="tiny" value={form.amount} onChange={(e) => put({ amount: e.target.value.trim() })} {...enter} />
        <span className="ways" role="group" aria-label="Percent or rupees">{[["percent", "%"], ["rupees", "₹"]].map(([w, sign]) => <button key={w} aria-pressed={form.way === w} aria-label={w} onClick={() => put({ way: w }, true)}>{sign}</button>)}</span>
        {kind === "stock" && <Field label="How many" inputMode="numeric" className="tiny" value={form.units} onChange={(e) => put({ units: e.target.value.trim() })} {...enter} />}
        {kind === "hours" && <><Field label="From" type="time" className="time" value={form.starts} onChange={(e) => put({ starts: e.target.value })} {...enter} /><Field label="Until" type="time" className="time" value={form.ends} onChange={(e) => put({ ends: e.target.value })} {...enter} /></>}
        {!on && <button disabled={Boolean(busy)} onClick={() => send()}>Switch on</button>}
      </div>}
      {held && !on && <p className="fault" role="alert">Three at most. Switch one off first.</p>}
      <Wrong list={wrong} />
      {on && <ul className="prices">{mine.map((r) => { const p = selling.find((x) => x.id === r.product); return p && <li key={r.id}>{p.name.en} <s>₹{p.price}</s> <b>₹{r.price}</b>{r.price === lowestOf(p) && <small>your lowest</small>}</li>; })}
        {left.map((h) => <li key={h.product} className="fault">{h.name}: {h.wrong[0]}</li>)}</ul>}
    </li>
  );
}
function Lowest({ p }) {
  const { act } = useDesk(), { wrong, run, setWrong } = useDoing(), [text, setText] = useState(null);
  const save = async () => {
    if (text === null || Number(text) === p.lowest) return setText(null);
    if (!/^\d+$/.test(text)) return setWrong([`Between ₹1 and ₹${p.price}.`]);
    const done = await run("save", () => act("lowest", { product: p.id, lowest: Number(text) }));
    if (done && !done.wrong.length) setText(null);
  };
  return <li><Field label={`Never sell ${p.name.en} below`} prefix="₹" suffix={`of ₹${p.price}`} inputMode="numeric" value={text ?? p.lowest ?? p.price} error={wrong[0]} onChange={(e) => setText(e.target.value.trim())} onBlur={save} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); } }} /></li>;
}
