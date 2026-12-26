// What is kept behind the counter. The middle stays clear for the lamp and the keeper's head.
import { range } from "./draw";

const Board = () => <path className="wood" d="M20 432h258v6H20z" />;
const Tin = ({ x, w, h }) => <g><rect x={x} y={432 - h} width={w} height={h} rx="2.500" fill="#a9b0b4" /><path d={`M${x + w * .68} ${432 - h}h${w * .2}v${h}h-${w * .2}z`} fill="#7f888d" /><path d={`M${x + 3} ${434.500 - h}v${h - 5}`} stroke="#e4e9ea" strokeWidth="2" /><path d={`M${x} ${432 - h + 6}h${w}`} stroke="#6d767b" strokeWidth="1.200" /></g>;
const Packet = ({ x, y = 432, w = 21, h = 30, fill, spot }) => <g transform={`translate(${x} ${y - h})`}><path d={`M0 0l${w / 6} 2 ${w / 6}-2 ${w / 6} 2 ${w / 6}-2 ${w / 6} 2 ${w / 6}-2v${h}H0z`} fill={fill} /><ellipse cx={w / 2} cy={h * .56} rx={w * .3} ry={h * .2} fill={spot} /><path d={`M0 5h${w}`} stroke="#fff" opacity=".35" /></g>;
const Sachets = ({ x, fill, spot, n = 4 }) => <g className="hung"><path d={`M${x + 6} 438v4`} stroke="#d9c79c" />{range(n).map((i) => <g key={i}><rect x={x} y={442 + i * 12} width="12" height="11" rx="1" fill={fill} /><circle cx={x + 6} cy={447.500 + i * 12} r="2.600" fill={spot} /></g>)}</g>;
const Box = ({ x, y, w, fill, bow }) => <g><rect x={x} y={y - 12} width={w} height="12" rx="1.500" fill={fill} /><path d={`M${x} ${y - 12}h${w}v3.500h-${w}z`} fill="#fff" opacity=".22" /><path d={`M${x + w / 2 - 2} ${y - 12}h4v12h-4z`} fill={bow} /></g>;
const Brass = ({ x, s = 1 }) => <g transform={`translate(${x} 432) scale(${s})`}><path d="M-6-28H6l-2 5c10 3 12 18 4 23H-8c-8-5-6-20 4-23z" fill="#d3a044" /><path d="M4-23c10 3 12 18 4 23H2c5-8 6-16 2-23z" fill="#a47526" /><path d="M-8-29H8v3H-8z" fill="#f0cc74" /><path d="M-8-16c-1 4 0 8 2 11" stroke="#f8e2a4" strokeWidth="2" strokeLinecap="round" fill="none" /></g>;
const Bottle = ({ x, h = 36, juice, cap = "#c2452f" }) => (
  <g transform={`translate(${x} ${432 - h})`}>
    <path d={`M4.500 0h6v8c0 4 4.500 5 4.500 10v${h - 20}c0 1.500-1 2-2 2H2c-1 0-2-.5-2-2V18c0-5 4.500-6 4.500-10z`} fill="#e9d3a6" opacity=".5" />
    <path d={`M1.200 17h12.600v${h - 19.5}c0 1-.6 1.300-1.300 1.300h-10c-.7 0-1.300-.3-1.300-1.300z`} fill={juice} /><path d={`M10.500 17h3.300v${h - 19.5}c0 1-.6 1.300-1.300 1.300h-2z`} fill="#17151c" opacity=".16" />
    <path d={`M3.600 18v${h - 23}`} stroke="#fff" strokeWidth="1.500" strokeLinecap="round" opacity=".6" /><rect x="3.700" y="-2" width="7.600" height="5" rx="1.200" fill={cap} />
  </g>
);
// Sweet limes in a net bag, as juice stalls hang them.
const Net = ({ x }) => (
  <g className="hung"><path d={`M${x} 438v9`} stroke="#d9c79c" strokeWidth="1.500" />
    {[[0, 451], [-5.5, 459], [5.5, 459], [0, 466], [-6, 471], [6, 471], [0, 477]].map(([a, y]) => <g key={`${a}${y}`}><circle cx={x + a} cy={y} r="6" fill="#e9a22c" /><circle cx={x + a - 1.8} cy={y - 2} r="1.700" fill="#ffd98a" /></g>)}
    <path d={`M${x} 445l-11 13 11 13 11-13zM${x - 11} 470l11-12 11 12M${x - 11} 458v14l11 12 11-12v-14M${x - 11} 472l11 0M${x} 471l-7 8M${x} 471l7 8`} stroke="#f7ecd2" strokeWidth=".9" fill="none" opacity=".75" />
  </g>
);
const Loaf = ({ x, w = 38, h = 21 }) => (
  <g transform={`translate(${x} 432)`}>
    <path d={`M0 0v-${h - 8}c-5-12 ${w + 5}-12 ${w} 0V0z`} fill="#c98238" /><path d={`M${w - 8} 0v-${h}c6 1 11 3 8 8V0z`} fill="#8f5220" opacity=".55" />
    <path d={`M0-${h - 8}c-5-12 ${w + 5}-12 ${w} 0-9-3-29-3-${w} 0z`} fill="#e2a355" />
    {range(3).map((i) => <path key={i} d={`M${w * (0.2 + i * 0.24)}-${h - 1}l6 7`} stroke="#fbe3b4" strokeWidth="2" strokeLinecap="round" />)}
  </g>
);
const Cake = ({ x, icing, side }) => (
  <g transform={`translate(${x} 432)`}>
    <path d="M-3-7h6l2 7H-5z" fill="#b9c0c3" /><path d="M-17-9h34v3h-34z" fill="#edf1f1" /><path d="M-14-25h28v16h-28z" fill={side} /><path d="M-14-17h28v2.500h-28z" fill="#fff6e0" />
    <path d="M-14-27c0-2 28-2 28 0v5c0 3-4 3-4 0 0 5-5 5-5 0 0 3-5 3-5 0 0 6-5 6-5 0 0 3-4 3-4 0 0 4-5 4-5 0z" fill={icing} /><circle cx="0" cy="-30" r="2.800" fill="#c4263c" />
  </g>
);
const Bun = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-8 0c-1-12 17-12 16 0z" fill="#d98b3e" /><path d="M-4-5c1-2 3-3 5-3" stroke="#ffdca0" strokeWidth="1.800" strokeLinecap="round" fill="none" /></g>;
const Heap = ({ x, fill, light, leaf }) => (
  <g transform={`translate(${x} 432)`}>
    {[[-8, -22], [0, -23], [8, -22], [-12, -14.500], [-4, -15], [4, -15], [12, -14.500], [-16, -7], [-8, -7], [0, -7], [8, -7], [16, -7]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b} r="5.400" fill={fill} /><circle cx={a - 1.5} cy={b - 1.8} r="1.500" fill={light} />{leaf && <path d={`M${a} ${b - 4}c1-3 3-3.500 5-3-1 2-3 3.500-5 3z`} fill="#4f9448" />}</g>)}
    <path d="M-22-6h44l-2 6h-40z" fill="#b98046" /><path d="M-22-6h44l-.6 2h-42.800z" fill="#dba765" />
  </g>
);
const Bananas = ({ x }) => (
  <g className="hung" transform={`translate(${x} 438)`}><path d="M0 0v7" stroke="#d9c79c" strokeWidth="1.500" />
    {[[-13, "#d9a21f"], [13, "#d9a21f"], [-6, "#f2c838"], [6, "#eebf2c"], [0, "#ffdb57"]].map(([turn, fill], i) => <path key={i} transform={`translate(0 6) rotate(${turn * 2.4})`} d="M-2.500 0h5c5 9 5 19 0 27-1.500 2-5 1-4.500-1 2-8 2-17-.5-26z" fill={fill} />)}
    <path d="M-4 5h8l1 5H-5z" fill="#7a5a1c" />
  </g>
);

