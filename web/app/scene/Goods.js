// The twelve products, drawn flat and lit from the left like the stall. Each sits in about 80 x 80 units
// centred on 0,0 with its base at y = 36. No words or marks on any pack.

const HOT = new Set(["chai-bun", "ginger-tea", "pakoda", "dal-makhani", "biryani", "khichdi", "gulab-jamun"]);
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
};

export function GoodsShape({ id }) {
  return <g className="goods-shape">{DRAW[id]?.()}</g>;
}
export function Goods({ id, size = 80 }) {
  return <svg className="goods" viewBox="-44 -44 88 88" width={size} height={size} aria-hidden="true"><GoodsShape id={id} /></svg>;
}
export const GOODS = Object.keys(DRAW);
