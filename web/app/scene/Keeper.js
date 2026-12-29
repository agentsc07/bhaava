// The shopkeepers. One pose and one arm for all, so every tool in Work.js and Trades.js fits every hand. Ten people: their build, skin, hair and dress are their own.
// `tool` is what the hand holds; it moves with the arm. `move` is what the arm does while the stall thinks. `standing` adds the legs, for a doorstep.

const INK = "#1f1820";
// Shoulders and chest, from one side to the other.
const body = (l, r, top = 495) => `M${l} 568C${l} 524 ${l + 4} ${top + 8} ${l + 22} ${top}C${l + 30} ${top - 4} 86 489 87 478H105C106 489 ${r - 28} ${top - 4} ${r - 20} ${top}C${r - 4} ${top + 8} ${r} 524 ${r} 568Z`;
const FACE = "M80 457c0-14 7-22 16-22s16 8 16 22c0 14-7 26-16 26s-16-12-16-26z", BROAD = "M78 457c0-15 8-23 18-23s18 8 18 23c0 16-8 27-18 27s-18-11-18-27z";
const LONG = "M118 495c15 1 28 6 39 9l-2 12c-15 2-28 1-39-2z", SHORT = "M117 495c10-1 20 2 27 5l-3 15c-9 1-17 0-25-3z", BARE = "M124 499c12 1 23 4 34 6l-1 9c-14 1-25 0-36-3z";

const Eyes = ({ brow = INK, size = 1.8 }) => <><path d="M85.500 456.500c2-2 5.500-2 7.500-.6M99 455.900c2-1.400 5.500-1.400 7.500.6" stroke={brow} strokeWidth="1.700" strokeLinecap="round" fill="none" /><circle cx="90" cy="461" r={size} fill={INK} /><circle cx="102" cy="461" r={size} fill={INK} /></>;
const Smile = ({ fill = "#7a1f2a" }) => <path className="mouth" d="M90 471.500c2 3.800 10 3.800 12 0-4 .9-8 .9-12 0z" fill={fill} />;
const Glasses = ({ line = "#2a2228", r = 5.6 }) => <g fill="#fff" fillOpacity=".22" stroke={line} strokeWidth="1.500"><circle cx="89.500" cy="461" r={r} /><circle cx="102.500" cy="461" r={r} /><path d={`M${89.5 + r} 460h${13 - 2 * r}M${89.5 - r} 460l-4-1M${102.5 + r} 460l4-1`} fill="none" /></g>;
const Ears = ({ fill, x = 0 }) => <path d={`M${80 - x} 456c-4-1-5 8 0 10zM${112 + x} 456c4-1 5 8 0 10z`} fill={fill} />;
const Nose = () => <path d="M96.500 461.500c.4 2.500 1.400 3.700 0 4.500" stroke={INK} strokeWidth="1.200" strokeLinecap="round" fill="none" opacity=".45" />;
const Moustache = ({ fill }) => <path d="M86 473.500c2.500-5.500 7.500-5.500 10-2.800 2.500-2.700 7.500-2.700 10 2.800-3 1.600-7.500 1.400-10-.7-2.500 2.100-7 2.300-10 .7z" fill={fill} />;

