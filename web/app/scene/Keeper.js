// The shopkeeper: one pose, two people. `tool` is what the hand holds; it moves with the arm. `move` is what the arm does while the stall thinks.

function Man() {
  return (
    <>
      <path d="M52 566c0-46 4-66 22-75 6-3 11-5 12-11h18c1 6 6 8 12 11 18 9 23 29 23 75z" />
      <g className="head">
        <path className="face" d="M80 458c0-14 7-22 16-22s16 8 16 22c0 15-7 26-16 26s-16-11-16-26z" />
        <path className="cap" d="M79 452c-2-15 6-23 17-23s19 7 17 21c-9-5-22-5-34 2z" />
        <g className="look"><circle cx="90" cy="461" r="1.7" /><circle cx="102" cy="461" r="1.7" /><path d="M86.500 473c2.500-5 7.500-5 9.500-2.500 2-2.500 7-2.500 9.500 2.500-3 1.500-7 1.500-9.500-.5-2.500 2-6.500 2-9.500.5z" /><path className="mouth soft" d="M92 476.500c1.500 3 6.500 3 8 0z" /></g>
      </g>
      <path className="scarf" d="M80 486c7 9 25 9 33 0l5 5c-4 9-8 11-12 12l3 38-10 3-5-40c-9-1-16-6-19-13z" />
    </>
  );
}
function Woman() {
  return (
    <>
      <path className="blouse" d="M55 566c-1-44 3-65 20-74 6-3 10-5 11-11h20c1 6 5 8 11 11 17 9 21 30 20 74z" />
      <path className="face" d="M88 476h16v9c3 6 6 7 9 8-6 9-28 9-34 0 4-1 8-3 9-8z" />
      {/* The sari falls from her shoulder across to the waist */}
      <path className="sari" d="M54 566c0-12 0-22 2-31 26-4 44-21 54-46 6 2 12 4 16 8-3 28-22 53-48 69z" />
      <path className="zari" d="M56 535c26-4 44-21 54-46" /><path className="zari thin" d="M80 565c25-16 43-41 46-68" />
      <g className="head">
        <circle className="hair" cx="114" cy="457" r="9.500" />
        <g className="gajra">{[[107.500, 449], [112, 447], [117, 447.500], [121, 450.500], [123, 455]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.300" />)}</g>
        <path className="face" d="M80 457c0-14 7-22 16-22s16 8 16 22c0 14-7 26-16 26s-16-12-16-26z" />
        <path className="hair" d="M79 464c-4-20 4-33 17-33s21 13 17 33c0-9-4-17-12-22l-5-3-5 3c-8 5-12 13-12 22z" />
        <g className="look">
          <circle className="bindi" cx="96" cy="452" r="1.900" />
          <path className="brow" d="M86 456.500c2-1.800 5-1.800 7-.6M99 455.900c2-1.200 5-1.200 7 .6" /><circle cx="90" cy="461" r="1.800" /><circle cx="102" cy="461" r="1.800" />
          <path className="smile mouth" d="M90 471.500c2 3.800 10 3.800 12 0-4 .9-8 .9-12 0z" /><circle className="gold" cx="80.500" cy="468" r="1.900" /><circle className="gold" cx="111.500" cy="468" r="1.900" />
        </g>
      </g>
    </>
  );
}

export default function Keeper({ who, tool, cap, move }) {
  const woman = who === "woman";
  return (
    <g className={`owner ${woman ? "woman" : "man"}`}>
      {woman ? <Woman /> : <Man />}
      {cap}
      <g className="arm" data-move={move}>
        {woman ? <><path className="face" d="M124 499c12 1 23 4 34 6l-1 9c-14 1-25 0-36-3z" /><path className="blouse" d="M119 497c8-1 15 1 21 3l-2 14c-8 0-15-1-21-3z" /><path className="zari" d="M147 503l-1 11M150.500 503.500l-1 11" /></>
          : <path className="sleeve" d="M122 498c13 1 25 5 36 7l-2 11c-14 2-27 1-38-2z" />}
        {tool}
        <circle className="face hand" cx="159" cy="510" r="5.800" />
      </g>
    </g>
  );
}
