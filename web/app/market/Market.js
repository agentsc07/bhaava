"use client";
import { useEffect, useRef, useState } from "react";
import { Goods } from "../scene/Goods";
import { WORDS } from "./words";

const MOST = 9, POLL_MS = 2000, KNOWN = "andaaz:known";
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

// What this browser remembers, and only after "Remember me here": the shop, and the one usual thing.
const memory = {
  get: () => { try { return JSON.parse(localStorage.getItem(KNOWN)); } catch { return null; } },
  keep: (value) => { try { localStorage.setItem(KNOWN, JSON.stringify(value)); return true; } catch { return false; } },
  drop: () => { try { localStorage.removeItem(KNOWN); } catch { /* nothing was kept */ } },
};

export default function Market({ fonts, token, product, shop, lang: asked, site, metres }) {
  const [listing, setListing] = useState({ state: "loading" }); // loading, ready, gone, expired, failed
  const [tries, setTries] = useState(0), [count, setCount] = useState(1);
  const [order, setOrder] = useState({ state: "none" }); // none, sending, failed, new, ready
  const [known, setKnown] = useState(null); // null, kept, forgotten
  const [framed, setFramed] = useState(false);
  const status = useRef(null);
  const lang = asked ?? listing.lang ?? "en", t = WORDS[lang];

  useEffect(() => setFramed(window.parent !== window), []);
  useEffect(() => {
    if (!token && (!product || !shop)) { setListing({ state: "gone" }); return; }
    let current = true;
    setListing({ state: "loading" });
    fetch(`/api/listing?${new URLSearchParams(token ? { o: token } : { product, shop })}`, { signal: AbortSignal.timeout(10000) })
      .then(async (answer) => {
        if (answer.status === 404) return { state: "gone" };
        if (answer.status === 403) return { state: "expired" };
        if (!answer.ok) throw new Error(`listing ${answer.status}`);
        return { state: "ready", ...(await answer.json()) };
      })
      .catch(() => ({ state: "failed" }))
      .then((next) => { if (!current) return; setListing(next); if (next.state === "ready" && memory.get()?.shops?.includes(next.shop.id)) setKnown("kept"); });
    return () => { current = false; };
  }, [token, product, shop, tries]);

  async function place() {
    setOrder({ state: "sending" });
    try {
      const answer = await fetch("/api/order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, n: count }), signal: AbortSignal.timeout(10000) });
      if (answer.status === 403) return setListing({ state: "expired" });
      if (!answer.ok) throw new Error(`order ${answer.status}`);
      setOrder(await answer.json());
      requestAnimationFrame(() => status.current?.focus({ preventScroll: true })); // the button is gone, so the keyboard moves to what happened
    } catch { setOrder({ state: "failed" }); }
  }
  // Asks the shop every two seconds, until it says ready.
  useEffect(() => {
    if (order.state !== "new") return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      fetch(`/api/order?id=${encodeURIComponent(order.id)}`).then((r) => (r.ok ? r.json() : null), () => null).then((got) => got?.state === "ready" && setOrder((was) => ({ ...was, state: "ready" })));
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [order.state, order.id]);

  const { state, product: item, shop: from, canOrder } = listing;
  const say = (names) => names?.[lang] || names?.en || "";
  const placed = order.state === "new" || order.state === "ready", busy = order.state === "sending", lower = item?.was > item?.price;
  const remember = () => memory.keep({ shops: [...new Set([...(memory.get()?.shops ?? []), from.id])], usual: { product: item.id, shop: from.id, name: say(item.name) } }) && setKnown("kept");
  const forget = () => { memory.drop(); setKnown("forgotten"); };
  const back = framed
    ? <button className="back" onClick={() => window.parent.postMessage({ type: "andaaz:end" }, location.origin)}>{t.returnTo[site]}</button>
    : <a className="back" href="/demo">{t.back}</a>;

  return (
    <main className={`market ${fonts}`} lang={lang} data-state={state} data-order={order.state}>
      <header><b lang="en">Jholabaari</b>{back}</header>
      {state === "ready" ? (
        <div className="page">
          <div className="show"><Bag icon={item.icon} added={placed} /></div>
          <div className="about">
            <h1>{say(item.name)}</h1>
            <p>{say(item.detail)}</p>
            <p className="price"><strong>{rupees(item.price)}</strong>{lower && <s><span className="sr">{t.was} </span>{rupees(item.was)}</s>}{lower && t.why[item.reason] && <span className="lower">{t.why[item.reason]}</span>}</p>
            <div className="shop">
              <Mark d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5" />
              <div>
                <h2>{say(from.name)}</h2>
                <p>{say(from.area)}{metres && `, ${t.away(metres)}`}</p>
                <p><b data-open={from.openNow}>{from.openNow ? t.open : t.closed}</b> {t.hours(from.open, from.close)}</p>
              </div>
            </div>
            <div className="buy">
              {!canOrder && <p className="sample">{t.look}</p>}
              {canOrder && !placed && (
                <>
                  <div className="stepper" role="group" aria-label={t.quantity}>
                    <button aria-label={t.less} disabled={count === 1 || busy} onClick={() => setCount(count - 1)}><Mark d="M5 12h14" /></button>
                    <output>{count}</output>
                    <button aria-label={t.more} disabled={count === MOST || busy} onClick={() => setCount(count + 1)}><Mark d="M5 12h14M12 5v14" /></button>
                  </div>
                  <button className="add" disabled={!from.openNow || busy} onClick={place}><span>{busy ? t.ordering : t.order}</span><span>{rupees(item.price * count)}</span></button>
                  {order.state === "failed" && <p className="sample wrong" role="alert">{t.retryOrder}</p>}
                </>
              )}
              {placed && (
                <div className="done" role="status" tabIndex={-1} ref={status}>
                  <p className="where"><i aria-hidden="true" /><b>{order.state === "ready" ? t.ready : t.placed}</b><span>{order.state === "ready" ? t.readyWhy : t.making}</span></p>
                  <p className="sum"><span>{count} × {say(item.name)}</span><b>{t.total} {rupees(item.price * count)}</b></p>
                </div>
              )}
              {canOrder && <p className="sample">{t.sample}</p>}
              {placed && (
                <div className="memory">
                  <p role="status">{known === "kept" ? t.kept : known === "forgotten" ? t.forgotten : t.keeps}</p>
                  {known === "kept" ? <button onClick={forget}>{t.forget}</button> : <button onClick={remember}>{t.remember}</button>}
                </div>
              )}
            </div>
            <small>{t.invented}{known === "kept" && !placed && <> <button className="plain" onClick={forget}>{t.forget}</button></>}</small>
          </div>
        </div>
      ) : (
        <div className="wait" role="status">
          <Bag />
          <h1>{state === "loading" ? t.loading : t[state]}</h1>
          {state !== "loading" && <p>{t[`${state}Why`]}</p>}
          {state === "failed" && <button className="add" onClick={() => setTries(tries + 1)}>{t.retry}</button>}
        </div>
      )}
    </main>
  );
}
