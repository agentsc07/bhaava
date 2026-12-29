// One stall engine. `scene` picks the mood, and the mood picks the light: worlds.js has the colours, Backdrop.js the street in them.
// `street` is where it stands, `time` what the sky shows before a mood is known, `rain` rains in any of them. `place`: a stall, a doorstep or a kitchen table (Places.js).
// `view` is where the camera stands: "street" steps back, "stall", "counter" goes close to the product, the hands and the price.
// `look` names the pieces (pieces.js, drawn in Looks.js), `keeper` who stands inside, `brand` the strip under the sign. With `product` the shop sells that one thing.
// `doing` is what is going on in the talk: "waiting", "listening" (the lamp follows --heard), "thinking" (the hands work), "offering".
// `goal` dresses the stall (Dressing.js). `brandColours` and `logo` make the whole stall a large seller's; `mark` { logo, colours } puts them only on the vessel and beside the product.
// Drawn on a 390 x 844 phone frame. The street runs past it, so wider and taller screens see more, never a cut.
// `shape`: "full" is that frame, "card" stands closer for a square, "strip" looks only at the shopkeeper's face.
// Four things move, and each means one thing: letters turn (the language or the shop), the light changes (the mood), the shutter (open or closed), the price board turns (an offer).

import { useEffect, useId, useRef, useState } from "react";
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
import Backdrop, { LIGHT, lightOf } from "./Backdrop";
import { PLACE } from "./Places";
import Mark, { Card, HEX, inkOn } from "./Mark";
import { QUESTION, STREETS, VIEWS, worldOf } from "./worlds";
import { letters, useLeaving } from "./fit";

// `line` is the approved cup line for what the viewer mentioned, if any.
// A Hindi full stop after a name in English letters looks like an extra letter, so it is left out there.
export function cupLine(scene, name, line, cup) {
  if (!cup[scene]) return scene === "closed" ? "" : name;
  if (line) return name ? `${line.replace(/[.?!।]$/, "")}, ${name}${line.at(-1).replace("।", "")}` : line;
  return name ? cup[scene][0].replace("{name}", name) : cup[scene][1];
}

// Hindi, Telugu and Tamil letters are wider than English ones.
const WIDTH = { en: 1, hi: 1.12, te: 1.3, ta: 1.45, kn: 1.32, bn: 1.16 };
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
const VIEW = { full: ["0 0 390 844", "xMidYMax meet"], card: ["-14 252 464 464", "xMidYMid meet"], strip: ["26 380 151.2 108", "xMinYMid meet"] };
const LOGO_ON_FRONT = [149, 633, 150, 60];
// A brand's own paint. Only plain hex colours get in, and letters on them turn dark or pale to stay readable.
function paints({ paint, cloth } = {}) {
  const style = {};
  if (HEX.test(paint)) Object.assign(style, { "--paint": paint, "--paint-dark": `color-mix(in srgb, ${paint} 72%, #17151c)`, "--on-paint": inkOn(paint) });
  if (HEX.test(cloth)) Object.assign(style, { "--cloth": cloth, "--blouse": `color-mix(in srgb, ${cloth} 80%, #17151c)`, "--on-cloth": inkOn(cloth), "--logo": inkOn(cloth) === "#1c100b" ? "#1c100b" : cloth });
  return style;
}

// Each light is one still picture. A new one is laid over the last and fades in; then the last is taken away.
const FADE = 900;
function useLights(key, value) {
  const [stack, setStack] = useState([{ n: 0, key, value }]);
  if (stack.at(-1).key !== key) setStack([stack.at(-1), { n: stack.at(-1).n + 1, key, value }]);
  useEffect(() => {
    if (stack.length < 2) return;
    const timer = setTimeout(() => setStack((s) => s.slice(-1)), FADE + 80);
    return () => clearTimeout(timer);
  }, [stack.at(-1).n]);
  return stack;
}
const at = (x, y, stops) => `radial-gradient(circle at ${x}% ${y}%,${stops})`;
const STARS = [[8, 7], [21, 17], [37, 5], [52, 13], [66, 22], [91, 9], [12, 29], [80, 30]].map(([x, y]) => at(x, y, "#fff 0 1px,#fff0 1.7px"));
const SUN = {
  morning: [at(84, 48, "#fffdf2 0 4%,#fff3c980 4.3%,#fff3c900 26%")], noon: [at(80, 0, "#ffffffb0 0,#fff0 38%")], dusk: [at(86, 60, "#ffe3a0 0 4%,#ffc47a66 4.4%,#ffc47a00 30%")],
  night: [at(83, 13, "#fdf3d2 0 2.7%,#fdf3d233 3%,#fdf3d200 13%"), ...STARS], cheerful: [at(84, 34, "#fff3d0 0 5%,#fff3d055 5.4%,#fff3d000 34%")], straight: [at(78, 0, "#ffffffd0 0,#fff0 44%")], comfort: STARS.slice(0, 5),
};
// Rain takes the colour out of any sky that is not already a rainy one.
const skyOf = ({ scene, time, light, rain }) => {
  const wet = rain && light !== "gentle" && light !== "closed", grey = ["morning", "noon", "straight"].includes(light) ? "#b9c8cc" : "#33405a";
  const [a, b, c] = worldOf(scene, time).sky.map((colour) => (wet ? `color-mix(in srgb, ${colour} 48%, ${grey})` : colour));
  return [...(wet ? [] : SUN[light] ?? []), `linear-gradient(${a} 0,${b} 44%,${c} 83%)`].join(",");
};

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

