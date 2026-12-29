// MAKING is what the keeper is busy with: `tool` is in the hand and moves with the arm, `set` stands on the counter.
// `move` names what the hands do while the stall thinks (scene.css), and `busy` is drawn in front only then.
// SERVING lands along the counter when it is cheerful. Each is 18 wide and stands on 0,563.

const Laddu = ({ x, y }) => <g><circle cx={x} cy={y} r="7.200" fill="#e9962e" /><circle cx={x - 2} cy={y - 2.500} r="2.200" fill="#ffd07a" /></g>;
const Bun = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-8 0c-1-12 17-12 16 0z" fill="#d98b3e" /><path d="M8 0c0-5-2-8-5-9 2 4 2 7 1 9z" fill="#b36a2a" /><path d="M-4-5c1-2 3-3 5-3" stroke="#ffdca0" strokeWidth="1.800" strokeLinecap="round" fill="none" /></g>;
const JUICE = ["#ef8a2c", "#9cc13f", "#e0587c", "#f2c23a"];

export const MAKING = {
  kettle: { move: "pour", tool: (
    <g className="kettle signature">
      <path d="M136 558c-4-26 6-38 21-38s25 12 21 38z" /><path d="M174 545c8-2 9-14 15-20l5 4c-6 8-7 20-19 24z" />
      <path className="kettle-lid" d="M146 522c2-7 20-7 22 0zM154 516a3 3 0 0 1 6 0z" /><path className="handle" d="M141 526c-2-28 34-28 32 0" />
    </g>
  ), busy: <><path className="stream" d="M183 522c2 6 1 14 1 30" stroke="#d98a4a" strokeWidth="3.500" strokeLinecap="round" fill="none" /><g transform="translate(175 0)"><path d="M0 536h18l-2.500 27h-13z" fill="#e8f0ec" opacity=".8" /><path className="tea" d="M1.500 549h15l-1.300 13H2.800z" /></g></> },
  pot: { move: "stir", tool: <g className="signature"><path d="M160 506l-7 34" stroke="#cfd6d8" strokeWidth="3.500" strokeLinecap="round" /></g>, set: (
    <>
      <path d="M126 531h56c1 15-6 27-17 27h-22c-11 0-18-12-17-27z" fill="#c07a45" /><path d="M172 531h10c1 15-6 27-17 27h-8c10-4 15-14 15-27z" fill="#96582d" />
      <rect x="122" y="527" width="64" height="6" rx="3" fill="#e0a06a" /><path d="M118 534h7v5h-7zM183 534h7v5h-7z" fill="#5d3a26" /><path d="M133 537c0 7 2 12 6 16" stroke="#f0bf8d" strokeWidth="2.500" strokeLinecap="round" fill="none" />
    </>
  ) },
  griddle: { move: "stir", tool: <g className="signature"><path d="M160 506l6 26" stroke="#5a3b28" strokeWidth="4" strokeLinecap="round" /><path d="M162 530l11-2 3 12-12 2z" fill="#dfe5e6" /></g>, set: (
    <>
      <path d="M120 550h70l-3 8h-64z" fill="#7c888e" /><path d="M126 552v.1M184 552v.1" stroke="#c23a2c" strokeWidth="4" strokeLinecap="round" /><ellipse cx="155" cy="546" rx="42" ry="8" fill="#17151c" /><ellipse cx="155" cy="544" rx="42" ry="8" fill="#3a3a42" />
      <ellipse cx="142" cy="543.500" rx="21" ry="4.600" fill="#c9822f" /><ellipse cx="142" cy="543" rx="19.500" ry="4" fill="#f0bd66" /><path d="M131 543c3-2.500 19-2.500 22 0-3 2-19 2-22 0z" stroke="#d89a42" strokeWidth="1.200" fill="none" /><path d="M170 545c2-6 16-7 20-1-5 3-15 4-20 1z" fill="#e0a045" /><path d="M146 541l6-1 1 2.500-6 1z" fill="#fff8d2" />
    </>
  ) },
  scales: { move: "weigh", tool: <g className="signature"><path d="M157 508h13v3h-13z" fill="#d9dee0" /><path d="M167 502h18c3 0 3 13-2 15h-10c-5-2-7-8-6-15z" fill="#aab3b7" /><path d="M169 503c4-5 11-5 15 0z" fill="#d98a2f" /></g>, set: (
    <>
      <path d="M137 552h36l4 6h-44z" fill="#8a3f2c" /><path d="M153 528h4v25h-4z" fill="#d3a044" /><g className="beam"><path d="M126 531c18-7 40-7 58 0" stroke="#e5b659" strokeWidth="3.500" strokeLinecap="round" fill="none" />
      <path d="M126 531l-5 13h14l-7-13M184 531l-5 13h14l-7-13" stroke="#8d6a2c" strokeWidth="1.200" fill="none" /><path d="M118 544h20c-1 5-5 7-10 7s-9-2-10-7zM175 544h20c-1 5-5 7-10 7s-9-2-10-7z" fill="#e5b659" />
      <path d="M121 544c2-6 12-6 14 0z" fill="#f7ecd2" /><path d="M180 544v-8h10v8z" fill="#5f676c" /></g>
    </>
  ) },
  laddus: { move: "roll", tool: <g className="signature"><circle cx="164" cy="501" r="7.500" fill="#e9962e" /><circle cx="161.500" cy="498.500" r="2.200" fill="#ffd07a" /></g>, set: (
    <>
      {[[134, 541], [147, 541], [160, 541], [173, 541], [140.500, 531], [153.500, 531], [166.500, 531], [147, 521], [160, 521]].map(([x, y]) => <Laddu key={`${x}${y}`} x={x} y={y} />)}
      <path d="M122 546h63l-5 7h-53z" fill="#d3a044" /><path d="M122 546h63l-1 2.500h-61z" fill="#f0cc74" /><path d="M143 553h21l3 5h-27z" fill="#a47526" />
    </>
  ) },
  juicer: { move: "press",
    tool: <g className="signature"><circle cx="165" cy="501" r="7.500" fill="#f0922e" /><circle cx="165" cy="501" r="5.800" fill="#ffe0a0" /><circle cx="165" cy="501" r="4.900" fill="#f5a63c" /><path d="M165 496.500v9M161 498.800l8 4.400M161 503.200l8-4.400" stroke="#ffe0a0" strokeWidth="1" /></g>,
    set: (
      <>
        <path d="M137 517h34l-4 26h-26z" fill="#e9f0ee" opacity=".55" /><path d="M138.500 526h31l-2.600 17h-25.800z" fill="#ef8a2c" /><path d="M138.500 526c5-2 9 2 15 0s11 1 16 0l-.5 3.500h-30z" fill="#ffc062" />
        <path d="M170 521c13-2 13 17-1.500 16" stroke="#cfd6d8" strokeWidth="3" fill="none" /><path d="M135.500 515.500h37v3h-37z" fill="#f2f5f4" /><path d="M143 522l2 17" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        <path d="M139 543h30l5 15h-40z" fill="#b8382c" /><path d="M163 543h6l5 15h-8z" fill="#82231d" /><path d="M139 543h30l.8 2.500h-31.600z" fill="#e8776a" /><circle cx="152" cy="552" r="3.600" fill="#f2f5f4" /><path d="M152 552v-3" stroke="#3a3036" strokeWidth="1.400" />
        <circle cx="125" cy="551" r="7" fill="#f0922e" /><circle cx="125" cy="551" r="5.400" fill="#ffe0a0" /><circle cx="125" cy="551" r="4.500" fill="#f5a63c" /><path d="M125 547v8M121.500 549l7 4M121.500 553l7-4" stroke="#ffe0a0" strokeWidth=".9" />
      </>
    ),
  },
  tray: { move: "lift",
    tool: <g className="signature"><path d="M160 509l13-5M160 511l14 1" stroke="#cfd6d8" strokeWidth="2.400" strokeLinecap="round" /><g transform="translate(1 0) rotate(8 174 508)"><Bun x={176} y={512} /></g></g>,
    set: (
      <>
        <path d="M122 529v29M181 529v29" stroke="#8b959a" strokeWidth="2.600" strokeLinecap="round" />
        {[131, 147, 163].map((x) => <Bun key={x} x={x + 4} y={534} />)}{[131, 147, 163].map((x) => <Bun key={x} x={x + 4} y={552} />)}
        <path d="M118 533h67l-3 5h-61zM118 551h67l-3 5.500h-61z" fill="#56616a" /><path d="M118 533h67l-.8 1.800h-65.400zM118 551h67l-.8 1.800h-65.400z" fill="#c3cbce" />
      </>
    ),
  },
  cut_fruit: { move: "chop",
    tool: <g className="signature"><path d="M163 507l19 4.500c-3 4-12 5-20 2z" fill="#dfe5e6" /><path d="M163 507l19 4.500" stroke="#8b959a" strokeWidth="1.200" /><path d="M154 507l9 2.800" stroke="#4a2a1c" strokeWidth="4.500" strokeLinecap="round" /></g>,
    set: (
      <>
        <path d="M118 551h70l-3 7h-64z" fill="#b98046" /><path d="M118 551h70l-.8 2.200h-68.400z" fill="#e0ad6c" />
        <path d="M119 526h45a22.500 25 0 0 1-45 0z" fill="#2f7a3c" /><path d="M121 526h41a20.500 22.500 0 0 1-41 0z" fill="#dff0c0" /><path d="M123 526h37a18.500 20 0 0 1-37 0z" fill="#e0443e" />
        <path d="M131 531v2M138 530v2M145 530v2M152 531v2M135 537v2M141.500 538v2M148 537v2" stroke="#2b1a1a" strokeWidth="1.800" strokeLinecap="round" />
        <circle cx="175" cy="542" r="9" fill="#e0a52c" /><circle cx="175" cy="542" r="7.300" fill="#ffd95e" /><circle cx="175" cy="542" r="2.200" fill="#e0a52c" /><path d="M175 536v2M175 546v2M169 542h2M179 542h2M171 538l1 1M179 546l-1-1M179 538l-1 1M171 546l1-1" stroke="#d99a22" strokeWidth="1.200" strokeLinecap="round" />
      </>
    ),
  },
};