// Each: skin, sleeve ([path, colour, cuff]), torso and head. lower: [what covers the legs, its colour, its border].
const PEOPLE = {
  woman: { skin: "#ad6d49", sleeve: [SHORT, "var(--blouse)", "#e8b75a"], lower: ["sari", "var(--sari)", "#e8b75a"],
    torso: (
      <>
        <path className="blouse" d={body(55, 126)} /><path d="M86 479h20c0 9 4 11 8 12-6 10-30 10-36 0 4-1 8-3 8-12z" fill="#ad6d49" />
        <path className="sari" d="M54 568c0-12 0-24 2-33 26-4 44-21 54-46 6 2 12 4 16 8-3 28-22 55-48 71z" /><path className="zari" d="M56 535c26-4 44-21 54-46" /><path className="zari thin" d="M80 567c25-16 43-43 46-70" />
      </>
    ),
    head: (
      <>
        <circle cx="114" cy="457" r="9.500" fill="#1c141a" /><path d="M107.500 449v.1M112 447v.1M117 447.500v.1M121 450.500v.1M123 455v.1" stroke="#f6ead2" strokeWidth="4.800" strokeLinecap="round" />
        <path d={FACE} fill="#ad6d49" /><path d="M79 464c-4-20 4-33 17-33s21 13 17 33c0-9-4-17-12-22l-5-3-5 3c-8 5-12 13-12 22z" fill="#1c141a" />
        <Eyes /><Nose /><circle cx="96" cy="452" r="1.900" fill="#b3202e" /><Smile /><circle cx="80.500" cy="468" r="1.900" fill="#ffcf73" /><circle cx="111.500" cy="468" r="1.900" fill="#ffcf73" />
      </>
    ) },
  man: { skin: "#7a4c37", sleeve: [LONG, "#46657a", "#36505f"], lower: ["trousers", "#3a3540"],
    torso: (
      <>
        <path d={body(52, 127)} fill="#46657a" /><path d="M86 479h20l-2 12-8 7-8-7z" fill="#7a4c37" />
        <path d="M76 488c8 12 32 12 40 0l6 6c-4 9-9 12-14 13l4 44-13 3-5-46c-11-1-19-6-23-14z" fill="#b8352f" /><path d="M80 494c9 9 25 9 33 0M100 512l11-1M101 524l11-1M102 536l11-1M104 507l4 46" stroke="#f3dcb2" strokeWidth="1.500" fill="none" opacity=".85" />
      </>
    ),
    head: (
      <>
        <Ears fill="#6b412f" /><path d={FACE} fill="#7a4c37" /><path d="M79 457c-3-18 6-27 18-27s19 9 16 26c-2-6-4-9-8-11-7 1-15 0-19-2-4 3-6 8-7 14z" fill="#1c141a" />
        <Eyes /><Nose /><Moustache fill="#1c141a" /><path className="mouth soft" d="M92 476c1.500 3 6.500 3 8 0z" fill="#4a1f1f" />
      </>
    ) },
  grandmother: { skin: "#b57e57", sleeve: [SHORT, "#8c2f3c", "#e8b75a"], lower: ["sari", "#f1e8d6", "#a8323e"], stoop: "translate(5 22) scale(.96)",
    torso: (
      <>
        <path d={body(60, 122, 499)} fill="#8c2f3c" /><path d="M87 479h18c0 9 4 12 8 14-6 9-28 9-34 0 4-2 8-5 8-14z" fill="#b57e57" />
        <path d="M59 568c-1-14 0-24 3-33 24-4 40-20 49-43 6 2 9 5 12 9-3 26-19 51-42 67z" fill="#f1e8d6" /><path d="M61 536c24-4 41-20 50-44M84 566c22-16 37-40 40-65" stroke="#a8323e" strokeWidth="4" fill="none" /><path d="M66 551c20-6 36-18 46-36" stroke="#d6c8b0" strokeWidth="1.500" fill="none" />
      </>
    ),
    head: (
      <>
        <circle cx="113" cy="466" r="8.500" fill="#cfcac8" /><path d="M107 461c4 1 9 6 10 11" stroke="#a9a3a4" strokeWidth="1.300" fill="none" /><path d={FACE} fill="#b57e57" />
        <path d="M79 463c-4-19 4-31 17-31s21 12 17 31c-1-10-7-19-17-23-10 4-16 13-17 23z" fill="#e6e2df" /><path d="M96 432v8M88 437c-4 4-6 9-7 14M104 437c4 4 6 9 7 14" stroke="#b9b3b3" strokeWidth="1.200" fill="none" />
        <Eyes brow="#cfcac8" size={1.6} /><Glasses line="#7a4a2a" r={6} /><Nose /><circle cx="96" cy="451" r="1.700" fill="#8f2030" /><path d="M84.500 470c1 3 2.500 5 4.500 6.500M107.500 470c-1 3-2.500 5-4.500 6.500M82 465l-2 1.500M110 465l2 1.500" stroke="#7d5036" strokeWidth="1.100" strokeLinecap="round" fill="none" /><Smile fill="#7a2a2a" /><circle cx="80" cy="470" r="1.800" fill="#ffcf73" /><circle cx="112" cy="470" r="1.800" fill="#ffcf73" />
      </>
    ) },
  young_man: { skin: "#8f5a3b", sleeve: [SHORT, "#e8a02c", "#c47f18"], lower: ["trousers", "#2f3f5c"],
    torso: (
      <>
        <path d={body(60, 124, 496)} fill="#e8a02c" /><path d="M86 479h20c-1 8-3 12-10 14-7-2-9-6-10-14z" fill="#8f5a3b" /><path d="M85 488c4 9 18 9 22 0" stroke="#c47f18" strokeWidth="2.600" fill="none" />
        <path d="M72 496l42 70h-9l-39-62z" fill="#2a2f42" />
      </>
    ),
    head: (
      <>
        <Ears fill="#7f4e33" /><path d={FACE} fill="#8f5a3b" /><path d="M80 459c-1-6 0-10 2-13h28c2 3 3 7 2 13-2-3-3-6-3-9H83c0 3-1 6-3 9z" fill="#1c141a" />
        <path d="M78 449c-2-14 7-22 18-22s20 8 18 21c-9-4-26-4-36 1z" fill="#c23a2c" /><path d="M78 449c10-5 27-5 36-1 7 1 13 3 15 6-8 0-14-1-20-3-10-2-20-1-31-2z" fill="#8f2318" /><circle cx="96" cy="428" r="1.800" fill="#8f2318" /><path d="M96 429v15" stroke="#8f2318" strokeWidth="1.100" />
        <Eyes /><Nose /><Smile /><path d="M91 479q5 2 10 0" stroke="#1c141a" strokeWidth="1.600" strokeLinecap="round" fill="none" opacity=".55" />
      </>
    ) },
  hijab: { skin: "#cf9a72", sleeve: [LONG, "#6b4a86", "#8f6aae"], lower: ["skirt", "#59407a"],
    torso: <><path d={body(56, 126)} fill="#6b4a86" /><path d="M96 512v54" stroke="#8f6aae" strokeWidth="1.800" /><path d="M96 522v.1M96 536v.1M96 550v.1" stroke="#e7d4f0" strokeWidth="3" strokeLinecap="round" /></>,
    head: (
      <>
        <path d="M74 460c-3-22 8-34 22-34s25 12 22 34c-1 14 2 22 8 32-9 14-22 22-34 22s-20-6-26-16c6-12 9-22 8-38z" fill="#3f9c94" /><path d="M82 459c0-12 6-19 14-19s14 7 14 19c0 13-6 23-14 23s-14-10-14-23z" fill="#cf9a72" />
        <path d="M80 456c1-13 7-20 16-20s15 7 16 20c-3-9-8-14-16-14s-13 5-16 14z" fill="#2f7f79" /><path d="M110 470c-3 14-16 23-36 25M112 478c1 10-6 22-19 32" stroke="#2f7f79" strokeWidth="2" strokeLinecap="round" fill="none" /><circle cx="80" cy="492" r="2" fill="#f2d58a" />
        <Eyes /><Nose /><Smile />
      </>
    ) },
  turban: { skin: "#b87d54", sleeve: [LONG, "#2d3f66", "#c9ced6"], lower: ["trousers", "#d8cdb8"],
    torso: <><path d={body(44, 132, 494)} fill="#2d3f66" /><path d="M84 482h24l-4 12-8 4-8-4z" fill="#f2ead8" /><path d="M96 498v68" stroke="#1d2a48" strokeWidth="2" /><path d="M96 512v.1M96 528v.1M96 544v.1" stroke="#f2c66a" strokeWidth="3.400" strokeLinecap="round" /></>,
    head: (
      <>
        <path d={BROAD} fill="#b87d54" /><path d="M77 456c1 10 5 13 11 12 4-3 12-3 16 0 6 1 10-2 11-12 3 20-4 37-19 37s-22-17-19-37z" fill="#241a1c" />
        <path d="M73 451c-5-21 8-33 24-33s28 12 22 33c-6-7-13-11-22-12-10 1-18 5-24 12z" fill="#e07b22" /><path d="M97 439c-8-6-16-6-23 1M97 439c9-7 17-6 22 1M97 439c-7-10-13-13-20-10M97 439c7-10 14-13 20-9M97 439c-4-9-4-15-1-20" stroke="#b4560f" strokeWidth="1.900" strokeLinecap="round" fill="none" />
        <Eyes /><Nose /><Moustache fill="#241a1c" /><path className="mouth" d="M92 475.500c1.500 2.600 6.500 2.600 8 0z" fill="#a34a48" />
      </>
    ) },
  moustache: { skin: "#a76d47", sleeve: [SHORT, "#dfe6e2", "#a9bcb8"], lower: ["trousers", "#6a5a4a"],
    torso: (
      <>
        <path d="M46 568c-3-28 2-60 26-73 8-4 14-7 15-16h18c1 9 7 12 15 16 22 12 20 45 16 73z" fill="#dfe6e2" /><path d="M58 508v60M70 500v68M82 494v74M110 494v74M122 500v68M50 520h84M48 536h86M47 552h88" stroke="#8fb0b0" strokeWidth="1.200" opacity=".7" />
        <path d="M86 479h20l-10 18z" fill="#a76d47" /><path d="M86 480l10 17-12 7-6-12zM106 480l-10 17 12 7 6-12z" fill="#f4f7f4" /><path d="M66 520h17v16H66z" fill="#cfd9d5" /><path d="M71 515v12M76 516v11" stroke="#2b5a8c" strokeWidth="2.200" strokeLinecap="round" />
      </>
    ),
    head: (
      <>
        <Ears fill="#96603d" x={1.5} /><path d={BROAD} fill="#a76d47" /><path d="M77 463c-3-8-3-14 1-20 3 2 5 4 5 7-3 3-5 8-6 13zM115 463c3-8 3-14-1-20-3 2-5 4-5 7 3 3 5 8 6 13z" fill="#c9c5c4" /><path d="M87 440c5-3 12-3 17-1" stroke="#d79a72" strokeWidth="2" strokeLinecap="round" fill="none" />
        <Eyes brow="#b9b4b3" /><Glasses /><Nose /><Moustache fill="#d6d2d0" /><path className="mouth soft" d="M92 476.500c1.500 3 6.500 3 8 0z" fill="#5a2424" />
      </>
    ) },
  student: { skin: "#6f4430", sleeve: [LONG, "#4f7fae", "#a8c6e0"], lower: ["trousers", "#efe6d4"],
    torso: (
      <>
        <path d={body(61, 122, 497)} fill="#f3ead8" /><path d="M86 479h20c-1 9-4 13-10 15-6-2-9-6-10-15z" fill="#6f4430" /><path d="M61 568c-1-44 3-64 25-73l-2 73zM122 568c1-44-3-64-22-72l6 72z" fill="#4f7fae" /><path d="M75 499c3 22 3 46 2 69M112 500c-1 22 0 46 1 68" stroke="#d1512f" strokeWidth="6" fill="none" /><path d="M96 514l4 5-4 5-4-5z" fill="#d1512f" />
      </>
    ),
    head: (
      <>
        <path d="M108 440c18 4 16 30 13 50 0 9-4 17-8 21-3-7-2-14-1-22-3-14-4-30-4-49z" fill="#1c141a" /><path d="M110 494l12 1-1 6-12-1z" fill="#ff8a5a" />
        <path d={FACE} fill="#6f4430" /><path d="M79 461c-4-19 5-31 17-31s21 12 17 31c-1-7-3-11-6-13-8 3-19 1-24-6-3 4-4 11-4 19z" fill="#1c141a" />
        <Eyes size={2} /><Nose /><Smile fill="#5f1a24" /><circle cx="80.500" cy="469" r="1.700" fill="#e9eef0" /><circle cx="111.500" cy="469" r="1.700" fill="#e9eef0" />
      </>
    ) },
  apron: { skin: "#d6a27a", sleeve: [SHORT, "#f4efe4", "#cfc5b4"], lower: ["trousers", "#3f4d5a"],
    torso: (
      <>
        <path d={body(55, 127)} fill="#f4efe4" /><path d="M86 479h20l-10 17z" fill="#d6a27a" /><path d="M86 480l10 16-11 6-6-10zM106 480l-10 16 11 6 6-10z" fill="#fffaf0" />
        <path d="M76 520h40v14c6 2 9 6 10 12v22H58v-22c2-6 8-10 18-12z" fill="#2f6b52" /><path d="M78 521l-3-27M114 521l3-26" stroke="#2f6b52" strokeWidth="5" /><path d="M76 520h40v4H76zM84 545h26v2.500H84z" fill="#6fae8e" />
      </>
    ),
    head: (
      <>
        <path d="M78 452c-7 12-5 26 0 32 7 4 10 0 9-6l-3-24zM114 452c7 12 5 26 0 32-7 4-10 0-9-6l3-24z" fill="#4a2a1c" /><path d={FACE} fill="#d6a27a" /><path d="M79 462c-4-19 5-31 17-31s21 12 17 31c-1-9-5-15-11-18-8 5-18 6-23 18z" fill="#4a2a1c" />
        <path d="M78 447c2-12 9-18 18-18s16 6 18 18c-11-8-25-8-36 0z" fill="#d1512f" /><path d="M85 437v.1M93 434v.1M101 434.500v.1M108 438v.1" stroke="#fff1d8" strokeWidth="2.600" strokeLinecap="round" />
        <Eyes brow="#4a2a1c" /><Nose /><Smile fill="#a03040" />
      </>
    ) },
  veshti: { skin: "#573424", sleeve: [SHORT, "#fbf6ea", "#d8cdb8"], lower: ["veshti", "#fbf6ea", "#d9a72e"],
    torso: (
      <>
        <path d={body(51, 129, 494)} fill="#fbf6ea" /><path d="M86 479h20l-10 19z" fill="#573424" /><path d="M86 480l10 18-12 5-6-10zM106 480l-10 18 12 5 6-10z" fill="#fff" /><path d="M96 500v40" stroke="#d8cdb8" strokeWidth="1.600" />
        {/* The folded angavastram on his shoulder, with the same gold and green edge as his veshti */}
        <path d="M58 498c5-5 12-8 20-9 3 22 4 44 2 62l-20 2c2-20 1-38-2-55z" fill="#f1e7d2" /><path d="M62 552l17-2M60 546l20-2" stroke="#d9a72e" strokeWidth="3.500" /><path d="M75 490c3 20 4 38 3 54" stroke="#2f7a4c" strokeWidth="3" fill="none" />
        <path d="M51 551c25 5 53 5 78 0v17H51z" fill="#efe4cc" /><path d="M51 554c25 5 53 5 78 0" stroke="#d9a72e" strokeWidth="4" fill="none" /><path d="M51 559c25 5 53 5 78 0" stroke="#2f7a4c" strokeWidth="2" fill="none" />
      </>
    ),
    head: (
      <>
        <Ears fill="#4a2b1d" x={1.5} /><path d={BROAD} fill="#573424" /><path d="M77 456c-3-18 7-27 20-27s22 10 18 27c-2-7-5-11-9-12-8-3-16-2-23 1-3 3-5 6-6 11z" fill="#171114" /><path d="M84 436c6-4 15-5 22-2" stroke="#3a2f36" strokeWidth="1.800" strokeLinecap="round" fill="none" />
        <Eyes /><Nose /><path d="M84 474c2-7 9-7 12-3.500 3-3.500 10-3.500 12 3.500-4 2.200-9 1.600-12-.8-3 2.400-8 3-12 .8z" fill="#171114" /><path className="mouth soft" d="M92 477c1.500 3 6.500 3 8 0z" fill="#3d1514" />
      </>
    ) },
};

