// What changes between the four stalls: shelf, counter front, the tool in the keeper's hand, the object on the counter,
// the small servings that land when it is cheerful, and the thing your name is written on. Colours are in scene.css.

const range = (n) => Array.from({ length: n }, (_, i) => i);
const Shelf = () => <path className="wood" d="M20 432h258v6H20z" />;
const Panels = () => <path className="panel" d="M24 592h76v94H24zM111 592h76v94h-76zM198 592h76v94h-76z" />;

const tea = {
  shelf: (
    <>
      <Shelf />
      {[34, 62, 90, 176, 204, 232].map((x, i) => (
        <g key={x}><rect className="jar" x={x} y={403} width="22" height="29" rx="4" /><rect className={`fill f${i % 3}`} x={x + 2} y={412 + (i % 2) * 4} width="18" height={18 - (i % 2) * 4} rx="2" /><rect className="lid" x={x + 1} y="398" width="20" height="6" rx="2" /></g>
      ))}
    </>
  ),
  front: <Panels />,
  tool: (
    <g className="kettle signature">
      <path d="M136 558c-4-26 6-38 21-38s25 12 21 38z" /><path d="M174 545c8-2 9-14 15-20l5 4c-6 8-7 20-19 24z" />
      <path className="kettle-lid" d="M146 522c2-7 20-7 22 0zM154 516a3 3 0 0 1 6 0z" /><path className="handle" d="M141 526c-2-28 34-28 32 0" />
    </g>
  ),
  serving: { at: [28, 124, 148, 52], draw: <><path className="glass-body" d="M0 536h18l-2.500 27h-13z" /><path className="tea" d="M.8 543h16.400l-1.900 19H2.700z" /></> },
  vessel: (
    <>
      <path className="cup-body" d="M184 470h94c2 22-3 40-7 56-3 13-5 21-6 30-1 5-4 7-9 7h-50c-5 0-8-2-9-7-1-9-3-17-6-30-4-16-9-34-7-56z" />
      <ellipse className="cup-rim" cx="231" cy="470" rx="47" ry="7.500" /><ellipse className="tea" cx="231" cy="471" rx="41" ry="5" />
      <path className="cup-band" d="M184.500 487h93" />
    </>
  ),
};

const Tin = ({ x, w, h }) => <g><rect x={x} y={432 - h} width={w} height={h} rx="2.500" fill="#a9b0b4" /><path d={`M${x + w * .68} ${432 - h}h${w * .2}v${h}h-${w * .2}z`} fill="#7f888d" /><path d={`M${x + 3} ${434.500 - h}v${h - 5}`} stroke="#e4e9ea" strokeWidth="2" /><path d={`M${x} ${432 - h + 6}h${w}`} stroke="#6d767b" strokeWidth="1.200" /></g>;
const restaurant = {
  shelf: (
    <>
      {[34, 50, 178, 194].map((x, i) => <g key={x} className="hung"><path d={`M${x} 438v${20 + (i % 2) * 5}`} stroke="#b9c0c3" strokeWidth="2.200" /><path d={i % 2 ? `M${x - 6} 463h12c0 8-2 11-6 11s-6-3-6-11z` : `M${x - 5} 458h10l1 13h-12z`} fill="#b9c0c3" /></g>)}
      <Tin x={30} w={26} h={20} /><Tin x={32} w={22} h={34} /><Tin x={60} w={26} h={27} />
      <circle cx="107" cy="415" r="17" fill="#8a9499" /><circle cx="107" cy="415" r="13" fill="#b9c0c3" /><path d="M99 408c3-3 6-4 9-4" stroke="#edf1f1" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M176 418h30c0 9-4 14-10 14h-10c-6 0-10-5-10-14z" fill="#c07a45" /><path d="M173 416h36v4h-36z" fill="#e0a06a" />
      <Tin x={216} w={24} h={30} /><Tin x={244} w={24} h={22} />
      <Shelf />
    </>
  ),
  front: (
    <>
      <path className="panel" d="M20 588h258v104H20z" />
      {range(12).map((i) => <path key={i} d={`M${20 + i * 21.500} 610.750l10.750-10.750 10.750 10.750-10.750 10.750z`} fill={i % 2 ? "#f0c479" : "#4d93a3"} />)}
      <path d="M20 597h258M20 625h258" stroke="#f0c479" strokeWidth="2" opacity=".6" /><path className="counter" d="M104 634h4v58h-4zM190 634h4v58h-4z" />
    </>
  ),
  tool: <g className="signature"><path d="M160 506l-7 34" stroke="#cfd6d8" strokeWidth="3.500" strokeLinecap="round" /></g>,
  set: (
    <>
      <path d="M126 531h56c1 15-6 27-17 27h-22c-11 0-18-12-17-27z" fill="#c07a45" /><path d="M172 531h10c1 15-6 27-17 27h-8c10-4 15-14 15-27z" fill="#96582d" />
      <rect x="122" y="527" width="64" height="6" rx="3" fill="#e0a06a" /><path d="M118 534h7v5h-7zM183 534h7v5h-7z" fill="#5d3a26" /><path d="M133 537c0 7 2 12 6 16" stroke="#f0bf8d" strokeWidth="2.500" strokeLinecap="round" fill="none" />
    </>
  ),
  serving: { at: [26, 46, 66, 86], draw: <><path d="M0 538h17l-2 25H2z" fill="#b9c0c3" /><path d="M11 538h4l-2 25h-3z" fill="#838d92" /><path d="M-1 536h19v3H-1z" fill="#e4e9ea" /></> },
  vessel: (
    <>
      <path d="M186 470h90l-9 87c-.6 4-3 6-8 6h-56c-5 0-7.400-2-8-6z" fill="url(#steel)" /><path d="M187.500 484h87" stroke="#8b959a" strokeWidth="1.600" />
      <ellipse cx="231" cy="470" rx="48" ry="7.500" fill="#f2f5f4" /><ellipse cx="231" cy="471" rx="42" ry="5" fill="#8f5a34" />
    </>
  ),
};

