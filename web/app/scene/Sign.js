import { useLayoutEffect, useRef, useState } from "react";
import { letters, ruler, useRuler } from "./fit";

const MIDDLE = 148, SIZE = 35, WIDEST = 246, CENTRE = 293, DROP = { en: 12, hi: 8, te: 9 };
const SWEEP_MS = 620, DONE_MS = 1350; // the letters land just before the plain sign returns

const sizeOf = (text, measure) => Math.min(SIZE, (WIDEST / measure(text, SIZE)) * SIZE);
const baseOf = (lang, size) => CENTRE + (DROP[lang] * size) / SIZE;
function place(text, lang, measure) {
  const size = sizeOf(text, measure), left = MIDDLE - measure(text, size) / 2;
  let before = "";
  return letters(text, lang).map((letter) => {
    const x = left + measure(before, size);
    before += letter;
    return { letter, x, y: baseOf(lang, size), size, delay: Math.max(0, Math.min(1, (x - 40) / 216)) * SWEEP_MS };
  }).filter(({ letter }) => letter.trim());
}

// The shop's name on the board. When the language or the name changes, a sweep from left to right flips each letter to the new one.
export default function Sign({ lang, text, quiet }) {
  const [flip, setFlip] = useState(null);
  const shown = useRef({ lang, text }), painted = useRef(null);
  const size = sizeOf(text, useRuler(painted, text));
  useLayoutEffect(() => {
    const old = shown.current;
    shown.current = { lang, text };
    if ((old.lang === lang && old.text === text) || quiet || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const measure = ruler(getComputedStyle(painted.current).fontFamily);
    setFlip([...place(old.text, old.lang, measure).map((l) => ({ ...l, way: "out" })), ...place(text, lang, measure).map((l) => ({ ...l, way: "in" }))]);
    const timer = setTimeout(() => setFlip(null), DONE_MS);
    return () => { clearTimeout(timer); setFlip(null); };
  }, [lang, text]);
  return (
    <g ref={painted} className="sign-name">
      {flip ? flip.map(({ letter, x, y, size: big, delay, way }) => <text key={way + x} className={`flip-${way}`} style={{ "--d": `${delay}ms` }} fontSize={big} x={x} y={y}>{letter}</text>)
        : <text key={lang} className={quiet ? "sign-quiet" : ""} fontSize={size} x={MIDDLE} y={baseOf(lang, size)} textAnchor="middle">{text}</text>}
    </g>
  );
}
