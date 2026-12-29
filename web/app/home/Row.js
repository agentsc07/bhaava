"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Stall from "../scene/Stall";

const EXTRA = 6; // stalls repeated at each end, more than a wide screen shows, so the row can start over unseen
const SETTLED_MS = 140;
const useEarly = typeof window === "undefined" ? useEffect : useLayoutEffect;

// A street that never ends: swipe, scroll or press an arrow either way, and after the last shop comes the first.
export default function Row({ shops }) {
  const row = useRef(null), touched = useRef(false), [near, setNear] = useState(() => new Set()), count = shops.length;
  const all = [...shops.slice(-EXTRA), ...shops, ...shops.slice(0, EXTRA)];
  const step = () => row.current.children[1].offsetLeft - row.current.children[0].offsetLeft;
  // Back into the middle set. The stalls there are the same ones, so nothing seems to move.
  const settle = () => {
    const el = row.current, one = step(), at = el.scrollLeft;
    if (at < (EXTRA - 0.5) * one) el.scrollLeft = at + count * one;
    else if (at >= (EXTRA + count - 0.5) * one) el.scrollLeft = at - count * one;
  };
  useEarly(() => { row.current.scrollLeft = EXTRA * step(); }, []);
  useEffect(() => {
    const el = row.current;
    let timer, size = 0;
    const first = () => { const at = EXTRA * step(); if (Math.abs(el.scrollLeft - at) > 1) el.scrollLeft = at; };
    const touch = () => { touched.current = true; }, TOUCHES = ["pointerdown", "touchstart", "wheel", "keydown"];
    const scrolled = () => {
      if (!touched.current) return first(); // browsers move a snapping row by themselves while the page is still loading
      clearTimeout(timer); timer = setTimeout(settle, SETTLED_MS);
      if (el.scrollLeft < 2 || el.scrollLeft > el.scrollWidth - el.clientWidth - 2) settle(); // a long swipe reached the very end
    };
    // Whenever the stalls get their size, or a new one, the row starts from the first shop.
    const resized = new ResizeObserver(() => { const now = step(); if (Math.abs(now - size) > 0.5) { size = now; first(); } });
    // A moving stall is only drawn while it is on screen or about to be.
    const seen = new IntersectionObserver((list) => setNear((was) => { const now = new Set(was); for (const e of list) now[e.isIntersecting ? "add" : "delete"](Number(e.target.dataset.n)); return now; }), { root: null, rootMargin: "200px 60% 200px 60%" });
    el.addEventListener("scroll", scrolled, { passive: true }); for (const kind of TOUCHES) el.addEventListener(kind, touch, { passive: true }); resized.observe(el.children[0]);
    for (const child of el.children) seen.observe(child);
    return () => { clearTimeout(timer); el.removeEventListener("scroll", scrolled); for (const kind of TOUCHES) el.removeEventListener(kind, touch); resized.disconnect(); seen.disconnect(); };
  }, []);
  const go = (way) => { touched.current = true; settle(); row.current.scrollBy({ left: way * step(), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const keys = (e) => { const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (way) { e.preventDefault(); go(way); } };
  return (
    <>
      <div className="arrows">{[[-1, "Shops to the left", "M15 5l-7 7 7 7"], [1, "Shops to the right", "M9 5l7 7-7 7"]].map(([way, name, d]) => <button key={way} aria-label={name} onClick={() => go(way)}><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}</div>
      <div className="row" ref={row} role="group" aria-label="Kinds of shops" tabIndex={0} onKeyDown={keys}>
        {all.map(({ size, ...stall }, n) => <figure key={n} data-n={n} aria-hidden={n < EXTRA || n >= EXTRA + count || undefined}><div className="pane">{near.has(n) && <Stall {...stall} lang="en" shape="card" doing="waiting" product={null} />}</div><figcaption>{size}</figcaption></figure>)}
      </div>
    </>
  );
}
