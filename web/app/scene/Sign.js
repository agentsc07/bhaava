import { useLayoutEffect, useRef, useState } from "react";

const MIDDLE = 148, SIZE = 35, BASE = { en: 305, hi: 301, te: 302 };
const SWEEP_MS = 620, DONE_MS = 1350; // the letters land just before the plain sign returns

// Letters as a reader sees them: a vowel sign or joined consonant stays with its letter.
export function letters(text, lang) {
  const parts = [...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(text)].map((s) => s.segment);
  return parts.reduce((all, part) => {
    if (/[\u094d\u0c4d]$/.test(all.at(-1) ?? "") && part.trim()) all[all.length - 1] += part;
    else all.push(part);
    return all;
  }, []);
}
function place(text, lang, family) {
  const pen = document.createElement("canvas").getContext("2d");
  pen.font = `${SIZE}px ${family}`;
  const left = MIDDLE - pen.measureText(text).width / 2;
  let before = "";
  return letters(text, lang).map((letter) => {
    const x = left + pen.measureText(before).width;
    before += letter;
    return { letter, x, y: BASE[lang], delay: Math.max(0, Math.min(1, (x - 40) / 216)) * SWEEP_MS };
  }).filter(({ letter }) => letter.trim());
}

// The brand name on the board. When the language changes, a sweep from left to right flips each letter to the new script.
export default function Sign({ lang, text, quiet }) {
  const [flip, setFlip] = useState(null);
  const shown = useRef({ lang, text }), painted = useRef(null);
  useLayoutEffect(() => {
    const old = shown.current;
    shown.current = { lang, text };
    if (old.lang === lang || quiet || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { fontFamily } = getComputedStyle(painted.current.querySelector("text"));
    setFlip([...place(old.text, old.lang, fontFamily).map((l) => ({ ...l, way: "out" })), ...place(text, lang, fontFamily).map((l) => ({ ...l, way: "in" }))]);
    const timer = setTimeout(() => setFlip(null), DONE_MS);
    return () => { clearTimeout(timer); setFlip(null); };
  }, [lang]);
  return (
    <g ref={painted} className="sign-name">
      {flip ? flip.map(({ letter, x, y, delay, way }) => <text key={way + x} className={`flip-${way}`} style={{ "--d": `${delay}ms` }} x={x} y={y}>{letter}</text>)
        : <text key={lang} className={quiet ? "sign-quiet" : ""} x={MIDDLE} y={BASE[lang]} textAnchor="middle">{text}</text>}
    </g>
  );
}
