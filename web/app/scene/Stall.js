// One stall engine, one camera shot. `scene` picks the state; scene.css moves the lights, weather and objects.
// `look` names the pieces (pieces.js, drawn in Looks.js), `keeper` who stands inside, `brand` the strip under the sign. With `product` the shop sells that one thing.
// `doing` is what is going on in the talk: "waiting", "listening" (the lamp follows --heard), "thinking" (the hands work), "offering".
// `goal` dresses the stall (Dressing.js), `rain` rains in any scene, `brandColours` and `logo` are a large seller's own.
// Drawn on a 390 x 844 phone frame. The street runs past it, so wider and taller screens see more, never a cut.
// `shape` moves the camera: "full" is that frame, "card" stands closer for a square, "strip" looks only at the shopkeeper's face.
// Outside the talk nothing moves for show: a movement answers the talk, a voice or the weather. For two stalls side by side, see Street.js.

import { useEffect, useRef, useState } from "react";
import campaign from "../campaign.json";
import Keeper from "./Keeper";
import PriceBoard from "./PriceBoard";
import Sign, { Strip } from "./Sign";
import { GoodsShape, isHot } from "./Goods";
import { LOOKS } from "./Looks";
import { BUILD, SLOTS, piecesOf } from "./pieces";
import { Thing, placeOf } from "./ThingShapes";
import { Scooter } from "./Trades";
import { DRESSING } from "./Dressing";
import NameOn, { Logo } from "./NameOn";
import { letters, useLeaving } from "./fit";

// `line` is the approved cup line for what the viewer mentioned, if any.
// A Hindi full stop after a name in English letters looks like an extra letter, so it is left out there.
export function cupLine(scene, name, line, cup) {
  if (!cup[scene]) return scene === "closed" ? "" : name;
  if (line) return name ? `${line.replace(/[.?!।]$/, "")}, ${name}${line.at(-1).replace("।", "")}` : line;
  return name ? cup[scene][0].replace("{name}", name) : cup[scene][1];
}

