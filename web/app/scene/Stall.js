// One chai stall, one camera shot. `scene` picks the state; scene.css moves the lights, weather and objects.
// Drawn on a 390 x 844 phone frame. The street runs past it, so wider and taller screens see more, never a cut.

import campaign from "../campaign.json";
import Sign, { letters } from "./Sign";

// `line` is the approved cup line for what the viewer mentioned, if any.
// A Hindi full stop after a name in English letters looks like an extra letter, so it is left out there.
export function cupLine(scene, name, line, cup) {
  if (!cup[scene]) return scene === "closed" ? "" : name;
  if (line) return name ? `${line.replace(/[.?!।]$/, "")}, ${name}${line.at(-1).replace("।", "")}` : line;
  return name ? cup[scene][0].replace("{name}", name) : cup[scene][1];
}

// Hindi and Telugu letters are wider than English ones.
const WIDTH = { en: 1, hi: 1.12, te: 1.3 };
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
const GLASSES = [[28, 0], [124, 1], [148, 2], [52, 3]];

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

function Glass({ x, i }) {
  return (
    <g className="glass" style={{ "--i": i }}>
      <path className="glass-body" d={`M${x} 536h18l-2.5 27h-13z`} />
      <path className="tea" d={`M${x + 0.8} 543h16.4l-1.9 19h-12.6z`} />
    </g>
  );
}

