"use client";
import { useRef, useState } from "react";
import { Goods, GOODS } from "../scene/Goods";
import { ask, useDesk } from "./Desk";
import { Chips, Field, Icon, Say, Wrong, soundForm, useDoing } from "./parts";
import { LANGS, LANGUAGES } from "./patterns";
import Upload from "./Upload";

const WAYS = [["say", "Say or type it"], ["photo", "Photo of a price list"], ["sheet", "Spreadsheet"]];
const price = (text) => (/^\d{1,5}$/.test(String(text).trim()) && Number(text) > 0 ? Number(text) : null), NO_PRICE = "A whole price from ₹1 to ₹99,999.";

export default function What({ c, put, view, seen, go }) {
  const { products, brand, load } = useDesk(), [way, setWay] = useState(products.length ? "" : "say"), [open, setOpen] = useState(null), [held, setHeld] = useState(false);
  const all = products.filter((p) => p.active), on = (p) => !c.products.length || c.products.includes(p.id);
  // An empty list means everything, so the last one left cannot be unticked.
  const tick = (p, yes) => {
    const next = all.filter((x) => (x.id === p.id ? yes : on(x))).map((x) => x.id);
    setHeld(!next.length);
    if (next.length) put({ products: next.length === all.length ? [] : next });
  };
  return (
    <>
      {all.length > 0 && <ul className="things">{all.map((p) => <Thing key={p.id} {...{ p, c, go }} on={on(p)} open={open === p.id} current={seen.product?.id === p.id} toggle={() => { setOpen(open === p.id ? null : p.id); view({ product: p.id, shop: p.shops.find((s) => c.shops.includes(s)) }); }} tick={(yes) => tick(p, yes)} />)}</ul>}
      {held && <p className="fault" role="alert">Keep at least one thing.</p>}
      <div className="ways3" role="group" aria-label="Add something">{WAYS.map(([id, name]) => <button key={id} aria-expanded={way === id} onClick={() => setWay(way === id ? "" : id)}><Icon id={{ say: "mic", photo: "upload", sheet: "plus" }[id]} />{name}</button>)}</div>
      {way === "say" && <Told c={c} />}
      {way === "photo" && <PriceList c={c} />}
      {way === "sheet" && <Upload brand={brand} onDone={() => { setWay(""); load(); }} />}
    </>
  );
}

