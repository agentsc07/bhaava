import { useLayoutEffect, useState } from "react";

// Letters as a reader sees them: a vowel sign or joined consonant stays with its letter.
export function letters(text, lang) {
  const parts = [...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(text)].map((s) => s.segment);
  return parts.reduce((all, part) => {
    if (/[\u094d\u0c4d]$/.test(all.at(-1) ?? "") && part.trim()) all[all.length - 1] += part;
    else all.push(part);
    return all;
  }, []);
}

let pen;
export const ruler = (family) => (text, size) => {
  pen ??= document.createElement("canvas").getContext("2d");
  pen.font = `${size}px ${family}`;
  return pen.measureText(text).width;
};
// Before the page can measure: a wide guess, so the first picture never spills.
const guess = (text, size) => [...text].length * size * 0.56;

// Real text widths in the font the element uses. Measured again once that font has loaded.
export function useRuler(ref, text) {
  const [measure, setMeasure] = useState(() => guess);
  useLayoutEffect(() => {
    if (!ref.current || !text) return;
    let here = true;
    const { fontFamily } = getComputedStyle(ref.current);
    const ready = () => here && setMeasure(() => ruler(fontFamily));
    ready();
    document.fonts.load(`20px ${fontFamily}`, text).then(ready, () => {});
    return () => { here = false; };
  }, [text]);
  return measure;
}

function fill(words, size, max, measure) {
  const lines = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last && measure(`${last} ${word}`, size) <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
// As few lines as fit, then evened out so no word is left alone at the end.
export function wrapTo(text, size, max, measure) {
  const words = text.split(" ").filter(Boolean);
  let best = fill(words, size, max, measure);
  for (let room = max * 0.94; room > max * 0.4; room *= 0.94) {
    const next = fill(words, size, room, measure);
    if (next.length > best.length || next.some((line) => measure(line, size) > room)) break;
    best = next;
  }
  return best;
}

// Keeps the last thing shown for a moment, so it can leave before the next one lands.
export function useLeaving(value, key, ms) {
  const [seen, setSeen] = useState({ value, key, old: null, turns: 0 });
  if (seen.key !== key) setSeen({ value, key, old: seen.value, turns: seen.turns + 1 });
  useLayoutEffect(() => {
    if (!seen.old) return;
    const timer = setTimeout(() => setSeen((now) => ({ ...now, old: null })), ms);
    return () => clearTimeout(timer);
  }, [seen.turns]);
  return seen.key === key ? { ...seen, value } : seen;
}