const Shoes = ({ fill = "#2a2228" }) => <path d="M66 703c0-7 5-10 11-10h10v10zM114 703c0-7-5-10-11-10H95v10z" fill={fill} />;
const Lower = ({ kind, fill, edge }) => (kind === "trousers" ? <><Shoes fill="#f0ebe2" /><path d="M58 560h66l-7 136H97l-5-96-6 96H66z" fill={fill} /><path d="M92 600v-24" stroke={INK} strokeWidth="1.500" opacity=".35" /></>
  : <><Shoes fill="#6b3a28" /><path d={kind === "veshti" ? "M52 560h76l-8 136H62z" : "M56 560h70c4 40 5 90 2 136H54c-3-46-2-96 2-136z"} fill={fill} />{edge && <path d={kind === "veshti" ? "M96 562c8 44 10 92 8 133M62 692h58" : "M54 692h74M100 562c-10 40-14 84-12 130"} stroke={edge} strokeWidth="4" fill="none" />}<path d="M76 580c-3 36-4 72-3 108M112 584c3 34 3 70 1 104" stroke={INK} strokeWidth="1.500" opacity=".16" fill="none" /></>);

export default function Keeper({ who, tool, cap, move, standing }) {
  const { skin, sleeve: [sleeve, cloth, cuff], torso, head, lower, stoop } = PEOPLE[who] ?? PEOPLE.woman;
  return (
    <g className="owner">
      {standing && <Lower kind={lower[0]} fill={lower[1]} edge={lower[2]} />}
      <g transform={stoop}>{torso}<g className="head">{head}</g></g>
      {cap}
      <g className="arm" data-move={move}>
        <path d={BARE} fill={skin} /><path d={sleeve} fill={cloth} /><path d={sleeve === LONG ? "M154 504l-1.500 11.500" : "M142 500.500l-2.500 14"} stroke={cuff} strokeWidth="3" />
        {who === "turban" && <path d="M151 503.500l-1.500 12" stroke="#e8edf0" strokeWidth="2.600" />}{["woman", "grandmother"].includes(who) && <path d="M149 503.500l-1 11M152.500 504l-1 11" stroke="#e8b75a" strokeWidth="1.900" />}
        {tool}
        <circle className="hand" cx="159" cy="510" r="5.800" fill={skin} />
      </g>
    </g>
  );
}
