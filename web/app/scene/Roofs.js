// What covers the front. Each one starts under the sign, leans out over the counter and ends just above the lamp.
import { range } from "./draw";

// The slope: how far left and right the roof reaches at a given height.
const left = (y) => 14 - (y - 326) * 0.45, across = (y) => 268 + (y - 326) * 0.9;
const CLAY = ["#c4633a", "#b5552f", "#d0744a", "#a94c2a", "#bf5d35"];
const Tiles = ({ from, to, shift }) => {
  const top = from - 6, a = across(top) / 13, b = across(to) / 13;
  return range(shift ? 14 : 13).map((i) => {
    const [x, w] = shift && !i ? [0, 0.5] : [i - (shift ? 0.5 : 0), shift && i === 13 ? 0.5 : 1];
    const d = `M${left(top) + x * a} ${top}h${w * a}L${left(to) + (x + w) * b} ${to}c0 9-${w * b} 9-${w * b} 0z`;
    return <g key={i}><path d={d} fill="#5f2817" transform="translate(0 2.500)" /><path d={d} fill={CLAY[(i * 3 + to) % 5]} /><path d={`M${left(to) + (x + w * 0.3) * b} ${from + 1}v${to - from}`} stroke="#eda177" strokeWidth="2" strokeLinecap="round" opacity=".55" /></g>;
  });
};
// Straw ends hang at uneven lengths. Whole numbers only, so the server and the browser draw the same line.
const straw = (y, step, seed) => range(Math.ceil((across(y) + 8) / step)).map((i) => [Math.round(left(y)) - 4 + i * step, y + ((i * 7 + seed) % 5) * 2 - 4]);
const Straw = ({ from, to, fill, seed }) => {
  const ends = straw(to, 6, seed);
  return (
    <>
      <path d={`M${left(from)} ${from}H${left(from) + across(from)}L${ends.at(-1)[0] + 5} ${to}${[...ends].reverse().map(([x, y]) => `L${x + 3} ${y + 3}L${x} ${to - 6}`).join("")}z`} fill={fill} />
      <path d={ends.filter((_, i) => i % 2).map(([x, y]) => `M${150 + (x - 150) * 0.94} ${from + 5}L${x + 3} ${y - 1}`).join("")} stroke="#7d5722" strokeWidth="1.100" opacity=".6" />
      <path d={ends.filter((_, i) => i % 3 === 0).map(([x, y]) => `M${150 + (x - 150) * 0.96 + 3} ${from + 8}L${x + 5} ${y - 4}`).join("")} stroke="#f0d391" strokeWidth="1.300" opacity=".7" />
    </>
  );
};

export const ROOFS = {
  stripes: (
    <g className="awning">
      {range(9).map((i) => {
        const a = 14 + i * 29.8, b = -4 + i * 33.8;
        return <path key={i} className={i % 2 ? "pale" : ""} d={`M${a} 326h29.8L${b + 33.8} 366c0 14-33.8 14-33.8 0z`} />;
      })}
    </g>
  ),
  plain: (
    <>
      <path className="cloth" d={`M14 326H282L300 366${"q-19 20-38 0".repeat(8)}z`} />
      {range(8).map((i) => <path key={i} d={`M${14 + i * 33.5 + 20} 326h13.500L${34 + i * 38} 366q-9 9-17 9.500z`} fill="#17151c" opacity=".06" />)}
      <path d={range(7).map((i) => `M${47.5 + i * 33.5} 326L${34 + i * 38} 366`).join("")} stroke="#17151c" strokeWidth="1.200" opacity=".14" />
      <path className="trim" d={`M300 366${"q-19 20-38 0".repeat(8)}l2-5${"q19 20 37.500 0".repeat(8)}z`} />
    </>
  ),
  tiles: <><Tiles from={353} to={369} shift /><Tiles from={339} to={354} /><Tiles from={326} to={340} shift /></>,
  tin: (
    <>
      {range(20).map((i) => {
        const a = 14 + i * 13.4, b = -4 + i * 15.2, rust = [2, 3, 9, 14, 15, 18].includes(i);
        return (
          <g key={i}>
            <path d={`M${a} 326h13.400L${b + 15.2} 367q-7.600 10-15.200 0z`} fill={i % 2 ? "#73828a" : "#a9b6bb"} />
            {i % 2 === 0 && <path d={`M${a + 5} 326L${b + 6} 368`} stroke="#dfe7e8" strokeWidth="2.200" opacity=".8" />}
            {rust && <path d={`M${b + 2} 367l2-${5 + (i % 4) * 2} 3 4 3-${4 + (i % 3) * 3} 3 ${6 + (i % 3) * 3}q-5 5-11 0z`} fill="#8f4f2c" opacity=".55" />}
            {i % 2 === 0 && <circle cx={b + 7.4 + (a - b) * 0.42} cy="350" r="1.500" fill="#46525a" />}
          </g>
        );
      })}
      <path d="M5 346h286" stroke="#4d5a62" strokeWidth="1.600" opacity=".55" />
    </>
  ),
  thatch: <><path d="M14 326H282L300 368H-4z" fill="#7d5722" /><Straw from={344} to={374} fill="#b68a41" seed={3} /><Straw from={334} to={360} fill="#c99c4f" seed={1} /><Straw from={326} to={346} fill="#dcb468" seed={4} /></>,
};