const Packet = ({ x, y = 432, w = 21, h = 30, fill, spot }) => <g transform={`translate(${x} ${y - h})`}><path d={`M0 0l${w / 6} 2 ${w / 6}-2 ${w / 6} 2 ${w / 6}-2 ${w / 6} 2 ${w / 6}-2v${h}H0z`} fill={fill} /><ellipse cx={w / 2} cy={h * .56} rx={w * .3} ry={h * .2} fill={spot} /><path d={`M0 5h${w}`} stroke="#fff" opacity=".35" /></g>;
const Sachets = ({ x, fill, spot, n = 4 }) => <g className="hung"><path d={`M${x + 6} 438v4`} stroke="#d9c79c" />{range(n).map((i) => <g key={i}><rect x={x} y={442 + i * 12} width="12" height="11" rx="1" fill={fill} /><circle cx={x + 6} cy={447.500 + i * 12} r="2.600" fill={spot} /></g>)}</g>;
const Sack = ({ x, grain, light }) => (
  <g transform={`translate(${x} 706)`}><path d="M-36-60h72c5 18 6 42 2 60h-76c-4-18-3-42 2-60z" fill="#c9a873" /><path d="M16-60h20c5 18 6 42 2 60H14c6-20 7-42 2-60z" fill="#a98652" /><path d="M-31-62c4-15 20-20 31-20s27 5 31 20z" fill={grain} /><path d="M-22-68c5-6 12-9 20-9" stroke={light} strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M-38-66c0-3 2-4 5-4 10 5 56 5 66 0 3 0 5 1 5 4s-2 6-5 6c-12 5-54 5-66 0-3 0-5-3-5-6z" fill="#e0c594" /></g>
);
const grocery = {
  shelf: (
    <>
      <Sachets x={29} fill="#d9574a" spot="#ffe08a" /><Sachets x={44} fill="#4f9ba0" spot="#fff1d8" n={3} /><Sachets x={172} fill="#e0a13a" spot="#b8473c" n={2} />
      <Packet x={28} fill="#d9574a" spot="#ffe08a" /><Packet x={51} fill="#4c8f56" spot="#fff1d8" h={26} /><Packet x={74} fill="#e0a13a" spot="#8f3440" h={33} /><Packet x={98} fill="#4a7fa8" spot="#ffe08a" h={27} />
      <rect className="jar" x="174" y="404" width="22" height="28" rx="4" /><rect x="176" y="412" width="18" height="18" rx="2" fill="#c9702a" /><rect className="lid" x="175" y="399" width="20" height="6" rx="2" />
      <Packet x={201} fill="#8f4a7c" spot="#ffe08a" h={32} /><Packet x={224} fill="#d9574a" spot="#fff1d8" h={26} /><Packet x={247} fill="#4c8f56" spot="#ffe08a" h={30} />
      <Shelf />
    </>
  ),
  front: (
    <>
      <path className="panel" d="M20 588h258v30H20zM20 624h258v30H20zM20 660h258v30H20z" />
      <Sack x={60} grain="#f7ecd2" light="#fff" /><Sack x={149} grain="#d98a2f" light="#f5bd62" /><Sack x={238} grain="#a8362c" light="#d9654f" />
    </>
  ),
  tool: <g className="signature"><path d="M157 508h13v3h-13z" fill="#d9dee0" /><path d="M167 502h18c3 0 3 13-2 15h-10c-5-2-7-8-6-15z" fill="#aab3b7" /><path d="M169 503c4-5 11-5 15 0z" fill="#d98a2f" /></g>,
  set: (
    <>
      <path d="M137 552h36l4 6h-44z" fill="#8a3f2c" /><path d="M153 528h4v25h-4z" fill="#d3a044" /><path d="M126 531c18-7 40-7 58 0" stroke="#e5b659" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M126 531l-5 13h14l-7-13M184 531l-5 13h14l-7-13" stroke="#8d6a2c" strokeWidth="1.200" fill="none" /><path d="M118 544h20c-1 5-5 7-10 7s-9-2-10-7zM175 544h20c-1 5-5 7-10 7s-9-2-10-7z" fill="#e5b659" />
      <path d="M121 544c2-6 12-6 14 0z" fill="#f7ecd2" /><path d="M180 544v-8h10v8z" fill="#5f676c" />
    </>
  ),
  serving: { at: [26, 46, 66, 86], draw: <><path d="M0 540l3 2 3-2 3 2 3-2 3 2 3-2-1 23H1z" fill="#ffd061" /><ellipse cx="9" cy="553" rx="5" ry="5" fill="#c2453b" /></> },
  vessel: (
    <>
      <path d="M200 480c-10-14-7-27 0-34 6 8 8 21 6 34zM214 480c-6-18-1-33 8-39 5 12 3 27-2 39z" fill="#4f9448" /><path d="M208 480c-1-14 3-24 9-29 3 10 1 21-4 29z" fill="#76b565" /><path d="M240 482l12-40c2-5 12-3 11 3l-9 38z" fill="#d9934a" /><path d="M248 456l10 3M245 466l10 3" stroke="#f0bf7d" strokeWidth="2.500" />
      <path d="M187 476l7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 7.300 5 7.300-5 6 5-3 82c0 3-2 5-5 5h-74c-3 0-5-2-5-5z" fill="#d8ae74" /><path d="M264 474l3-3 6 5-3 82c0 3-2 5-5 5h-9c6-26 9-58 8-89z" fill="#b98c52" /><path d="M188 488h84" stroke="#b98c52" strokeWidth="1.500" strokeDasharray="4 3" />
    </>
  ),
};