function Thing({ p, c, on, open, current, toggle, tick, go }) {
  const { act } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), [text, setText] = useState(null);
  const save = async () => {
    if (text === null || Number(text) === p.price) return setText(null);
    if (!price(text)) return setWrong([NO_PRICE]);
    const done = await run("price", () => act("price", { product: p.id, price: price(text) }));
    if (done && !done.wrong.length) setText(null);
  };
  return (
    <li data-current={current || undefined} data-off={!on || undefined}>
      <div className="top"><input type="checkbox" checked={on} onChange={(e) => tick(e.target.checked)} aria-label={`Sell ${p.name.en}`} /><Goods id={p.icon} size={48} />
        <button className="who" aria-expanded={open} onClick={toggle}><b>{p.name.en}</b><small>{p.detail.en}</small></button>
        <span className="box cost" data-wrong={wrong.length > 0 || undefined}><i aria-hidden="true">₹</i><input inputMode="numeric" aria-label={`Price of ${p.name.en}`} value={text ?? p.price} maxLength={5} onChange={(e) => { setWrong([]); setText(e.target.value); }} onBlur={save} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); } if (e.key === "Escape") { setWrong([]); setText(null); } }} /></span></div>
      {wrong.length > 0 && <p className="fault" role="alert">{wrong[0]}</p>}
      {p.state === "price" ? <p className="todo"><span>Off air until you confirm.</span><button className="go" disabled={Boolean(busy) || text !== null} onClick={() => run("yes", () => act("confirm", { product: p.id, price: p.price }))}>₹{p.price} is right</button></p>
        : on && <State p={p} go={go} />}
      {open && <More p={p} c={c} />}
    </li>
  );
}
// Only said when something is waiting: a product that is fine needs no words.
export function State({ p, go }) {
  const n = p.progress;
  if (p.state === "recording" || p.state === "failed") return <p className="todo"><span>{p.state === "failed" ? `${n.failed} recordings were heard wrong` : `Recording: ${n.ready} of ${n.total}`}{p.live.length ? `. Already on air in ${p.live.map((l) => LANGUAGES[l]).join(", ")}.` : ""}</span><progress max={n.total || 1} value={n.ready} aria-label={`${p.name.en} recordings`} /></p>;
  if (["approval", "words"].includes(p.state)) return <p className="todo"><span>Off air until its words are approved.</span>{go && <button onClick={() => go("sound")}>Hear and approve</button>}</p>;
  if (p.state === "shops") return <p className="todo"><span>No shop sells it yet. Open it to choose one.</span></p>;
  return null;
}
function More({ p, c }) {
  const { act, shops, data } = useDesk(), { busy, wrong, run } = useDoing(), [names, setNames] = useState(p.name), stock = (s) => data.stock.find((x) => x.shop === s && x.product === p.id);
  const changed = LANGS.some((l) => (names[l] ?? "") !== p.name[l]) ;
  return (
    <div className="more">
      <Low p={p} />
      <fieldset className="stocks"><legend>Where, and how many are left</legend>{shops.map((s) => { const at = stock(s.id); return <div key={s.id}><label><input type="checkbox" checked={Boolean(at)} disabled={Boolean(busy)} onChange={(e) => run("stock", () => act("stock", { product: p.id, shop: s.id, on: e.target.checked }))} />{s.name.en}{!c.shops.includes(s.id) && <small>not in this campaign</small>}</label>{at && <Left key={at.units ?? "none"} p={p} shop={s} units={at.units} />}</div>; })}</fieldset>
      <Facts p={p} />
      <details className="names"><summary>Names and picture</summary><div className="pair">{LANGS.map((l) => <Field key={l} label={LANGUAGES[l]} lang={l} maxLength={60} value={names[l] ?? ""} onChange={(e) => setNames({ ...names, [l]: e.target.value })} />)}</div>
        {changed && <p className="row"><button className="go" disabled={Boolean(busy)} onClick={() => run("names", () => act("names", { product: p.id, name: names }))}>Save names</button><span className="hint">The changed languages need approving again.</span></p>}
        <div className="icons" role="group" aria-label="Picture">{GOODS.map((id) => <button key={id} aria-pressed={p.icon === id} aria-label={id.replaceAll("-", " ")} disabled={Boolean(busy)} onClick={() => run("icon", () => act("names", { product: p.id, icon: id }))}><Goods id={id} size={40} /></button>)}</div></details>
      <Wrong list={wrong} />
      <button className="quiet" disabled={Boolean(busy)} onClick={() => run("off", () => act("active", { product: p.id, on: false }))}>Stop selling this everywhere</button>
    </div>
  );
}
function Low({ p }) {
  const { act } = useDesk(), { wrong, run, setWrong } = useDoing(), [text, setText] = useState(null);
  const save = async () => { if (text === null) return; if (!price(text)) return setWrong([`Between ₹1 and ₹${p.price}.`]); const done = await run("low", () => act("lowest", { product: p.id, lowest: price(text) })); if (done && !done.wrong.length) setText(null); };
  return <Field label="Lowest price, ever" className="money" prefix="₹" inputMode="numeric" value={text ?? p.lowest ?? p.price} error={wrong[0]} onChange={(e) => setText(e.target.value.trim())} onBlur={save} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); } }} />;
}
function Left({ p, shop, units }) {
  const { act } = useDesk(), { wrong, run, setWrong } = useDoing(), [text, setText] = useState(units ?? "");
  const save = () => { if (String(text) === String(units ?? "")) return; if (text !== "" && !/^\d{1,4}$/.test(text)) return setWrong(["A whole number."]); run("left", () => act("units", { product: p.id, shop: shop.id, units: text === "" ? null : Number(text) })); };
  return <span className="left"><input inputMode="numeric" placeholder="Not counted" aria-label={`${p.name.en} left at ${shop.name.en}`} aria-invalid={wrong.length > 0 || undefined} value={text} onChange={(e) => setText(e.target.value.trim())} onBlur={save} />{wrong[0] && <span className="fault" role="alert">{wrong[0]}</span>}</span>;
}
// What the ad may say if someone asks. The owner's words, said well in six languages and read again before they are kept.
function Facts({ p }) {
  const { act, brand } = useDesk(), { busy, wrong, run } = useDoing(), [text, setText] = useState(""), [fresh, setFresh] = useState(null);
  const keep = (facts) => run("keep", () => act("facts", { product: p.id, facts }));
  const write = () => run("write", async () => { const { fact } = await ask("/draft", { what: "fact", brand: brand.id, product: p.id, text }); const ids = p.facts.map((f) => f.id); setFresh({ ...fact, id: ids.includes(fact.id) ? `${fact.id}${ids.length + 1}` : fact.id }); });
  return (
    <fieldset className="facts"><legend>If someone asks, it may say</legend>
      <ul>{p.facts.map((f) => <li key={f.id}><span>{f.text.en ?? Object.values(f.text)[0]}</span><button className="quiet" disabled={Boolean(busy)} onClick={() => keep(p.facts.filter((x) => x.id !== f.id))} aria-label={`Remove: ${f.text.en}`}>Remove</button></li>)}</ul>
      {fresh ? <div className="fresh">{LANGS.map((l) => <Field key={l} label={LANGUAGES[l]} lang={l} maxLength={140} value={fresh.text[l] ?? ""} onChange={(e) => setFresh({ ...fresh, text: { ...fresh.text, [l]: e.target.value } })} />)}
        <p className="row"><button className="go" disabled={Boolean(busy)} onClick={async () => { const done = await keep([...p.facts, fresh]); if (done && !done.wrong.length) { setFresh(null); setText(""); } }}>These are true, keep</button><button className="quiet" onClick={() => setFresh(null)}>Drop</button></p></div>
        : p.facts.length < 6 && <form className="saying" onSubmit={(e) => { e.preventDefault(); if (text.trim()) write(); }}><input aria-label={`A fact about ${p.name.en}`} maxLength={140} value={text} onChange={(e) => setText(e.target.value)} placeholder="Not spicy, enough for one" /><button disabled={Boolean(busy) || !text.trim()}>{busy === "write" ? "Writing" : "Add"}</button></form>}
      <Wrong list={wrong} />
    </fieldset>
  );
}

