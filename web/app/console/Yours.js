"use client";
import { useEffect, useRef, useState } from "react";
import { contrast, inkOn, styleOf } from "../../lib/style.js";
import { Piece } from "../join/Piece";
import Stall from "../scene/Stall";
import { BUILD, PRESETS, SLOTS, piecesOf } from "../scene/pieces";
import { KEEPERS, STREETS } from "../scene/worlds";
import { useDesk } from "./Desk";
import { Icon, Pick, Stage, Wrong, useDoing } from "./parts";
import { GALLERY, LOOK_NAMES } from "./patterns";

const TABS = [...BUILD, "keeper", "street"], TAB_NAMES = { ...Object.fromEntries(BUILD.map((s) => [s, SLOTS[s].name.en])), keeper: "Shopkeeper", street: "Street" };
const GOODS_PARTS = ["shelf", "making", "serving", "vessel"], any = (list, not) => { const other = list.filter((x) => x !== not), from = other.length ? other : list; return from[Math.floor(Math.random() * from.length)]; };
// Roofs that suit a set of colours. The goods always stay those of one kind of shop, so a sweet shop never ends up with a barber's chair.
const SUITS = { red_green: ["stripes", "tiles"], blue_clay: ["tiles", "stripes"], green_mustard: ["stripes", "tin"], pink_plum: ["stripes", "flower_strings"], orange_lime: ["plain", "stripes"], cream_brown: ["plain", "thatch"], sky_yellow: ["stripes", "thatch"], rose_leaf: ["flower_strings", "plain"], indigo_rose: ["plain", "flower_strings"], navy_orange: ["fascia", "plain"], slate_teal: ["tin", "fascia"], mint_coral: ["fascia", "plain"], plain_white: ["fascia", "plain"] };
const FRONTS = ["panels", "tiles", "drawers"];
export function surprise(style, base) {
  const now = piecesOf(style.look ?? base), kind = Object.keys(PRESETS).map((id) => [GOODS_PARTS.filter((slot) => PRESETS[id][slot] === now[slot]).length, id]).sort((a, b) => b[0] - a[0])[0][1], goods = PRESETS[kind], colours = any(Object.keys(SUITS), now.colours);
  return { ...style, look: { ...goods, colours, roof: any(SUITS[colours]), front: any([goods.front, ...FRONTS.filter((f) => f !== goods.front)], now.front) }, keeper: any(Object.keys(KEEPERS), style.keeper), street: any(Object.keys(STREETS), style.street) };
}
export const lookName = (look) => (!look ? "Each shop’s own stall" : typeof look === "string" ? LOOK_NAMES[look] : "Your own mix");
export function yoursInWords(c, shops) {
  const s = styleOf(c), extra = [s.keeper && KEEPERS[s.keeper].name.en.toLowerCase(), s.street && STREETS[s.street].name.en.toLowerCase(), s.logo && "your logo", s.colours && "your colours"].filter(Boolean);
  return [lookName(s.look) === "Each shop’s own stall" && c.shops.length === 1 ? `${shops.find((x) => x.id === c.shops[0])?.name.en ?? "The shop"}’s own stall` : lookName(s.look), ...extra].join(", ");
}

