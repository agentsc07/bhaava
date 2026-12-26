// What is handed over. The cup carries its own line; everything else carries the shop's name, inside `room` ([middle x, middle y, width, height]) and in `ink`.
import { range } from "./draw";

const Fruit = ({ x, y, r = 14, fill, dark, light }) => <g><circle cx={x} cy={y} r={r} fill={fill} /><path d={`M${x + r * 0.35} ${y - r * 0.93}a${r} ${r} 0 0 1 0 ${r * 1.86}c${r * 0.55}-${r * 0.5} ${r * 0.55}-${r * 1.3} 0-${r * 1.86}z`} fill={dark} /><path d={`M${x - r * 0.6} ${y - r * 0.2}c1-4 3-6 6-7`} stroke={light} strokeWidth="2.800" strokeLinecap="round" fill="none" /></g>;

export const VESSELS = {
  cup: { hot: true, ink: "#fff1d8", draw: (
    <>
      <path className="cup-body" d="M184 470h94c2 22-3 40-7 56-3 13-5 21-6 30-1 5-4 7-9 7h-50c-5 0-8-2-9-7-1-9-3-17-6-30-4-16-9-34-7-56z" />
      <ellipse className="cup-rim" cx="231" cy="470" rx="47" ry="7.500" /><ellipse className="tea" cx="231" cy="471" rx="41" ry="5" />
      <path className="cup-band" d="M184.500 487h93" />
    </>
  ) },
  steel_pot: { hot: true, ink: "#2f2a2c", room: [231, 524, 70, 62], draw: (
    <>
      <path d="M186 470h90l-9 87c-.6 4-3 6-8 6h-56c-5 0-7.400-2-8-6z" fill="url(#steel)" /><path d="M187.500 484h87" stroke="#8b959a" strokeWidth="1.600" />
      <ellipse cx="231" cy="470" rx="48" ry="7.500" fill="#f2f5f4" /><ellipse cx="231" cy="471" rx="42" ry="5" fill="#8f5a34" />
    </>
  ) },
  bag: { ink: "#4a2a17", room: [229, 526, 78, 64], draw: (
    <>
      <path d="M200 480c-10-14-7-27 0-34 6 8 8 21 6 34zM214 480c-6-18-1-33 8-39 5 12 3 27-2 39z" fill="#4f9448" /><path d="M208 480c-1-14 3-24 9-29 3 10 1 21-4 29z" fill="#76b565" /><path d="M240 482l12-40c2-5 12-3 11 3l-9 38z" fill="#d9934a" /><path d="M248 456l10 3M245 466l10 3" stroke="#f0bf7d" strokeWidth="2.500" />
      <path d="M187 476l7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 6 5-3 82c0 3-2 5-5 5h-74c-3 0-5-2-5-5z" fill="#d8ae74" /><path d="M264 474l3-3 6 5-3 82c0 3-2 5-5 5h-9c6-26 9-58 8-89z" fill="#b98c52" /><path d="M188 488h84" stroke="#b98c52" strokeWidth="1.500" strokeDasharray="4 3" />
    </>
  ) },
  sweet_box: { ink: "#6a1f45", room: [230, 529, 80, 60], draw: (
    <>
      <path d="M188 492h86v66c0 3-2 5-5 5h-76c-3 0-5-2-5-5z" fill="#fbe3c0" /><path d="M262 492h12v66c0 3-2 5-5 5h-7z" fill="#e3bd8c" /><rect x="183" y="478" width="96" height="16" rx="3" fill="#d6547a" /><path d="M183 489h96v5h-96z" fill="#a83660" />
      <path d="M231 477c-5-13-22-14-22-5 0 6 12 7 22 5zM231 477c5-13 22-14 22-5 0 6-12 7-22 5z" fill="#ffd98a" /><circle cx="231" cy="475" r="4" fill="#e5a634" />
    </>
  ) },
  jug: { ink: "#5a2410", room: [224, 526, 74, 42], draw: (
    <>
      <path d="M261 487c23-5 24 13 21 28-2 13-8 20-19 23" stroke="#dfe9e6" strokeWidth="7" strokeLinecap="round" fill="none" opacity=".75" />
      <path d="M181 463l10 6h69l4 15c2 8 3 20 3 34 0 18-2 30-5 40-1 4-3 5-7 5h-62c-4 0-6-1-7-5-3-10-5-22-5-40 0-14 1-26 3-34l2-10z" fill="#e8f0ec" opacity=".55" />
      <path d="M185 485h78c2 10 2.500 22 2.500 33 0 17-2 29-4.500 38-1 4-3 5-6 5h-62c-3 0-5-1-6-5-2.500-9-4.500-21-4.500-38 0-11 .5-23 2.500-33z" fill="#ee8a2a" /><path d="M254 485h9c2 10 2.500 22 2.500 33 0 17-2 29-4.500 38-1 4-3 5-6 5h-6c6-22 8-50 5-76z" fill="#c4641a" />
      <ellipse cx="224" cy="485" rx="39" ry="5.500" fill="#ffb95c" /><path d="M202 479l10-3 3 8-10 3zM226 480l9-4 4 8-9 3z" fill="#fff" opacity=".6" />
      <circle cx="250" cy="470" r="12" fill="#e88a1f" /><circle cx="250" cy="470" r="9.800" fill="#fff0c4" /><circle cx="250" cy="470" r="8.300" fill="#f9ac3f" /><path d="M250 462v16M243 466l14 8M243 474l14-8" stroke="#fff0c4" strokeWidth="1.500" />
      <path d="M182 499c26 4 58 4 84 0 1 15 .5 34-3 52-24 4-54 4-78 0-3.500-18-4-37-3-52z" fill="#fff3da" /><path d="M182.200 503c26 4 57.600 4 83.600 0M185 547c24 4 54 4 78 0" stroke="#d9762a" strokeWidth="1.500" fill="none" />
      <path d="M186 470l4 .5h69.500" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".8" />
    </>
  ) },
  bread_bag: { ink: "#5a2f17", room: [228, 525, 74, 60], draw: (
    <>
      <g transform="rotate(14 256 480)"><rect x="246" y="438" width="20" height="60" rx="10" fill="#cf873a" /><path d="M260 440c4 2 6 5 6 9v40h-7c2-16 3-33 1-49z" fill="#a9662a" /><path d="M250 452l11-5M250 464l11-5" stroke="#ffe0a8" strokeWidth="3" strokeLinecap="round" /></g>
      <path d="M192 490v-26c-13-20 58-20 45 0v26z" fill="#a9662a" /><path d="M196 490v-26c-9-14 46-14 37 0v26z" fill="#f7dfae" /><path d="M206 462v.1M216 458v.1M224 465v.1M212 470v.1" stroke="#dcb878" strokeWidth="3" strokeLinecap="round" />
      <path d={`M187 480${"l3.600-4 3.600 4".repeat(12)}l-2.400 79c0 3-2 4-5 4h-72c-3 0-5-1-5-4z`} fill="#f6e8cd" /><path d="M264 480l2.200-4 3.600 4 3.600-4-.2 4-2.200 79c0 3-2 4-5 4h-9c6-26 9-55 7-83z" fill="#dcc49b" />
      <path d="M187.500 488.500h85.500M189 557h81.500" stroke="#b9703a" strokeWidth="2" /><path d="M187.600 492h85.300" stroke="#b9703a" strokeWidth=".8" />
    </>
  ) },
  fruit_basket: { ink: "#4a2a17", room: [231, 529, 68, 48], draw: (
    <>
      <path d="M192 498c-2-68 80-68 78 0" stroke="#8c5626" strokeWidth="7" fill="none" /><path d="M192 498c-2-68 80-68 78 0" stroke="#e0ac66" strokeWidth="4" strokeDasharray="5 3" fill="none" />
      <path d="M246 492c12-2 22-13 23-27l4-1c5 16-5 32-23 36z" fill="#ffdb57" /><path d="M240 490c12-2 21-11 24-25l4 0c3 16-7 29-24 33z" fill="#eebf2c" />
      <Fruit x={231} y={475} r={15} fill="#8fb83a" dark="#6d9428" light="#dcec9c" /><Fruit x={207} y={483} fill="#c4362c" dark="#96231d" light="#f5a08a" /><Fruit x={249} y={486} r={13} fill="#f0922e" dark="#cc6f18" light="#ffd08a" /><path d="M207 470c0-4 1-6 3-8" stroke="#5d3a26" strokeWidth="2" strokeLinecap="round" fill="none" /><path d="M209 466c3-5 8-6 12-4-3 4-8 6-12 4z" fill="#4f9448" />
      {[[223, 486], [231, 488], [227, 493]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="5.500" fill="#6a2d63" /><circle cx={x - 1.500} cy={y - 1.500} r="1.500" fill="#c08ab8" /></g>)}
      <path d="M185 496h92l-8 62c-.5 4-3 5-6 5h-64c-3 0-5.500-1-6-5z" fill="#b9793a" />
      {range(8).map((i) => <path key={i} d={`M${186.5 + i} ${505.5 + i * 7.4}H${275.5 - i}`} stroke="#e0ac66" strokeWidth="5.500" strokeDasharray="9 7" strokeDashoffset={i % 2 ? 8 : 0} />)}
      <rect x="181" y="491" width="100" height="9" rx="4.500" fill="#e6b56f" /><path d={range(11).map((i) => `M${187 + i * 8.4} 498l5-5`).join("")} stroke="#a56a30" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M191 503h80l-3 52c0 1.500-1 2-2 2h-70c-1 0-2-.5-2-2z" fill="#fff3da" /><path d="M194 506h74l-2.700 48h-68.600z" fill="none" stroke="#b9703a" strokeWidth="1.200" />
    </>
  ) },
};