export default function Stall({ scene = "opening", name = "", cup = "", offer = false, lang = "en", turning = "" }) {
  const words = campaign.languages[lang], english = campaign.languages.en;
  const lines = wrap(cupLine(scene, name, cup, words.cup), lang);
  const longest = Math.max(1, ...lines.map((line) => wide(line, lang)));
  const size = Math.min(18, 148 / longest, 60 / Math.max(1, lines.length));

  return (
    <div className="stall" data-scene={scene} data-offer={offer} data-turn={turning} data-lang={lang} aria-hidden="true">
    <svg className="layer" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax meet">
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
        <clipPath id="opening"><rect x="24" y="366" width="250" height="196" /></clipPath>
      </defs>

      <rect className="sky" x="-1000" y="-700" width="2400" height="1410" fill="url(#dusk)" />
      <rect className="sky sky-wet" x="-1000" y="-700" width="2400" height="1410" fill="url(#wetsky)" />
      <rect className="sky sky-glad" x="-1000" y="-700" width="2400" height="1410" fill="url(#glad)" />
      <g className="houses"><Houses /></g>
      <path className="wire" d="M-1000 360Q-600 420-210 352T390 330T980 356T1400 330M-1000 380Q-600 446-210 372T390 352T980 380T1400 352" />
    </svg>
    <div className="rain far" />
    <svg className="layer" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax meet">
      <rect x="-1000" y="700" width="2400" height="900" fill="url(#ground)" />
      <ellipse className="pool" cx="150" cy="716" rx="230" ry="26" fill="url(#glow)" />

      {/* Inside the stall */}
      <rect className="wall" x="20" y="340" width="258" height="230" />
      <g className="shelf">
        <path className="wood" d="M20 432h258v6H20z" />
        {[34, 62, 90, 176, 204, 232].map((x, i) => (
          <g key={x}><rect className="jar" x={x} y={403} width="22" height="29" rx="4" /><rect className={`fill f${i % 3}`} x={x + 2} y={412 + (i % 2) * 4} width="18" height={18 - (i % 2) * 4} rx="2" /><rect className="lid" x={x + 1} y="398" width="20" height="6" rx="2" /></g>
        ))}
      </g>
      <circle className="lampglow inside" cx="150" cy="450" r="170" fill="url(#glow)" clipPath="url(#opening)" />

      <g className="owner">
        <path d="M52 566c0-46 4-66 22-75 6-3 11-5 12-11h18c1 6 6 8 12 11 18 9 23 29 23 75z" />
        <g className="head">
          <path className="face" d="M80 458c0-14 7-22 16-22s16 8 16 22c0 15-7 26-16 26s-16-11-16-26z" />
          <path className="cap" d="M79 452c-2-15 6-23 17-23s19 7 17 21c-9-5-22-5-34 2z" />
          <g className="look"><circle cx="90" cy="461" r="1.7" /><circle cx="102" cy="461" r="1.7" /><path d="M86.500 473c2.500-5 7.500-5 9.500-2.500 2-2.500 7-2.500 9.500 2.500-3 1.500-7 1.500-9.500-.5-2.500 2-6.500 2-9.500.5z" /></g>
        </g>
        <path className="scarf" d="M80 486c7 9 25 9 33 0l5 5c-4 9-8 11-12 12l3 38-10 3-5-40c-9-1-16-6-19-13z" />
        <g className="arm">
          <path className="sleeve" d="M122 498c13 1 25 5 36 7l-2 11c-14 2-27 1-38-2z" />
          <g className="kettle">
            <path d="M136 558c-4-26 6-38 21-38s25 12 21 38z" /><path d="M174 545c8-2 9-14 15-20l5 4c-6 8-7 20-19 24z" />
            <path className="kettle-lid" d="M146 522c2-7 20-7 22 0zM154 516a3 3 0 0 1 6 0z" /><path className="handle" d="M141 526c-2-28 34-28 32 0" />
          </g>
        </g>
      </g>
      <rect className="dark" x="20" y="340" width="258" height="230" />

      <g clipPath="url(#opening)">
        <g className="shutter">
          <rect x="24" y="172" width="250" height="196" />
          {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M24 ${180 + i * 12}h250`} />)}
          <rect className="shutter-bar" x="24" y="360" width="250" height="8" /><rect className="shutter-bar" x="136" y="352" width="26" height="8" rx="3" />
        </g>
      </g>

      {/* Counter, posts and awning */}
      <path className="post" d="M16 340h9v364h-9zM273 340h9v364h-9z" />
      <path className="counter" d="M10 574h278v128H10z" />
      <path className="panel" d="M24 592h76v94H24zM111 592h76v94h-76zM198 592h76v94h-76z" />
      <path className="top" d="M4 558h290v17H4z" />
      <g className="awning">
        {Array.from({ length: 9 }, (_, i) => {
          const a = 14 + i * 29.8, b = -4 + i * 33.8;
          return <path key={i} className={i % 2 ? "pale" : ""} d={`M${a} 326h29.8L${b + 33.8} 366c0 14-33.8 14-33.8 0z`} />;
        })}
      </g>
      <rect className="sign" x="12" y="262" width="272" height="64" rx="4" />
      <rect className="sign-line" x="18" y="268" width="260" height="52" rx="2" />
      <Sign lang={lang} text={words.sign} quiet={scene === "closed"} />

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

      {GLASSES.map(([x, i]) => <Glass key={x} x={x} i={i} />)}

      <g className="steam">
        <path d="M214 464c-9-13 8-20 0-34s7-20 1-32" /><path d="M231 462c-10-15 9-24 0-40s8-22 1-38" /><path d="M248 464c-9-13 8-20 0-34s7-20 1-32" />
      </g>
      <g className="cup">
        <path className="cup-body" d="M184 470h94c2 22-3 40-7 56-3 13-5 21-6 30-1 5-4 7-9 7h-50c-5 0-8-2-9-7-1-9-3-17-6-30-4-16-9-34-7-56z" />
        <ellipse className="cup-rim" cx="231" cy="470" rx="47" ry="7.5" /><ellipse className="tea" cx="231" cy="471" rx="41" ry="5" />
        <path className="cup-band" d="M184.500 487h93" />
        <text key={lines.join()} className="cup-text" x="231" textAnchor="middle" fontSize={size}>
          {lines.map((line, i) => <tspan key={i} x="231" y={526 + (i - (lines.length - 1) / 2) * size * 1.08 + size * 0.32}>{line}</tspan>)}
        </text>
      </g>

      {/* Your place */}
      <g className="stool"><path d="M292 662h50v9h-50z" /><path d="M297 671h7l-4 48h-7zM330 671h7l4 48h-7z" /><path d="M298 694h38v5h-38z" /></g>
      <g className="umbrella">
        <path className="stick" d="M352 474h4v240h-4z" />
        <g className="canopy">
          <path d="M296 520c3-32 28-50 58-50s55 18 58 50c-7-7-17-7-23 0-6-7-17-7-23 0-7-7-17-7-24 0-6-7-17-7-23 0-6-7-16-7-23 0z" />
          <path className="rib" d="M354 470c-10 12-13 32-12 50M354 470c10 12 13 32 12 50M354 470c-22 10-33 30-35 50M354 470c22 10 33 30 35 50" />
        </g>
      </g>
      <rect className="hush" x="-1000" y="-700" width="2400" height="2400" />
      <path className="cord bracket" d="M282 352h98M300 352v14M368 352v14" />
      <g className="board">
        <rect className="board-frame" x="289" y="364" width="91" height="106" rx="3" /><rect className="board-face" x="294" y="369" width="81" height="96" rx="1" />
        <g className="price">
          <text x="334.500" y="400" className="rupees">₹79</text>
          {/* The price is drawn once and never redrawn. Only the words around it turn to the new language. */}
          {lang !== "en" && english.board.map((line, i) => <text key={line} className="was" style={{ "--i": i }} x="334.500" y={BOARD_Y[i]}>{line}</text>)}
          {words.board.map((line, i) => <text key={line} className={lang === "en" ? "" : "turned"} style={{ "--i": i }} x="334.500" y={BOARD_Y[i]}>{line}</text>)}
        </g>
      </g>
    </svg>
    <div className="rain near" />
    </div>
  );
}
