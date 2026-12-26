"use client";
import { Fragment, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Goods } from "../scene/Goods";
import ProductForm from "./ProductForm";
import { ask, useDesk } from "./Desk";
import { Icon, Journey, State, Wrong, useDoing } from "./parts";

export default function Products() {
  const { products, brand } = useDesk(), router = useRouter(), [way, setWay] = useState(""), [open, setOpen] = useState([]);
  const show = (id) => setOpen((o) => [...new Set([...o, id])]), hide = (id) => setOpen((o) => o.filter((x) => x !== id));
  const live = products.filter((p) => p.state === "live").length;
  return (
    <>
      <div className="head"><div><h1>Products</h1><p>{live} of {products.length} {brand.name} products are on air. A new price or a new word takes a product off air until it is recorded and checked again.</p></div>
        <div className="row"><button onClick={() => setWay(way === "photo" ? "" : "photo")} aria-expanded={way === "photo"}><Icon id="upload" />Add from a price list</button><button onClick={() => setWay(way === "form" ? "" : "form")} aria-expanded={way === "form"}>Add one by hand</button></div></div>
      {way === "form" && <section className="fill"><h2>Add a product</h2><ProductForm onCancel={() => setWay("")} onMade={(d) => router.push(`/console/words?product=${d.id}`)} /></section>}
      {way === "photo" && <PriceList onClose={() => setWay("")} />}
      <table className="products">
        <thead><tr><th>Product</th><th>Price</th><th>Sold at</th><th>State</th><th>Next</th></tr></thead>
        <tbody>{products.map((p) => (
          <Fragment key={p.id}>
            <Row p={p} show={() => show(p.id)} />
            {(open.includes(p.id) || ["price", "recording", "failed"].includes(p.state)) && <tr className="under"><td colSpan={5}><Journey product={p} onDone={() => hide(p.id)} /></td></tr>}
          </Fragment>))}</tbody>
      </table>
    </>
  );
}
function Row({ p, show }) {
  const { act, shops } = useDesk(), { busy, wrong, run, setWrong } = useDoing(), [price, setPrice] = useState(null);
  const save = async (event) => {
    event.preventDefault();
    const next = Number(price);
    if (!/^\d{1,3}$/.test(price.trim()) || !next) return setWrong(["Enter a whole price from ₹1 to ₹999."]);
    if (next === p.price) return setPrice(null);
    const done = await run("price", () => act("price", { product: p.id, price: next }));
    if (done && !done.wrong.length) { setPrice(null); show(); }
  };
  const next = {
    live: <span className="hint">Nothing to do</span>, price: <span>Confirm ₹{p.price} below</span>, recording: <span>{p.progress.ready} of {p.progress.total} recordings ready</span>, failed: <span>Record again, below</span>,
    words: <Link href={`/console/words?product=${p.id}`}>Write the missing lines</Link>, approval: <Link href={`/console/words?product=${p.id}`}>Hear and approve {p.lines.filter((l) => l.status === "draft").length} lines</Link>,
    shops: <span>Choose a shop</span>, off: <button disabled={Boolean(busy)} onClick={() => run("on", () => act("active", { product: p.id, on: true }))}>Switch on</button>,
  }[p.state];
  return (
    <tr>
      <td data-label="Product"><div className="thing"><Goods id={p.icon} size={56} /><div><b>{p.name.en}</b><span lang="hi">{p.name.hi}</span><span lang="te">{p.name.te}</span></div></div></td>
      <td data-label="Price">{price === null
        ? <button className="quiet cost" onClick={() => { setWrong([]); setPrice(String(p.price)); }} aria-label={`Change the price of ${p.name.en}, now ₹${p.price}`}>₹{p.price}<small>Change</small></button>
        : <form className="priceform" onSubmit={save}><label>New price<span>₹<input className="num" inputMode="numeric" autoFocus maxLength={3} value={price} onChange={(e) => setPrice(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setPrice(null)} /></span></label><button className="go" disabled={Boolean(busy)}>{busy ? "Saving" : "Save"}</button><button type="button" className="quiet" onClick={() => setPrice(null)}>Cancel</button><p className="hint">Saving takes it off air at once.</p></form>}
        <Wrong list={wrong} /></td>
      <td data-label="Sold at"><details className="sold"><summary>{p.shops.length ? p.shops.map((id) => shops.find((s) => s.id === id).name.en).join(", ") : "No shop"}</summary>
        {shops.map((s) => <label key={s.id}><input type="checkbox" disabled={Boolean(busy)} checked={p.shops.includes(s.id)} onChange={(e) => run("stock", () => act("stock", { product: p.id, shop: s.id, on: e.target.checked }))} /><span>{s.name.en}</span></label>)}
        {p.state !== "off" && <button className="quiet" disabled={Boolean(busy)} onClick={() => run("off", () => act("active", { product: p.id, on: false }))}>Switch this product off</button>}</details></td>
      <td data-label="State"><State of={p.state} /></td>
      <td data-label="Next">{next}</td>
    </tr>
  );
}

// A name printed only in Hindi or Telugu goes in that box, so the English one is left for a person to write.
const langOf = (text) => (/[A-Za-z]/.test(text) ? "en" : /[ऀ-ॿ]/.test(text) ? "hi" : /[ఀ-౿]/.test(text) ? "te" : "en");
function PriceList({ onClose }) {
  const { busy, wrong, run } = useDoing(), [found, setFound] = useState(null), [picture, setPicture] = useState(null), [open, setOpen] = useState(null), [made, setMade] = useState({}), file = useRef(null);
  const read = (chosen) => {
    if (!chosen) return;
    if (picture) URL.revokeObjectURL(picture);
    setPicture(chosen.type.startsWith("image/") ? URL.createObjectURL(chosen) : null); setFound(null); setMade({}); setOpen(null);
    run("read", async () => { const sent = new FormData(); sent.set("list", chosen); setFound(await ask("/read", sent)); });
  };
  return (
    <section className="fill"><h2>Add from a price list</h2>
      <p className="lead">Choose a photo or PDF of a price list, up to 8 MB. Sarvam Document AI reads it once and it is not stored. Nothing is saved until you confirm each price.</p>
      <p className="row"><input ref={file} type="file" accept="image/jpeg,image/png,application/pdf" hidden onChange={(e) => { read(e.target.files[0]); e.target.value = ""; }} />
        <button className="go" disabled={Boolean(busy)} onClick={() => file.current.click()}><Icon id="upload" />{busy ? "Reading the list" : found ? "Choose another" : "Choose a photo or PDF"}</button><button className="quiet" onClick={onClose}>Close</button></p>
      <Wrong list={wrong} />
      {(found || busy === "read") && <div className="reading">
        {picture && <img src={picture} alt="The price list you chose" />}
        <div>{!found ? <div className="wait" role="status" aria-label="Reading"><i /><i /><i /></div> : <>
          <p role="status"><strong>{found.items.length ? `${found.items.length} items read. Compare each one with the picture.` : "No items with prices were found. Try a closer, sharper photo."}</strong></p>
          <ul className="read">{found.items.map((item, i) => (
            <li key={i}>
              <div className="row"><div><b>{item.name}</b>{item.detail && <span>{item.detail}</span>}</div><span className="printed">{item.price ? `₹${item.price}` : `Printed as ${item.printed || "nothing"}`}<small>{made[i] ? "Confirmed" : item.price ? "Not confirmed" : "Type the price"}</small></span>
                {made[i] ? <Link href={`/console/words?product=${made[i]}`}>Hear its lines</Link> : open !== i && <button onClick={() => setOpen(i)}>Check and add</button>}</div>
              {open === i && <ProductForm start={{ name: { [langOf(item.name)]: item.name }, detail: { [langOf(item.detail)]: item.detail }, price: item.price }} onCancel={() => setOpen(null)} onMade={(d) => { setMade((m) => ({ ...m, [i]: d.id })); setOpen(null); }} />}
            </li>))}</ul>
          {found.refused.map((r) => <p key={r.name} className="note bad"><Icon id="alert" /><span><strong>{r.name}</strong> was left out. {r.why}</span></p>)}
        </>}</div>
      </div>}
    </section>
  );
}
