"use client";
import { useState } from "react";
import { Goods, GOODS } from "../scene/Goods";
import { Checks, Pick, Wrong, useDoing, hoursOf } from "./parts";
import { ask, useDesk } from "./Desk";
import { LANGS, LANGUAGES, TEMPLATES } from "./patterns";

const blank = { en: "", hi: "", te: "" };
// One form for both ways in: a template, or a row read from a price list.
export default function ProductForm({ look: first = "tea", start = {}, onMade, onCancel }) {
  const { shops, act, brand } = useDesk(), { busy, wrong, run, setWrong } = useDoing();
  const [look, setLook] = useState(first), template = TEMPLATES.find((t) => t.look === look);
  const [form, setForm] = useState(() => ({ name: { ...blank, ...start.name }, detail: { ...blank, ...start.detail }, fits: "", price: start.price ?? "", icon: template.icon, shops: shops.filter((s) => s.look === look).map((s) => s.id) }));
  const put = (part) => setForm((f) => ({ ...f, ...part })), price = Number(form.price), priced = /^\d{1,3}$/.test(String(form.price).trim()) && price > 0;

  const suggest = () => run("suggest", async () => {
    const got = await ask("/draft", { what: "names", brand: brand.id, name: form.name.en, detail: form.detail.en });
    setForm((f) => ({ ...f, name: { ...f.name, ...got.name }, detail: { ...f.detail, ...got.detail } }));
    if (!got.name.hi || !got.name.te) return { wrong: ["One of the names came back empty. Write it yourself, or try again."] };
  });
  const save = async (event) => {
    event.preventDefault();
    if (!priced) return setWrong(["Enter a whole price from ₹1 to ₹999."]);
    const done = await run("save", () => act("add", { look, ...form, price }));
    if (done?.id) onMade(done);
  };
  return (
    <form className="maker" onSubmit={save}>
      <div className="langgrid">
        <span />{LANGS.map((l) => <b key={l}>{LANGUAGES[l]}</b>)}
        {[["name", "Product name"], ["detail", "What it is"]].map(([part, label]) => [<b key={part}>{label}</b>, ...LANGS.map((l) => (
          <label key={part + l}><span>{label} in {LANGUAGES[l]}</span><input lang={l} maxLength={60} required={part === "name"} value={form[part][l]} onChange={(e) => put({ [part]: { ...form[part], [l]: e.target.value } })} placeholder={{ name: { en: "Lemon rice", hi: "लेमन राइस", te: "నిమ్మకాయ పులిహోర" }, detail: { en: "One bowl", hi: "एक कटोरा", te: "ఒక గిన్నె" } }[part][l]} /></label>))])}
      </div>
      <p className="row"><button type="button" onClick={suggest} disabled={Boolean(busy) || !form.name.en.trim()}>{busy === "suggest" ? "Writing" : "Suggest Hindi and Telugu"}</button><span className="hint">Written by Sarvam 105B. Ask a fluent speaker to check it.</span></p>
      <div className="two">
        <label>Price in rupees<input className="num" inputMode="numeric" value={form.price} required onChange={(e) => put({ price: e.target.value })} placeholder="60" /></label>
        <label>When does it suit someone?<input maxLength={200} required value={form.fits} onChange={(e) => put({ fits: e.target.value })} placeholder="Tired, and wants something light without cooking" /></label>
      </div>
      <Pick label="Stall template" options={TEMPLATES.map((t) => [t.look, t.name])} value={look} onChange={(id) => { setLook(id); put({ shops: shops.filter((s) => s.look === id).map((s) => s.id) }); }} />
      <Checks label="Which shops sell it?" options={shops.map((s) => [s.id, `${s.name.en}, ${hoursOf(s).toLowerCase()}`])} value={form.shops} onChange={(v) => put({ shops: v })} />
      <fieldset className="icons"><legend>Drawing on the counter</legend><div>{GOODS.map((id) => <label key={id}><input type="radio" name="icon" checked={form.icon === id} onChange={() => put({ icon: id })} aria-label={id.replaceAll("-", " ")} /><span><Goods id={id} size={52} /></span></label>)}</div></fieldset>
      <Wrong list={wrong} />
      <p className="row"><button className="go" disabled={Boolean(busy)}>{busy === "save" ? "Writing 12 lines" : priced ? `₹${price} is right, add this product` : "Add this product"}</button><button type="button" className="quiet" onClick={onCancel}>Cancel</button></p>
      <p className="hint">Adding writes 12 draft lines from the template. Nothing plays in an ad until you approve each one.</p>
    </form>
  );
}
