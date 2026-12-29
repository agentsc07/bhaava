// A large seller's logo and colours on one thing: the bag, the box, the vessel, or a small card beside the product. The shop's own stall stays its own.
import { Logo } from "./NameOn";

export const HEX = /^#[0-9a-f]{6}$/i;
const bright = (hex) => [1, 3, 5].reduce((sum, at, i) => { const c = parseInt(hex.slice(at, at + 2), 16) / 255; return sum + (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]; }, 0);
// Whichever of the two inks stands out more on this colour. The brand's colour itself is never touched.
export const inkOn = (hex, dark = "#1c100b", pale = "#fffaf0") => { const on = bright(hex) + 0.05; return on / (bright(dark) + 0.05) > (bright(pale) + 0.05) / on ? dark : pale; };

const isPicture = (logo) => /^(https:\/\/|\/|data:image\/)/.test(logo ?? "");
// room: [middle x, middle y, width, height]
export default function Mark({ mark: { logo, colours }, sign, lang, room: [x, y, w, h] }) {
  const [a, b] = [0, 1].map((i) => (HEX.test(colours?.[i]) ? colours[i] : null)), field = a ?? "#fffaf0", edge = b ?? (a ? inkOn(a) : "#c9b48e"), left = x - w / 2, top = y - h / 2;
  return (
    <g className="mark">
      <rect x={left} y={top} width={w} height={h} rx="4" fill={field} /><rect x={left} y={top + h * 0.86} width={w} height={h * 0.14} fill={edge} /><rect x={left} y={top} width={w} height={h} rx="4" fill="none" stroke={edge} strokeWidth="1.600" />
      {/* A picture may be any colour, so it gets a pale ground of its own */}
      {isPicture(logo) && <rect x={left + w * 0.1} y={top + h * 0.1} width={w * 0.8} height={h * 0.68} rx="3" fill="#fffaf0" />}
      <Logo logo={logo} sign={sign} lang={lang} room={[x, y - h * 0.06, w * (isPicture(logo) ? 0.72 : 0.84), h * (isPicture(logo) ? 0.58 : 0.66)]} ink={inkOn(field)} />
    </g>
  );
}
// A card folded like a tent, standing next to the product.
export const Card = ({ mark, sign, lang }) => <g><path d="M60 563l4-37h36l4 37z" fill="#17151c" opacity=".3" transform="translate(3 1)" /><Mark mark={mark} sign={sign} lang={lang} room={[82, 545, 42, 36]} /></g>;
