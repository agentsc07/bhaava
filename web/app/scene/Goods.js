// The products, drawn flat and lit from the left like the stall. Each sits in about 80 x 80 units
// centred on 0,0 with its base at y = 36. No words or marks on any pack.

const HOT = new Set(["chai-bun", "ginger-tea", "pakoda", "dal-makhani", "biryani", "khichdi", "gulab-jamun", "egg-puff", "meals", "filter-coffee", "benne-dosa", "idli-vada"]);
export const isHot = (id) => HOT.has(id);

const Shade = ({ w = 34, x = 0 }) => <ellipse cx={x} cy="35.500" rx={w} ry="4" fill="#17151c" opacity=".28" />;
const Dot = ({ at, r = 2, fill }) => at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={fill} />);
const Leaf = ({ x, y, turn = 0, size = 1, fill = "#4f9448" }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}><path d="M0 0c2-6 8-8 14-6-2 6-8 9-14 6z" fill={fill} /><path d="M1 0l9-4" stroke="#2f6b34" strokeWidth="1" fill="none" /></g>
);
// A round bowl seen a little from above. What is in it goes between the back rim and the front.
const Bowl = ({ body, dark, rim, inside, children }) => (
  <>
    <Shade w={26} />
    <path d="M-37 2c1 20 12 33 25 34h24C25 35 36 22 37 2z" fill={body} />
    <path d="M10 36h2C25 35 36 22 37 2H26c0 17-6 29-16 34z" fill={dark} />
    <ellipse cy="1" rx="38" ry="12.500" fill={rim} /><ellipse cy="1.500" rx="33.500" ry="9.800" fill={inside} />
    {children}
  </>
);

