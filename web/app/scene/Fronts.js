// The front of the counter, from the board down to the street.
import { range } from "./draw";

const Sack = ({ x, grain, light }) => (
  <g transform={`translate(${x} 706)`}><path d="M-36-60h72c5 18 6 42 2 60h-76c-4-18-3-42 2-60z" fill="#c9a873" /><path d="M16-60h20c5 18 6 42 2 60H14c6-20 7-42 2-60z" fill="#a98652" /><path d="M-31-62c4-15 20-20 31-20s27 5 31 20z" fill={grain} /><path d="M-22-68c5-6 12-9 20-9" stroke={light} strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M-38-66c0-3 2-4 5-4 10 5 56 5 66 0 3 0 5 1 5 4s-2 6-5 6c-12 5-54 5-66 0-3 0-5-3-5-6z" fill="#e0c594" /></g>
);
const Tray = ({ x, y, kind }) => (
  <g transform={`translate(${x} ${y})`}>
    {kind === 0 && [[-24, 0], [-12, 0], [0, 0], [12, 0], [24, 0], [-18, -9], [-6, -9], [6, -9], [18, -9]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b - 6} r="6.500" fill="#e9962e" /><circle cx={a - 2} cy={b - 8} r="2" fill="#ffd07a" /></g>)}
    {kind === 1 && range(4).map((i) => <g key={i}><path d={`M${-29 + i * 15}-12h13v12h-13z`} fill={i % 2 ? "#f5e8cb" : "#9fc47a"} /><path d={`M${-29 + i * 15}-12h13v3h-13z`} fill="#fff" opacity=".8" /></g>)}
    {kind === 2 && [-22, -7, 8, 23].map((a) => <g key={a}><circle cx={a} cy="-7" r="7" fill="#8a3a18" /><path d={`M${a - 4}-9c1-2 2-3 4-3`} stroke="#d98352" strokeWidth="2" strokeLinecap="round" fill="none" /></g>)}
    {kind === 3 && [-21, 0, 21].map((a) => <g key={a} fill="none" stroke="#f08a24" strokeWidth="3"><circle cx={a} cy="-7" r="7.500" /><circle cx={a} cy="-7" r="3" /></g>)}
    <path d="M-36 0h72l-3 5h-66z" fill="#d3a044" />
  </g>
);
const Crate = ({ x, fill, light, leaf }) => (
  <g transform={`translate(${x} 706)`}>
    <path d="M-38-46h76v46h-76z" fill="#40251a" />
    {[[-15, -64], [0, -66], [15, -64], [-23, -55], [-8, -56], [8, -56], [23, -55], [-29, -45], [-14.500, -45], [0, -45], [14.500, -45], [29, -45], [-22, -28], [0, -28], [22, -28], [-12, -14], [12, -14]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b} r="9" fill={fill} /><path d={`M${a - 5} ${b - 1}c0-3 2-5 4-5`} stroke={light} strokeWidth="2.600" strokeLinecap="round" fill="none" />{leaf && <path d={`M${a + 1} ${b - 7}c1-4 4-5 8-4-2 4-5 5-8 4z`} fill="#4f9448" />}</g>)}
    {[-41, -27, -13].map((y) => <g key={y}><path d={`M-40 ${y}h80v11h-80z`} fill="#c99355" /><path d={`M-40 ${y}h80v2.500h-80z`} fill="#e6b87c" /><path d={`M-20 ${y + 7}h26M12 ${y + 6}h14`} stroke="#a06c37" strokeWidth="1.200" /></g>)}
    <path d="M-40-43h8v43h-8zM32-43h8v43h-8z" fill="#a56f39" /><path d="M-36-35v.1M-36-21v.1M-36-7v.1M36-35v.1M36-21v.1M36-7v.1" stroke="#4a2c18" strokeWidth="2.600" strokeLinecap="round" />
  </g>
);
const Bun = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-14 6c-3-22 31-22 28 0z" fill="#d98b3e" /><path d="M14 6c1-9-3-15-9-17 3 6 2 13 0 17z" fill="#b36a2a" /><path d="M-8-3c2-5 5-6 8-6.500" stroke="#ffdca0" strokeWidth="2.800" strokeLinecap="round" fill="none" /></g>;
const Roll = ({ x, y, turn }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-8" y="-24" width="16" height="50" rx="8" fill="#cf873a" /><path d="M3-23c5 2 5 6 5 10v31c0 4-1 7-5 8 2-16 2-33 0-49z" fill="#a9662a" /><path d="M-5-13l9-4M-5-3l9-4M-5 7l9-4" stroke="#ffe0a8" strokeWidth="2.800" strokeLinecap="round" /></g>;
const Slice = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-13 14v-18c-8-13 34-13 26 0v18z" fill="#a9662a" /><path d="M-10.500 14V-4c-6-9 27-9 21 0v18z" fill="#f7dfae" /><path d="M-4 0v.1M3-3v.1M5 5v.1M-3 7v.1" stroke="#dcb878" strokeWidth="2.400" strokeLinecap="round" /></g>;
const Basket = ({ x, children }) => (
  <g transform={`translate(${x} 706)`}>
    <path d="M-36-46h72l-4 14h-64z" fill="#4f2f17" />{children}
    <path d="M-38-37h76l-6 33c-.5 3-2 4-5 4h-54c-3 0-4.500-1-5-4z" fill="#b9793a" />
    {range(4).map((i) => <g key={i} fill="none" strokeWidth="5.500"><path d={`M-${36.5 - i * 1.4}-${29 - i * 7.4}H${36.5 - i * 1.4}`} stroke="#e0ac66" strokeDasharray="9 7" strokeDashoffset={i % 2 ? 8 : 0} /><path d={`M-${36.5 - i * 1.4}-${29 - i * 7.4}H${36.5 - i * 1.4}`} stroke="#8c5626" strokeDasharray="1.500 14.500" strokeDashoffset={(i % 2 ? 8 : 0) + 7} /></g>)}
    <rect x="-41" y="-41" width="82" height="8" rx="4" fill="#e6b56f" /><path d="M-37-35l5-4M-29-35l5-4M-21-35l5-4M-13-35l5-4M-5-35l5-4M3-35l5-4M11-35l5-4M19-35l5-4M27-35l5-4" stroke="#a56a30" strokeWidth="1.800" strokeLinecap="round" />
  </g>
);
const Wheel = ({ x }) => (
  <g transform={`translate(${x} 670)`}>
    {range(5).map((i) => <path key={i} d="M0-32V32" transform={`rotate(${i * 36 + 9})`} stroke="#d39a58" strokeWidth="3.600" />)}
    <circle r="31" fill="none" stroke="#c4864a" strokeWidth="6.500" /><circle r="35" fill="none" stroke="#1d1518" strokeWidth="3" /><path d="M-26-17A31 31 0 0 1-4-30.800" stroke="#f0c48a" strokeWidth="2" strokeLinecap="round" fill="none" />
    <circle r="8.500" fill="#8a5530" /><circle r="3.600" fill="#e2a53c" />
  </g>
);

export const FRONTS = {
  panels: <path className="panel" d="M24 592h76v94H24zM111 592h76v94h-76zM198 592h76v94h-76z" />,
  tiles: (
    <>
      <path className="panel" d="M20 588h258v104H20z" />
      {range(12).map((i) => <path key={i} d={`M${20 + i * 21.500} 610.750l10.750-10.750 10.750 10.750-10.750 10.750z`} fill={i % 2 ? "#f0c479" : "#4d93a3"} />)}
      <path d="M20 597h258M20 625h258" stroke="#f0c479" strokeWidth="2" opacity=".6" /><path className="counter" d="M104 634h4v58h-4zM190 634h4v58h-4z" />
    </>
  ),
  sacks: (
    <>
      <path className="panel" d="M20 588h258v30H20zM20 624h258v30H20zM20 660h258v30H20z" />
      <Sack x={60} grain="#f7ecd2" light="#fff" /><Sack x={149} grain="#d98a2f" light="#f5bd62" /><Sack x={238} grain="#a8362c" light="#d9654f" />
    </>
  ),
  glass_case: (
    <>
      <path d="M20 586h258v106H20z" fill="#d3a044" /><path d="M25 591h248v96H25z" fill="#7a3b2c" /><path className="caselight" d="M25 591h248v96H25z" fill="#ffcf7e" />
      {[[66, 630, 0], [149, 630, 1], [232, 630, 2], [66, 678, 3], [149, 678, 2], [232, 678, 0]].map(([x, y, kind]) => <Tray key={`${x}${y}`} x={x} y={y} kind={kind} />)}
      <path d="M25 637h248v4H25z" fill="#d3a044" /><path d="M52 591h20l-38 96H25v-28zM150 591h10l-38 96h-10z" fill="#fff" opacity=".13" />
    </>
  ),
  crates: (
    <>
      <path className="panel" d="M20 588h258v30H20zM20 624h258v30H20zM20 660h258v30H20z" />
      <Crate x={60} fill="#f0922e" light="#ffd08a" /><Crate x={149} fill="#8fb83a" light="#dcec9c" leaf /><Crate x={238} fill="#c4362c" light="#f5a08a" />
    </>
  ),
  baskets: (
    <>
      <path className="panel" d="M20 588h258v104H20z" /><path className="counter" d="M104 588h4v104h-4zM190 588h4v104h-4z" />
      <Basket x={60}><Bun x={-19} y={-56} /><Bun x={9} y={-59} /><Bun x={-21} y={-43} /><Bun x={2} y={-43} /><Bun x={23} y={-43} /></Basket>
      <Basket x={149}><Roll x={-22} y={-52} turn={-16} /><Roll x={22} y={-52} turn={18} /><Roll x={-8} y={-57} turn={-5} /><Roll x={8} y={-55} turn={7} /></Basket>
      <Basket x={238}><Slice x={-20} y={-51} /><Slice x={-8} y={-52} /><Slice x={5} y={-52} /><Slice x={19} y={-51} /></Basket>
    </>
  ),
  // The cart is its own counter, so the box behind it is left out and the street shows between the wheels.
  cart: (
    <>
      <path d="M28 636h242v66H28z" fill="#17151c" opacity=".42" /><ellipse cx="149" cy="705" rx="128" ry="6" fill="#17151c" opacity=".5" />
      <path d="M284 584h22c9 0 13 4 13 12" stroke="#8a5530" strokeWidth="7" strokeLinecap="round" fill="none" /><path d="M319 593v7" stroke="#e2a53c" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 636h210v9H44z" fill="#5b3428" /><path d="M145 640h8v64h-8z" fill="#5b3428" /><path d="M75 645h144v5H75z" fill="#3a211c" />
      <Wheel x={78} /><Wheel x={220} />
      <path className="counter" d="M10 574h278v66H10z" /><path className="panel" d="M14 579h270v13H14zM14 595h270v13H14zM14 611h270v13H14zM14 627h270v9H14z" />
      <path className="trim" d="M14 607h270v5H14z" /><path className="counter" d="M10 574h9v66h-9zM279 574h9v66h-9zM100 576h6v62h-6zM192 576h6v62h-6z" />
      <path d="M14.500 586v.1M14.500 602v.1M14.500 618v.1M14.500 632v.1M283.500 586v.1M283.500 602v.1M283.500 618v.1M283.500 632v.1M103 586v.1M103 602v.1M103 618v.1M103 632v.1M195 586v.1M195 602v.1M195 618v.1M195 632v.1" stroke="#e2a53c" strokeWidth="2.600" strokeLinecap="round" />
    </>
  ),
  // A standing eatery: a steel front with a ledge at elbow height, where people stand and eat
  steel_counter: (
    <>
      <path d="M10 574h278v128H10z" fill="#aeb8bb" /><path d="M10 574h278v10H10z" fill="#87939a" /><path d="M22 592h80v100H22zM109 592h80v100h-80zM196 592h80v100h-80z" fill="#c9d1d3" /><path d="M22 592h80v4H22zM109 592h80v4h-80zM196 592h80v4h-80z" fill="#8b959a" /><path d="M34 604l40 0-34 78h-6zM121 604l30 0-26 60h-4zM208 604l40 0-34 78h-6z" fill="#fff" opacity=".28" />
      <path d="M2 622h294v9H2z" fill="#eef2f2" /><path d="M2 629h294v4H2z" fill="#7c888e" /><path d="M34 633l8 14h-8zM264 633l-8 14h8z" fill="#7c888e" /><path className="panel" d="M10 690h278v12H10z" />
      <ellipse cx="66" cy="621" rx="24" ry="4.500" fill="#8b959a" /><ellipse cx="66" cy="619.500" rx="24" ry="4.500" fill="#f4f7f6" /><path d="M48 618c4-9 26-12 38-3-8 5-28 6-38 3z" fill="#e0a045" /><path d="M96 606h13l-1.500 16h-10z" fill="#d3dadc" /><path d="M95 604h15v3H95z" fill="#f4f7f6" /><path d="M222 606h13l-1.500 16h-10z" fill="#d3dadc" /><path d="M221 604h15v3h-15z" fill="#f4f7f6" />
    </>
  ),
};