// Hindi, Telugu and Tamil letters are wider than English ones.
const WIDTH = { en: 1, hi: 1.12, te: 1.3, ta: 1.45 };
const wide = (text, lang) => letters(text, lang).length * WIDTH[lang];
function wrap(text, lang, max = 11) {
  const lines = [];
  for (const word of text.split(" ").filter(Boolean)) {
    const last = lines.at(-1);
    if (last && wide(`${last} ${word}`, lang) <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

// Where the camera stands: the part of the drawing that fills the frame.
const VIEW = { full: ["0 0 390 844", "xMidYMax meet"], card: ["-14 252 464 464", "xMidYMid meet"], strip: ["36 402 126 90", "xMinYMid meet"] };
const LOGO_ON_FRONT = [149, 633, 150, 60];
// A brand's own paint. Only plain hex colours get in, and letters on them turn dark or light to stay readable.
const HEX = /^#[0-9a-f]{6}$/i;
const light = (hex) => [1, 3, 5].reduce((sum, at, i) => sum + (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][i], 0) > 0.3;
function paints({ paint, cloth } = {}) {
  const style = {};
  if (HEX.test(paint)) Object.assign(style, { "--paint": paint, "--paint-dark": `color-mix(in srgb, ${paint} 72%, #17151c)`, "--on-paint": light(paint) ? "#2b1712" : "#fff1d8" });
  if (HEX.test(cloth)) Object.assign(style, { "--cloth": cloth, "--blouse": `color-mix(in srgb, ${cloth} 80%, #17151c)`, "--on-cloth": light(cloth) ? "#2b1712" : "#ffe9bd", "--logo": light(cloth) ? "#2b1712" : cloth });
  return style;
}

// While a shop is being made, a piece that joins or is swapped lands. Everywhere else it is simply there.
function Placed({ slot, lands, children }) {
  const [landing] = useState(lands);
  return <g className={landing ? `placed ${slot}` : undefined}>{children}</g>;
}

// Where each part can be tapped, on the 390 x 844 frame: [x, y, width, height]. Later ones lie on top.
const TOUCH = {
  colours: [24, 380, 250, 178], roof: [-2, 324, 304, 60], shelf: [20, 385, 258, 62], front: [8, 577, 282, 129], making: [107, 486, 76, 89], serving: [6, 500, 99, 75], vessel: [184, 446, 100, 129],
};
const Picks = ({ lang, picked, onPick, label }) => (
  <div className="layer picks">
    {BUILD.map((slot) => {
      const [x, y, w, h] = TOUCH[slot];
      return <button key={slot} type="button" className="pick" aria-pressed={picked === slot} aria-label={label?.(slot) ?? SLOTS[slot].name[lang]} style={{ "--x": x, "--y": y, "--w": w, "--h": h }} onClick={() => onPick(slot)} />;
    })}
  </div>
);
const BESIDE = [26, 46, 66, 86]; // where small servings stand, left of whatever is being made

// [x, width, height, windows lit]
const HOUSES = [
  [-900, 150, 300, 3], [-760, 110, 380, 2], [-655, 170, 260, 4], [-490, 120, 350, 1], [-375, 160, 290, 3], [-220, 105, 400, 2],
  [-120, 130, 320, 3], [5, 120, 430, 1], [120, 150, 380, 1], [262, 74, 270, 1], [330, 120, 345, 4], [445, 150, 280, 2], [590, 110, 390, 3],
  [695, 165, 300, 2], [855, 120, 360, 3], [970, 150, 270, 1], [1115, 180, 340, 3],
];
const BULBS = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9;
  return [6 + t * 378, 250 + Math.sin(Math.PI * t) * 34 - t * 22, i];
});
const BOARD_Y = [415, 428, 443, 456];

function Houses() {
  return HOUSES.map(([x, w, h, lit], i) => (
    <g key={x} className={i % 2 ? "house near" : "house"}>
      <rect x={x} y={702 - h} width={w} height={h} />
      <rect x={x - 3} y={702 - h} width={w + 6} height="7" />
      {i % 3 === 0 && <path d={`M${x + 18} ${702 - h}v-26h30v26M${x + 14} ${676 - h}h38v-5h-38z`} />}
      {Array.from({ length: lit }, (_, n) => (
        <rect key={n} className="window" x={x + 18 + (n % 2) * (w / 2.4)} y={730 - h + n * 46} width="15" height="22" />
      ))}
    </g>
  ));
}

// A product on the counter: it lands, and lets off one breath of steam if it is served hot.
function Served({ icon, how = "" }) {
  return (
    <g className={`served ${how}`}><g transform="translate(143 526) scale(.97)">
      <GoodsShape id={icon} />
      {isHot(icon) && <g className="steam"><path d="M-14-34c-7-10 6-15 0-26" /><path d="M2-38c-8-11 7-18 0-30" /><path d="M17-34c-7-10 6-15 0-26" /></g>}
    </g></g>
  );
}

export default function Stall({
  scene = "opening", name = "", cup = "", offer = false, lang = "en", turning = "", look = "tea", keeper = "woman", signText, product, thing = null, brand, built, onPick, picked, pickLabel,
  doing = "", rain = false, shape = "full", goal, brandColours, logo,
}) {
  const english = campaign.languages.en, words = campaign.languages[lang] ?? english;
  const pieces = piecesOf(look), making = Boolean(built || onPick), here = useRef(false);
  useEffect(() => { here.current = true; }, []);
  const part = (slot) => (!built || built.includes(slot) ? LOOKS[slot][pieces[slot]] : null);
  const place = (slot, drawing) => drawing && <Placed key={making ? pieces[slot] : slot} slot={slot} lands={making && here.current}>{drawing}</Placed>;
  const roof = part("roof"), shelf = part("shelf"), front = part("front"), work = part("making"), serving = part("serving"), vessel = part("vessel");
  const eaves = roof ? 340 : 326; // with no roof yet, the wall and posts reach up to the sign
  const sign = signText ?? words.sign;
  const shop = product !== undefined; // left out, this is the chai ad with its own board and offer
  const selling = scene === "closed" ? null : product ?? null;
  const lines = wrap(shop ? (name || cup ? cupLine(scene, name, cup, words.cup) : scene === "closed" ? "" : sign ?? "").replace(/(\d) /g, "$1\u00a0") : cupLine(scene, name, cup, words.cup), lang, selling ? 8 : 11);
  const longest = Math.max(1, ...lines.map((line) => wide(line, lang)));
  const size = Math.min(18, 148 / longest, 60 / Math.max(1, lines.length));
  const shown = useLeaving(selling, selling ? `${selling.icon} ${selling.name} ${selling.price} ${selling.was ?? ""}` : "", 1300); // longer than the board takes to turn
  const things = useLeaving(thing, thing ?? "", 420);
  const spot = placeOf(thing);
  const arriving = (at) => (
    <>{things.old && <Thing key={`old${things.turns}`} id={things.old} at={at} leaving />}{things.value && <Thing key={things.turns} id={things.value} at={at} />}</>
  );

  const [viewBox, fit] = VIEW[shape] ?? VIEW.full, frame = { className: "layer", viewBox, preserveAspectRatio: fit, "aria-hidden": "true" };
  const dress = Object.hasOwn(DRESSING, goal ?? "") ? DRESSING[goal] : {}, rides = pieces.front === "scooter" && !making;

  return (
    <div className="stall" style={paints(brandColours)} data-shape={VIEW[shape] ? shape : "full"} data-goal={goal || undefined} data-doing={(scene !== "closed" && doing) || undefined} data-rain={rain || undefined} data-front={pieces.front} data-rides={rides || undefined} data-colours={built && !built.includes("colours") ? "bare" : pieces.colours} data-making={making || undefined} data-scene={scene} data-offer={offer && !shop} data-product={shop ? Boolean(selling) : undefined} data-spot={spot || undefined} data-turn={turning} data-lang={lang} aria-hidden={onPick ? undefined : "true"}>
    <svg {...frame} className="layer skyview">
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16263a" /><stop offset=".5" stopColor="#2f3f58" />
          <stop offset=".74" stopColor="#8d5566" /><stop offset=".9" stopColor="#dd8454" /><stop offset="1" stopColor="#f4b567" />
        </linearGradient>
        <linearGradient id="wetsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13202d" /><stop offset=".65" stopColor="#2b4152" /><stop offset="1" stopColor="#6d7576" />
        </linearGradient>
        <linearGradient id="glad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2c55" /><stop offset=".5" stopColor="#6a3b6b" /><stop offset=".76" stopColor="#e0605a" /><stop offset="1" stopColor="#ffc75f" />
        </linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffd58a" stopOpacity=".85" /><stop offset=".35" stopColor="#ffb75a" stopOpacity=".34" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3437" /><stop offset=".45" stopColor="#231d25" /><stop offset="1" stopColor="#17151c" /></linearGradient>
        <linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a5512f" /><stop offset=".3" stopColor="#cf7448" /><stop offset="1" stopColor="#8f4328" /></linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a4adb1" /><stop offset=".25" stopColor="#edf1f1" /><stop offset=".7" stopColor="#c9d0d2" /><stop offset="1" stopColor="#8b959a" /></linearGradient>
        <clipPath id="opening"><rect x="24" y={roof ? 366 : 326} width="250" height={roof ? 196 : 236} /></clipPath>
      </defs>

      <rect className="sky" x="-1000" y="-700" width="2400" height="1410" fill="url(#dusk)" />
      <rect className="sky sky-wet" x="-1000" y="-700" width="2400" height="1410" fill="url(#wetsky)" />
      <rect className="sky sky-glad" x="-1000" y="-700" width="2400" height="1410" fill="url(#glad)" />
    </svg>
    <svg {...frame}>
      <g className="houses"><Houses /></g>
      <path className="wire" d="M-1000 360Q-600 420-210 352T390 330T980 356T1400 330M-1000 380Q-600 446-210 372T390 352T980 380T1400 352" />
      {dress.sky?.()}
      {arriving(["sky"])}
    </svg>
    <div className="rain far" />
    <svg {...frame}>
      <rect x="-1000" y="700" width="2400" height="900" fill="url(#ground)" />
      <ellipse className="pool" cx="150" cy="716" rx="230" ry="26" fill="url(#glow)" />

      {dress.ground?.()}
      {arriving(["street"])}

      {/* Inside the stall */}
      <rect className="wall" x="20" y={eaves} width="258" height={570 - eaves} />
      <g className="shelf">{place("shelf", shelf)}</g>
      <circle className="lampglow inside" cx="150" cy="450" r="170" fill="url(#glow)" clipPath="url(#opening)" />

      <Keeper who={keeper} move={work?.move} tool={place("making", work?.tool)} cap={<g className="head">{arriving(["head"])}</g>} />
      {work?.set && place("making", <g className="signature">{work.set}</g>)}
      <rect className="dark" x="20" y="340" width="258" height="230" />

      <g clipPath="url(#opening)">
        <g className="shutter">
          <rect x="24" y="172" width="250" height="196" />
          {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M24 ${180 + i * 12}h250`} />)}
          <rect className="shutter-bar" x="24" y="360" width="250" height="8" /><rect className="shutter-bar" x="136" y="352" width="26" height="8" rx="3" />
        </g>
      </g>

      {/* Counter, posts and awning */}
      <path className="post" d={`M16 ${eaves}h9V704h-9zM273 ${eaves}h9V704h-9z`} />
      {!(front && ["cart", "scooter"].includes(pieces.front)) && <path className="counter" d="M10 574h278v128H10z" />}
      {place("front", front)}
      {front && pieces.front === "brand_front" && <><rect x="66" y="597" width="166" height="72" rx="10" fill="#fbf6ec" /><Logo logo={logo} sign={sign} lang={lang} room={LOGO_ON_FRONT} ink="var(--logo,#2f4858)" /></>}
      <path className="top" d="M4 558h290v17H4z" />
      {place("roof", roof)}
      <rect className="sign" x="12" y="262" width="272" height="64" rx="4" />
      <rect className="sign-line" x="18" y="268" width="260" height="52" rx="2" />
      <Sign lang={lang} text={sign} quiet={scene === "closed"} />
      {brand && <Strip text={brand} />}
      {dress.over?.({ lang })}

      {/* The lamp that never goes out */}
      <path className="cord" d="M150 372v24" />
      <circle className="lampglow lamp" cx="150" cy="410" r="96" fill="url(#glow)" />
      <path className="shade" d="M136 406c2-11 8-14 14-14s12 3 14 14z" /><circle className="bulb-lit" cx="150" cy="408" r="6" />

      <path className="wire string" d={`M${BULBS.map(([x, y]) => `${x} ${y - 5}`).join("L")}`} />
      {BULBS.map(([x, y, i]) => (
        <g key={i} className="bulb" style={{ "--i": i }}>
          <circle cx={x} cy={y} r="4.5" className="bulb-off" />
          <g className="bulb-on"><circle cx={x} cy={y} r="19" fill="url(#glow)" /><circle cx={x} cy={y} r="4.5" /></g>
        </g>
      ))}

      {place("serving", serving && ((pieces.making === "kettle" && work && !making && serving.at) || BESIDE).map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}><g className={x > 100 ? "glass far" : "glass"} style={{ "--i": i }}>{typeof serving.draw === "function" ? serving.draw(i) : serving.draw}</g></g>
      )))}

      {vessel?.hot && (
        <g className="steam over">
          <path d="M214 464c-9-13 8-20 0-34s7-20 1-32" /><path d="M231 462c-10-15 9-24 0-40s8-22 1-38" /><path d="M248 464c-9-13 8-20 0-34s7-20 1-32" />
        </g>
      )}
      {front && pieces.front === "scooter" && <Scooter />}
      <g className="cup">
        {place("vessel", vessel && (
          <g style={{ "--written": vessel.ink }}>
            {vessel.draw}
            {vessel.logo ? <Logo logo={logo} sign={sign} lang={lang} room={vessel.logo} ink="var(--logo,#2f4858)" /> : vessel.room ? sign && <NameOn text={sign} lang={lang} room={vessel.room} /> : (
              <text key={lines.join()} className="cup-text" x="231" textAnchor="middle" fontSize={size}>
                {lines.map((line, i) => <tspan key={i} x="231" y={526 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.32}>{line.replace("\u00a0", " ")}</tspan>)}
              </text>
            )}
          </g>
        ))}
      </g>
      {work?.busy && <g className="busy">{work.busy}</g>}

      {/* Your place */}
      <g className="stool">{goal === "back" && <g transform="translate(317 0)"><path d="M-27 655c0-5 3-7 8-7h38c5 0 8 2 8 7v7h-54z" className="cloth" /><path d="M-22 653h38" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".35" />{thing === null && serving && <g transform="translate(-10 84.500)">{typeof serving.draw === "function" ? serving.draw(0) : serving.draw}</g>}</g>}<path d="M292 662h50v9h-50z" /><path d="M297 671h7l-4 48h-7zM330 671h7l4 48h-7z" /><path d="M298 694h38v5h-38z" /></g>
      <g className="umbrella">
        <path className="stick" d="M352 474h4v240h-4z" />
        <g className="canopy">
          <path d="M296 520c3-32 28-50 58-50s55 18 58 50c-7-7-17-7-23 0-6-7-17-7-23 0-7-7-17-7-24 0-6-7-17-7-23 0-6-7-16-7-23 0z" />
          <path className="rib" d="M354 470c-10 12-13 32-12 50M354 470c10 12 13 32 12 50M354 470c-22 10-33 30-35 50M354 470c22 10 33 30 35 50" />
        </g>
      </g>
      <rect className="hush" x="-1000" y="-700" width="2400" height="2400" />
      {/* What is for sale, and what the viewer spoke of, stay lit when everything else goes quiet */}
      <g className="lit">
        {arriving(["beside", "stool", "counter"])}
        {shown.old && <Served key={`old${shown.turns}`} icon={shown.old.icon} how="leaving" />}
        {shown.value && <Served key={shown.key} icon={shown.value.icon} how={shown.old ? "next" : ""} />}
      </g>
      <path className="cord bracket" d="M282 352h98M300 352v14M368 352v14" />
      {shop ? <PriceBoard shown={shown} lang={lang} under={dress.board?.({ lang })} /> : (
        <g className="board">
          <rect className="board-frame" x="289" y="364" width="91" height="106" rx="3" /><rect className="board-face" x="294" y="369" width="81" height="96" rx="1" />
          <g className="price">
            <text x="334.500" y="400" className="rupees">₹79</text>
            {/* The price is drawn once and never redrawn. Only the words around it turn to the new language. */}
            {lang !== "en" && english.board.map((line, i) => <text key={line} className="was" style={{ "--i": i, transformOrigin: `334.5px ${BOARD_Y[i] - 5}px` }} x="334.500" y={BOARD_Y[i]}>{line}</text>)}
            {words.board.map((line, i) => <text key={line} className={lang === "en" ? "" : "turned"} style={{ "--i": i, transformOrigin: `334.5px ${BOARD_Y[i] - 5}px` }} x="334.500" y={BOARD_Y[i]}>{line}</text>)}
          </g>
        </g>
      )}
    </svg>
    <div className="rain near" />
    {onPick && <Picks lang={lang} picked={picked} onPick={onPick} label={pickLabel} />}
    </div>
  );
}