const Tray = ({ x, y, kind }) => (
  <g transform={`translate(${x} ${y})`}>
    {kind === 0 && [[-24, 0], [-12, 0], [0, 0], [12, 0], [24, 0], [-18, -9], [-6, -9], [6, -9], [18, -9]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b - 6} r="6.500" fill="#e9962e" /><circle cx={a - 2} cy={b - 8} r="2" fill="#ffd07a" /></g>)}
    {kind === 1 && range(4).map((i) => <g key={i}><path d={`M${-29 + i * 15}-12h13v12h-13z`} fill={i % 2 ? "#f5e8cb" : "#9fc47a"} /><path d={`M${-29 + i * 15}-12h13v3h-13z`} fill="#fff" opacity=".8" /></g>)}
    {kind === 2 && [-22, -7, 8, 23].map((a) => <g key={a}><circle cx={a} cy="-7" r="7" fill="#8a3a18" /><path d={`M${a - 4}-9c1-2 2-3 4-3`} stroke="#d98352" strokeWidth="2" strokeLinecap="round" fill="none" /></g>)}
    {kind === 3 && [-21, 0, 21].map((a) => <g key={a} fill="none" stroke="#f08a24" strokeWidth="3"><circle cx={a} cy="-7" r="7.500" /><circle cx={a} cy="-7" r="3" /></g>)}
    <path d="M-36 0h72l-3 5h-66z" fill="#d3a044" />
  </g>
);
const Box = ({ x, y, w, fill, bow }) => <g><rect x={x} y={y - 12} width={w} height="12" rx="1.500" fill={fill} /><path d={`M${x} ${y - 12}h${w}v3.500h-${w}z`} fill="#fff" opacity=".22" /><path d={`M${x + w / 2 - 2} ${y - 12}h4v12h-4z`} fill={bow} /></g>;
const Brass = ({ x, s = 1 }) => <g transform={`translate(${x} 432) scale(${s})`}><path d="M-6-28H6l-2 5c10 3 12 18 4 23H-8c-8-5-6-20 4-23z" fill="#d3a044" /><path d="M4-23c10 3 12 18 4 23H2c5-8 6-16 2-23z" fill="#a47526" /><path d="M-8-29H8v3H-8z" fill="#f0cc74" /><path d="M-8-16c-1 4 0 8 2 11" stroke="#f8e2a4" strokeWidth="2" strokeLinecap="round" fill="none" /></g>;
const sweets = {
  shelf: (
    <>
      <Box x={28} y={432} w={36} fill="#d6547a" bow="#ffd98a" /><Box x={31} y={420} w={30} fill="#f0c95e" bow="#b8325a" /><Brass x={80} s={1.050} /><Brass x={106} s={.85} />
      <Brass x={187} s={1.050} /><Box x={204} y={432} w={38} fill="#4f9ba0" bow="#ffd98a" /><Box x={207} y={420} w={32} fill="#d6547a" bow="#ffd98a" /><Box x={210} y={408} w={26} fill="#f0c95e" bow="#b8325a" /><Brass x={259} s={.9} />
      <Shelf />
      <g className="hung"><path d="M24 440q21 16 42 0M232 440q21 16 42 0" stroke="#7a4a1c" fill="none" />{[[26, 441], [35, 446], [45, 448], [55, 446], [64, 441], [234, 441], [243, 446], [253, 448], [263, 446], [272, 441]].map(([x, y], i) => <circle key={x} cx={x} cy={y + 2} r="4.200" fill={i % 2 ? "#f2b632" : "#ef8a2c"} />)}</g>
    </>
  ),
  front: (
    <>
      <path d="M20 586h258v106H20z" fill="#d3a044" /><path d="M25 591h248v96H25z" fill="#7a3b2c" /><path className="caselight" d="M25 591h248v96H25z" fill="#ffcf7e" />
      {[[66, 630, 0], [149, 630, 1], [232, 630, 2], [66, 678, 3], [149, 678, 2], [232, 678, 0]].map(([x, y, kind]) => <Tray key={`${x}${y}`} x={x} y={y} kind={kind} />)}
      <path d="M25 637h248v4H25z" fill="#d3a044" /><path d="M52 591h20l-38 96H25v-28zM150 591h10l-38 96h-10z" fill="#fff" opacity=".13" />
    </>
  ),
  tool: <g className="signature"><circle cx="164" cy="501" r="7.500" fill="#e9962e" /><circle cx="161.500" cy="498.500" r="2.200" fill="#ffd07a" /></g>,
  set: (
    <>
      {[[134, 541], [147, 541], [160, 541], [173, 541], [140.500, 531], [153.500, 531], [166.500, 531], [147, 521], [160, 521]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="7.200" fill="#e9962e" /><circle cx={x - 2} cy={y - 2.500} r="2.200" fill="#ffd07a" /></g>)}
      <path d="M122 546h63l-5 7h-53z" fill="#d3a044" /><path d="M122 546h63l-1 2.500h-61z" fill="#f0cc74" /><path d="M143 553h21l3 5h-27z" fill="#a47526" />
    </>
  ),
  serving: { at: [26, 46, 66, 86], draw: <><path d="M0 549h18l-3 10c-1 3-2 4-4 4H7c-2 0-3-1-4-4z" fill="#c9693d" /><circle cx="9" cy="545" r="6.500" fill="#e9962e" /><circle cx="7" cy="543" r="2" fill="#ffd07a" /></> },
  vessel: (
    <>
      <path d="M188 492h86v66c0 3-2 5-5 5h-76c-3 0-5-2-5-5z" fill="#fbe3c0" /><path d="M262 492h12v66c0 3-2 5-5 5h-7z" fill="#e3bd8c" /><rect x="183" y="478" width="96" height="16" rx="3" fill="#d6547a" /><path d="M183 489h96v5h-96z" fill="#a83660" />
      <path d="M231 477c-5-13-22-14-22-5 0 6 12 7 22 5zM231 477c5-13 22-14 22-5 0 6-12 7-22 5z" fill="#ffd98a" /><circle cx="231" cy="475" r="4" fill="#e5a634" />
    </>
  ),
};

export const LOOKS = { tea, restaurant, grocery, sweets };
