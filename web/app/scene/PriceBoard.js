import { useRef } from "react";
import { useRuler, wrapTo } from "./fit";

// The board a shop's product is written on. Everything on it is measured, then wrapped, then shrunk, so it always fits.
const BOX = { x: 254, y: 364, w: 132, h: 144 }, MIDDLE = BOX.x + BOX.w / 2, WIDE = BOX.w - 15, TALL = BOX.h - 18;

// A lower price: the old one struck through beside it, and why it is lower on a band of its own. The notes under it give way
// before those three get small.
export function layOut({ price, was, reason, name, lines = [] }, tall, measure) {
  const rupees = `₹${price}`, before = was > price ? `₹${was}` : "", notes = lines.filter(Boolean), lead = tall ? 1.36 : 1.2;
  for (let k = 1, kept = notes.length; ; k -= 0.04) {
    if ((before || reason) && k < 0.8 && kept) { k = 1; kept -= 1; }
    const row = (size, gap, kind) => (text) => ({ text, size, high: size * gap, kind });
    const small = 19 * k, side = before ? measure(before, small) + 9 * k : 0, room = before ? WIDE - 6 : WIDE;
    const why = reason ? Math.min(14.5 * k, Math.max(11, (WIDE / measure(reason, 14.5)) * 14.5)) : 0;
    const rows = [
      row(Math.min(40, ((room - side) / measure(rupees, 40)) * 40) * k, 0.95, "rupees")(rupees),
      ...wrapTo(name, 16 * k, WIDE, measure).map(row(16 * k, tall ? 1.34 : 1.14)),
      ...(reason ? wrapTo(reason, why, WIDE - 4, measure).map(row(why, tall ? 1.34 : 1.22, "reason")) : []),
      ...notes.slice(0, kept).flatMap((note) => {
        const size = 13 * k * Math.min(1, Math.max(0.95, WIDE / measure(note, 13 * k))); // a hair smaller beats a broken line
        return wrapTo(note, size, WIDE, measure).map(row(size, lead));
      }),
    ];
    const air = reason ? 9 : 0, high = rows.reduce((sum, r) => sum + r.high, 0) + air; // the band needs room above and below
    if ((high <= TALL && rows.every((r) => measure(r.text, r.size) + (r.kind === "rupees" ? side + WIDE - room : 0) <= WIDE)) || k < 0.42) {
      let y = BOX.y + (BOX.h - high) / 2, last;
      const placed = rows.map((r) => {
        if ((r.kind === "reason") !== (last === "reason")) y += air / 2;
        last = r.kind;
        return { ...r, top: y, y: (y += r.high) - r.high * 0.24, x: MIDDLE };
      });
      if (before) {
        const whole = side + measure(rupees, placed[0].size), left = MIDDLE - whole / 2;
        placed[0].x = left + side + (whole - side) / 2;
        placed.push({ text: before, size: small, y: placed[0].y, x: left + (side - 9 * k) / 2, kind: "before", wide: side - 9 * k });
      }
      return placed;
    }
  }
}

function Writing({ product, lang, className }) {
  const at = useRef(null), { price, was, reason, name, lines = [] } = product;
  const measure = useRuler(at, `₹${price} ${was ?? ""} ${name} ${reason ?? ""} ${lines.join(" ")}`);
  const tall = lang !== "en" || /[\u0900-\u0d7f]/.test(name + (reason ?? "") + lines.join(""));
  const rows = layOut(product, tall, measure), band = rows.filter((r) => r.kind === "reason");
  return (
    <g ref={at} className={className}>
      {band.length > 0 && <rect className="band" x={BOX.x + 5} y={band[0].top - 2.5} width={BOX.w - 10} height={band.at(-1).top + band.at(-1).high - band[0].top + 5} />}
      {rows.map(({ text, size, x, y, kind }, i) => <text key={i} className={kind ?? ""} fontSize={size} x={x} y={y}>{text}</text>)}
      {rows.filter((r) => r.kind === "before").map(({ x, y, size, wide }) => <path key="struck" className="struck" d={`M${x - wide / 2 - 3} ${y - size * 0.16}L${x + wide / 2 + 3} ${y - size * 0.5}`} />)}
    </g>
  );
}

// `under` hangs below the board and turns with it. `old` is still on the board during the first half of a turn, `value` is on it for the second.
export default function PriceBoard({ shown: { value, old, key, turns }, lang, under }) {
  return (
    <g className="board tall">
      <g key={turns} className={old && value ? "turnover" : ""}>
        <rect className="board-frame" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="3" /><rect className="board-face" x={BOX.x + 5} y={BOX.y + 5} width={BOX.w - 10} height={BOX.h - 10} rx="1" />
        {old && <Writing key={`old${turns}`} product={old} lang={lang} className="written gone" />}
        {value && <Writing key={key} product={value} lang={lang} className={old ? "written next" : "written"} />}
      </g>
      {under && <g className="written under">{under}</g>}
    </g>
  );
}