// The string hangs under the awning from one post to the other: above every head, and parted in the middle for the lamp.
const POSTS = [23, 275], HANG = 382, SAG = 7;
const onString = (t) => [Math.round((POSTS[0] + t * (POSTS[1] - POSTS[0])) * 10) / 10, Math.round((HANG + 4 * SAG * t * (1 - t)) * 10) / 10];
const BULBS = Array.from({ length: 10 }, (_, i) => onString((i + 0.5) / 10)), WIRE = Array.from({ length: 11 }, (_, i) => onString(i / 10).join(" ")).join("L");
const BOARD_Y = [415, 428, 443, 456];

// A product on the counter, with its steam if it is served hot.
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
  doing = "", rain = false, shape = "full", goal, brandColours, logo, mark, street = "lane", time = "dusk", view = "stall", place: spotted = "stall",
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
  const own = useId().replace(/[^\w-]/g, ""), light = lightOf(scene, time), p = LIGHT[light], world = worldOf(scene, time);
  const lane = Object.hasOwn(STREETS, street) ? street : "lane", lights = useLights(`${light} ${lane} ${rain}`, { scene, time, light, rain, street: lane });
  const indoors = Object.hasOwn(PLACE, spotted) ? PLACE[spotted] : null; // a doorstep or a table, in place of the stall
  // A brand that owns the whole stall has its mark on the vessel too, whichever vessel it picked.
  const branded = mark ?? (logo || brandColours ? { logo, colours: [brandColours?.cloth, brandColours?.paint] } : null);
  const face = vessel && (vessel.logo ?? vessel.room ?? [231, 524, 70, 50]);
  const dress = !indoors && Object.hasOwn(DRESSING, goal ?? "") ? DRESSING[goal] : {}, rides = pieces.front === "scooter" && !making && !indoors;

  return (
    <div className="stall" style={{ "--accent": world.accent, "--glow": world.glow, "--veil": p.veil[0], "--veiled": p.veil[1], ...paints(brandColours) }} data-view={VIEWS.includes(view) ? view : "stall"} data-place={indoors ? spotted : "stall"} data-light={light} data-shape={VIEW[shape] ? shape : "full"} data-goal={goal || undefined} data-doing={(scene !== "closed" && doing) || undefined} data-rain={rain || undefined} data-front={pieces.front} data-rides={rides || undefined} data-colours={built && !built.includes("colours") ? "bare" : pieces.colours} data-making={making || undefined} data-scene={scene} data-offer={offer && !shop} data-product={shop ? Boolean(selling) : undefined} data-spot={spot || undefined} data-turn={turning} data-lang={lang} aria-hidden={onPick ? undefined : "true"}>
    <div className="skyview">{lights.map(({ n, value }) => <div key={n} className="light" data-new={n > 0 || undefined} style={{ background: skyOf(value) }} />)}</div>
    <div className="camera">
    {lights.map(({ n, value }) => <svg key={n} {...frame} className="layer light" data-new={n > 0 || undefined} data-old={value.street !== lane || undefined}><Backdrop street={value.street} light={value.light} id={`${own}${n}`} /></svg>)}
    <div className="rain far" />
    <svg {...frame}>
      <defs>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffd58a" stopOpacity=".85" /><stop offset=".35" stopColor="#ffb75a" stopOpacity=".34" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${own}lamp`} className="lamplight"><stop offset="0" stopOpacity=".9" /><stop offset=".35" stopOpacity=".36" /><stop offset="1" stopOpacity="0" /></radialGradient>
        <linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a5512f" /><stop offset=".3" stopColor="#cf7448" /><stop offset="1" stopColor="#8f4328" /></linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a4adb1" /><stop offset=".25" stopColor="#edf1f1" /><stop offset=".7" stopColor="#c9d0d2" /><stop offset="1" stopColor="#8b959a" /></linearGradient>
        <clipPath id={`${own}open`}><rect x="24" y={roof ? 366 : 326} width="250" height={roof ? 196 : 236} /></clipPath>
      </defs>
      {dress.sky?.()}
      {!indoors && arriving(["sky"])}
      <ellipse className="pool" cx="150" cy="716" rx="230" ry="26" fill={`url(#${own}lamp)`} />

      {dress.ground?.()}
      {!indoors && arriving(["street"])}

      {/* Inside the stall */}
      {indoors ? indoors.back(p) : <><rect className="wall" x="20" y={eaves} width="258" height={570 - eaves} /><g className="shelf">{place("shelf", shelf)}</g></>}
      <circle className="lampglow inside" cx="150" cy="450" r="170" fill={`url(#${own}lamp)`} clipPath={`url(#${own}open)`} />

      <Keeper who={keeper} standing={spotted === "doorstep"} move={indoors ? undefined : work?.move} tool={indoors ? null : place("making", work?.tool)} cap={<g className="head">{arriving(["head"])}</g>} />
      {!indoors && work?.set && place("making", <g className="signature">{work.set}</g>)}
      {!indoors && (
        <>
          <rect className="dark" x="20" y="340" width="258" height="230" />
          <g clipPath={`url(#${own}open)`}>
            <g className="shutter">
              <rect x="24" y="172" width="250" height="196" />
              <path d={Array.from({ length: 16 }, (_, i) => `M24 ${180 + i * 12}h250`).join("")} />
              {/* Our question, painted on the shutter in every script we speak */}
              <g className="asked">{Object.entries(QUESTION).map(([tongue, words], i) => <text key={tongue} x={[84, 204, 86, 200, 88, 208][i]} y={[286, 292, 312, 318, 341, 343][i]} textAnchor="middle" fontSize={[18, 19, 17, 15, 19, 20][i]}>{words}</text>)}</g>
              <rect className="shutter-bar" x="24" y="360" width="250" height="8" /><rect className="shutter-bar" x="136" y="352" width="26" height="8" rx="3" />
            </g>
          </g>
        </>
      )}

      {/* Counter, posts and awning */}
      {indoors ? indoors.front(p) : (
        <>
          <path className="post" d={`M16 ${eaves}h9V704h-9zM273 ${eaves}h9V704h-9z`} />
          {!(front && ["cart", "scooter"].includes(pieces.front)) && <path className="counter" d="M10 574h278v128H10z" />}
          {place("front", front)}
          {front && pieces.front === "brand_front" ? <><rect x="66" y="597" width="166" height="72" rx="10" fill="#fbf6ec" /><Logo logo={logo} sign={sign} lang={lang} room={LOGO_ON_FRONT} ink="var(--logo,#2f4858)" /></>
            : front && logo && !["cart", "scooter", "chair"].includes(pieces.front) && <Mark mark={branded} sign={sign} lang={lang} room={[149, 637, 104, 52]} />}
          <path className="top" d="M4 558h290v17H4z" />
          {place("roof", roof)}
        </>
      )}
      {indoors && <path className="cord" d="M52 226v38M244 226v38" />}
      <g className="signboard">
      <rect className="sign" x="12" y="262" width="272" height="64" rx="4" />
      <rect className="sign-line" x="18" y="268" width="260" height="52" rx="2" />
      <Sign lang={lang} text={sign} quiet={scene === "closed"} />
      </g>
      {brand && !indoors && <Strip text={brand} />}
      {dress.over?.({ lang })}

      {/* The lamp that never goes out */}
      <path className="cord" d="M150 372v24" />
      <circle className="lampglow lamp" cx="150" cy="410" r="96" fill={`url(#${own}lamp)`} />
      <path className="shade" d="M136 406c2-11 8-14 14-14s12 3 14 14z" /><circle className="bulb-lit" cx="150" cy="408" r="6" />

      {!indoors && (
        <g className="string">
          <path className="wire" d={`M${WIRE}`} />
          {BULBS.map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path className="wire" d="M0 0v2.500" /><circle cy="4.800" r="2.800" className="bulb-off" />
              <g className="bulb-on" style={{ "--i": i }}><circle cy="4.800" r="10" fill="url(#glow)" /><circle cy="4.800" r="2.800" /></g>
            </g>
          ))}
        </g>
      )}

      {!indoors && place("serving", serving && ((pieces.making === "kettle" && work && !making && serving.at) || BESIDE).map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}><g className={x > 100 ? "glass far" : "glass"}>{typeof serving.draw === "function" ? serving.draw(i) : serving.draw}</g></g>
      )))}

      {vessel?.hot && (
        <g className="steam over">
          <path d="M214 464c-9-13 8-20 0-34s7-20 1-32" /><path d="M231 462c-10-15 9-24 0-40s8-22 1-38" /><path d="M248 464c-9-13 8-20 0-34s7-20 1-32" />
        </g>
      )}
      {!indoors && front && pieces.front === "scooter" && <Scooter />}
      <g className="cup">
        {place("vessel", vessel && (
          <g style={{ "--written": vessel.ink }}>
            {vessel.draw}
            {branded && !vessel.logo ? <Mark mark={branded} sign={sign} lang={lang} room={face} /> : mark && vessel.logo ? <Mark mark={mark} sign={sign} lang={lang} room={face} /> : vessel.logo ? <Logo logo={logo} sign={sign} lang={lang} room={vessel.logo} ink="var(--logo,#2f4858)" /> : vessel.room ? sign && <NameOn text={sign} lang={lang} room={vessel.room} /> : (
              <text key={lines.join()} className="cup-text" x="231" textAnchor="middle" fontSize={size}>
                {lines.map((line, i) => <tspan key={i} x="231" y={526 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.32}>{line.replace("\u00a0", " ")}</tspan>)}
              </text>
            )}
          </g>
        ))}
      </g>
      {!indoors && work?.busy && <g className="busy">{work.busy}</g>}

      {/* Your place */}
      {!indoors && <><g className="stool">{goal === "back" && <g transform="translate(317 0)"><path d="M-27 655c0-5 3-7 8-7h38c5 0 8 2 8 7v7h-54z" className="cloth" /><path d="M-22 653h38" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".35" />{thing === null && serving && <g transform="translate(-10 84.500)">{typeof serving.draw === "function" ? serving.draw(0) : serving.draw}</g>}</g>}<path d="M292 662h50v9h-50z" /><path d="M297 671h7l-4 48h-7zM330 671h7l4 48h-7z" /><path d="M298 694h38v5h-38z" /></g>
      <g className="umbrella">
        <path className="stick" d="M352 474h4v240h-4z" />
        <g className="canopy">
          <path d="M296 520c3-32 28-50 58-50s55 18 58 50c-7-7-17-7-23 0-6-7-17-7-23 0-7-7-17-7-24 0-6-7-17-7-23 0-6-7-16-7-23 0z" />
          <path className="rib" d="M354 470c-10 12-13 32-12 50M354 470c10 12 13 32 12 50M354 470c-22 10-33 30-35 50M354 470c22 10 33 30 35 50" />
        </g>
      </g>
      {/* Late at night a candle waits on the stool */}
      <g className="candle"><circle cx="317" cy="640" r="46" fill="url(#glow)" /><path d="M309 662v-14h16v14z" fill="#f3e2c0" /><path d="M317 646c-6-6-3-11 0-17 3 6 6 11 0 17z" fill="#ffb347" /></g></>}
      <rect className="hush" x="-2200" y="-1600" width="4800" height="4400" />
      <circle className="signlight" cx="148" cy="300" r="190" fill={`url(#${own}lamp)`} />
      <circle className="onelamp" cx="150" cy="440" r="150" fill={`url(#${own}lamp)`} />
      {/* What is for sale, and what the viewer spoke of, stay lit when everything else goes quiet */}
      <g className="lit">
        {!indoors && arriving(["beside", "stool", "counter"])}
        {mark && selling && spotted !== "doorstep" && <Card mark={mark} sign={sign} lang={lang} />}
        {shown.old && <Served key={`old${shown.turns}`} icon={shown.old.icon} how="leaving" />}
        {shown.value && <Served key={shown.key} icon={shown.value.icon} how={shown.old ? "next" : ""} />}
      </g>
      <path className="cord bracket" d={spotted === "table" ? "M320 338L290 366M320 338L350 366" : "M282 352h98M300 352v14M368 352v14"} />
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
    </div>
  );
}
