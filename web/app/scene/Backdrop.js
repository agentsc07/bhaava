// The street behind the stall: five places, each painted in the colours of nine kinds of light.
// Nothing in here changes colour by itself. A new light is a new picture that fades in over the old one (Stall.js), so a phone only has to blend two layers.
// Everything above y = 250 has the caption over it, so what stands there stays close to the sky's own tone.
import { range } from "./draw";

// far: what stands far off. a b c: walls. trim: edges. win: windows. leaf, bark, road (top, bottom), line, sea (far, near), metal. pop: the one painted thing. veil: the light on the stall itself.
const P = (far, a, b, c, trim, win, leaf, leaf2, bark, road, line, sea, metal, pop, pop2, veil) => ({ far, a, b, c, trim, win, leaf, leaf2, bark, road, line, sea, metal, pop, pop2, veil });
export const LIGHT = {
  morning: P("#ecc9a2", "#eeb088", "#f3d7ae", "#d99a78", "#fff6e6", "#8a5a48", "#8db06a", "#b0cb88", "#8a6248", ["#dcb68e", "#a87c5e"], "#7a5644", ["#8cc4cc", "#b7dedd"], "#a7b0b2", "#d4552f", "#2f8a86", ["#ffe2b0", 0.06]),
  noon: P("#c5dcd8", "#f6dfb2", "#f0b48a", "#b5d3cd", "#ffffff", "#4f6f7c", "#68a152", "#90c06c", "#7d5a40", ["#e8cda2", "#bb9268"], "#5a5f5c", ["#3fa3bd", "#77c6d0"], "#a9b8bc", "#cf3f2a", "#1f7f8c", ["#ffffff", 0]),
  dusk: P("#6f3f68", "#4a2f52", "#583854", "#3b2747", "#7e4d66", "#ffb862", "#37304c", "#4b3c5c", "#241a30", ["#6a3f50", "#1d1722"], "#241a30", ["#8a4a74", "#d0687c"], "#584463", "#b04a40", "#3f5a7a", ["#2a1a3a", 0.1]),
  night: P("#222c52", "#262f56", "#30375f", "#1c2446", "#444d7c", "#ffc766", "#1d3947", "#2a4c55", "#0f152a", ["#2b3254", "#0d1020"], "#0b1022", ["#26386a", "#3a4f80"], "#46507a", "#7a3448", "#2c5c74", ["#0b1026", 0.26]),
  gentle: P("#3a4967", "#2b3857", "#364566", "#212c49", "#56688a", "#ffd07a", "#24434f", "#335864", "#141b30", ["#43536f", "#10172a"], "#10172a", ["#43597a", "#5d7896"], "#5b6c88", "#7c4a66", "#3c6a80", ["#18213d", 0.24]),
  cheerful: P("#c93373", "#a3235f", "#c23a60", "#7f1a57", "#ffc65a", "#ffeeb0", "#8a2460", "#ad3570", "#561041", ["#e0602f", "#7a1f45"], "#561041", ["#ef5f78", "#ff9d48"], "#b8487c", "#ff9a2e", "#1c8a86", ["#ff4f7a", 0.06]),
  straight: P("#c9e7e5", "#ffffff", "#dff2f0", "#b4dcda", "#7fc0c1", "#3f959c", "#6bbd99", "#9bd8b9", "#6f8f88", ["#e4f3f1", "#a9cfce"], "#3d7f84", ["#4fb1ba", "#8ad1d5"], "#a3c5c8", "#c8321f", "#1f8a92", ["#ffffff", 0]),
  comfort: P("#50303a", "#40252f", "#4e2e32", "#301b28", "#7a4a3c", "#ff9a4a", "#35272f", "#47323a", "#1a0f16", ["#54322a", "#170d12"], "#170d12", ["#4c3040", "#74463c"], "#5e4042", "#8a4028", "#4a3a50", ["#2a1018", 0.25]),
  closed: P("#15131c", "#121018", "#17141d", "#0d0b12", "#221d28", "#2e2428", "#0f1214", "#151a1b", "#08070b", ["#15121a", "#08070b"], "#08070b", ["#10121c", "#161824"], "#1e1b25", "#24161a", "#12181f", ["#050509", 0.6]),
};
const MOODS = ["gentle", "cheerful", "straight", "comfort", "closed"];
export const lightOf = (scene, time) => (MOODS.includes(scene) ? scene : ["morning", "noon", "night"].includes(time) ? time : "dusk");

