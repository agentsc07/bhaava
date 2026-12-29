import { useLayoutEffect, useRef, useState } from "react";
import { letters, ruler, useRuler } from "./fit";

const MIDDLE = 148, SIZE = 35, WIDEST = 246, CENTRE = 293, DROP = { en: 12, hi: 8, te: 9, ta: 9, kn: 7, bn: 8 };
const SWEEP_MS = 620, DONE_MS = 1350; // the letters land just before the plain sign returns

const SMALL = 17, TWO = { en: 21, hi: 20, te: 18, ta: 17, kn: 17, bn: 19 }, LEAD = { en: 1.08, hi: 1.18, te: 1.26, ta: 1.3, kn: 1.34, bn: 1.24 };
const sizeOf = (text, measure) => Math.min(SIZE, (WIDEST / measure(text, SIZE)) * SIZE);
const baseOf = (lang, size) => CENTRE + (DROP[lang] * size) / SIZE;
// One line, or two when one would be too small to read.
function lay(text, lang, measure) {
  const one = sizeOf(text, measure), words = text.split(" ").filter(Boolean);
  if (one >= SMALL || words.length < 2) return [{ text, size: one, y: baseOf(lang, one) }];
  const halves = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const wide = (pair) => Math.max(...pair.map((line) => measure(line, SIZE)));
  const pair = halves.reduce((best, next) => (wide(next) < wide(best) ? next : best)), size = Math.min(TWO[lang], (WIDEST / wide(pair)) * SIZE);
  return pair.map((line, i) => ({ text: line, size, y: baseOf(lang, size) + (i - 0.5) * size * LEAD[lang] + 1 }));
}
const place = (text, lang, measure) => lay(text, lang, measure).flatMap(({ text: line, size, y }) => {
  const left = MIDDLE - measure(line, size) / 2;
  let before = "";
  return letters(line, lang).map((letter) => {
    const x = left + measure(before, size);
    before += letter;
    return { letter, x, y, size, delay: Math.max(0, Math.min(1, (x - 40) / 216)) * SWEEP_MS };
  }).filter(({ letter }) => letter.trim());
});

// The shop's name on the board. When the language or the name changes, a sweep from left to right flips each letter to the new one.
export default function Sign({ lang, text, quiet }) {
  const [flip, setFlip] = useState(null);
  const shown = useRef({ lang, text }), painted = useRef(null);
  const lines = lay(text, lang, useRuler(painted, text));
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
      {flip ? flip.map(({ letter, x, y, size: big, delay, way }) => <g key={`${way}${x} ${y}`} transform={`translate(${x} ${y})`}><text className={`flip-${way}`} style={{ "--d": `${delay}ms` }} fontSize={big}>{letter}</text></g>)
        : lines.map(({ text: line, size, y }, i) => <text key={lang + i} className={quiet ? "sign-quiet" : ""} fontSize={size} x={MIDDLE} y={y} textAnchor="middle">{line}</text>)}
    </g>
  );
}

// The brand's name, painted the same way under every shop's own.
export function Strip({ text }) {
  const at = useRef(null), measure = useRuler(at, text), size = Math.min(15, (WIDEST / measure(text, 15)) * 15);
  return (
    <g className="strip">
      <path className="strip-shade" d="M12 345h272l1 4H11z" /><rect className="strip-board" x="12" y="325" width="272" height="21" rx="2" /><path className="strip-line" d="M12 327h272" />
      <text ref={at} fontSize={size} x={MIDDLE} y={336.7 + size * 0.34} textAnchor="middle">{text}</text>
    </g>
  );
}