export const SHELVES = {
  jars: (
    <>
      <Board />
      {[34, 62, 90, 176, 204, 232].map((x, i) => (
        <g key={x}><rect className="jar" x={x} y={403} width="22" height="29" rx="4" /><rect className={`fill f${i % 3}`} x={x + 2} y={412 + (i % 2) * 4} width="18" height={18 - (i % 2) * 4} rx="2" /><rect className="lid" x={x + 1} y="398" width="20" height="6" rx="2" /></g>
      ))}
    </>
  ),
  steel: (
    <>
      {[34, 50, 178, 194].map((x, i) => <g key={x} className="hung"><path d={`M${x} 438v${20 + (i % 2) * 5}`} stroke="#b9c0c3" strokeWidth="2.200" /><path d={i % 2 ? `M${x - 6} 463h12c0 8-2 11-6 11s-6-3-6-11z` : `M${x - 5} 458h10l1 13h-12z`} fill="#b9c0c3" /></g>)}
      <Tin x={30} w={26} h={20} /><Tin x={32} w={22} h={34} /><Tin x={60} w={26} h={27} />
      <circle cx="107" cy="415" r="17" fill="#8a9499" /><circle cx="107" cy="415" r="13" fill="#b9c0c3" /><path d="M99 408c3-3 6-4 9-4" stroke="#edf1f1" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M176 418h30c0 9-4 14-10 14h-10c-6 0-10-5-10-14z" fill="#c07a45" /><path d="M173 416h36v4h-36z" fill="#e0a06a" />
      <Tin x={216} w={24} h={30} /><Tin x={244} w={24} h={22} />
      <Board />
    </>
  ),
  packets: (
    <>
      <Sachets x={29} fill="#d9574a" spot="#ffe08a" /><Sachets x={44} fill="#4f9ba0" spot="#fff1d8" n={3} /><Sachets x={172} fill="#e0a13a" spot="#b8473c" n={2} />
      <Packet x={28} fill="#d9574a" spot="#ffe08a" /><Packet x={51} fill="#4c8f56" spot="#fff1d8" h={26} /><Packet x={74} fill="#e0a13a" spot="#8f3440" h={33} /><Packet x={98} fill="#4a7fa8" spot="#ffe08a" h={27} />
      <rect className="jar" x="174" y="404" width="22" height="28" rx="4" /><rect x="176" y="412" width="18" height="18" rx="2" fill="#c9702a" /><rect className="lid" x="175" y="399" width="20" height="6" rx="2" />
      <Packet x={201} fill="#8f4a7c" spot="#ffe08a" h={32} /><Packet x={224} fill="#d9574a" spot="#fff1d8" h={26} /><Packet x={247} fill="#4c8f56" spot="#ffe08a" h={30} />
      <Board />
    </>
  ),
  sweet_boxes: (
    <>
      <Box x={28} y={432} w={36} fill="#d6547a" bow="#ffd98a" /><Box x={31} y={420} w={30} fill="#f0c95e" bow="#b8325a" /><Brass x={80} s={1.050} /><Brass x={106} s={.85} />
      <Brass x={187} s={1.050} /><Box x={204} y={432} w={38} fill="#4f9ba0" bow="#ffd98a" /><Box x={207} y={420} w={32} fill="#d6547a" bow="#ffd98a" /><Box x={210} y={408} w={26} fill="#f0c95e" bow="#b8325a" /><Brass x={259} s={.9} />
      <Board />
      <g className="hung"><path d="M24 440q21 16 42 0M232 440q21 16 42 0" stroke="#7a4a1c" fill="none" />{[[26, 441], [35, 446], [45, 448], [55, 446], [64, 441], [234, 441], [243, 446], [253, 448], [263, 446], [272, 441]].map(([x, y], i) => <circle key={x} cx={x} cy={y + 2} r="4.200" fill={i % 2 ? "#f2b632" : "#ef8a2c"} />)}</g>
    </>
  ),
  bottles: (
    <>
      <Net x={42} /><Net x={190} />
      <Bottle x={28} juice="#ef8a2c" /><Bottle x={45} juice="#8fb83a" h={32} cap="#f7ecd2" /><Bottle x={62} juice="#d6547a" /><Bottle x={79} juice="#f2c23a" h={32} cap="#2f7343" /><Bottle x={96} juice="#8a3a24" />
      <Bottle x={176} juice="#f2c23a" h={32} cap="#2f7343" /><Bottle x={193} juice="#d6547a" /><Bottle x={210} juice="#ef8a2c" h={32} cap="#f7ecd2" /><Bottle x={227} juice="#8fb83a" /><Bottle x={244} juice="#8a3a24" h={32} />
      <Board />
    </>
  ),
  loaves: (
    <>
      <Loaf x={28} /><Cake x={90} icing="#fff1d8" side="#8a4a2c" />
      <Bun x={184} y={432} /><Bun x={201} y={432} /><Bun x={192.500} y={423} /><Cake x={229} icing="#e88aa2" side="#f6dfb6" /><Bun x={261} y={432} /><Bun x={261} y={423} />
      <Board />
    </>
  ),
  fruit_rows: (
    <>
      <Bananas x={42} /><Bananas x={192} />
      <Heap x={50} fill="#f0922e" light="#ffd08a" /><Heap x={98} fill="#c4362c" light="#f5a08a" leaf />
      <Heap x={196} fill="#7fae3a" light="#d9ea9a" leaf /><Heap x={244} fill="#f0922e" light="#ffd08a" />
      <Board />
    </>
  ),
};