// ---- Adding ----
function Told({ c }) {
  const { brand } = useDesk(), { busy, wrong, run } = useDoing(), [text, setText] = useState(""), [found, setFound] = useState(null);
  const read = (sent) => run("read", async () => { const got = await ask("/draft", sent); setText(got.said); setFound({ items: got.items, turn: Date.now() }); return got.items.length ? got : { wrong: ["No names of things came through. Try “lemon rice 60 rupees”."] }; });
  return (
    <div className="adding"><form className="saying" onSubmit={(e) => { e.preventDefault(); if (text.trim()) read({ what: "items", brand: brand.id, text }); }}><input aria-label="What you sell" value={text} maxLength={600} onChange={(e) => setText(e.target.value)} placeholder="Lemon rice 60 rupees, filter coffee 25" /><button disabled={Boolean(busy) || !text.trim()}>{busy ? "Reading" : "Read it"}</button></form>
      <Say onSound={(blob) => read(soundForm(blob))} busy={busy} />
      <Wrong list={wrong} />{found && <Found key={found.turn} items={found.items} c={c} />}</div>
  );
}
function PriceList({ c }) {
  const { busy, wrong, run } = useDoing(), [found, setFound] = useState(null), [picture, setPicture] = useState(null), file = useRef(null);
  const read = (chosen) => {
    if (!chosen) return;
    if (picture) URL.revokeObjectURL(picture);
    setPicture(chosen.type.startsWith("image/") ? URL.createObjectURL(chosen) : null); setFound(null);
    run("read", async () => { const sent = new FormData(); sent.set("list", chosen); setFound({ ...(await ask("/read", sent)), turn: Date.now() }); });
  };
  return (
    <div className="adding"><input ref={file} type="file" accept="image/jpeg,image/png,application/pdf" hidden onChange={(e) => { read(e.target.files[0]); e.target.value = ""; }} />
      <p className="row"><button className="go" disabled={Boolean(busy)} onClick={() => file.current.click()}><Icon id="upload" />{busy ? "Reading it" : found ? "Choose another" : "Choose a photo or PDF"}</button><span className="hint">Up to 8 MB. It is read once and not kept.</span></p>
      <Wrong list={wrong} />
      {picture && <img src={picture} alt="The price list you chose" />}
      {found && !found.items.length && <p className="fault">No prices were found. Try a closer, sharper photo.</p>}
      {found && <Found key={found.turn} items={found.items} c={c} />}
      {found?.refused.map((r) => <p key={r.name} className="fault">{r.name} was left out. {r.why}</p>)}</div>
  );
}
const langOf = (text) => (/[A-Za-z]/.test(text) ? "en" : /[\u0900-\u0963\u0966-\u097f]/.test(text) ? "hi" : /[ఀ-౿]/.test(text) ? "te" : /[஀-௿]/.test(text) ? "ta" : /[\u0c80-\u0cff]/.test(text) ? "kn" : /[\u0980-\u09ff]/.test(text) ? "bn" : "en");
const Found = ({ items, c }) => <ul className="found">{items.map((item, i) => <Fresh key={i} item={item} c={c} />)}</ul>;
// Adding is confirming: the button names the price. The other languages are written then, and wait as drafts.
function Fresh({ item, c }) {
  const { act, brand } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), lang = langOf(item.name), [name, setName] = useState(lang === "en" ? item.name.replace(/^[a-z]/, (x) => x.toUpperCase()) : ""), [detail, setDetail] = useState(langOf(item.detail) === "en" ? item.detail.replace(/^[a-z]/, (x) => x.toUpperCase()) : ""), [cost, setCost] = useState(item.price ?? ""), [low, setLow] = useState(""), [shops, setShops] = useState(c.shops), [made, setMade] = useState(false), { shops: all } = useDesk();
  const add = (e) => {
    e.preventDefault();
    if (!name.trim()) return setWrong(["Write its name in English letters."]);
    if (!price(cost)) return setWrong([NO_PRICE]);
    if (low !== "" && !(price(low) && price(low) <= price(cost))) return setWrong(["The lowest price can’t be above the price."]);
    run("add", async () => {
      const got = await ask("/draft", { what: "names", brand: brand.id, name, detail }), given = lang === "en" ? {} : { [lang]: item.name };
      const done = await act("add", { campaign: c.id, goal: c.goal, icon: GOODS.find((g) => name.toLowerCase().includes(g.replace("-", " ").split(" ").at(-1))) ?? "parcel", name: { en: name.trim(), ...got.name, ...given }, detail: { en: detail.trim(), ...got.detail }, fits: got.fits || `Wants ${name.trim()}`, needs: got.needs, price: price(cost), lowest: price(low), shops });
      if (done.id) setMade(true);
      return done;
    });
  };
  if (made) return <li className="made"><Icon id="check" /><b>{name}</b> added. Its words are waiting for you.</li>;
  return (
    <li><form onSubmit={add}>{lang !== "en" && <p className="printed" lang={lang}>{item.name}</p>}
      <div className="line3"><Field label="Name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /><Field label="What it is" maxLength={60} value={detail} placeholder="One bowl" onChange={(e) => setDetail(e.target.value)} /><Field label="Price" prefix="₹" inputMode="numeric" maxLength={5} value={cost} hint={!item.price && item.printed ? `Printed as ${item.printed}` : undefined} onChange={(e) => setCost(e.target.value.trim())} /><Field label="Lowest, ever" prefix="₹" inputMode="numeric" maxLength={5} value={low} placeholder={String(cost)} onChange={(e) => setLow(e.target.value.trim())} /></div>
      <Chips label="Sold at" options={all.filter((s) => c.shops.includes(s.id)).map((s) => [s.id, s.name.en])} value={shops} least={1} onChange={setShops} />
      <Wrong list={wrong} /><button className="go" disabled={Boolean(busy)}>{busy ? "Adding" : price(cost) ? `₹${price(cost)} is right, add it` : "Add it"}</button></form></li>
  );
}
