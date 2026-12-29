// What a seller's goal puts around the stall. Four layers: far away in the sky, on the ground behind the stall,
// over the stall, and under the price board. Nothing here moves.
import { range } from "./draw";
import NameOn from "./NameOn";

const NEW = { en: "New", hi: "नया", te: "కొత్తది", ta: "புதுசு", kn: "ಹೊಸದು", bn: "নতুন" };
const TODAY = { en: "Today", hi: "आज", te: "ఈరోజు", ta: "இன்று", kn: "ಇವತ್ತು", bn: "আজ" };
const GOLD = "#f2b632", ORANGE = "#ef8a2c";

const Crate = ({ x, y, tone = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0-38h46v38H0z" fill="#40251a" />{[-37, -25, -13].map((at) => <g key={at}><path d={`M-1 ${at}h48v10H-1z`} fill={["#c99355", "#b98046", "#d8a765"][tone]} /><path d={`M-1 ${at}h48v2.400H-1z`} fill="#e9bf86" /></g>)}
    <path d="M-1-38h7v38h-7zM40-38h7v38h-7z" fill="#8f5c2e" /><path d="M2.500-31v.1M2.500-19v.1M2.500-7v.1M43.500-31v.1M43.500-19v.1M43.500-7v.1" stroke="#4a2c18" strokeWidth="2.400" strokeLinecap="round" />
  </g>
);
// Marigolds on a thread from one point to another, hanging down by `drop`.
const Swag = ({ from: [x1, y1], to: [x2, y2], drop, n }) => range(n + 1).map((i) => {
  const t = i / n;
  return <circle key={i} cx={Math.round((x1 + (x2 - x1) * t) * 10) / 10} cy={Math.round((y1 + (y2 - y1) * t + 4 * drop * t * (1 - t)) * 10) / 10} r="4.600" fill={i % 5 === 0 ? "#fbf3dc" : i % 2 ? GOLD : ORANGE} />;
});
const Lantern = ({ x, y, fill, dark }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0-14v10" stroke="#1c1a24" strokeWidth="1.600" /><circle cy="12" r="30" fill="url(#glow)" opacity=".7" />
    <path d="M-8-4H8l7 14-7 14H-8l-7-14z" fill={fill} /><path d="M8-4l7 14-7 14H3l4-14-4-14z" fill={dark} /><path d="M-6-1h8l3 11-3 11h-8l-4-11z" fill="#ffe3a0" opacity=".6" /><path d="M-6 24l-2 14M0 24v17M6 24l2 14" stroke={fill} strokeWidth="2.600" strokeLinecap="round" /></g>
);
const Kite = ({ x, y, turn, fill, other, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}><path d="M0-24l20 24L0 24-20 0z" fill={fill} /><path d="M0-24l20 24H0zM0 24L-20 0H0z" fill={other} /><path d="M0-24v48M-20 0q20-14 40 0" stroke="#17151c" strokeWidth="1.200" fill="none" opacity=".5" /><path d="M0 24l-6 11h12z" fill={fill} /><path d="M0 24c10 40-30 60-10 110" stroke="#fff1d8" strokeWidth="1" fill="none" opacity=".6" /></g>
);
// Sugarcane with its leaves, standing on the ground and leaning on the stall.
const Cane = ({ x, high, lean }) => (
  <g transform={`translate(${x} 706) rotate(${lean})`}>
    <path d={`M0 0V-${high}`} stroke="#7b4a72" strokeWidth="8" strokeLinecap="round" /><path d={`M-2 0V-${high}`} stroke="#a9739c" strokeWidth="2" /><path d={range(Math.floor(high / 24)).map((i) => `M-4-${14 + i * 24}h8`).join("")} stroke="#e8d3a6" strokeWidth="2.400" />
    <g transform={`translate(0 -${high})`} fill="#5d9a48"><path d="M0 6c-6-26-26-34-44-24 18 0 32 8 40 26zM0 6c6-28 24-38 44-30-18 2-31 13-38 32z" /><path d="M0 8c-10-22-10-44 4-58 0 20 4 38-1 58z" fill="#7fb35e" /><path d="M0 8C-2-14-18-34-32-40c8 14 18 30 27 50zM0 8c2-18 14-34 30-42-8 12-18 26-25 44z" fill="#4a7f3a" /></g>
  </g>
);
const PongalPot = ({ x }) => (
  <g transform={`translate(${x} 712)`}>
    <path d="M-34-3h22l3 6h-28zM12-3h22l3 6H9z" fill="#8f4328" /><path d="M-13 0c0-9 5-11 3-18 9 5 8 9 12 12 1-4 0-7 1-10 8 5 9 11 8 16z" fill="#ffb347" /><path d="M-6 0c0-5 3-6 3-10 5 3 6 6 7 10z" fill="#fff0c4" />
    <path d="M-20-66h40c0 7 1 9 6 13 16 12 14 38-6 46h-40c-20-8-22-34-6-46 5-4 6-6 6-13z" fill="url(#clay)" /><path d="M-31-32c18 6 44 6 62 0" stroke="#fff3da" strokeWidth="3" fill="none" /><path d={range(7).map((i) => `M${-27 + i * 9} -24l4.500 7 4.500-7`).join("")} stroke="#fff3da" strokeWidth="2" fill="none" />
    <path d="M-24-68c0-4 3-5 6-5-2-9 9-13 14-8 4-6 15-4 15 3 8-2 13 3 12 9 3 1 3 6-1 6 1 8-1 16-5 17s-4-9-6-12-5 9-8 8-2-7-5-9-6 13-10 12-1-10-5-12c-5 0-7-4-7-9z" fill="#fffaf0" />
    <path d="M-29-60c-12-6-14-18-9-26 6 5 11 14 12 24zM29-60c12-6 14-18 9-26-6 5-11 14-12 24z" fill="#5d9a48" />
  </g>
);
// Drawn flat on the ground: dots, and one line that winds between them.
const Kolam = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) scale(1 .3)`} fill="none" stroke="#fff6e6" strokeLinecap="round">
    {range(8).map((i) => <g key={i} transform={`rotate(${i * 45})`}><path d="M0 0C26-24 26-58 0-76-26-58-26-24 0 0z" strokeWidth="4.500" /><path d="M0-76C16-88 14-104 0-108c-14 4-16 20 0 32z" strokeWidth="4" fill={i % 2 ? "#d13a52" : GOLD} /><path d="M0-48v.1M29-70v.1" strokeWidth="10" stroke={i % 2 ? GOLD : "#ee8fa6"} /></g>)}
    <circle r="112" strokeWidth="4" /><circle r="13" fill="#d13a52" strokeWidth="4" />
  </g>
);

export const DRESSING = {
  new: {
    // A wide ribbon round the counter, tied in front, with a tag
    over: ({ lang }) => (
      <>
        <path d="M8 612h282v26H8z" fill="#d13a52" /><path d="M8 616h282M8 634h282" stroke="#ffd98a" strokeWidth="1.800" /><path d="M8 638h282v4H8z" fill="#17151c" opacity=".25" />
        <path d="M208 628l-32 62 17-5 8 15 22-66zM216 628l32 62-17-5-8 15-22-66z" fill="#a8263f" />
        <path d="M212 625c-14-34-62-38-60-10 2 24 40 26 60 10zM212 625c14-34 62-38 60-10-2 24-40 26-60 10z" fill="#ee5a70" /><path d="M206 621c-12-17-40-21-41-7 1 11 24 14 41 7zM218 621c12-17 40-21 41-7-1 11-24 14-41 7z" fill="#a8263f" /><rect x="201" y="612" width="22" height="26" rx="6" fill="#d13a52" /><path d="M204 616h16" stroke="#ff9aa8" strokeWidth="2" strokeLinecap="round" />
        <g transform="rotate(-6 84 626)"><path d="M36 604h86l14 22-14 22H36c-3 0-4-1-4-4v-36c0-3 1-4 4-4z" fill="#ffd061" /><circle cx="125" cy="626" r="3.500" fill="#7a1f2a" /><g style={{ "--written": "#7a1f2a" }}><NameOn text={NEW[lang]} lang={lang} room={[78, 626, 78, 38]} most={33} /></g></g>
      </>
    ),
  },
  today: {
    // A slate under the price board, with a chalk arrow up to the price
    board: ({ lang }) => (
      <>
        <path d="M276 508v9M364 508v9" stroke="#1c1a24" strokeWidth="2" /><rect x="258" y="516" width="124" height="38" rx="3" fill="#8a5530" /><rect x="262" y="520" width="116" height="30" rx="1" fill="#1d2a28" />
        <path d="M271 547c-2-9 1-15 9-21M270 528l11-3 1 11" stroke="#fff1d8" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" fill="none" /><g style={{ "--written": "#fff1d8" }}><NameOn text={TODAY[lang]} lang={lang} room={[331, 535, 82, 28]} most={23} /></g>
      </>
    ),
  },
  stock: {
    ground: () => (
      <>
        <ellipse cx="340" cy="708" rx="62" ry="6" fill="#17151c" opacity=".45" />
        {[[292, 706, 0], [340, 706, 2], [390, 706, 1], [294, 667, 1], [343, 667, 0], [297, 628, 2], [341, 628, 1], [301, 589, 0], [344, 589, 2], [318, 550, 1]].map(([x, y, tone]) => <Crate key={`${x}${y}`} x={x} y={y} tone={tone} />)}
        {[[-52, 706, 1], [-100, 706, 0], [-50, 667, 2]].map(([x, y, tone]) => <Crate key={`${x}${y}`} x={x} y={y} tone={tone} />)}
      </>
    ),
  },
  slow: {
    // An empty bench, waiting in its own light
    ground: () => (
      <>
        <path d="M378 706V524c0-10-6-14-14-14h-14" stroke="#1c1a24" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M368 706h20v5h-20z" fill="#1c1a24" /><path d="M326 524c2-11 9-15 16-15s14 4 16 15z" fill="#2a2228" /><circle cx="342" cy="526" r="6" fill="#fff0c4" />
        <path d="M330 526h24l44 182H284z" fill="#ffcf7e" opacity=".17" /><circle cx="342" cy="530" r="52" fill="url(#glow)" /><ellipse cx="342" cy="710" rx="62" ry="10" fill="#ffcf7e" opacity=".3" />
        <path d="M302 672h6l-3 38h-7zM366 672h6l4 38h-7z" fill="#5b3428" /><path d="M294 664h86v10h-86z" fill="#a8683c" /><path d="M294 664h86v3h-86z" fill="#d99a62" /><path d="M297 630h80v7h-80zM297 642h80v7h-80z" fill="#a8683c" /><path d="M297 630h80v2h-80zM297 642h80v2h-80z" fill="#d99a62" /><path d="M303 626h5v40h-5zM366 626h5v40h-5z" fill="#5b3428" />
      </>
    ),
  },
  festival: {
    sky: () => <><Kite x={-150} y={250} turn={-18} fill="#d13a52" other={GOLD} s={1.3} /><Kite x={-330} y={150} turn={22} fill="#2f7f78" other="#fbf3dc" /><Kite x={520} y={200} turn={16} fill="#8f4a7c" other={GOLD} s={1.3} /><Kite x={690} y={110} turn={-24} fill={ORANGE} other="#fbf3dc" /></>,
    ground: () => <><Cane x={302} high={176} lean={3} /><Cane x={376} high={150} lean={-3} /><Cane x={-8} high={300} lean={2} /></>,
    over: () => (
      <>
        <Kolam x={150} y={738} /><PongalPot x={338} />
        <Swag from={[10, 259]} to={[79, 259]} drop={5} n={11} /><Swag from={[79, 259]} to={[148, 259]} drop={5} n={11} /><Swag from={[148, 259]} to={[217, 259]} drop={5} n={11} /><Swag from={[217, 259]} to={[286, 259]} drop={5} n={11} />
        <Swag from={[10, 262]} to={[6, 330]} drop={0} n={9} /><Swag from={[286, 262]} to={[290, 330]} drop={0} n={9} />
        {[0, 1, 2, 3].map((i) => <Swag key={i} from={[8 + i * 71, 574]} to={[79 + i * 71, 574]} drop={18} n={12} />)}
        <Lantern x={318} y={292} fill="#d13a52" dark="#a1263b" /><Lantern x={362} y={280} fill="#2f7f78" dark="#205d59" />
      </>
    ),
  },
  back: {
    // The regular's own seat: pulled out, wiped down, the usual already on it
    ground: () => <><circle cx="318" cy="668" r="64" fill="url(#glow)" /><ellipse cx="318" cy="722" rx="52" ry="8" fill="#ffcf7e" opacity=".32" /></>,
  },
};
