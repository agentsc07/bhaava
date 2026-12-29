// Pieces for shops that do not sell food, and for large sellers. Same places and rooms as the first ones, so everything mixes.
// In MAKING, `move` names what the hands do while the stall thinks (scene.css), and `busy` is drawn in front only then.
import { range } from "./draw";

const Board = () => <path className="wood" d="M20 432h258v6H20z" />;
const Bloom = ({ x, y, r = 7, fill, heart = "#17151c" }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={fill} /><path d={`M${-r * 0.55} ${r * 0.1}a${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.8} ${r * 0.45}`} stroke={heart} strokeWidth={r * 0.2} strokeLinecap="round" opacity=".32" fill="none" /><circle cx={-r * 0.32} cy={-r * 0.42} r={r * 0.24} fill="#fff" opacity=".5" /></g>;
const Leaves = ({ d }) => <path d={d} fill="#3f7f42" />;
const ROSE = "#d13a52", GOLD = "#f2a62c", JASMINE = "#fbf3dc", PINK = "#ee8fa6";
const Flowers = ({ at, colours, r }) => at.map(([x, y], i) => <Bloom key={i} x={x} y={y} r={r} fill={colours[i % colours.length]} heart="#5a1f1a" />);
// Folded cloth, seen from the front: a rounded fold on the left, the edges on the right.
const Fold = ({ x, y, w, h = 9, fill }) => <g><path d={`M${x + 4} ${y}h${w - 4}v${h}h-${w - 4}c-5 0-5-${h} 0-${h}z`} fill={fill} /><path d={`M${x + 5} ${y + h * 0.5}h${w - 5}`} stroke="#17151c" strokeWidth="1" opacity=".28" /><path d={`M${x + 5} ${y + 1.5}h${w * 0.5}`} stroke="#fff" strokeWidth="1.400" opacity=".4" /></g>;
const CLOTHS = ["#d9574a", "#f2c23a", "#2f7f78", "#8f4a7c", "#f3e3c4", "#3d6db0", "#e0813a"];
const Phone = ({ x, y, w = 14, h = 25, body = "#23212b", screen = "#7fc4d0" }) => <g transform={`translate(${x} ${y})`}><rect width={w} height={h} rx="2.600" fill={body} /><rect x="1.600" y="2.400" width={w - 3.2} height={h - 4.8} rx="1.200" fill={screen} /><path d={`M3 ${h * 0.5}l${w * 0.45}-${h * 0.36}`} stroke="#fff" strokeWidth="1.600" opacity=".55" strokeLinecap="round" /></g>;
const Cover = ({ x, y, fill, dot = "#fff1d8" }) => <g><path d={`M${x + 7} ${y - 4}v5`} stroke="#d9c79c" /><rect x={x} y={y} width="14" height="23" rx="3" fill={fill} /><circle cx={x + 4.5} cy={y + 5} r="2" fill="#17151c" opacity=".55" /><path d={`M${x + 3} ${y + 16}h8`} stroke={dot} strokeWidth="2.400" strokeLinecap="round" /></g>;
const Carton = ({ x, y = 432, w, h, tone = "#c99355" }) => <g><rect x={x} y={y - h} width={w} height={h} rx="1.200" fill={tone} /><path d={`M${x + w * 0.76} ${y - h}h${w * 0.24}v${h}h-${w * 0.24}z`} fill="#17151c" opacity=".14" /><path d={`M${x + w * 0.4} ${y - h}h${w * 0.18}v${h * 0.42}h-${w * 0.18}z`} fill="#f0d3a0" /><path d={`M${x + 3} ${y - 4}h${w * 0.3}`} stroke="#6d4420" strokeWidth="1.600" /></g>;
const Bottle = ({ x, y = 432, h, w = 12, fill, cap = "#f7ecd2" }) => <g><path d={`M${x} ${y}v-${h - 9}c0-3 2-4 4-4.500h${w - 8}c2 .5 4 1.500 4 4.500v${h - 9}z`} fill={fill} /><rect x={x + w / 2 - 2.5} y={y - h} width="5" height="6" rx="1" fill={cap} /><rect x={x + 1.5} y={y - h * 0.5} width={w - 3} height={h * 0.26} fill="#fff6e0" /><path d={`M${x + 2.5} ${y - h + 11}v${h * 0.2}`} stroke="#fff" strokeWidth="1.500" opacity=".55" strokeLinecap="round" /></g>;
const Shirt = ({ x, fill, dark }) => <g transform={`translate(${x} 438)`} className="hung"><path d="M0 0v5M-9 10l9-5 9 5" stroke="#d9c79c" strokeWidth="1.500" fill="none" /><path d="M-6 8l-10 5 3 11 5-2v22H8V22l5 2 3-11-10-5c-2 4-10 4-12 0z" fill={fill} /><path d="M8 44V22l5 2 3-11-10-5-1.500 2.500C8 18 6 32 3 44z" fill={dark} /><path d="M0 12v31" stroke="#fff" strokeWidth="1" strokeDasharray="1.500 5" /></g>;
const Spine = ({ x, w, h, fill }) => <g><rect x={x} y={432 - h} width={w} height={h} rx="1" fill={fill} /><path d={`M${x + 1} ${432 - h + 6}h${w - 2}M${x + 1} ${432 - h + 9}h${w - 2}`} stroke="#fff1d8" strokeWidth="1.200" opacity=".8" /></g>;
const Smart = ({ x, y = 432, w, h }) => <g><rect x={x} y={y - h} width={w} height={h} rx="1.500" fill="var(--cloth-pale)" /><rect x={x} y={y - h} width={w} height={h * 0.42} rx="1.500" fill="var(--cloth)" /><path d={`M${x + w - 5} ${y - h}h5v${h}h-5z`} fill="#17151c" opacity=".12" /></g>;

const strings = [[4, 14], [24, 24], [44, 17], [64, 27], [84, 16], [104, 22], [124, 13], [176, 13], [196, 22], [216, 16], [236, 27], [256, 17], [276, 24], [294, 14]];
export const roof = {
  flower_strings: (
    <>
      <path className="cloth" d="M14 326H282L300 362H-4z" /><path d={range(7).map((i) => `M${47.5 + i * 33.5} 326L${34 + i * 38} 362`).join("")} stroke="#17151c" strokeWidth="1.200" opacity=".14" />
      {strings.map(([x, n], i) => range(Math.round(n / 5)).map((k) => <circle key={`${x}${k}`} cx={x} cy={372 + k * 6} r="4" fill={i % 2 ? JASMINE : k % 2 ? "#ef8a2c" : GOLD} />))}
      {range(38).map((i) => <circle key={i} cx={-3 + i * 8.2} cy={364 + (i % 2) * 2} r="5" fill={i % 6 === 0 ? ROSE : i % 2 ? GOLD : "#ef8a2c"} />)}
      {strings.map(([x, n]) => <circle key={x} cx={x} cy={372 + Math.round(n / 5) * 6} r="4.600" fill={ROSE} />)}
    </>
  ),
  fascia: (
    <>
      <path d="M0 326h296v34H0z" className="cloth" /><path d="M0 326h296v5H0z" fill="#17151c" opacity=".18" /><path className="trim" d="M0 349h296v5H0z" /><path d="M-4 360h304v8H-4z" fill="#2a2228" />
      {[46, 98, 202, 254].map((x) => <g key={x}><path d={`M${x - 9} 368h18l-3 5h-12z`} fill="#3f363c" /><path d={`M${x - 6} 373h12v2h-12z`} fill="#fff0c4" /><path d={`M${x - 6} 375h12l12 26h-36z`} fill="#ffdf9e" opacity=".1" /></g>)}
    </>
  ),
};

export const shelf = {
  blooms: (
    <>
      {[[30, ROSE, 0], [62, GOLD, 1], [94, JASMINE, 0], [180, PINK, 1], [212, ROSE, 0], [244, GOLD, 1]].map(([x, fill, tall]) => (
        <g key={x}><Leaves d={`M${x + 11} 416c-14-3-13-14-11-17 7 2 11 9 11 17zM${x + 11} 416c14-3 13-14 11-17-7 2-11 9-11 17z`} />
          <Flowers at={[[x + 3, 403 - tall * 3], [x + 19, 403 - tall * 3], [x + 11, 397 - tall * 4], [x + 11, 406 - tall * 3]]} colours={[fill]} r={5.6} />
          <path d={`M${x + 3} 412h16l-2.500 20h-11z`} fill="#cfe2df" opacity=".75" /><path d={`M${x + 4} 419h14l-1.600 13h-10.800z`} fill="#8fb8b8" opacity=".7" /></g>
      ))}
      <Board />
      {[[32, 7], [46, 5], [182, 4], [252, 6], [266, 4]].map(([x, n], i) => <g key={x} className="hung">{range(n).map((k) => <circle key={k} cx={x} cy={443 + k * 7.4} r="4.400" fill={i % 2 ? JASMINE : k % 2 ? "#ef8a2c" : GOLD} />)}<circle cx={x} cy={443 + n * 7.4} r="5" fill={ROSE} /></g>)}
    </>
  ),
  clothes_rail: (
    <>
      {[28, 78, 174, 226].map((x, i) => range(i % 2 ? 3 : 4).map((k) => <Fold key={`${x}${k}`} x={x} y={423 - k * 9} w={i === 3 ? 44 : 42} h={9} fill={CLOTHS[(i * 2 + k) % 7]} />))}
      <Board /><Shirt x={42} fill="#f3e3c4" dark="#d3bd94" /><Shirt x={190} fill="#5d9ab0" dark="#3f7488" /><Shirt x={250} fill="#e0813a" dark="#b45f22" />
    </>
  ),
  books: (
    <>
      {[[28, 8, 30, "#b8473c"], [36, 7, 27, "#3d6db0"], [43, 9, 32, "#e0a13a"], [52, 7, 28, "#4c8f56"], [59, 8, 30, "#8f4a7c"], [178, 8, 29, "#3d6db0"], [186, 9, 32, "#b8473c"], [195, 7, 27, "#f3e3c4"], [202, 8, 30, "#2f7f78"]].map(([x, w, h, fill]) => <Spine key={x} x={x} w={w} h={h} fill={fill} />)}
      <path d="M82 412h20l-2 20H84z" fill="#c2453b" /><path d="M86 412l-3-17M90 412v-20M94 412l2-18M98 412l5-15" stroke="#ffd061" strokeWidth="3" strokeLinecap="round" /><path d="M90 393v-2M83 396l-.4-2" stroke="#17151c" strokeWidth="2.500" strokeLinecap="round" />
      {["#d9574a", "#3d6db0", "#f2c23a", "#4c8f56"].map((fill, i) => <g key={fill}><rect x={220 + (i % 2) * 2} y={425 - i * 7} width="46" height="7" rx="1" fill={fill} /><path d={`M${264 + (i % 2) * 2} ${426.5 - i * 7}v4`} stroke="#fff6e0" strokeWidth="2.500" /></g>)}
      <Board />
      <g className="hung"><circle cx="42" cy="460" r="13" fill="#4f9ba0" /><path d="M42 438v9M29 460h26M42 447c-9 8-9 18 0 26 9-8 9-18 0-26" stroke="#f3e3c4" strokeWidth="1.500" fill="none" /></g>
      <g className="hung"><path d="M182 438l12 9 12-9" stroke="#d9c79c" fill="none" /><rect x="176" y="446" width="36" height="25" rx="2" fill="#f7ecd2" /><path d="M182 465l8-10 6 6 4-4 6 8z" fill="#5d9a48" /><circle cx="203" cy="453" r="3" fill="#ef8a2c" /></g>
    </>
  ),
  phones: (
    <>
      <path d="M26 402h92v30H26zM174 402h98v30h-98z" fill="#cfe2df" opacity=".16" />
      {[30, 48, 66, 84, 102].map((x, i) => <Phone key={x} x={x} y={405} screen={["#7fc4d0", "#f2b65a", "#d98aa6", "#8fc47a", "#7fa4e0"][i]} />)}
      {[178, 196, 214].map((x, i) => <Phone key={x} x={x} y={405} screen={["#f2b65a", "#7fa4e0", "#8fc47a"][i]} />)}
      <path d="M238 420c0-14 24-14 24 0" stroke="#e4e9ea" strokeWidth="3.500" fill="none" /><rect x="234" y="417" width="8" height="13" rx="3" fill="#d9574a" /><rect x="258" y="417" width="8" height="13" rx="3" fill="#d9574a" />
      <Board />
      {[[28, "#d9574a"], [46, "#4f9ba0"], [176, "#e0a13a"], [194, "#8f4a7c"], [256, "#4c8f56"]].map(([x, fill]) => <Cover key={x} x={x} y={443} fill={fill} />)}
    </>
  ),
  mirror: (
    <>
      <Bottle x={28} h={30} fill="#c2453b" /><Bottle x={43} h={25} fill="#4f9ba0" /><Bottle x={58} h={33} fill="#e0a13a" /><Bottle x={92} h={24} fill="#8f4a7c" /><Bottle x={107} h={30} fill="#f3e3c4" cap="#3a3036" />
      <Board />
      {/* A round-cornered mirror: it holds the dusk and the lamp */}
      <rect x="180" y="384" width="86" height="98" rx="12" fill="#e0b25c" /><rect x="185" y="389" width="76" height="88" rx="8" fill="#8fb4bb" /><path d="M185 440c20-9 50-8 76-20v49c0 4-3 8-8 8h-60c-5 0-8-4-8-8z" fill="#6d949d" /><path d="M196 424l26-30M202 436l38-44" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".5" />
      {[[180, 384], [223, 380], [266, 384], [176, 433], [270, 433]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.500" fill="#fff0c4" />)}
      <path d="M32 438v14M32 452c-5 0-5 17 0 17s5-17 0-17zM50 438v10M45 448h10v24h-10zM45 453h5M45 457h5M45 461h5M45 465h5" stroke="#d9c79c" strokeWidth="2" fill="none" className="hung" />
    </>
  ),
  parcels: (
    <>
      <Carton x={26} w={34} h={26} /><Carton x={30} y={406} w={24} h={12} tone="#b98046" /><Carton x={63} w={26} h={20} tone="#b98046" /><Carton x={92} w={28} h={30} />
      <Carton x={176} w={26} h={30} tone="#b98046" /><Carton x={205} w={36} h={22} /><Carton x={209} y={410} w={26} h={14} tone="#dba765" /><Carton x={245} w={27} h={28} />
      <Board />
      <g className="hung"><path d="M36 438v5" stroke="#d9c79c" strokeWidth="1.500" /><rect x="25" y="443" width="26" height="33" rx="2" fill="#5b3428" /><rect x="28" y="448" width="20" height="25" fill="#f7ecd2" /><path d="M31 454h13M31 459h13M31 464h8" stroke="#8c7a63" strokeWidth="1.500" /><path d="M33 441h10v5H33z" fill="#b9c0c3" /></g>
      <g className="hung"><circle cx="193" cy="455" r="12" fill="#e0b25c" /><circle cx="193" cy="455" r="9.500" fill="#fff8ea" /><path d="M193 455v-6M193 455l5 2" stroke="#2d2b33" strokeWidth="2" strokeLinecap="round" /></g>
    </>
  ),
  plain_boxes: (
    <>
      {[[28, 26, 30], [58, 26, 24], [88, 30, 30], [176, 28, 30], [208, 28, 24], [240, 30, 30]].map(([x, w, h]) => <Smart key={x} x={x} w={w} h={h} />)}
      <Board /><path className="wood" d="M174 470h104v5H174z" />{[[180, 24, 22], [208, 24, 26], [238, 32, 20]].map(([x, w, h]) => <Smart key={x} x={x} y={470} w={w} h={h} />)}
    </>
  ),
};

const Panel = () => <><path className="panel" d="M20 588h258v104H20z" /><path className="counter" d="M104 588h4v104h-4zM190 588h4v104h-4z" /></>;
const Bucket = ({ x, colours, body, dark }) => (
  <g transform={`translate(${x} 706)`}>
    <Leaves d="M-34-52c-8-12-2-22 4-26 3 9 6 16 14 22zM34-52c8-12 2-22-4-26-3 9-6 16-14 22zM-14-60c-4-14 6-26 14-30 8 6 18 18 14 30z" />
    <Flowers at={[[-22, -66], [-8, -74], [8, -74], [22, -66], [0, -62], [-28, -54], [-14, -55], [14, -55], [28, -54], [0, -50], [-20, -45], [20, -45]]} colours={colours} r={8.6} />
    <path d="M-30-44h60l-7 41c-.5 2-2 3-4 3h-38c-2 0-3.500-1-4-3z" fill={body} /><path d="M12-44h18l-7 41c-.5 2-2 3-4 3H9c4-14 5-29 3-44z" fill={dark} /><rect x="-33" y="-47" width="66" height="7" rx="3.500" fill={body} /><path d="M-29-44h50" stroke="#fff" strokeWidth="1.600" opacity=".5" strokeLinecap="round" /><path d="M-26-26h52" stroke="#fff" strokeWidth="2" opacity=".25" />
  </g>
);
// The scooter stands on 0,0 and faces right. Its rider sits on it, and what the shop hands over rides behind them (scene.css).
const Tyre = ({ x }) => <g transform={`translate(${x} -14)`}><circle r="14" fill="#17151c" /><g className="wheel"><circle r="7.500" fill="#aab3b7" /><path d="M-7 0H7M0-7V7" stroke="#5f676c" strokeWidth="2" /></g></g>;
export const Scooter = () => (
  <g className="scooter"><g transform="translate(150 714) scale(1.16)">
    <ellipse cx="0" cy="0" rx="76" ry="5" fill="#17151c" opacity=".45" />
    <path d="M-82-42h40v5h-40zM-76-37h5v12h-5z" fill="#3a3036" />
    <path d="M-12-52c8-6 24-4 26 6l3 28h-9l-7-22h-14z" fill="#2c3346" /><path d="M6-20h15v5H5z" fill="#17151c" />
    <Tyre x={-40} /><Tyre x={46} />
    <path d="M-66-24c0-14 9-20 22-20H-6c5 0 6 6 8 22h20c5 0 9-3 11-8l8-32 9 3-9 34c-2 8-8 13-18 13H-20c0-12-9-18-19-18s-18 6-20 14c-5 0-7-3-7-8z" className="cloth" />
    <path d="M42-30c9 1 16 6 18 14l-7 2c-2-5-6-8-13-9z" className="cloth" /><path d="M-60-27c2-7 8-11 17-11h26" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" opacity=".35" fill="none" /><path d="M-48-49h42c4 0 5 5 1 6h-43c-4 0-4-6 0-6z" fill="#2a2228" />
    <path d="M36-62c-2-6-7-8-13-7" stroke="#2a2228" strokeWidth="4.500" strokeLinecap="round" fill="none" /><circle cx="42" cy="-55" r="5" fill="#fff0c4" />
    <path d="M-26-47c-3-18 0-36 10-42 9-2 16 4 17 14l1 28z" className="riding" /><path d="M-10-80c8 8 18 12 33 12" stroke="#17151c" strokeWidth="9" strokeLinecap="round" fill="none" opacity=".25" /><path d="M-9-82c8 8 18 12 32 12" className="riding-arm" strokeWidth="8.500" strokeLinecap="round" fill="none" /><circle cx="24" cy="-69" r="4.500" fill="#8a5a42" />
    <path d="M-12-96c0 8 4 11 9 11s10-4 10-12z" fill="#8a5a42" /><path d="M-19-98c-1-12 6-19 15-19s15 6 15 16l-1 3H-4c-2 4-4 6-8 6-4 0-6-2-7-6z" fill="#f3e3c4" /><path d="M-3-98h15c1-6-1-10-4-13H-1z" fill="#5d7f8c" /><path d="M-15-104c1-4 3-7 6-8" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" fill="none" />
  </g></g>
);
export const front = {
  buckets: (
    <><Panel /><Bucket x={60} colours={[ROSE, "#b8263f", PINK]} body="#a9b6bb" dark="#7f8d93" /><Bucket x={149} colours={[JASMINE, "#fff8ea", PINK]} body="#c9693d" dark="#a04e2c" /><Bucket x={238} colours={[GOLD, "#ef8a2c", "#f7c84a"]} body="#a9b6bb" dark="#7f8d93" /></>
  ),
  cloth_stacks: (
    <>
      <path className="panel" d="M18 584h262v112H18z" />
      {[24, 110, 196].map((x, i) => <g key={x}><path d={`M${x} 591h78v98h-78z`} fill="#2d1a1c" />{range(7 - i % 2).map((k) => <Fold key={k} x={x + 5 + (k % 3)} y={676 - k * 12.6} w={66 - (k % 2) * 3} h={12} fill={CLOTHS[(i * 3 + k) % 7]} />)}<path d={`M${x} 591h78v5h-78z`} fill="#17151c" opacity=".3" /></g>)}
    </>
  ),
  drawers: (
    <>
      <path className="panel" d="M20 586h258v106H20z" />
      {range(12).map((i) => { const x = 26 + (i % 4) * 62.5, y = 591 + Math.floor(i / 4) * 33.5; return <g key={i}><rect x={x} y={y} width="58" height="29" rx="2" className="counter" /><rect x={x + 2.5} y={y + 2.5} width="53" height="24" rx="1.500" className="panel" /><rect x={x + 17} y={y + 6} width="24" height="8" rx="1" fill="#fff3da" /><path d={`M${x + 20} ${y + 10}h${10 + (i * 5) % 9}`} stroke="#6d4a2c" strokeWidth="1.600" /><circle cx={x + 29} cy={y + 20.5} r="3" fill="#e2a53c" /></g>; })}
    </>
  ),
  phone_case: (
    <>
      <path d="M20 586h258v106H20z" fill="#9aa5aa" /><path d="M25 591h248v96H25z" fill="#28323a" /><path className="caselight" d="M25 591h248v96H25z" fill="#bfe6ea" />
      {range(8).map((i) => <Phone key={i} x={33 + i * 30} y={602} w={18} h={32} screen={["#7fc4d0", "#f2b65a", "#d98aa6", "#8fc47a"][i % 4]} body={i % 3 ? "#23212b" : "#e4e9ea"} />)}
      {range(3).map((i) => <g key={i}><path d={`M${40 + i * 84} 680c-6-22 36-22 30 0`} stroke="#e4e9ea" strokeWidth="4" fill="none" /><rect x={34 + i * 84} y="668" width="10" height="15" rx="4" fill="#d9574a" /><rect x={66 + i * 84} y="668" width="10" height="15" rx="4" fill="#d9574a" /><Phone x={84 + i * 84} y={654} w={16} h={29} screen="#7fa4e0" /></g>)}
      <path d="M25 636h248v4H25z" fill="#9aa5aa" /><path d="M52 591h20l-38 96H25v-28zM150 591h10l-38 96h-10z" fill="#fff" opacity=".12" />
    </>
  ),
  chair: (
    <>
      <path className="panel" d="M24 592h76v94H24zM111 592h76v94h-76zM198 592h76v94h-76z" />
      <g><rect x="232" y="594" width="20" height="90" rx="4" fill="#fff6e8" /><path d="M232 612l20-14v13l-20 14zM232 648l20-14v13l-20 14zM232 684l20-14v8l-12 6z" fill="#c2453b" /><path d="M232 630l20-14v7l-20 14zM232 666l20-14v7l-20 14z" fill="#3d6db0" /><rect x="229" y="588" width="26" height="9" rx="3" fill="#b9c0c3" /><rect x="229" y="681" width="26" height="9" rx="3" fill="#b9c0c3" /></g>
      <ellipse cx="124" cy="706" rx="42" ry="5" fill="#17151c" opacity=".45" /><path d="M96 700h56c3 0 4 6 0 6H96c-4 0-3-6 0-6z" fill="#8b959a" /><path d="M117 672h14v29h-14z" fill="#c9d0d2" /><path d="M150 674l22 20h14" stroke="#c9d0d2" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M78 584c-2-9 14-12 18-3l14 66-15 5z" fill="#8f2f33" /><path d="M84 582c2-5 9-5 11 0l13 62-6 3z" fill="#c2453b" /><path d="M72 578c0-9 20-10 21 0 0 7-20 9-21 0z" fill="#c2453b" /><path d="M92 648h68c8 0 9 16 0 17H98c-7 0-10-14-6-17z" fill="#c2453b" /><path d="M96 659h70c-1 4-3 6-6 6H98c-2 0-4-3-5-6z" fill="#8f2f33" />
      <path d="M108 628h42v20" stroke="#c9d0d2" strokeWidth="4.500" fill="none" /><rect x="104" y="622" width="50" height="8" rx="4" fill="#3a3036" />
    </>
  ),
  // No counter to stand at: a rolled-down door, boxes ready to go, and room for the scooter to stop.
  scooter: (
    <>
      <path d="M20 584h258v118H20z" fill="#59646c" /><path d={range(9).map((i) => `M20 ${594 + i * 12}h258`).join("")} stroke="#3f4950" strokeWidth="2" /><path className="panel" d="M10 574h278v12H10zM10 574h10v128H10zM278 574h10v128h-10z" />
      <Carton x={204} y={702} w={48} h={36} /><Carton x={212} y={666} w={36} h={26} tone="#dba765" /><Carton x={254} y={702} w={22} h={24} tone="#b98046" />
      <path d="M-30 704h360v10H-30z" fill="#e2a53c" /><path d={range(18).map((i) => `M${-30 + i * 20} 714l8-10h9l-8 10z`).join("")} fill="#23212b" />
    </>
  ),
  brand_front: (
    <><path className="counter" d="M10 574h278v128H10z" /><path className="panel" d="M14 579h270v112H14z" /><path d="M14 579h270v6H14z" fill="#17151c" opacity=".14" /><path className="cloth" d="M14 680h270v11H14z" /><path d="M20 587h3v90h-3z" fill="#fff" opacity=".22" /></>
  ),
};

const Snips = () => <g className="signature"><path d="M160 508l22-9M160 511l22 6" stroke="#dfe5e6" strokeWidth="3.200" strokeLinecap="round" /><circle cx="154" cy="504" r="4.500" stroke="#c2453b" strokeWidth="2.600" fill="none" /><circle cx="154" cy="516" r="4.500" stroke="#c2453b" strokeWidth="2.600" fill="none" /></g>;
export const making = {
  garland: { move: "pull",
    tool: <g className="signature">{range(7).map((i) => <circle key={i} cx={164 + i * 1.6 - (i * i) * 0.35} cy={514 + i * 6} r="4.200" fill={i % 3 === 2 ? "#7fae3a" : i % 2 ? GOLD : JASMINE} />)}<path d="M158 509l12-9" stroke="#e4e9ea" strokeWidth="1.800" strokeLinecap="round" /></g>,
    set: <><Flowers at={[[134, 540], [146, 537], [158, 539], [170, 541], [128, 546], [140, 545], [152, 545], [164, 546], [177, 547]]} colours={[GOLD, JASMINE, ROSE, "#ef8a2c"]} r={6.6} /><path d="M120 546h65l-6 12h-53z" fill="#b98046" /><path d="M120 546h65l-1.500 3h-62z" fill="#e6b56f" /><path d="M126 553h53" stroke="#8c5626" strokeWidth="1.600" strokeDasharray="5 3" /></> },
  cloth_cutting: { move: "snip", tool: <Snips />,
    set: <><path d="M116 546h62c8 0 10 12 2 12h-64z" fill="#e0587c" /><path d="M126 540c14-4 34 3 54 0l4 7-2 11h-62z" fill="#f08aa4" /><path d="M150 541l5 17" stroke="#fff6e0" strokeWidth="1.600" strokeDasharray="4 3" /><circle cx="118" cy="550" r="8" fill="#b8325a" /><circle cx="118" cy="550" r="3" fill="#f6d3d8" /><path d="M166 557h22" stroke="#f2c23a" strokeWidth="3" /><path d="M170 556v2M174 556v2M178 556v2M182 556v2" stroke="#17151c" /></> },
  writing: { move: "write", tool: <g className="signature"><path d="M168 498l-11 28" stroke="#3d6db0" strokeWidth="4" strokeLinecap="round" /><path d="M157 526l-1.500 4" stroke="#17151c" strokeWidth="2" strokeLinecap="round" /></g>,
    set: <><path d="M118 552l10-21h52l8 21z" fill="#8a3f2c" /><path d="M123 549l8.500-18c8-3 17-2 22 1 6-3 16-4 24-1l6 18c-9-3-22-3-30 0-9-3-21-3-30.500 0z" fill="#fff8ea" /><path d="M153.500 532v17" stroke="#cbb084" strokeWidth="1.500" /><path d="M133 537h15M131 541h17M130 545h12M159 537h15M159 541h10" stroke="#8aa6c4" strokeWidth="1.500" strokeLinecap="round" /><path d="M118 552h70v6h-70z" fill="#5b2a1c" /></> },
  phone_fix: { move: "twist", tool: <g className="signature"><path d="M168 499l-5 11" stroke="#e2a53c" strokeWidth="6.500" strokeLinecap="round" /><path d="M162 512l-7 17" stroke="#dfe5e6" strokeWidth="2.200" strokeLinecap="round" /></g>,
    set: <><path d="M116 552h72v6h-72z" fill="#2f7f78" /><path d="M126 551l7-24h30l6 24z" fill="#23212b" /><path d="M131 548l5-18h23l4.500 18z" fill="#3f8f5a" /><path d="M137 543l2-9h7l-.5 9zM150 534h6l1 5h-7z" fill="#17302a" /><path d="M150 543h9M151 546h9" stroke="#e2c46a" strokeWidth="1.400" /><circle cx="177" cy="548" r="2" fill="#dfe5e6" /><circle cx="183" cy="549.500" r="1.600" fill="#dfe5e6" /><circle cx="121" cy="549" r="1.800" fill="#dfe5e6" /></> },
  haircut: { move: "snip", tool: <Snips />,
    set: <><path d="M126 528h24l-2 30h-20z" fill="#cfe2df" opacity=".6" /><path d="M127 537h22l-1.600 20h-18.800z" fill="#4f9ba0" /><path d="M133 534v-15M137 534v-18M142 534v-13" stroke="#2a2228" strokeWidth="3" strokeLinecap="round" /><path d="M124 526h28v3.500h-28z" fill="#e4e9ea" /><path d="M160 534h16c2 7 5 14 4 24h-24c-1-10 2-17 4-24z" fill="#f2c23a" /><path d="M163 526h9v8h-9zM159 522h14v4h-14z" fill="#3a3036" /><path d="M160 543h17v7h-17z" fill="#fff6e0" /></> },
  packing: { move: "press", tool: <g className="signature"><circle cx="168" cy="505" r="8" fill="#d9b37a" /><circle cx="168" cy="505" r="3.500" fill="#5b3428" /><path d="M160 512h16l3 5h-19z" fill="#c2453b" /></g>,
    set: <><path d="M122 531h60v27h-60z" fill="#c99355" /><path d="M170 531h12v27h-12z" fill="#a56f39" /><path d="M122 531l-6-9h30l6 9zM182 531l6-9h-30l-6 9z" fill="#dba765" /><path d="M147 531h10v14h-10z" fill="#f0d3a0" /><path d="M127 551h14M127 547h9" stroke="#6d4420" strokeWidth="1.800" /></> },
  till: { move: "tap", tool: <g className="signature" />,
    set: <><path d="M140 548h26l4 10h-34z" fill="#8b959a" /><path d="M149 540h8v10h-8z" fill="#5f676c" /><path d="M124 517h56l3 26h-62z" fill="#23212b" /><path d="M127.500 520h49l2.200 20h-53.400z" fill="#dff0ee" /><path d="M131 524h17v13h-18z" fill="var(--cloth)" /><path d="M152 525h20M152 530h21M152 535h12" stroke="#8aa0a6" strokeWidth="2" strokeLinecap="round" /></> },
};
export const serving = {
  posies: { draw: (i) => <><Leaves d="M9 552c-10-3-10-12-8-15 5 2 8 8 8 15zM9 552c10-3 10-12 8-15-5 2-8 8-8 15z" /><Flowers at={[[4, 540], [14, 540], [9, 535], [9, 543]]} colours={[[ROSE, GOLD, JASMINE, PINK][i]]} r={5} /><path d="M3 547h12l-4 16H7z" fill="#f6e8cd" /><path d="M5 554h8" stroke={ROSE} strokeWidth="2" /></> },
  folded_cloths: { draw: (i) => <>{range(3).map((k) => <Fold key={k} x={-1} y={555 - k * 8} w={20} h={8} fill={CLOTHS[(i * 2 + k) % 7]} />)}</> },
  pens: { draw: <><path d="M5 545l-2-16M9 545v-19M13 545l3-15" strokeWidth="3.200" strokeLinecap="round" stroke="#ffd061" /><path d="M9 545v-19" stroke="#3d6db0" strokeWidth="3.200" strokeLinecap="round" /><path d="M1 543h16l-1.500 20h-13z" fill="#c2453b" /><path d="M12 543h5l-1.500 20H11z" fill="#8f2f2a" /></> },
  phone_covers: { draw: (i) => <><rect x="2" y="535" width="15" height="28" rx="3.500" fill={["#d9574a", "#4f9ba0", "#e0a13a", "#8f4a7c"][i]} /><circle cx="7" cy="541" r="2.400" fill="#17151c" opacity=".6" /><path d="M5 555h9" stroke="#fff1d8" strokeWidth="2.600" strokeLinecap="round" /></> },
  salon_bottles: { draw: (i) => <Bottle x={2} y={563} w={14} h={[32, 26, 30, 25][i]} fill={["#c2453b", "#4f9ba0", "#e0a13a", "#8f4a7c"][i]} /> },
  small_boxes: { draw: <Smart x={0} y={563} w={18} h={20} /> },
};

export const vessel = {
  bouquet: { ink: "#8c2440", room: [231, 519, 56, 32], draw: (
    <>
      <Leaves d="M190 492c-12-10-11-24-5-31 10 5 15 14 18 28zM272 492c12-10 11-24 5-31-10 5-15 14-18 28zM222 470c-6-14 2-28 9-33 7 5 15 19 9 33z" />
      <Flowers at={[[204, 462], [222, 452], [241, 452], [258, 462], [231, 466], [194, 477], [213, 478], [249, 478], [268, 477], [231, 482]]} colours={[ROSE, JASMINE, PINK, GOLD]} r={11} />
      <path d="M185 484c14 7 78 7 92 0l-24 76c-1 2-3 3-5 3h-34c-2 0-4-1-5-3z" fill="#fbe6d2" /><path d="M262 488l15-4-24 76c-1 2-3 3-5 3h-8c10-24 18-50 22-75z" fill="#e2bfa0" /><path d="M206 545h50l-2.500 8h-45z" fill={ROSE} /><path d="M231 549c-5-9-17-8-16-2 1 5 10 5 16 2zM231 549c5-9 17-8 16-2-1 5-10 5-16 2z" fill="#ee6d84" />
    </>
  ) },
  carry_bag: { ink: "var(--on-cloth,#ffe9bd)", room: [228, 526, 72, 54], draw: (
    <>
      <path d="M210 484c-2-36 40-36 38 0" stroke="#f3e3c4" strokeWidth="4" fill="none" /><path d="M206 482l8-13 10 11 8-13 12 15z" fill="#f08aa4" />
      <path className="cloth" d="M187 481h87l-2 77c0 3-2 5-5 5h-73c-3 0-5-2-5-5z" /><path d="M264 481h10l-2 77c0 3-2 5-5 5h-8c5-26 7-54 5-82z" fill="#17151c" opacity=".22" /><path d="M191 488h69M192 556h66" stroke="var(--cloth-pale)" strokeWidth="1.600" /><circle cx="210" cy="485" r="2.500" fill="#17151c" opacity=".5" /><circle cx="248" cy="485" r="2.500" fill="#17151c" opacity=".5" />
    </>
  ) },
  book_bundle: { ink: "#4a2a17", room: [234, 517, 60, 42], draw: (
    <>
      <path d="M262 470l9-26 6 2-8 26z" fill="#ffd061" /><path d="M271 444l4-7 2 9z" fill="#2a2228" /><rect x="198" y="466" width="78" height="96" rx="3" fill="#e0a13a" /><path d="M200 470h73" stroke="#fff6e0" strokeWidth="3" />
      <rect x="190" y="473" width="82" height="90" rx="3" fill="#2f6f9a" /><path d="M190 476c0-2 1-3 3-3h7v90h-7c-2 0-3-1-3-3z" fill="#1d4d70" /><rect x="203" y="493" width="62" height="48" rx="2" fill="#fff6e0" /><rect x="205.500" y="495.500" width="57" height="43" rx="1" fill="none" stroke="#c2453b" strokeWidth="1.200" /><path d="M206 482h30M206 551h56" stroke="#8fc0dc" strokeWidth="2" strokeLinecap="round" />
    </>
  ) },
  phone_box: { ink: "#23303a", room: [231, 542, 64, 32], draw: (
    <>
      <rect x="194" y="466" width="74" height="97" rx="3" fill="#f7f3ea" /><path d="M257 466h8c2 0 3 1 3 3v91c0 2-1 3-3 3h-8z" fill="#d6cdbb" /><rect x="213" y="473" width="33" height="50" rx="5" fill="#23212b" /><rect x="216" y="477" width="27" height="42" rx="2.500" fill="#4f9ba0" /><path d="M216 506c9-9 18-4 27-13v23c0 2-1 3-2.500 3h-22c-1.500 0-2.500-1-2.500-3z" fill="#f2b65a" /><path d="M220 494l12-14" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".55" />
    </>
  ) },
  towel: { ink: "#2f5f58", room: [231, 541, 76, 30], draw: (
    <>
      <path d="M190 500c-4-14 6-20 14-20h54c9 0 19 6 14 20z" fill="#e8786f" /><circle cx="204" cy="490" r="11" fill="#c14b45" /><path d="M204 484c5 0 6 7 1 8s-7-4-3-7" stroke="#fbd0c4" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M192 500h82c4 0 4 21 0 21h-82c-9 0-9-21 0-21z" fill="#a8d5c6" /><path d="M192 510h84" stroke="#6fae9c" strokeWidth="1.600" /><path d="M190 521h86c4 0 4 42 0 42h-86c-10 0-10-42 0-42z" fill="#fdf3e4" /><path d="M262 521h14c4 0 4 42 0 42h-14c4-14 4-28 0-42z" fill="#e2d2b6" /><path d="M190 526h72" stroke="#e2d2b6" strokeWidth="1.500" strokeDasharray="4 3" />
    </>
  ) },
  parcel: { ink: "#4a2a17", room: [229, 529, 62, 40], draw: (
    <>
      <path d="M192 484l8-10h64l12 10z" fill="#e6b87c" /><path d="M224 474h14l2 10h-18z" fill="#f5dcae" /><path d="M186 484h90v75c0 3-2 4-4 4h-82c-2 0-4-1-4-4z" fill="#c99355" /><path d="M264 484h12v75c0 3-2 4-4 4h-8z" fill="#a56f39" /><path d="M222 484h18v14l-4.500-3-4.500 3-4.500-3-4.500 3z" fill="#f5dcae" /><rect x="194" y="505" width="68" height="47" rx="2" fill="#fff6e6" /><path d="M243 557h4M249 557h9" stroke="#6d4420" strokeWidth="2" />
    </>
  ) },
  brand_bag: { ink: "#23303a", logo: [229, 526, 60, 52], draw: (
    <>
      <path d="M211 484c-2-34 38-34 36 0" stroke="var(--cloth)" strokeWidth="4" fill="none" /><path d="M187 481h87l-2 79c0 2-1 3-3 3h-77c-2 0-3-1-3-3z" fill="#fbf6ec" /><path d="M264 481h10l-2 79c0 2-1 3-3 3h-10c5-26 7-54 5-82z" fill="#d9cfbd" /><path d="M187.400 494h77c0-4 0-9-.4-13h-77z" className="cloth" />
    </>
  ) },
};