const round = (n) => Math.round(n * 10) / 10;
// Many round shapes in one path.
const ovals = (list) => list.map(([x, y, rx, ry = rx]) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0-${2 * rx} 0z`).join("");
const boxes = (list) => list.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join("");
// A pointed arch, as in an old city.
const arch = (x, y, w, h) => `M${x} ${y + h}V${round(y + w * 0.55)}C${x} ${round(y + w * 0.2)} ${round(x + w * 0.36)} ${round(y + w * 0.12)} ${round(x + w / 2)} ${round(y - w * 0.16)}C${round(x + w * 0.64)} ${round(y + w * 0.12)} ${x + w} ${round(y + w * 0.2)} ${x + w} ${round(y + w * 0.55)}V${y + h}z`;

const minaret = (x, y) => `M${x - 8} 702V${y + 46}h16V702zM${x - 13} ${y + 62}h26v6h-26zM${x - 12} ${y + 128}h24v6h-24zM${x - 11} ${y + 46}c-7-18 5-24 11-36 6 12 18 18 11 36zM${x - 1.2} ${y}h2.4v14h-2.4z`;
const balcony = (x, y, w) => `M${x - 5} ${y}h${w + 10}v4h-${w + 10}zM${x - 5} ${y + 22}h${w + 10}v5h-${w + 10}zM${x} ${y + 27}l8 11M${x + w} ${y + 27}l-8 11`;
const bars = (x, y, w) => range(Math.floor(w / 7) + 1).map((i) => `M${x + i * 7} ${y + 4}v18`).join("");
const Lane = ({ p }) => (
  <>
    <path d={`${minaret(62, 112)}${minaret(330, 112)}M118 262c-26-58 26-78 78-116 52 38 104 58 78 116zM194 128h4v22h-4zM104 256h184v446H104z`} fill={p.far} />
    <path d="M-104 268H8v434h-112z" fill={p.b} /><path d="M296 276h110v426H296z" fill={p.a} /><path d="M406 214h96v488h-96z" fill={p.c} />
    <path d={`${boxes([[-108, 262, 118, 8], [292, 270, 118, 8], [402, 208, 104, 8]])}${range(8).map((i) => `M${294 + i * 14} 270v-9q5-6 10 0v9z`).join("")}`} fill={p.trim} />
    <path d={[arch(-88, 312, 24, 48), arch(-48, 312, 24, 48), arch(-88, 440, 24, 48), arch(-48, 440, 24, 48), arch(-76, 596, 42, 106), arch(306, 296, 22, 46), arch(340, 296, 22, 46), arch(374, 296, 22, 46), arch(308, 530, 24, 44), arch(372, 530, 24, 44), arch(420, 250, 26, 56), arch(462, 250, 26, 56), arch(420, 380, 26, 56), arch(462, 380, 26, 56), arch(426, 590, 54, 112)].join("")} fill={p.win} />
    <path d={arch(332, 606, 42, 96)} fill={p.line} /><path d={arch(328, 600, 50, 102)} fill="none" stroke={p.trim} strokeWidth="4" />
    <path d={balcony(304, 326, 94) + balcony(416, 294, 78) + balcony(-92, 348, 72) + balcony(416, 424, 78)} fill={p.trim} stroke={p.trim} strokeWidth="2.600" /><path d={bars(304, 326, 94) + bars(416, 294, 78) + bars(-92, 348, 72) + bars(416, 424, 78)} stroke={p.trim} strokeWidth="1.800" />
    <path d="M296 588h110l-8 12h-94z" fill={p.pop} />
    <path d="M-110 224q200 44 420 14t200-46M-110 236q230 26 440-8t180-10M-110 252q160 22 300 2t320-36" stroke={p.line} strokeWidth="1.300" fill="none" opacity=".7" />
  </>
);

// A rain tree: one flat, wide crown on a few bare arms. Behind it, the metro line on its pillars.
const Avenue = ({ p }) => (
  <>
    <path d="M-104 236h608v20h-608z" fill={p.metal} /><path d="M-104 236h608v5h-608zM-104 226h608v3h-608z" fill={p.trim} />
    <path d="M-104 226h608" stroke={p.trim} strokeWidth="10" strokeDasharray="1.500 24" />
    <path d="M428 256h64l-20 34v412h-24V290zM-72 256h64l-20 34v412h-24V290z" fill={p.metal} /><path d="M462 290h10v412h-10zM-38 290h10v412h-10z" fill={p.line} opacity=".18" />
    <path d="M300 612l22-34h70l22 34z" fill={p.pop} /><path d="M306 612h102v90H306z" fill={p.b} /><path d={boxes([[366, 628, 26, 24]])} fill={p.win} /><path d="M316 628h22v74h-22z" fill={p.line} /><path d="M300 612h114v5H300zM379 628v24M366 640h26" fill={p.trim} stroke={p.trim} strokeWidth="1.800" />
    <path d="M296 676h208v26H296z" fill={p.c} /><path d="M296 674h208v4H296z" fill={p.trim} />
    <path d="M338 702c3-110 4-220 0-330-4-60-24-100-60-128M341 420c2-80 24-140 72-180M339 400c1-60-1-120-5-180" stroke={p.bark} strokeWidth="13" strokeLinecap="round" fill="none" /><path d="M326 702q12-14 14-60 4 46 18 60z" fill={p.bark} />
    <path d="M-46 702c4-120 2-240-4-330-2-60 20-100 60-130M-50 440c-4-80-20-140-46-190" stroke={p.bark} strokeWidth="13" strokeLinecap="round" fill="none" />
    <path d={ovals([[340, 214, 92, 36], [276, 236, 56, 24], [416, 230, 82, 34], [470, 260, 40, 20], [350, 182, 62, 28], [292, 204, 50, 26], [410, 198, 58, 28], [20, 226, 84, 34], [-60, 244, 58, 28], [80, 244, 46, 19], [-20, 198, 70, 30], [50, 206, 50, 24]])} fill={p.leaf} />
    <path d={ovals([[332, 176, 42, 14], [390, 194, 46, 14], [286, 208, 34, 11], [430, 218, 44, 13], [-24, 192, 44, 14], [34, 208, 46, 13], [-66, 234, 34, 11]])} fill={p.leaf2} />
    <path d="M270 256q2 24-3 34M428 258q-2 22 4 38M88 256q1 16-3 26" stroke={p.leaf} strokeWidth="3" strokeLinecap="round" fill="none" />
  </>
);

const FROND = "M0 0C18-24 52-30 84 8 70 2 64 2 58 6 54-2 46-6 40-1 34-8 24-8 18-3 12-6 6-4 0 0z";
const Palm = ({ x, y, foot, p, s = 1 }) => (
  <>
    <path d={`M${foot} 702C${round(foot + (x - foot) * 0.1)} 560 ${round(foot + (x - foot) * 0.35)} ${y + 190} ${x} ${y}`} stroke={p.bark} strokeWidth={11 * s} strokeLinecap="round" fill="none" />
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-172, 1], [-128, 0], [-60, 0], [-12, 1], [30, 0], [70, 1]].map(([turn, tone]) => <path key={turn} d={FROND} transform={`rotate(${turn})${Math.abs(turn) > 90 ? " scale(1 -1)" : ""}`} fill={tone ? p.leaf2 : p.leaf} />)}
      <path d={FROND} transform="scale(-1 1) rotate(28)" fill={p.leaf} /><path d={ovals([[-7, 5, 6], [6, 6, 6], [-1, 12, 6]])} fill={p.bark} />
    </g>
  </>
);
const Sea = ({ p }) => (
  <>
    <path d="M-104 540h608v90h-608z" fill={p.sea[0]} /><path d="M-104 588q38-8 76 0t76 0 76 0 76 0 76 0 76 0 76 0 76 0v60h-608z" fill={p.sea[1]} />
    <path d="M304 556h34M352 566h46M310 578h20M420 552h54M440 574h30M-80 560h50M-60 576h30" stroke={p.trim} strokeWidth="2" strokeLinecap="round" opacity=".75" />
    <path d="M-104 640q50-14 100 0t100 0 100 0 100 0 100 0 108 0v64h-608z" fill={p.trim} /><path d="M-104 646q50-14 100 0t100 0 100 0 100 0 100 0 108 0v60h-608z" fill={p.road[0]} />
    <path d="M352 556l0-44c16 10 26 24 30 42z" fill={p.trim} opacity=".95" /><path d="M349 508h3v58h-3z" fill={p.bark} />
    <path d="M298 652c30 14 74 12 112-16-6 26-20 42-34 44h-54c-12-2-20-12-24-28z" fill={p.pop} /><path d="M298 652c30 14 74 12 112-16l-2 9c-36 26-78 28-107 16z" fill={p.trim} /><path d="M384 660a3.500 3.500 0 1 0 .1 0z" fill={p.line} /><path d="M322 640l56-22" stroke={p.bark} strokeWidth="3" strokeLinecap="round" />
    <path d="M420 590h84v112h-84z" fill={p.a} /><path d="M412 590l20-24h72v24z" fill={p.pop2} /><path d={boxes([[434, 612, 20, 24], [474, 612, 20, 24]])} fill={p.win} /><path d="M452 650h22v52h-22z" fill={p.line} />
    <path d="M-104 566H-20v136h-84z" fill={p.b} /><path d="M-104 542h70l22 24h-92z" fill={p.pop} /><path d={boxes([[-88, 592, 22, 26], [-52, 592, 20, 26]])} fill={p.win} />
    <path d="M446 566l8-186h22l8 186z" fill={p.a} /><path d="M449 500l1.500-34h29l1.500 34zM452 432l1.300-30h23.400l1.300 30z" fill={p.pop} /><path d="M452 380h26v-22h-26z" fill={p.win} /><path d="M448 358h34l-17-18zM446 378h38v5h-38z" fill={p.pop} />
    <Palm x={40} y={206} foot={-30} p={p} s={1.05} /><Palm x={328} y={226} foot={392} p={p} s={1.16} /><Palm x={404} y={318} foot={414} p={p} s={0.8} />
  </>
);

// The dhaba's own string of coloured lights hangs across the road.
const STRING = range(24).map((n) => { const t = n / 23; return [round(-92 + n * 25.6), round(182 + 40 * Math.sin(Math.PI * ((t * 2) % 1.0001))), 5]; });
const Highway = ({ p }) => (
  <>
    <path d="M-104 612q80-54 180-22t170-26 150 6 108-12v144h-608z" fill={p.far} />
    <path d="M-104 640q150-26 300-6t308-10v78h-608z" fill={p.leaf2} /><path d="M-104 654q170-14 330 0t278-6v54h-608z" fill={p.leaf} />
    <path d="M414 702V174M-58 702V174M390 196h48M-82 196h48M394 214h40M-78 214h40" stroke={p.bark} strokeWidth="6" strokeLinecap="round" />
    <path d="M-104 206Q170 276 414 194T504 200M-104 222Q170 292 414 212T504 218" stroke={p.line} strokeWidth="1.300" fill="none" opacity=".75" />
    <path d={`M${STRING.map(([x, y]) => `${x} ${y - 5}`).join("L")}`} stroke={p.line} strokeWidth="1.600" fill="none" />
    {range(4).map((k) => <path key={k} d={ovals(STRING.filter((_, n) => n % 4 === k))} fill={[p.win, p.pop, p.trim, p.pop2][k]} />)}
    <path d="M330 700V340h7v360zM372 700V340h7v360z" fill={p.metal} /><path d="M304 270h100v76H304z" fill={p.pop2} /><path d="M308 274h92v68h-92z" fill="none" stroke={p.trim} strokeWidth="2.600" /><path d="M334 332v-28q0-10 10-10h20M355 284l11 10-11 10M380 332v-20" stroke={p.trim} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {/* A goods truck, painted the way drivers paint them */}
    <path d="M296 562h106v94H296z" fill={p.pop} /><path d="M296 556h112v9H296z" fill={p.trim} /><path d="M302 572h94v60h-94z" fill={p.pop2} /><path d="M302 580h94M302 624h94" stroke={p.win} strokeWidth="3" /><path d="M349 584l6 12h13l-10 9 4 13-13-8-13 8 4-13-10-9h13z" fill={p.win} />
    <path d="M404 580h32c12 0 18 14 20 34l4 14v28h-56z" fill={p.pop} /><path d="M412 590h20c7 0 11 10 13 24h-33z" fill={p.trim} /><path d="M400 572h40l-4-12h-30z" fill={p.win} /><path d="M296 656h166v10H296zM452 634h9v10h-9z" fill={p.trim} />
    <path d={ovals([[322, 670, 15], [356, 670, 15], [436, 670, 15]])} fill={p.line} /><path d={ovals([[322, 670, 6], [356, 670, 6], [436, 670, 6]])} fill={p.metal} />
    <path d="M-104 684h608v20h-608z" fill={p.road[0]} /><path d="M-90 693h590" stroke={p.trim} strokeWidth="3.500" strokeDasharray="34 26" />
    <path d="M362 702v-26c0-22 26-22 26 0v26z" fill="#fff" opacity=".92" /><path d="M362 682v-6c0-22 26-22 26 0v6z" fill={p.win} />
  </>
);

const Platform = ({ p }) => (
  <>
    <path d="M-104 446h608v212h-608z" fill={p.pop} /><path d="M-104 436h608v12h-608z" fill={p.metal} /><path d="M-104 540h608v12h-608zM-104 646h608v6h-608z" fill={p.trim} />
    <path d={boxes(range(11).map((i) => [-88 + i * 44, 480, 32, 44]))} fill={p.win} /><path d="M396 470h52v182h-52z" fill={p.line} opacity=".5" /><path d="M402 476h40v170h-40z" fill={p.pop2} /><path d="M410 486h24v38h-24zM462 480h32v44h-32z" fill={p.win} /><path d="M-104 658h608v26h-608z" fill={p.line} />
    <path d={ovals([[312, 664, 13], [350, 664, 13], [464, 664, 13], [-60, 664, 13]])} fill={p.metal} />
    <path d="M-104 682h608v22h-608z" fill={p.road[0]} /><path d="M-104 682h608v5h-608z" fill={p.win} />
    {/* The roof with its saw-tooth edge */}
    <path d="M-104 172h608v26h-608z" fill={p.a} /><path d="M-104 162h608v12h-608z" fill={p.trim} /><path d={range(38).map((i) => `M${-104 + i * 16} 197h16l-3 20-5 6-5-6z`).join("")} fill={p.b} />
    <path d="M318 220h16v482h-16zM470 220h16v482h-16zM-60 220h16v482h-16z" fill={p.c} /><path d={[326, 478, -52].map((x) => `M${x - 8} 292q-6-46-46-70M${x + 8} 292q6-46 46-70M${x - 12} 294h24M${x - 12} 690h24`).join("")} stroke={p.c} strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M372 200v22" stroke={p.line} strokeWidth="4" /><circle cx="372" cy="250" r="29" fill={p.line} /><circle cx="372" cy="250" r="24" fill="#fbf1da" opacity={p === LIGHT.closed ? 0.25 : 1} /><path d="M372 250v-16M372 250l11 7M372 230v2M372 268v2M352 250h2M390 250h2" stroke="#221a20" strokeWidth="3" strokeLinecap="round" />
    {/* The yellow board every station has, left blank */}
    <path d="M396 372h66v44h-66z" fill={p.win} /><path d="M401 377h56v34h-56z" fill="none" stroke={p.line} strokeWidth="2" /><path d="M412 388h34M418 399h22" stroke={p.line} strokeWidth="4" strokeLinecap="round" /><path d="M404 222v150M454 222v150" stroke={p.line} strokeWidth="2.400" />
  </>
);
const PLACES = { lane: Lane, avenue: Avenue, sea: Sea, highway: Highway, platform: Platform };

// One picture of a street in one light. `id` has to be this picture's own: several stalls share a page.
export default function Backdrop({ street, light, id }) {
  const p = LIGHT[light], Place = PLACES[street] ?? Lane;
  return (
    <>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.road[0]} /><stop offset=".22" stopColor={p.road[1]} /><stop offset="1" stopColor={p.road[1]} /></linearGradient></defs>
      <g id={`${id}s`}><Place p={p} /></g>
      {/* More of the same street, for wide pictures */}
      {[-608, 608, -1216, 1216].map((x) => <use key={x} className="wing" href={`#${id}s`} x={x} />)}
      <rect x="-1800" y="700" width="4000" height="900" fill={`url(#${id}g)`} />
    </>
  );
}
