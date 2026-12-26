import { useRef } from "react";
import { useRuler, wrapTo } from "./fit";

// The board a shop's product is written on. Everything on it is measured, then wrapped, then shrunk, so it always fits.
const BOX = { x: 254, y: 364, w: 132, h: 144 }, MIDDLE = BOX.x + BOX.w / 2, WIDE = BOX.w - 15, TALL = BOX.h - 18;

export function layOut({ price, name, lines = [] }, tall, measure) {
  const rupees = `₹${price}`, notes = lines.filter(Boolean);
  for (let k = 1; ; k -= 0.04) {
    const row = (size, gap) => (text) => ({ text, size, high: size * gap });
    const rows = [
      row(Math.min(40, (WIDE / measure(rupees, 40)) * 40) * k, 0.95)(rupees),
      ...wrapTo(name, 16 * k, WIDE, measure).map(row(16 * k, tall ? 1.34 : 1.14)),
      ...notes.flatMap((note) => {
        const size = 13 * k * Math.min(1, Math.max(0.95, WIDE / measure(note, 13 * k))); // a hair smaller beats a broken line
        return wrapTo(note, size, WIDE, measure).map(row(size, tall ? 1.36 : 1.2));
      }),
    ];
    const high = rows.reduce((sum, r) => sum + r.high, 0);
    if ((high <= TALL && rows.every((r) => measure(r.text, r.size) <= WIDE)) || k < 0.42) {
      let y = BOX.y + (BOX.h - high) / 2;
      return rows.map((r) => ({ ...r, y: (y += r.high) - r.high * 0.24 }));
    }
  }
}

function Writing({ product, lang, className }) {
  const at = useRef(null);
  const measure = useRuler(at, `₹${product.price} ${product.name} ${(product.lines ?? []).join(" ")}`);
  const tall = lang !== "en" || /[\u0900-\u0d7f]/.test(product.name + (product.lines ?? []).join(""));
  return (
    <g ref={at} className={className}>
      {layOut(product, tall, measure).map(({ text, size, y }, i) => <text key={i} className={i ? "" : "rupees"} fontSize={size} x={MIDDLE} y={y}>{text}</text>)}
    </g>
  );
}

// `old` is still on the board during the first half of a turn, `value` is on it for the second.
export default function PriceBoard({ shown: { value, old, key, turns }, lang }) {
  return (
    <g className="board tall">
      <g key={turns} className={old && value ? "turnover" : ""}>
        <rect className="board-frame" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="3" /><rect className="board-face" x={BOX.x + 5} y={BOX.y + 5} width={BOX.w - 10} height={BOX.h - 10} rx="1" />
        {old && <Writing key={`old${turns}`} product={old} lang={lang} className="written gone" />}
        {value && <Writing key={key} product={value} lang={lang} className={old ? "written next" : "written"} />}
      </g>
    </g>
  );
}