const DRAW = {
  "chai-bun": () => (
    <>
      <Shade w={38} />
      <ellipse cx="10" cy="31" rx="32" ry="5.500" fill="#fbf0da" /><ellipse cx="10" cy="29.500" rx="25" ry="3.600" fill="#dfcba4" />
      <path d="M-12 22h47c0 6-3 8.500-8 8.500H-4c-5 0-8-2.500-8-8.500z" fill="#c67a34" />
      <path d="M-14 17c5-3 45-3 51 0 2 4-1 6-4 6 0 4-5 4-5 0-6 2-30 2-37 0-4 0-7-2-5-6z" fill="#ffe58f" />
      <path d="M-13 17c-1-19 11-28 24.500-28S37 -2 36 17z" fill="#d98b3e" /><path d="M36 17c1-14-6-23-15-26 6 6 7 16 6 26z" fill="#b96c2b" />
      <path d="M-6 6c2-8 7-12 13-13" stroke="#f7c77f" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M-39-9h27l-3.500 42c-.3 2-2 3-4 3h-12c-2 0-3.700-1-4-3z" fill="#eaf1ec" opacity=".55" />
      <path d="M-38-1h25l-2.700 32c-.2 2-1.500 3-3.300 3h-13c-1.800 0-3.100-1-3.300-3z" fill="#c07338" /><ellipse cx="-25.500" cy="-1" rx="12.500" ry="2.600" fill="#dc9a5c" />
      <path d="M-34 5l1.800 22" stroke="#e9b580" strokeWidth="2.500" strokeLinecap="round" /><path d="M-39-9h27" stroke="#fff" strokeWidth="1.600" opacity=".8" />
    </>
  ),
  "ginger-tea": () => (
    <>
      <Shade w={36} />
      <path d="M-34-16h48c1 14-2 24-5 34-2 7-2 11-3 14-.5 3-3 4-6 4h-20c-3 0-5.500-1-6-4-1-3-1-7-3-14-3-10-6-20-5-34z" fill="#c9693d" />
      <path d="M14-16c1 14-2 24-5 34-2 7-2 11-3 14-.5 3-3 4-6 4h-6c6-14 9-32 8-52z" fill="#a04e2c" />
      <path d="M-33-4c13 4 34 4 46 0M-30 10c12 3 29 3 40 0" stroke="#e59a6c" strokeWidth="1.800" fill="none" />
      <ellipse cx="-10" cy="-16" rx="24" ry="6.500" fill="#e08a5b" /><ellipse cx="-10" cy="-15.500" rx="20" ry="4.500" fill="#7e401c" /><path d="M-23-15c4-2 9-2 13-1" stroke="#c98148" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <path d="M12 35c-5-1-5-9 1-10 1-6 8-7 10-3 2-6 10-5 10 1 6 0 8 6 4 9 0 4-5 5-8 3-4 2-12 1-17 0z" fill="#d9b37a" />
      <path d="M17 27c2 1 3 3 2 5M25 24c1 2 1 4 0 6M31 27c1 1 1 3 0 4" stroke="#a87f48" strokeWidth="1.500" strokeLinecap="round" fill="none" /><ellipse cx="36.500" cy="28" rx="3" ry="3.800" fill="#f8df97" />
      <Leaf x={14} y={22} turn={-35} />
    </>
  ),
  pakoda: () => (
    <>
      <Shade w={38} />
      <path d="M-39 22h66c-2 9-9 14-18 14h-30c-9 0-16-5-18-14z" fill="#e8d3a2" /><path d="M9 36c9 0 16-5 18-14H14c0 6-2 11-5 14z" fill="#c9ad74" />
      {[[-26, 14, 0], [6, 14, 40], [-10, 15, 80], [-19, 0, 20], [-1, 0, 120], [-10, -13, 60]].map(([x, y, turn], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M-13 1c-2-5 2-7 4-8 1-5 7-5 9-3 4-3 9 0 9 4 5 1 5 7 2 9 0 5-6 7-9 5-4 3-10 2-11-2-4 0-6-3-4-5z" fill={i % 2 ? "#d8892c" : "#c97722"} />
          <path d="M-7-2c1-3 4-4 6-3M3 3c2 1 4 0 5-1" stroke="#f3b95a" strokeWidth="2.400" strokeLinecap="round" fill="none" /><circle cx="-3" cy="4" r="1.600" fill="#5f8f3a" />
        </g>
      ))}
      <path d="M17 20h23c0 9-4 15-11.500 15S17 29 17 20z" fill="#f3ead8" /><ellipse cx="28.500" cy="20" rx="11.500" ry="3.800" fill="#fff8ea" /><ellipse cx="28.500" cy="20.300" rx="9" ry="2.700" fill="#5b9a3c" />
      <path d="M8-8c8-5 17-8 25-3-7 0-15 4-23 7z" fill="#4c9a3f" /><path d="M8-8l-5 0 0 3 6 1z" fill="#2f6b34" />
    </>
  ),
  "cold-coffee": () => (
    <>
      <Shade w={24} />
      <path d="M9-39l5 1-9 42-5-1z" fill="#d9503f" />
      <path d="M-23-22h46l-5 53c-.5 3-2.500 5-6 5h-24c-3.500 0-5.500-2-6-5z" fill="#e9f0ee" opacity=".5" />
      <path d="M-21-12h42l-4 43c-.4 2-2 3-4 3h-26c-2 0-3.600-1-4-3z" fill="#a9754a" /><path d="M-19 8h38l-2 23c-.4 2-2 3-4 3h-26c-2 0-3.600-1-4-3z" fill="#6f4227" />
      <path d="M-19 8c6-5 11 4 18 0s13 3 20 0l-.500 7c-8 3-12-4-18-1s-13 0-19-1z" fill="#8c5836" />
      <path d="M-24-14c-3-9 5-13 11-11 4-7 16-7 20-1 8-3 17 2 16 9 0 6-6 7-10 5-5 4-12 3-15 0-6 4-20 4-22-2z" fill="#fff3dc" /><path d="M23-17c0 6-6 7-10 5-5 4-12 3-15 0 9 0 18-4 19-13 4 1 6 4 6 8z" fill="#e9d3ae" />
      <Dot at={[[-13, -20], [-6, -25], [1, -20], [8, -23], [-3, -16], [13, -18]]} r={1.300} fill="#6f4227" />
      <path d="M-13 14l10-3 3 9-10 3zM3 -4l9 2-2 9-9-2z" fill="#f4e6d0" opacity=".35" /><path d="M-16-4l3 32" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".45" />
    </>
  ),
  "dal-makhani": () => (
    <Bowl body="#c8893a" dark="#9c6424" rim="#e9b760" inside="#6d2c1a">
      <ellipse cx="-2" cy="1" rx="29" ry="7.500" fill="#8a3a20" />
      <path d="M-20 1c2-6 18-8 27-5s9 9-3 10-19-3-14-6 14-2 13 1-5 2-6 1" stroke="#fff0d2" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <Dot at={[[-25, 3], [-21, -3], [19, -3], [22, 3], [14, 7], [-14, 7]]} r={1.700} fill="#4a1a10" />
      <path d="M-3-3h11l-2-6h-10z" fill="#ffe28a" /><path d="M-4-9h10l2 6h-3l-2-4h-6z" fill="#fff2bd" />
      <Leaf x={14} y={1} turn={-20} size={.8} /><Leaf x={15} y={1} turn={-85} size={.7} fill="#63a956" />
      <path d="M-31 11c2 9 6 15 12 19" stroke="#f2cb82" strokeWidth="2.800" strokeLinecap="round" fill="none" />
    </Bowl>
  ),
  "curd-rice": () => (
    <Bowl body="#3f7f86" dark="#2b5f67" rim="#6fa9ab" inside="#e9dfcb">
      <path d="M-31 1c2-14 16-22 31-22s29 8 31 22c-8 9-54 9-62 0z" fill="#fffaf0" /><path d="M31 1c-2-12-11-18-22-21 7 7 9 18 5 27 8-1 14-3 17-6z" fill="#e6dcc8" />
      <Dot at={[[-19, -4], [-12, -11], [-4, -5], [4, -13], [-23, 2], [10, -3], [-8, 2], [19, -2]]} r={1.200} fill="#2d2320" />
      <Dot at={[[-15, 0], [2, 1], [16, -8], [-2, -16], [22, 2]]} r={2.300} fill="#c4263c" />
      <Leaf x={-6} y={-8} turn={-15} size={.95} fill="#3c7d3a" /><Leaf x={-5} y={-8} turn={200} size={.9} />
      <path d="M8-9c5-4 11-4 14 1-5-1-9 1-12 4z" fill="#a8201f" />
      <path d="M-31 11c2 9 6 15 12 19" stroke="#8fc3c4" strokeWidth="2.800" strokeLinecap="round" fill="none" />
    </Bowl>
  ),
  biryani: () => (
    <Bowl body="#b8643a" dark="#8d4527" rim="#d98a58" inside="#6f3219">
      <path d="M-32 1c0-19 13-32 32-32S32-18 32 1c-8 10-56 10-64 0z" fill="#f0c052" /><path d="M32 1c0-16-9-27-23-31 9 9 11 26 6 38 8-1 14-3 17-7z" fill="#d99b30" />
      {[[-20, -12, 20], [-11, -22, -30], [-2, -13, 60], [7, -25, 15], [15, -13, -40], [-13, -8, -10], [3, -30, 80], [20, -17, 50], [-23, -7, 60], [9, -8, 10]].map(([x, y, turn], i) => <rect key={i} x={x - 4} y={y - 1.200} width="9" height="2.600" rx="1.300" transform={`rotate(${turn} ${x} ${y})`} fill={i % 3 ? "#fff6dc" : "#e8742c"} />)}
      <path d="M-20-17c4-4 8-1 6 3M9-19c5-3 9 1 6 4" stroke="#7a3a1a" strokeWidth="2.400" strokeLinecap="round" fill="none" />
      <path d="M-8-16l8-4 4 6-8 4z" fill="#d95f2b" /><Leaf x={0} y={-30} turn={-20} /><Leaf x={0} y={-30} turn={-110} size={.9} fill="#63a956" />
      <path d="M19-24a9 9 0 0 1 12 12z" fill="#f7e36a" /><path d="M21-22.500a7 7 0 0 1 8.500 8.500z" fill="#fff6b8" />
      <path d="M-29 15c12 5 46 5 58 0" stroke="#e3a273" strokeWidth="2" fill="none" />
    </Bowl>
  ),
  khichdi: () => (
    <Bowl body="#c9ced1" dark="#98a1a7" rim="#e9edee" inside="#d7a22f">
      <path d="M-31 1c4-11 15-16 31-16s27 5 31 16c-9 9-53 9-62 0z" fill="#efc348" /><path d="M31 1c-3-9-11-14-22-15 7 5 8 13 4 21 9-1 15-3 18-6z" fill="#d8a02c" />
      <ellipse cx="-3" cy="-7" rx="13" ry="4.500" fill="#fbe08a" /><path d="M-11-8c4-2 8-2 11-1" stroke="#fff8cf" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <Dot at={[[-23, 0], [-17, -6], [16, -6], [21, 1], [8, 4], [-9, 4]]} r={1.800} fill="#5d9a48" /><Dot at={[[-19, 3], [13, 0], [1, 5], [-26, 3], [24, 3]]} r={1.500} fill="#d4622b" />
      <Leaf x={6} y={-10} turn={-25} size={.8} />
      <path d="M-31 11c2 9 6 15 12 19" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" fill="none" />
    </Bowl>
  ),
  "nimbu-soda": () => (
    <>
      <Shade w={24} />
      <path d="M-22-28h44l-5 59c-.5 3-2.500 5-6 5h-22c-3.500 0-5.500-2-6-5z" fill="#eef6ee" opacity=".5" />
      <path d="M-20.500-14h41l-4 45c-.4 2-2 3-4 3h-25c-2 0-3.600-1-4-3z" fill="#d9e68a" /><path d="M20.500-14l-4 45c-.4 2-2 3-4 3h-6c3-15 4-32 3-48z" fill="#bfd163" /><ellipse cy="-14" rx="20.500" ry="3.400" fill="#eef5bd" />
      <path d="M-13-10l10-2 2 9-10 3zM1 0l9 2-2 9-9-2z" fill="#fff" opacity=".5" /><Dot at={[[-9, 24], [-3, 14], [6, 22], [-12, 9], [2, 28], [10, -6], [-6, 4]]} r={1.500} fill="#fff" />
      <circle cx="20" cy="-24" r="13" fill="#7fae3a" /><circle cx="20" cy="-24" r="10.600" fill="#f4f7c8" /><circle cx="20" cy="-24" r="9" fill="#cfe07a" />
      <path d="M20-33v18M12.200-28.500l15.600 9M12.200-19.500l15.600-9" stroke="#f4f7c8" strokeWidth="1.600" />
      <Leaf x={-9} y={-16} turn={-40} size={1.100} /><Leaf x={-9} y={-16} turn={-110} size={1} fill="#63a956" />
      <path d="M-16-8l3 34" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" opacity=".55" />
    </>
  ),
  "kaju-katli": () => (
    <>
      <Shade w={38} />
      <ellipse cy="28" rx="39" ry="7.500" fill="#b8792f" /><ellipse cy="26" rx="39" ry="7" fill="#e8b75a" /><ellipse cy="25.500" rx="33" ry="5" fill="#c98f3a" />
      {[[-17, 13], [17, 13], [0, 17], [-9, 0], [10, 0], [0, -14]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M-17 0L0-9 17 0v5L0 14-17 5z" fill="#cbb084" /><path d="M0 9l17-9v5L0 14z" fill="#ab8f63" /><path d="M-17 0L0-9 17 0 0 9z" fill="#f5e8cb" />
          <path d="M-10 0l8-5 9 2-3 5-7 3z" fill="#fff" opacity=".9" /><path d="M-2-5l9 2-5 1z" fill="#c7d0d4" />
        </g>
      ))}
    </>
  ),
  "gulab-jamun": () => (
    <Bowl body="#f3e6d0" dark="#d5c09c" rim="#fffaf0" inside="#c9762a">
      <ellipse cy="2" rx="30" ry="7.500" fill="#e0953f" />
      {[[-16, -5, 13], [16, -5, 13], [0, 0, 14]].map(([x, y, r], i) => (
        <g key={i}><circle cx={x} cy={y} r={r} fill="#7c2f14" /><path d={`M${x + r} ${y}a${r} ${r} 0 0 1-${r} ${r}c6-5 8-14 5-${r * 1.8}a${r} ${r} 0 0 1 ${r - 5} ${r * 0.8}z`} fill="#57200d" /><path d={`M${x - r * .6} ${y - r * .2}c1-4 3-6 6-7`} stroke="#d98352" strokeWidth="2.800" strokeLinecap="round" fill="none" /></g>
      ))}
      <path d="M-31 5c6 8 56 8 62 0-3 9-59 9-62 0z" fill="#e8a24a" />
      {[[-17, -14, 20], [1, -9, -25], [16, -14, 60], [-3, -5, 40]].map(([x, y, turn], i) => <rect key={i} x={x - 3} y={y} width="6.500" height="2.400" rx="1.200" transform={`rotate(${turn} ${x} ${y})`} fill="#86b04c" />)}
      <path d="M-31 11c2 9 6 15 12 19" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" fill="none" />
    </Bowl>
  ),
  namkeen: () => (
    <>
      <Shade w={38} />
      <path d="M-34-35l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 1 66-4 3H-31l-4-3z" fill="#c33b32" /><path d="M2-32l4-3 1 66-4 3h-9c7-20 9-44 8-66z" fill="#98292a" />
      <path d="M-34.300-27H6M-35 26H7" stroke="#e8776a" strokeWidth="1.800" /><ellipse cx="-14" cy="-4" rx="14" ry="16" fill="#ffd061" /><path d="M-22-7c4-6 6 5 10-1s6 2 5 5-7-1-8 4-7 4-8 0 4-4 1-8z" stroke="#c4761e" strokeWidth="2.200" fill="none" />
      <g transform="translate(16 15) scale(.62)">
        <path d="M-34 2c1-17 14-26 33-26s33 9 34 26z" fill="#e7a02d" />
        <path d="M-26-4c6-10 10 2 17-7s12-6 17 0 12-3 15 6M-18-13c6-8 9 3 16-4s12-2 17 3M-29 0c10-6 16 4 25-2s18 0 28-1" stroke="#ffd98a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <Dot at={[[-16, -6], [12, -12], [22, -3]]} r={4} fill="#a14b26" /><Dot at={[[0, -16], [-24, -2], [4, -3]]} r={3.200} fill="#5d9a48" />
        <path d="M-37 2c1 20 12 33 25 34h24C25 35 36 22 37 2z" fill="#f3ead8" /><path d="M10 36h2C25 35 36 22 37 2H26c0 17-6 29-16 34z" fill="#d3c09c" /><path d="M-38 1h76v4h-76z" fill="#fffaf0" />
      </g>
    </>
  ),
  // Beyond food: one general drawing for each kind of shop.
  flowers: () => (
    <>
      <Shade w={30} />
      <path d="M-26 2c-10-8-10-20-5-27 9 4 13 12 16 24zM26 2c10-8 10-20 5-27-9 4-13 12-16 24zM-7-22c-5-10 1-18 7-21 6 3 12 11 7 21z" fill="#3f7f42" />
      {[[-16, -17, "#d13a52"], [0, -24, "#fbf3dc"], [16, -17, "#f2a62c"], [-24, -4, "#fbf3dc"], [-8, -6, "#f2a62c"], [8, -6, "#d13a52"], [24, -4, "#ee8fa6"]].map(([x, y, fill]) => <g key={x} transform={`translate(${x} ${y})`}><circle r="10" fill={fill} /><path d="M-5 1a5 5 0 1 1 7 4" stroke="#5a1f1a" strokeWidth="1.800" strokeLinecap="round" fill="none" opacity=".4" /><circle cx="-3.500" cy="-4.500" r="2.200" fill="#fff" opacity=".5" /></g>)}
      <path d="M-31 2c12 6 50 6 62 0L12 34c-1 1.500-2 2-4 2H-8c-2 0-3-.5-4-2z" fill="#fbe6d2" /><path d="M20 5l11-3L12 34c-1 1.500-2 2-4 2H1c8-9 15-20 19-31z" fill="#e2bfa0" /><path d="M-17 19h34l-4 7h-26z" fill="#d13a52" /><path d="M0 22c-4-8-14-7-13-2 1 4 8 5 13 2zM0 22c4-8 14-7 13-2-1 4-8 5-13 2z" fill="#ee6d84" />
    </>
  ),
  shirt: () => (
    <>
      <Shade w={36} />
      <path d="M-33-14c0-4 2-6 6-7l15-5h24l15 5c4 1 6 3 6 7v46c0 3-1 4-4 4h-58c-3 0-4-1-4-4z" fill="#4f8fb0" /><path d="M12-26l15 5c4 1 6 3 6 7v46c0 3-1 4-4 4H15c7-18 8-42-3-62z" fill="#35708f" />
      <path d="M-13-27l13-4 13 4-13 15z" fill="#23475c" /><path d="M-14-28c-4 4-4 9-2 14l16-3zM14-28c4 4 4 9 2 14L0-17z" fill="#8fc3dc" /><path d="M0-15v48" stroke="#23475c" strokeWidth="1.500" /><Dot at={[[0, -6], [0, 8], [0, 22]]} r={2} fill="#fff6e0" />
      <path d="M10-3h15v12c0 3-15 3-15 0z" fill="#8fc3dc" opacity=".75" /><path d="M-27-10v36" stroke="#a9d6ea" strokeWidth="2.800" strokeLinecap="round" /><path d="M-32 28h64" stroke="#23475c" strokeWidth="1.500" opacity=".5" />
    </>
  ),
  notebook: () => (
    <>
      <Shade w={34} />
      <g transform="rotate(-5)"><rect x="-22" y="-35" width="52" height="68" rx="4" fill="#f7ecd2" /><rect x="-28" y="-38" width="54" height="70" rx="4" fill="#c2453b" /><path d="M-28-34c0-3 1-4 4-4h7v70h-7c-3 0-4-1-4-4z" fill="#8a2a26" /><rect x="-10" y="-25" width="28" height="20" rx="2" fill="#fff6e0" /><path d="M-5-18h18M-5-12h11" stroke="#8c7a63" strokeWidth="2" strokeLinecap="round" /><path d="M-10 24h30" stroke="#e8877a" strokeWidth="2" strokeLinecap="round" /></g>
      <g transform="rotate(24 26 10)"><path d="M22-24h9v48h-9z" fill="#ffd061" /><path d="M28-24h3v48h-3z" fill="#d99a22" /><path d="M22 24h9l-4.500 11z" fill="#f3dcb2" /><path d="M25 31h3l-1.500 4z" fill="#2a2228" /><path d="M22-30h9v6h-9z" fill="#ee8fa6" /></g>
    </>
  ),
  phone: () => (
    <>
      <Shade w={26} />
      <rect x="-20" y="-41" width="42" height="77" rx="7" fill="#17151c" /><rect x="-22" y="-42" width="42" height="77" rx="7" fill="#3a3844" /><rect x="-18" y="-37" width="34" height="67" rx="3.500" fill="#2f6f8c" />
      <path d="M-18 6c12-14 22-3 34-16v36c0 2-1.500 4-3.500 4h-27c-2 0-3.500-2-3.500-4z" fill="#f2a65a" /><path d="M-18 17c12-9 22 0 34-8v17c0 2-1.500 4-3.500 4h-27c-2 0-3.500-2-3.500-4z" fill="#d9694f" /><circle cx="5" cy="-14" r="6" fill="#fff0c4" /><path d="M-13-8l14-23" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".4" /><path d="M-5 26h9" stroke="#fff1d8" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  comb: () => (
    <>
      <Shade w={34} />
      <g transform="rotate(-8)"><path d="M-36 8h54c5 0 5 11 0 11h-54c-4 0-4-11 0-11z" fill="#2f7f78" /><path d={Array.from({ length: 12 }, (_, i) => `M${-34 + i * 4.4} 18v14`).join("")} stroke="#2f7f78" strokeWidth="2.400" strokeLinecap="round" /><path d="M-34 11h48" stroke="#8fd0c4" strokeWidth="2" strokeLinecap="round" /></g>
      <path d="M-26-37L14 4l-5 4-37-39z" fill="#dfe5e6" /><path d="M22-39L-6 5l6 3 25-41z" fill="#b9c4c8" /><circle cx="3" cy="-6" r="2.600" fill="#5f676c" />
      <circle cx="19" cy="13" r="8" stroke="#c2453b" strokeWidth="5" fill="none" /><circle cx="-11" cy="13" r="8" stroke="#c2453b" strokeWidth="5" fill="none" /><path d="M13 9c1-2 3-3 5-3M-17 9c1-2 3-3 5-3" stroke="#f08a7c" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  parcel: () => (
    <>
      <Shade w={36} />
      <path d="M-33-14l10-13h42l14 13z" fill="#e6b87c" /><path d="M-6-27H6l3 13H-8z" fill="#f5dcae" /><path d="M-34-14h68v46c0 3-1 4-4 4h-60c-3 0-4-1-4-4z" fill="#c99355" /><path d="M22-14h12v46c0 3-1 4-4 4h-8z" fill="#a56f39" /><path d="M-8-14H9V2L4.500-1 .5 2-3.500-1-8 2z" fill="#f5dcae" />
      <rect x="-27" y="10" width="24" height="17" rx="1.500" fill="#fff6e6" /><path d="M-23 15h15M-23 20h9" stroke="#8c7a63" strokeWidth="2" strokeLinecap="round" /><path d="M11 28v-9M16 28v-9M8 22l3-4 3 4M13 22l3-4 3 4" stroke="#6d4420" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  osmania: () => (
    <>
      <Shade w={38} />
      <path d="M-38-2h76l-5 34c0 3-2 4-5 4h-56c-3 0-5-1-5-4z" fill="#8f2f3a" /><path d="M24-2h14l-5 34c0 3-2 4-5 4H16c5-10 8-24 8-38z" fill="#6d1f2b" /><path d="M-36 8h72M-33.500 26h67" stroke="#e8b75a" strokeWidth="2" />
      {[[-24, -8], [0, -10], [24, -8], [-13, -17], [12, -18], [0, -26]].map(([x, y]) => <g key={`${x}${y}`}><ellipse cx={x} cy={y + 2.5} rx="14" ry="8" fill="#a8652a" /><ellipse cx={x} cy={y} rx="14" ry="8" fill="#e2a04c" /><ellipse cx={x} cy={y - 0.6} rx="10" ry="5" fill="#f0bd70" /></g>)}
      <path d="M-40-4h80v6h-80z" fill="#b8434c" /><path d="M-16 13h32v9h-32z" fill="#f7e6c4" /><path d="M-9 17.500H9" stroke="#8f2f3a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  "egg-puff": () => (
    <>
      <Shade w={38} />
      <path d="M-40 24h80l-7 9c-1 2-3 3-5 3h-56c-2 0-4-1-5-3z" fill="#f4ead2" /><path d="M-40 24h80l-1.500 2.500h-77z" fill="#cbb48a" />
      <path d="M-34 24c-4-14 4-34 14-40 14-6 36-4 44 6 8 9 12 24 9 34z" fill="#d98f3c" /><path d="M33 24c3-10-1-25-9-34-3-4-8-6-13-8 8 12 12 28 10 42z" fill="#b06a24" />
      <path d="M-31 16c14-3 34-3 50 0M-31 8c14-4 32-4 48-1M-28 0c12-5 28-5 43-2M-23-8c10-5 22-5 34-3" stroke="#f3c67a" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <ellipse cx="-5" cy="5" rx="15" ry="11" fill="#fffaf0" /><circle cx="-4" cy="5" r="6.500" fill="#f5a623" /><path d="M-8 2c1-2 3-3 5-3" stroke="#ffdf9a" strokeWidth="2" strokeLinecap="round" fill="none" /><path d="M-24-16c4-3 9-5 14-5" stroke="#ffe3a8" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  ),
  mosambi: () => (
    <>
      <Shade w={34} />
      <path d="M8-40l7-3-9 40z" fill="#d1512f" /><path d="M-24-34h38l-4 66c0 3-2 4-5 4h-20c-3 0-5-1-5-4z" fill="#eaf4ea" opacity=".6" /><path d="M-23-22h36l-3 53c0 2-2 3-4 3h-22c-2 0-4-1-4-3z" fill="#dfe07a" /><path d="M4-22h9l-3 53c0 2-2 3-4 3h-6c3-16 5-36 4-56z" fill="#bfc552" /><ellipse cx="-5" cy="-22" rx="18" ry="3.500" fill="#f3f3b4" />
      <path d="M-18-15l3 42" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" /><circle cx="25" cy="21" r="15" fill="#86a834" /><circle cx="25" cy="21" r="12.500" fill="#f6f6d2" /><circle cx="25" cy="21" r="11" fill="#d5dc6a" /><path d="M25 10v22M15.500 15.500l19 11M15.500 26.500l19-11" stroke="#f6f6d2" strokeWidth="1.600" />
    </>
  ),
  sugarcane: () => (
    <>
      <Shade w={38} />
      <path d="M-37 34l9-66 8 1-8 65z" fill="#8d5a86" /><path d="M-24-31l4 .6-8 65h-4z" fill="#6d3f68" /><path d="M-35 14l9 1M-32-6l9 1M-29.500-24l8 1" stroke="#e8d3a6" strokeWidth="2.400" />
      <path d="M-15-24h34l-3.500 56c0 3-2 4-5 4h-17c-3 0-5-1-5-4z" fill="#eaf4ea" opacity=".6" /><path d="M-14-12h32l-2.700 43c0 2-2 3-4 3H-7c-2 0-4-1-4-3z" fill="#c9cf72" /><path d="M10-12h8l-2.700 43c0 2-2 3-4 3H6c3-13 5-29 4-46z" fill="#a5ad4c" /><path d="M-14-12c4-5 8-2 11-4s8-1 10 1 7-1 11 3l-.4 4h-31.200z" fill="#f4f3cf" /><path d="M-9-5l2 32" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" opacity=".6" />
      <circle cx="17" cy="-22" r="9.500" fill="#e3c22c" /><circle cx="17" cy="-22" r="7.500" fill="#fff6c4" /><circle cx="17" cy="-22" r="6.300" fill="#f7e068" /><path d="M17-28v12M11.500-25l11 6M11.500-19l11-6" stroke="#fff6c4" strokeWidth="1.200" />
      <path d="M19 35c-4-2-3-9 2-10 0-6 7-8 9-4 5-2 9 3 6 7 4 3 1 8-3 7-4 2-10 2-14 0z" fill="#d9b37a" /><path d="M25 26c1 2 1 4 0 5M31 25c1 2 1 4 0 6" stroke="#a87f48" strokeWidth="1.500" strokeLinecap="round" fill="none" />
    </>
  ),
  meals: () => (
    <>
      <Shade w={42} />
      <ellipse cy="18" rx="43" ry="18" fill="#8b959a" /><ellipse cy="15" rx="43" ry="18" fill="#dfe5e6" /><ellipse cy="15.500" rx="37" ry="14" fill="#b9c3c6" />
      <path d="M-20 19c-3-15 8-25 20-25s23 10 20 25c-8 6-32 6-40 0z" fill="#fffdf6" /><path d="M-9 3v.1M0-1v.1M9 4v.1M-3 9v.1M7 12v.1M-12 13v.1M14 15v.1M0 18v.1" stroke="#ddd3bd" strokeWidth="3" strokeLinecap="round" />
      {[[-29, 9, "#c4622a", "#e9954e"], [29, 9, "#f7f3e6", "#ffffff"], [-23, 23, "#4f8a3a", "#83b85a"], [23, 23, "#e0a52c", "#f6cf62"]].map(([x, y, fill, light]) => <g key={`${x}${y}`}><path d={`M${x - 11} ${y}h22c0 7-4 10-11 10s-11-3-11-10z`} fill="#98a3a8" /><ellipse cx={x} cy={y} rx="11" ry="4.500" fill="#f2f5f4" /><ellipse cx={x} cy={y + 0.4} rx="9" ry="3.200" fill={fill} /><path d={`M${x - 5} ${y}c2-1 4-1 6-.6`} stroke={light} strokeWidth="1.800" strokeLinecap="round" fill="none" /></g>)}
      <g transform="translate(-6 12)"><path d="M-6-14c8-7 22-6 26 2-6 6-20 6-26-2z" fill="#e9b45c" /><path d="M0-14c5-3 11-3 15 0" stroke="#fbdc9a" strokeWidth="2" strokeLinecap="round" fill="none" /></g>
    </>
  ),
  "filter-coffee": () => (
    <>
      <Shade w={36} />
      <path d="M-35 14h70l-6 18c-1 3-3 4-6 4h-46c-3 0-5-1-6-4z" fill="#b9c3c6" /><path d="M20 14h15l-6 18c-1 3-3 4-6 4H11c5-6 8-13 9-22z" fill="#88949a" /><ellipse cy="14" rx="36" ry="7" fill="#eef2f2" /><ellipse cy="14.500" rx="31" ry="5" fill="#97a2a7" />
      <path d="M-18-26h36l-5 41c-6 3-20 3-26 0z" fill="#d3dadc" /><path d="M8-26h10l-5 41c-2 1-5 1.700-8 2 3-13 4-28 3-43z" fill="#929da2" /><path d="M-12-14l3 26" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" opacity=".85" /><ellipse cy="-26" rx="20" ry="5.500" fill="#f4f7f6" />
      <path d="M-17-27c0-8 7-11 12-10 4-4 13-3 15 2 5 0 8 4 7 8-6 5-28 5-34 0z" fill="#e9cfa4" /><path d="M-11-29c2-4 6-5 9-4M4-33c3-1 6 0 7 2" stroke="#fff3da" strokeWidth="2.400" strokeLinecap="round" fill="none" /><path d="M-15-26c7 3 23 3 30 0" stroke="#8a5530" strokeWidth="2.400" fill="none" />
    </>
  ),
  "cut-fruit": () => (
    <Bowl body="#3f7f8c" dark="#2b5f6c" rim="#7fb8c0" inside="#2b5f6c">
      <path d="M-30-2l6-22 18 6-4 20z" fill="#e0443e" /><path d="M-30-2l1.500-5 19 5-.5 4z" fill="#dff0c0" /><path d="M-22-14v2M-15-12v2M-20-7v2" stroke="#2b1a1a" strokeWidth="1.800" strokeLinecap="round" />
      <path d="M-8 3l-3-24h16l5 24z" fill="#ffd34f" /><path d="M-7-14h13M-6-6h14" stroke="#dca12a" strokeWidth="1.600" /><path d="M8 3l4-26 16 6-4 20z" fill="#f08a3c" /><path d="M12-23l16 6-1 5-16-6z" fill="#ffc27a" />
      <circle cx="-9" cy="-1" r="6" fill="#6a2d63" /><circle cx="24" cy="-1" r="6" fill="#6a2d63" /><circle cx="-11" cy="-3" r="1.700" fill="#c08ab8" /><circle cx="22" cy="-3" r="1.700" fill="#c08ab8" /><circle cx="8" cy="0" r="7" fill="#c9dc8a" /><circle cx="8" cy="0" r="3" fill="#f2f5d2" /><path d="M4-24l-8-16" stroke="#c98d4c" strokeWidth="2.400" strokeLinecap="round" />
      <path d="M-37 2c18 13 56 13 74 0-1 5-3 9-4 12-16 9-50 9-66 0-1-3-3-7-4-12z" fill="#3f7f8c" />
    </Bowl>
  ),
  bananas: () => (
    <>
      <Shade w={38} /><g transform="translate(0 9)">
      {[[-62, "#e0a922"], [-46, "#f0c02e"], [-30, "#e0a922"], [-14, "#f5cb3a"], [2, "#e6b126"], [18, "#f5cb3a"]].map(([turn, fill]) => <path key={turn} d="M-3-2C-16 18-16 40-6 60c3 3 8 1 8-3C-3 40-1 20 7 2z" transform={`translate(4 -30) rotate(${-turn - 22}) scale(.92)`} fill={fill} stroke="#b9851a" strokeWidth="1.200" />)}
      {[[-44, "#ffdb57"], [-24, "#f7cf3e"], [-4, "#ffdb57"], [16, "#f7cf3e"], [36, "#ffdb57"], [54, "#f0c02e"]].map(([turn, fill]) => <path key={turn} d="M-3-2C-15 14-15 34-7 50c3 3 8 1 8-3C-3 32-1 18 7 2z" transform={`translate(2 -26) rotate(${-turn + 8})`} fill={fill} stroke="#c4911e" strokeWidth="1.200" />)}
      <path d="M-6-24c-1-7 0-12 3-16h9c2 5 3 11 1 17-4 4-9 3-13-1z" fill="#8a7a2c" /><path d="M-2-39h8" stroke="#5f521c" strokeWidth="3" strokeLinecap="round" /></g>
    </>
  ),
  jasmine: () => (
    <>
      <Shade w={36} />
      <path d="M-34 33c-4-14 2-26 10-31h48c8 5 14 17 10 31-8 4-60 4-68 0z" fill="#4f9448" /><path d="M-30 30C-16 16 14 14 32 28" stroke="#76b565" strokeWidth="2.500" fill="none" />
      {[[26, 19, 15], [19, 12, 11], [11, 5, 7]].map(([rx, ry, n], k) => { const many = [18, 14, 9][k]; return Array.from({ length: many }, (_, i) => { const a = (i / many) * 6.283 + k * 0.3, x = Math.round(Math.cos(a) * rx * 10) / 10, y = Math.round((8 + Math.sin(a) * ry * 0.7 - k * 3) * 10) / 10; return <g key={`${k}${i}`} transform={`translate(${x} ${y}) rotate(${Math.round((a * 180) / Math.PI)})`}><path d="M-2-3c4-3 9-2 11 3-2 5-7 6-11 3z" fill={i % 3 ? "#fffdf4" : "#f1ead2"} /><path d="M-4 0h4" stroke="#7fb35e" strokeWidth="2.400" strokeLinecap="round" /></g>; }); })}
      <path d="M30 12c8 4 9 12 4 22" stroke="#e8b75a" strokeWidth="1.800" fill="none" /><path d="M33 30v.1M35 24v.1" stroke="#fffdf4" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  "puja-flowers": () => (
    <>
      <Shade w={34} />
      <path d="M-34-6c4-4 64-4 68 0l-5 38c-.5 3-2 4-5 4h-48c-3 0-4.500-1-5-4z" fill="#4f9448" /><path d="M-34-6l14 42h-4c-3 0-4.500-1-5-4zM34-6L20 36h4c3 0 4.500-1 5-4z" fill="#37702f" /><path d="M0-6v42M-12-6l3 42M12-6L9 36" stroke="#76b565" strokeWidth="1.800" />
      {[[-23, -10, "#f2a232", "#d97a14"], [22, -11, "#f2a232", "#d97a14"], [0, -24, "#f7c23a", "#dd9420"], [-12, -22, "#c4293f", "#8f1628"], [13, -23, "#d6455c", "#a3223a"], [0, -9, "#c4293f", "#8f1628"], [-11, -8, "#f7c23a", "#dd9420"], [11, -8, "#f2a232", "#d97a14"]].map(([x, y, fill, dark], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><circle r="11" fill={dark} />{dark === "#8f1628" || dark === "#a3223a" ? <><circle r="9.500" fill={fill} /><path d="M-5 1c0-6 9-7 9-1 0 4-6 5-6 1M-8 3c2 6 12 7 15 0" stroke={dark} strokeWidth="1.800" strokeLinecap="round" fill="none" /></> : <><circle r="9" fill="none" stroke={fill} strokeWidth="4.500" strokeDasharray="4 1.600" /><circle r="4.600" fill={fill} /></>}</g>
      ))}
      <path d="M-30 6c16 5 44 5 60 0" stroke="#f3e6c8" strokeWidth="3" fill="none" /><path d="M-4 8l-7 10M3 8l8 9" stroke="#f3e6c8" strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),
  "benne-dosa": () => (
    <>
      <Shade w={42} />
      <ellipse cy="26" rx="43" ry="10" fill="#8b959a" /><ellipse cy="23.500" rx="43" ry="10" fill="#e4e9ea" /><ellipse cy="24" rx="37" ry="7.500" fill="#4f9448" /><path d="M-35 24h70" stroke="#76b565" strokeWidth="1.500" />
      <path d="M-38 22C-36 0-14-22 22-26c10 10 14 30 10 48-20 6-52 6-70 0z" fill="#b8702a" /><path d="M-38 20C-34-2-12-20 20-26 12-8 8 6 8 24-10 26-28 25-38 20z" fill="#e8a94a" /><path d="M20-26c10 12 14 30 11 46-7 3-15 4-23 4C8 6 12-8 20-26z" fill="#d38f36" />
      <path d="M-28 15C-22 0-6-13 12-19M-18 19C-12 6-2-4 8-9M-6 21C-3 12 0 6 5 1" stroke="#c07a2c" strokeWidth="2.200" strokeLinecap="round" fill="none" /><path d="M-31 11C-25-2-12-13 2-18" stroke="#ffd98a" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <path d="M-14 1c1-6 16-9 19-3 5 1 5 8 0 9-3 4-10 3-12 1-6 0-9-4-7-7z" fill="#ffe98f" /><path d="M-9-4l12-3 3 7-12 4z" fill="#fff8d2" /><path d="M-6 2l12-2 0 4-11 3z" fill="#f5d86a" />
      <path d="M20 15h20c0 8-4 11-10 11s-10-3-10-11z" fill="#98a3a8" /><ellipse cx="30" cy="15" rx="10" ry="4" fill="#f2f5f4" /><ellipse cx="30" cy="15.300" rx="8" ry="2.800" fill="#f7fbe9" /><path d="M27 15v.1M32 14.500v.1" stroke="#4f9448" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  "idli-vada": () => (
    <>
      <Shade w={42} />
      <ellipse cy="25" rx="43" ry="11" fill="#8b959a" /><ellipse cy="22" rx="43" ry="11" fill="#e4e9ea" /><ellipse cy="22.500" rx="37" ry="8" fill="#4f9448" /><path d="M-35 22h70" stroke="#76b565" strokeWidth="1.500" />
      <path d="M-14 12c-3-12 6-20 19-20s22 8 19 20c-6 6-32 6-38 0z" fill="#efe9da" /><path d="M-14 12c-2-9 3-16 12-19 12-3 24 2 26 13-8 4-30 6-38 6z" fill="#fffdf6" />
      <path d="M-38 21c-3-12 6-20 19-20s22 8 19 20c-6 6-32 6-38 0z" fill="#e6dfcd" /><path d="M-38 20c-2-9 3-16 12-18 12-3 24 2 26 13-8 4-30 6-38 5z" fill="#fffdf6" /><path d="M-26 8c3-2 7-3 10-2M-2-1c3-2 7-2 10-2" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /><path d="M-22 14v.1M-13 11v.1M8 4v.1" stroke="#ddd3bd" strokeWidth="2.400" strokeLinecap="round" />
      <path fillRule="evenodd" d="M3 18c0-10 8-16 17-16s17 6 17 16-8 13-17 13S3 28 3 18zM15 16c0 3 2 5 5 5s5-2 5-5-2-4.500-5-4.500-5 1.500-5 4.500z" fill="#c67a2c" /><path d="M6 15c2-7 8-10 14-10" stroke="#f0b362" strokeWidth="3" strokeLinecap="round" fill="none" /><path d="M10 22v.1M29 24v.1M31 12v.1M18 27v.1" stroke="#8a4d18" strokeWidth="2.600" strokeLinecap="round" /><path d="M15 16c0 3 2 5 5 5s5-2 5-5" stroke="#8a4d18" strokeWidth="1.600" fill="none" />
      <g transform="translate(-23 21)"><path d="M-12-19h22c0 8-4 11-11 11s-11-3-11-11z" fill="#98a3a8" /><ellipse cx="-1" cy="-19" rx="11" ry="4.300" fill="#f2f5f4" /><ellipse cx="-1" cy="-18.700" rx="9" ry="3" fill="#f7fbe9" /><path d="M-4-19v.1M2-19.500v.1M0-17.500v.1" stroke="#4f9448" strokeWidth="2.200" strokeLinecap="round" /></g>
    </>
  ),
};
// Anything we have not drawn yet: a paper bag, tied and tagged.
const Wrapped = () => (
  <>
    <Shade w={30} />
    <path d="M-20-20c-6-8-9-14-8-19l9 4 9-5 10 5 10-5 9 5 8-3c0 6-3 11-8 18z" fill="#e8c892" /><path d="M-20-16c-8 14-11 28-9 46 .4 4 2 6 6 6h46c4 0 5.600-2 6-6 2-18-1-32-9-46z" fill="#d8ae74" /><path d="M20-16c8 14 11 28 9 46-.4 4-2 6-6 6H11c8-16 9-36 2-52z" fill="#b98c52" />
    <rect x="-23" y="-22" width="46" height="7" rx="3.500" fill="#c2453b" /><path d="M-14-11c-5 10-7 19-7 30" stroke="#f0d3a0" strokeWidth="2.800" strokeLinecap="round" fill="none" /><path d="M8-17l5 13" stroke="#fff1d8" strokeWidth="1.600" /><path d="M5-3l13-4 9 6v18l-17 4-7-6z" fill="#fff6e0" /><circle cx="14" cy="0" r="2" fill="#b98c52" />
  </>
);

export function GoodsShape({ id }) {
  return <g className="goods-shape">{Object.hasOwn(DRAW, id) ? DRAW[id]() : <Wrapped />}</g>;
}
export function Goods({ id, size = 80 }) {
  return <svg className="goods" viewBox="-44 -44 88 88" width={size} height={size} aria-hidden="true"><GoodsShape id={id} /></svg>;
}
export const GOODS = Object.keys(DRAW);
