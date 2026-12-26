// One small drawing per thing in things.js. Six places and a few shared movements (scene.css), nothing bespoke.
// Every place is clear of the sign, the price board, the keeper's face, the product and the words above y = 250.

const PLACE = {
  street: "translate(338 704)", // behind the stall, seen in the gap beside it
  beside: "translate(359 710)", // on the ground, next to the stool
  counter: "translate(56 558)", // in front of the keeper, left of the kettle
  stool: "translate(317 662)",
  sky: "translate(338 306)", // over the street, right of the sign
  head: "translate(96 438)",
};
const Star = ({ x, y, r, fill, i }) => (
  <g transform={`translate(${x} ${y})`}><g className="spark" style={{ "--i": i }}>
    {Array.from({ length: 10 }, (_, n) => { const a = n * Math.PI / 5, far = n % 2 ? r * .72 : r; return <path key={n} d={`M${Math.cos(a) * r * .28} ${Math.sin(a) * r * .28}L${Math.cos(a) * far} ${Math.sin(a) * far}`} stroke={fill} strokeWidth="2.400" strokeLinecap="round" />; })}
    <circle r="2.500" fill="#fff6d8" />
  </g></g>
);
const Wheel = ({ x, y = -7, r = 7 }) => <g><circle cx={x} cy={y} r={r} fill="#17151c" /><circle cx={x} cy={y} r={r * .42} fill="#8c8790" /></g>;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// id: [place, movement, drawing]. On the ground or the counter 0,0 is the middle of the base; in the sky it is the centre.
const DRAW = {
  train: ["street", "pass", () => (
    <>
      {range(7).map((n) => <g key={n} transform={`translate(${-126 * n - 80} 0)`}><path d="M0-58h122v48H0z" fill="#8f3440" /><path d="M0-24h122v5H0z" fill="#f0d9a8" /><path d="M0-62h122v6H0z" fill="#5f2430" />{range(6).map((w) => <path key={w} d={`M${8 + w * 19}-50h13v17h-13z`} fill="#ffd98a" />)}<Wheel x={20} /><Wheel x={38} /><Wheel x={84} /><Wheel x={102} /></g>)}
      <path d="M-18-58c0-4 0-4 3-4h40c12 0 21 18 22 40v12h-65z" transform="translate(-2 0)" fill="#a63d49" /><path d="M20-52h6c8 4 13 13 15 23H20z" fill="#bfe0e6" /><path d="M-18-24h62l1 5h-63z" fill="#f0d9a8" /><path d="M-12-50h22v17h-22z" fill="#ffd98a" /><circle cx="39" cy="-15" r="3.500" fill="#fff3c4" /><Wheel x={-4} /><Wheel x={26} />
      <path d="M-900 0H900" stroke="#4d4650" strokeWidth="2.500" />
    </>
  )],
  bus: ["street", "pass", () => (
    <>
      <path d="M-98-68c0-5 3-7 7-7H36c6 0 9 3 10 9l3 34v24H-98z" fill="#cf5a35" /><path d="M-98-32H49l0 6H-98z" fill="#ffe3b0" />
      {range(5).map((w) => <path key={w} d={`M${-90 + w * 21}-64h16v22h-16z`} fill="#ffd98a" />)}<path d="M18-64h17c3 0 5 1 5 4l2 20H18z" fill="#bfe0e6" /><path d="M-98-14H49v7H-98z" fill="#8f3820" /><circle cx="44" cy="-19" r="3.500" fill="#fff3c4" />
      <Wheel x={-70} y={-8} r={9} /><Wheel x={26} y={-8} r={9} />
    </>
  )],
  auto: ["street", "pass", () => (
    <>
      <path d="M-34-30c0-22 6-28 16-29H8c10 1 15 11 18 29z" fill="#2d2b33" /><path d="M-29-30c0-15 4-20 12-21h9v21zM-3-30v-21H7c6 1 9 9 11 21z" fill="#bfe0e6" opacity=".55" />
      <path d="M-36-31H26c8 2 13 8 14 21h-76z" fill="#f2b632" /><path d="M-36-16h76v6h-76z" fill="#2f7a4c" /><circle cx="36" cy="-21" r="3.500" fill="#fff3c4" /><path d="M-3-31v21" stroke="#c98d1c" strokeWidth="2" /><Wheel x={-22} y={-8} r={8} /><Wheel x={30} y={-7} r={7} />
    </>
  )],
  traffic: ["street", "rise", () => (
    <>
      <path d="M25-120h6V0h-6z" fill="#3c3743" /><rect x="13" y="-150" width="30" height="66" rx="7" fill="#23202a" stroke="#4e4856" strokeWidth="2" />
      <circle cx="28" cy="-137" r="7" fill="#ff5a48" /><circle cx="28" cy="-117" r="7" fill="#6b5220" /><circle cx="28" cy="-97" r="7" fill="#1f5137" /><circle cx="28" cy="-137" r="15" fill="#ff5a48" opacity=".22" />
    </>
  )],
  bicycle: ["street", "roll", () => (
    <g fill="none" stroke="#e2604a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {[-24, 27].map((x) => <g key={x} className="wheel"><circle cx={x} cy="-17" r="16" stroke="#d9d3cb" strokeWidth="2.400" /><path d={`M${x - 15}-17h30M${x}-32v30`} stroke="#8c8790" strokeWidth="1" /></g>)}
      <path d="M-24-17l12-21h28l-15 21h-25M-12-38L1-17M16-38l11 21M16-38l-3-9h9" /><path d="M-18-42h12" stroke="#2d2b33" strokeWidth="5" />
    </g>
  )],
  suitcase: ["beside", "drop", () => (
    <><path d="M-9-41v-9h18v9" fill="none" stroke="#3b2a2a" strokeWidth="3.500" /><rect x="-21" y="-42" width="42" height="40" rx="5" fill="#c98a3c" /><path d="M9-42h7c3 0 5 2 5 5v30c0 3-2 5-5 5H9z" fill="#a56d2a" /><path d="M-13-42h5v40h-5zM8-42h5v40H8z" fill="#6f4423" /><circle cx="0" cy="-22" r="5.500" fill="#4f9ba0" /><path d="M-16-2h6v3h-6zM10-2h6v3h-6z" fill="#17151c" /></>
  )],
  umbrella: ["beside", "drop", () => (
    <g transform="rotate(12)"><path d="M0-66v-6M0-8v3c0 8 11 8 11 0" fill="none" stroke="#e8d3a2" strokeWidth="3.500" strokeLinecap="round" transform="translate(0 0)" /><path d="M0-68c7 12 10 34 8 56l-4-3-4 4-4-4-4 3c-2-22 1-44 8-56z" fill="#d5473f" /><path d="M0-68c7 12 10 34 8 56l-4-3c1-20 0-40-4-53z" fill="#a83232" /><path d="M-9-34c6 3 12 3 18 0v5c-6 3-12 3-18 0z" fill="#f3dcb2" /></g>
  )],
  sun: ["sky", "rise", () => (
    <g className="turning"><circle r="42" fill="#ffcf5c" opacity=".16" /><circle r="21" fill="#ffc94f" />{range(10).map((n) => <path key={n} transform={`rotate(${n * 36})`} d="M-3.500-27L0-38l3.500 11z" fill="#ffb23e" />)}<path d="M-13-6c2-6 6-9 11-10" stroke="#fff0b8" strokeWidth="3.500" strokeLinecap="round" fill="none" /></g>
  )],
  fan: ["counter", "drop", () => (
    <><path d="M-14 0c0-6 6-8 14-8s14 2 14 8z" fill="#2f6f86" /><path d="M-2-14h4v8h-4z" fill="#2f6f86" /><circle cy="-31" r="21" fill="#17151c" opacity=".35" /><g transform="translate(0 -31)"><g className="spin">{range(3).map((n) => <path key={n} transform={`rotate(${n * 120})`} d="M0 0c-9-5-9-15-1-17 7 0 8 9 1 17z" fill="#8fd0d3" />)}</g></g><circle cy="-31" r="21" fill="none" stroke="#dfe9ea" strokeWidth="2" /><circle cy="-31" r="13" fill="none" stroke="#dfe9ea" strokeWidth="1" opacity=".6" /><circle cy="-31" r="4" fill="#f2b632" /></>
  )],
  blanket: ["stool", "drop", () => (
    <><path d="M-27-8c0-5 3-7 7-7h40c4 0 7 2 7 7v8h-54z" fill="#b8475a" /><path d="M-25-20c0-5 3-7 7-7h36c4 0 7 2 7 7s-3 6-7 6h-36c-4 0-7-1-7-6z" fill="#d86a72" /><path d="M-19-15h7V0h-7zM11-15h7V0h-7z" fill="#f3dcb2" /><path d="M-18-21h36" stroke="#f3dcb2" strokeWidth="2.500" strokeDasharray="5 4" /><path d="M14 0h13c1 9 0 17-1 24l-4-2-4 3-4-3c1-8 1-15 0-22z" fill="#9a3448" /></>
  )],
  crackers: ["sky", "stay", () => <><Star x={-14} y={8} r={24} fill="#ffcf5c" i={0} /><Star x={24} y={-20} r={20} fill="#ff7d6b" i={1} /><Star x={28} y={28} r={15} fill="#8fe0c8" i={2} /></>],
  "birthday-cap": ["head", "drop", () => <g transform="rotate(-8)"><path d="M-13 1L0-30 13 1C5 5-5 5-13 1z" fill="#e8607a" /><path d="M-9.500-8l16-7 2.700 6.500L-12 -1zM-3.500-22l6-2.500 2 5-8.500 4z" fill="#ffd061" /><circle cy="-31" r="4" fill="#8fe0c8" /></g>],
  balloons: ["sky", "rise", () => (
    <g className="sway"><path d="M-20-6C-16 18-4 26 0 46M4-18C4 8 2 26 0 46M25-2C20 18 6 28 0 46" fill="none" stroke="#f3dcb2" strokeWidth="1.300" />{[[-20, -18, "#f2b632"], [25, -14, "#58b0a4"], [3, -30, "#e8607a"]].map(([x, y, fill]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0 17C-10 11-14 3-14-3a14 15 0 0 1 28 0c0 6-4 14-14 20zM-3 20l3-4 3 4z" fill={fill} /><path d="M-7-4c0-4 2-7 5-8" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".6" fill="none" /></g>)}</g>
  )],
  trophy: ["counter", "drop", () => (
    <><path d="M-15-44h-9c0 12 5 18 13 19M15-44h9c0 12-5 18-13 19" fill="none" stroke="#d99a2b" strokeWidth="4" /><path d="M-16-50h32c0 18-5 30-16 31-11-1-16-13-16-31z" fill="#ffcf5c" /><path d="M16-50c0 18-5 30-16 31 5-6 8-18 8-31z" fill="#d99a2b" /><path d="M-3-20h6v9h-6z" fill="#d99a2b" /><path d="M-13-11h26V0h-26z" fill="#5b3428" /><path d="M-9-44c0 7 1 12 3 16" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" fill="none" /></>
  )],
  medal: ["counter", "drop", () => (
    <><path d="M-13-52h10L5-22h-8zM13-52H3L-5-22h8z" fill="#c2453b" /><path d="M13-52H3l-3 11 5 17z" fill="#8f2f2c" /><circle cy="-16" r="16" fill="#e5a634" /><circle cy="-16" r="12" fill="#ffd061" /><path d="M0-25l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L0-11l-5.600 3 1.200-6.200L-9-18.500l6.300-.8z" fill="#c9861f" /></>
  )],
  "cricket-bat": ["beside", "drop", () => (
    <><g transform="rotate(14)"><path d="M-3-84h6v26h-6z" fill="#3a2a33" /><path d="M-9-52c0-5 4-7 6-9h6c2 2 6 4 6 9v46c0 4-3 6-9 6s-9-2-9-6z" fill="#e3bf85" /><path d="M3-61c2 2 6 4 6 9v46c0 4-3 6-9 6 3-18 4-40 3-61z" fill="#c1965a" /></g><circle cx="-14" cy="-6" r="6.500" fill="#b92f33" /><path d="M-19-9c3 3 7 4 11 3" fill="none" stroke="#f3dcb2" strokeWidth="1.300" /></>
  )],
  football: ["beside", "roll", () => (
    <g className="wheel"><circle cy="-15" r="15" fill="#f4efe4" /><path d="M0-22l6 4.500-2.300 7h-7.400L-6-17.500zM0-30l5 2-5 4-5-4zM14-19l1 6-5 1-1-5zM-14-19l-1 6 5 1 1-5zM8-3l-5 3-1-5 4-2zM-8-3l5 3 1-5-4-2z" fill="#2d2b33" /></g>
  )],
  books: ["counter", "drop", () => (
    <><rect x="-26" y="-13" width="50" height="13" rx="2" fill="#b8473c" /><path d="M-22-10h46v7h-46z" fill="#f7ecd2" /><rect x="-21" y="-25" width="44" height="12" rx="2" fill="#3b7f86" /><path d="M-21-22h41v6h-41z" fill="#f7ecd2" /><g transform="rotate(-6 0 -25)"><rect x="-23" y="-37" width="42" height="11" rx="2" fill="#e0a13a" /><path d="M-19-34h38v5h-38z" fill="#f7ecd2" /></g></>
  )],
  pencil: ["counter", "drop", () => (
    <><path d="M-25-4l44-7 7 10-44 6z" fill="#17151c" opacity=".2" /><path d="M-22-44h34v42h-34z" fill="#fbf3df" transform="rotate(-5)" /><path d="M-15-35h20M-14-28h22M-14-21h16" stroke="#9aa9b8" strokeWidth="2" strokeLinecap="round" transform="rotate(-5)" /><g transform="translate(9 -4) rotate(28)"><path d="M-4-44h8v34h-8z" fill="#f2b632" /><path d="M1-44h3v34H1z" fill="#cf8f1e" /><path d="M-4-10h8L0 0z" fill="#ecd2a5" /><path d="M-1.500-4h3L0 0z" fill="#2d2b33" /><path d="M-4-51h8v7h-8z" fill="#e8808c" /></g></>
  )],
  laptop: ["counter", "drop", () => (
    <><path d="M-22-37c0-2 1-3 3-3h38c2 0 3 1 3 3v32h-44z" fill="#4c5661" /><path d="M-18-36h36v27h-36z" fill="#a8dbe0" /><path d="M-13-30h15M-13-24h22M-13-18h12" stroke="#3b7f86" strokeWidth="2.500" strokeLinecap="round" /><path d="M-29-5h58l-3 5h-52z" fill="#8d98a3" /></>
  )],
  phone: ["counter", "drop", () => <g transform="rotate(8)"><rect x="-13" y="-48" width="26" height="48" rx="4.500" fill="#23202a" /><rect x="-10.500" y="-44" width="21" height="38" rx="1.500" fill="#8fd0d3" /><path d="M-7-39h11c2 0 3 1 3 3v4c0 2-1 3-3 3h-6l-4 4v-4c-2 0-3-1-3-3v-4c0-2 1-3 2-3z" fill="#fff8ea" /><path d="M-3-17h9" stroke="#fff8ea" strokeWidth="4" strokeLinecap="round" /></g>],
  headphones: ["counter", "drop", () => <><path d="M-20-14c-3-20 7-32 20-32s23 12 20 32" fill="none" stroke="#e2604a" strokeWidth="5" strokeLinecap="round" /><rect x="-26" y="-22" width="13" height="22" rx="6" fill="#565064" /><rect x="13" y="-22" width="13" height="22" rx="6" fill="#565064" /><path d="M-14-19h4v16h-4zM10-19h4v16h-4z" fill="#8c8790" /></>],
  guitar: ["beside", "drop", () => (
    <g transform="rotate(10)"><path d="M-3-88h6v44h-6z" fill="#4a2d22" /><path d="M-5-98h10l-1 12h-8z" fill="#2f1d18" /><path d="M0-50c9 0 12 6 9 14-1 4 9 7 9 19C18-5 10 0 0 0s-18-5-18-17c0-12 10-15 9-19-3-8 0-14 9-14z" fill="#d38335" /><path d="M0-50c9 0 12 6 9 14-1 4 9 7 9 19C18-5 10 0 0 0c9-12 8-32 0-50z" fill="#a9601f" /><circle cy="-26" r="6" fill="#3a211c" /><path d="M-7-12H7v4H-7z" fill="#3a211c" /><path d="M-1.300-92v82M1.300-92v82" stroke="#f3dcb2" strokeWidth=".7" /></g>
  )],
  film: ["counter", "drop", () => (
    <><rect x="-25" y="-32" width="50" height="32" rx="2.500" fill="#2d2b33" /><path d="M-18-20h36M-18-12h24" stroke="#8c8790" strokeWidth="2.500" strokeLinecap="round" /><path d="M-25-32h50v7h-50z" fill="#f4efe4" /><path d="M-19-32h9l-4 7h-9zM-1-32h9l-4 7h-9zM17-32h8v2l-3 5h-9z" fill="#2d2b33" /><g transform="rotate(-14 -25 -33)"><path d="M-25-41h50v8h-50z" fill="#f4efe4" /><path d="M-22-41h9l5 8h-9zM-4-41h9l5 8H1zM14-41h9l2 4v4h-6z" fill="#2d2b33" /></g></>
  )],
  dog: ["beside", "walk", () => (
    <><path className="tail" d="M16-16c7-1 10-7 8-14" fill="none" stroke="#a9672f" strokeWidth="5" strokeLinecap="round" /><path d="M-13-26c6-3 14 0 20 4 8 5 11 12 10 22H-13z" fill="#c98341" /><path d="M-13-24h9V0h-9z" fill="#d99653" /><path d="M-14-4h11c2 0 2 4 0 4h-12c-2 0-2-4 1-4zM3-5h13c3 0 3 5 0 5H3c-3 0-3-5 0-5z" fill="#f4dfba" /><path d="M-24-44c4-6 18-6 21 1 3 6 1 17-6 19-5 2-9 1-11-1l-8-1c-3 0-4-5-1-7z" fill="#d99653" /><path d="M-24-34c4-1 9 1 9 5 0 3-3 4-6 3l-4-1c-3-1-2-6 1-7z" fill="#f4dfba" /><path d="M-8-47c7-1 10 6 8 17-5 0-8-6-8-17z" fill="#8a4f22" /><circle cx="-15" cy="-38" r="1.900" fill="#17151c" /><circle cx="-26" cy="-32" r="2.300" fill="#17151c" /><path d="M-11-25c4 2 7 1 9-1" stroke="#c2453b" strokeWidth="3" fill="none" /></>
  )],
  cat: ["beside", "walk", () => (
    <><path className="tail" d="M12-5c12 1 15-9 10-17" fill="none" stroke="#5c5563" strokeWidth="5" strokeLinecap="round" /><path d="M-10-26c10-3 24 6 24 26h-26c-4-8-3-20 2-26z" fill="#6f6777" /><path d="M-12-2h9c2 0 2 2 0 2h-9zM2-3h11v3H2z" fill="#f4efe4" /><path d="M-20-46l5 5c4-2 9-2 13 0l5-5c2 7 2 13 0 17-4 7-19 7-23 0-2-4-2-10 0-17z" fill="#7f7787" /><path d="M-18-42l3 3-3 3zM1-42l-3 3 3 3z" fill="#e8a0a0" /><circle cx="-13" cy="-33" r="2" fill="#d8e08a" /><circle cx="-4" cy="-33" r="2" fill="#d8e08a" /><path d="M-13-34.500v3M-4-34.500v3" stroke="#17151c" strokeWidth="1.500" /><path d="M-10-29h3l-1.500 2zM-18-28h-6M1-28h6" stroke="#f4efe4" strokeWidth="1" fill="#e8a0a0" /></>
  )],
  kite: ["sky", "rise", () => (
    <g className="sway"><path d="M-2 22C-14 34-6 42-24 58" fill="none" stroke="#f3dcb2" strokeWidth="1.300" /><g transform="rotate(18)"><path d="M0-32L24-4 0 28-24-4z" fill="#e2604a" /><path d="M0-32L24-4H0z" fill="#ffd061" /><path d="M0 28L-24-4H0z" fill="#58b0a4" /><path d="M0-32v60M-24-4c12-8 36-8 48 0" fill="none" stroke="#5b3428" strokeWidth="1.500" /><path d="M0 26l-7 12h14z" fill="#ffd061" /></g></g>
  )],
  flowers: ["counter", "drop", () => (
    <><path d="M-2-18l-9-14M0-18v-20M2-18l10-13" stroke="#4f9448" strokeWidth="2.500" fill="none" />{[[-13, -35, "#f2b632"], [13, -34, "#f07f8e"], [0, -43, "#fff3e0"]].map(([x, y, fill]) => <g key={x}>{range(6).map((n) => <circle key={n} cx={x + Math.cos(n * 1.047) * 5} cy={y + Math.sin(n * 1.047) * 5} r="4.200" fill={fill} />)}<circle cx={x} cy={y} r="3.400" fill="#c9702a" /></g>)}<path d="M-12-22h24l-3 19c0 2-2 3-4 3H-5c-2 0-4-1-4-3z" fill="#4f8f9a" /><path d="M4-22h8l-3 19c0 2-2 3-4 3H0c3-6 5-14 4-22z" fill="#356c77" /></>
  )],
  clock: ["counter", "drop", () => (
    <><path d="M-13-7l-6 7M13-7l6 7" stroke="#8a3a2c" strokeWidth="4" strokeLinecap="round" /><path d="M-21-42a8 8 0 0 1 12-7zM21-42a8 8 0 0 0-12-7z" fill="#e5a634" /><circle cy="-25" r="21" fill="#c2453b" /><circle cy="-25" r="16" fill="#fff8ea" /><path d="M0-38v3M0-15v3M-13-25h3M10-25h3" stroke="#8c8790" strokeWidth="2" /><path d="M0-25v-9" stroke="#2d2b33" strokeWidth="3" strokeLinecap="round" /><g transform="translate(0 -25)"><path className="spin slow" d="M0 0h10" stroke="#2d2b33" strokeWidth="2" strokeLinecap="round" /></g><circle cy="-25" r="2.200" fill="#2d2b33" /></>
  )],
  moon: ["sky", "rise", () => <><circle r="42" fill="#ffeec2" opacity=".1" /><path d="M8-27a27 27 0 1 0 18 39A23 23 0 0 1 8-27z" fill="#ffeec2" /><circle cx="-10" cy="4" r="3.500" fill="#e8d09a" /><circle cx="-2" cy="16" r="2.500" fill="#e8d09a" /><path d="M28-24l1.800 4.200L34-18l-4.200 1.800L28-12l-1.800-4.200L22-18l4.200-1.800zM16-4l1.200 2.800L20 0l-2.800 1.200L16 4l-1.200-2.800L12 0l2.800-1.200z" fill="#fff6d8" /></>],
  broom: ["beside", "drop", () => <g transform="rotate(13)"><path d="M-2.500-92h5v54h-5z" fill="#c98a3c" /><path d="M-8-40H8c2 14 6 26 8 40-10 3-22 3-32 0 2-14 6-26 8-40z" fill="#e8c56c" /><path d="M-8-40H8l2 9h-20z" fill="#c2453b" /><path d="M-6-28l-4 26M0-28v28M6-28l4 26" stroke="#b98f3a" strokeWidth="1.800" /></g>],
  dumbbell: ["beside", "drop", () => <><path d="M-14-16h28v6h-28z" fill="#b9b4bc" /><rect x="-21" y="-26" width="9" height="26" rx="3" fill="#3f6f9a" /><rect x="12" y="-26" width="9" height="26" rx="3" fill="#3f6f9a" /><rect x="-26" y="-21" width="6" height="16" rx="2.500" fill="#2b4f72" /><rect x="20" y="-21" width="6" height="16" rx="2.500" fill="#2b4f72" /></>],
};

export const placeOf = (id) => DRAW[id]?.[0] ?? "";

// Draws the thing only in the layer it belongs to.
export function Thing({ id, at, leaving = false }) {
  const [place, move, draw] = DRAW[id] ?? [];
  if (!at.includes(place)) return null;
  return <g transform={PLACE[place]}><g className={`thing ${move}${leaving ? " leaving" : ""}`}>{draw()}</g></g>;
}
