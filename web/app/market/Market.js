"use client";
import { useEffect, useRef, useState } from "react";
import { Goods } from "../scene/Goods";
import { WORDS } from "./words";

const MOST = 9;
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const Mark = ({ d }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// The cloth bag the app is named after. The product stands between its back and its front, so adding it really puts it in.
function Bag({ icon, added }) {
  return (
    <div className="bag" data-added={added} aria-hidden="true">
      <svg viewBox="0 0 320 300"><path d="M96 178C96 40 224 40 224 178" fill="none" stroke="#17264d" strokeWidth="14" /><path d="M58 168h204l-8 26H66z" fill="#101b39" /></svg>
      {icon && <div className="held"><Goods id={icon} size={210} /></div>}
      <svg viewBox="0 0 320 300">
        <path d="M58 168h204l16 122a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10z" fill="#2b4078" />
        <path d="M55.600 186h208.800l4.500 34H51.100z" fill="#eaf0f4" />
        {[0, 1, 2, 3, 4, 5, 6].map((n) => <path key={n} d="M0-12 12 0 0 12-12 0z" transform={`translate(${76 + n * 28} 203)`} fill={n % 2 ? "#2b4078" : "#1f7a78"} />)}
        <path d="M96 168v20M224 168v20" stroke="#17264d" strokeWidth="14" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function Market({ fonts, product, shop, lang, metres }) {
  const [listing, setListing] = useState({ state: "loading" }); // loading, ready, gone, failed
  const [tries, setTries] = useState(0);
  const [count, setCount] = useState(1);
  const [added, setAdded] = useState(false);
  const button = useRef(null);
  const t = WORDS[lang];

  useEffect(() => {
    if (!product || !shop) { setListing({ state: "gone" }); return; }
    let current = true;
    setListing({ state: "loading" });
    fetch(`/api/listing?${new URLSearchParams({ product, shop })}`, { signal: AbortSignal.timeout(10000) })
      .then(async (answer) => {
        if (answer.status === 404) return { state: "gone" };
        if (!answer.ok) throw new Error(`listing ${answer.status}`);
        return { state: "ready", ...(await answer.json()) };
      })
      .catch(() => ({ state: "failed" }))
      .then((next) => current && setListing(next));
    return () => { current = false; };
  }, [product, shop, tries]);

  // The add and take-out buttons swap places, so the keyboard stays where it was.
  const put = (next) => { setAdded(next); requestAnimationFrame(() => button.current?.focus({ preventScroll: true })); };

  const { state, product: item, shop: from } = listing;
  const say = (names) => names?.[lang] || names?.en || "";

  return (
    <main className={`market ${fonts}`} lang={lang} data-state={state}>
      <header><b lang="en">Jholabaari</b><a href="/demo" target="_top">{t.back}</a></header>
      {state === "ready" ? (
        <div className="page">
          <div className="show"><Bag icon={item.icon} added={added} /></div>
          <div className="about">
            <h1>{say(item.name)}</h1>
            <p>{say(item.detail)}</p>
            <strong className="price">{rupees(item.price)}</strong>
            <div className="shop">
              <Mark d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5" />
              <div>
                <h2>{say(from.name)}</h2>
                <p>{say(from.area)}</p>
                {metres && <p>{t.away(metres)}</p>}
                <p><b data-open={from.openNow}>{from.openNow ? t.open : t.closed}</b> {t.hours(from.open, from.close)}</p>
              </div>
            </div>
            <div className="buy">
              <div className="stepper" role="group" aria-label={t.quantity}>
                <button aria-label={t.less} disabled={count === 1} onClick={() => setCount(count - 1)}><Mark d="M5 12h14" /></button>
                <output aria-live={added ? "off" : "polite"}>{count}</output>
                <button aria-label={t.more} disabled={count === MOST} onClick={() => setCount(count + 1)}><Mark d="M5 12h14M12 5v14" /></button>
              </div>
              {added
                ? <button ref={button} className="out" onClick={() => put(false)}>{t.remove}</button>
                : <button ref={button} className="add" disabled={!from.openNow} onClick={() => put(true)}><span>{t.add}</span><span>{rupees(item.price * count)}</span></button>}
              <div className="done" role="status">
                {added && <p><b>{t.added}</b><span>{count} × {say(item.name)}</span><b className="sum">{t.total} {rupees(item.price * count)}</b></p>}
              </div>
              <p className="demo-note">{t.demo}</p>
            </div>
            <small>{t.invented}</small>
          </div>
        </div>
      ) : (
        <div className="wait" role="status">
          <Bag />
          <h1>{state === "loading" ? t.loading : state === "gone" ? t.gone : t.failed}</h1>
          {state !== "loading" && <p>{state === "gone" ? t.goneWhy : t.failedWhy}</p>}
          {state === "failed" && <button className="add" onClick={() => setTries(tries + 1)}>{t.retry}</button>}
          {state === "gone" && <a className="add" href="/demo" target="_top">{t.back}</a>}
        </div>
      )}
    </main>
  );
}
