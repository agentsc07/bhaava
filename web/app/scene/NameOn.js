import { useRef } from "react";
import { letters, useRuler, wrapTo } from "./fit";

// The shop's name on a bag, box or pot: as large as it can be on as few lines as that takes. Long words change to the narrower plain letters.
const LEAD = { en: 1.06, hi: 1.26, te: 1.3, ta: 1.3, kn: 1.36, bn: 1.28 };
export default function NameOn({ text, lang, room, plain = false, most = 19 }) {
  const [x, y, w, h] = room, at = useRef(null), measure = useRuler(at, text), wide = plain ? w * 0.95 : w;
  let size = most, lines = [];
  do lines = wrapTo(text, size -= 0.5, wide, measure); while (size > 6 && (lines.length * size * LEAD[lang] > h || lines.some((line) => measure(line, size) > wide)));
  return (
    <g ref={at} className={plain ? "plain" : undefined}>
      {size < 11 && !plain ? <NameOn text={text} lang={lang} room={room} plain /> : (
        <text key={text} className="cup-text" x={x} textAnchor="middle" fontSize={size}>
          {lines.map((line, i) => <tspan key={i} x={x} y={y + (i - (lines.length - 1) / 2) * size * LEAD[lang] + size * 0.32}>{line}</tspan>)}
        </text>
      )}
    </g>
  );
}

// A large seller's own mark: its picture, its short name, or the first letter of its sign.
export function Logo({ logo, sign, lang, room: [x, y, w, h], ink }) {
  if (/^(https:\/\/|\/|data:image\/)/.test(logo ?? "")) return <image href={logo} x={x - w / 2} y={y - h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" />;
  const text = logo || letters(sign.trim(), lang)[0] || "";
  return text && <g style={{ "--written": ink }}><NameOn text={text} lang={lang} room={[x, y, w, h]} most={h * 0.95} /></g>;
}