const FACE = ({ id }) => <span className="piece face" aria-hidden="true"><Stall shape="strip" keeper={id} look="tea" signText="" scene="opening" product={null} /></span>;
export default function Yours({ c, seen, dress }) {
  const { act, shops } = useDesk(), { style, restyle, undo, canUndo, slot, setSlot, whole, setWhole } = dress, { busy, wrong, run, setWrong } = useDoing(), file = useRef(null), row = useRef(null);
  const base = style.look ?? seen.shop?.look, pieces = piecesOf(base), many = c.shops.length !== 1, colours = style.colours ?? ["#0d3b38", "#ffc774"];
  useEffect(() => { const box = row.current, one = box?.querySelector(":has(> :checked)"); if (one) box.scrollTo({ left: one.offsetLeft - (box.clientWidth - one.offsetWidth) / 2 }); }, [slot]);
  const upload = (chosen) => {
    if (!chosen) return;
    if (chosen.size > 200 * 1024) return setWrong(["That file is too big. A logo can be up to 200 KB."]);
    run("logo", async () => {
      const data = await new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => fail(new Error("That file couldn’t be opened.")); r.readAsDataURL(chosen); });
      const got = await act("logo", { logo: data });
      if (got.logo) restyle({ logo: got.logo });
      return got;
    });
  };
  const options = slot === "keeper" ? Object.entries(KEEPERS) : slot === "street" ? Object.entries(STREETS) : Object.entries(SLOTS[slot]?.pieces ?? {}), chosen = slot === "keeper" ? style.keeper || seen.shop?.keeper : slot === "street" ? style.street || seen.street : pieces[slot];
  const pick = (id) => { setWhole(true); restyle(slot === "keeper" || slot === "street" ? { [slot]: id } : { look: { ...pieces, [slot]: id } }); };
  return (
    <>
      <div className="mixing row"><button onClick={() => { setWhole(true); restyle(surprise(style, base)); }}><Icon id="shuffle" />Surprise me</button><button onClick={undo} disabled={!canUndo}><Icon id="undo" />Undo</button>
        {many && <Pick label="Show" options={[["whole", "Whole stall"], ["shop", "At a shop"]]} value={whole ? "whole" : "shop"} onChange={(v) => setWhole(v === "whole")} />}</div>
      {many && <p className="hint">This campaign has {c.shops.length} shops, and each keeps its own stall. There your logo and colours show on the product and the bag. The whole stall is what people meet before a shop is chosen.</p>}
      <fieldset className="starts"><legend>Start from a look</legend><div>{Object.keys(PRESETS).map((id) => (
        <label key={id}><input type="radio" name="startlook" checked={style.look === id} onChange={() => { setWhole(true); restyle({ look: id }); }} /><Stage shop={{ keeper: seen.shop?.keeper ?? "woman", name: { en: "" }, area: "" }} look={id} lang="en" mood="opening" place="stall" time={GALLERY[id].time} product={null} /><span>{LOOK_NAMES[id]}</span></label>))}</div></fieldset>
      <fieldset className="swaps"><legend>Swap a part</legend>
        <div className="slots" role="group" aria-label="Parts of the stall">{TABS.map((id) => <button key={id} aria-pressed={slot === id} onClick={() => { setWhole(true); setSlot(slot === id ? null : id); }}>{TAB_NAMES[id]}</button>)}</div>
        {slot ? <div className="choices" ref={row} key={slot}>{options.map(([id, p]) => (
          <label key={id}><input type="radio" name={`part-${slot}`} checked={chosen === id} onChange={() => pick(id)} />{slot === "keeper" ? <FACE id={id} /> : slot === "street" ? <span className="piece view" aria-hidden="true"><Stall shape="card" view="street" street={id} time="dusk" look={base} keeper={style.keeper || seen.shop?.keeper} signText="" scene="opening" product={null} /></span> : <Piece slot={slot} id={id} colours={pieces.colours} />}<span>{p.name.en}</span></label>))}</div>
          : <p className="hint">Choose a part here, or tap it on the stall.</p>}</fieldset>
      <fieldset className="mybrand"><legend>Your brand</legend>
        <div className="brandrow">
          <div className="logo"><span className="logobox">{style.logo ? <img src={style.logo} alt="Your logo" /> : <Icon id="upload" />}</span>
            <div><input ref={file} type="file" accept="image/png,image/svg+xml" hidden onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
              <p className="row"><button disabled={Boolean(busy)} onClick={() => file.current.click()}>{busy ? "Checking it" : style.logo ? "Change logo" : "Add your logo"}</button>{style.logo && <button className="quiet" onClick={() => restyle({ logo: "" })}>Remove</button>}</p><small>PNG or SVG, up to 200 KB</small></div></div>
          <div className="inks">{["Main colour", "Second colour"].map((name, i) => <Ink key={name} name={name} value={colours[i]} set={Boolean(style.colours)} onPick={(hex) => restyle({ colours: colours.map((x, at) => (at === i ? hex : x)) }, `ink${i}`)} />)}
            {style.colours && <button className="quiet" onClick={() => restyle({ colours: null })}>Remove colours</button>}</div>
        </div>
        <Wrong list={wrong} />
      </fieldset>
    </>
  );
}
// The writing on a colour turns dark or light by itself. The colour is never touched.
function Ink({ name, value, set, onPick }) {
  const ink = inkOn(value);
  return <label className="ink"><span className="swatch" data-set={set || undefined} style={{ background: value, color: ink }} title={`Writing on it reads at ${contrast(ink, value).toFixed(1)} to 1`}>{set ? "Aa" : "Pick"}<input type="color" value={value} onChange={(e) => onPick(e.target.value)} /></span>{name}</label>;
}