export const SERVING = {
  tea_glasses: { at: [28, 124, 148, 52], draw: <><path className="glass-body" d="M0 536h18l-2.500 27h-13z" /><path className="tea" d="M.8 543h16.400l-1.900 19H2.700z" /></> }, // `at`: with a kettle in the hand these stand on both sides of it
  tumblers: { draw: <><path d="M0 538h17l-2 25H2z" fill="#b9c0c3" /><path d="M11 538h4l-2 25h-3z" fill="#838d92" /><path d="M-1 536h19v3H-1z" fill="#e4e9ea" /></> },
  packs: { draw: <><path d="M0 540l3 2 3-2 3 2 3-2 3 2 3-2-1 23H1z" fill="#ffd061" /><ellipse cx="9" cy="553" rx="5" ry="5" fill="#c2453b" /></> },
  sweet_cups: { draw: <><path d="M0 549h18l-3 10c-1 3-2 4-4 4H7c-2 0-3-1-4-4z" fill="#c9693d" /><circle cx="9" cy="545" r="6.500" fill="#e9962e" /><circle cx="7" cy="543" r="2" fill="#ffd07a" /></> },
  juice_glasses: { draw: (i) => (
    <><path d="M9 529l4-10 4 1" stroke="#f7ecd2" strokeWidth="2" fill="none" /><path d="M1 526h16l-2 35c0 1.300-.8 2-2 2H5c-1.200 0-2-.7-2-2z" fill="#e8f0ec" opacity=".55" /><path d="M1.600 533h14.800l-1.700 27.500c0 .8-.5 1.200-1.300 1.200H4.600c-.8 0-1.300-.4-1.300-1.200z" fill={JUICE[i]} /><path d="M4.600 536l1 21" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" opacity=".6" /></>
  ) },
  buns: { draw: <><path d="M1 559c-2-19 18-19 16 0z" fill="#d98b3e" /><path d="M17 559c0-8-2-12-6-14 2 5 2 10 1 14z" fill="#b36a2a" /><path d="M5 551c1-3 2.500-4 4.500-4.500" stroke="#ffdca0" strokeWidth="2" strokeLinecap="round" fill="none" /><path d="M-1 558.500h20l-3 4.500H2z" fill="#f7ecd2" /><path d="M-1 558.500h20l-.7 1.300h-18.600z" fill="#cbb084" /></> },
  fruit_cups: { draw: <>
    <path d="M12 545l5-13" stroke="#e6b87c" strokeWidth="1.800" strokeLinecap="round" /><path d="M1 545l2-6 6-1 1 7z" fill="#e0443e" /><path d="M8 545l0-8 6 0 2 8z" fill="#ffd34f" /><path d="M5 540l4-6 4 5-3 4z" fill="#9cc13f" />
    <path d="M0 544h18l-2.500 17c-.2 1.300-1 2-2.200 2H4.700c-1.200 0-2-.7-2.200-2z" fill="#f4ead2" /><path d="M13 544h5l-2.500 17c-.2 1.300-1 2-2.200 2H11z" fill="#d6c49e" /><path d="M.7 549h16.600l-.8 5H1.500z" fill="#5d9a48" />
  </> },
};
