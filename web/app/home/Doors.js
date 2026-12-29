// The two ways in, painted on the wall beside the stall: a shop's rolling shutter, and an office door with its mango leaves. Hovering opens them a little.
const SLATS = Array.from({ length: 15 }, (_, i) => i);

export function ShopDoor() {
  return (
    <svg className="door shopdoor" viewBox="0 0 200 300" aria-hidden="true">
      <defs><clipPath id="opened"><path d="M18 30h164v262H18z" /></clipPath><linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0a24a" /><stop offset="1" stopColor="#ffd58a" /></linearGradient></defs>
      <path d="M6 18h188v276H6z" fill="#4a2a20" /><path d="M18 30h164v262H18z" fill="url(#inside)" />
      <g clipPath="url(#opened)">
        <path d="M18 168h164v6H18z" fill="#8c4b25" /><path d="M34 168v-18h18v18M60 168v-24h14v24M84 168v-15h22v15M118 168v-26h16v26M144 168v-17h20v17" fill="#b5382f" /><path d="M60 156h14v6H60zM118 154h16v7h-16z" fill="#fff1d8" />
        <path d="M18 226h164v66H18z" fill="#125049" /><path d="M12 218h176v11H12z" fill="#6d3a24" />
        <path d="M44 218c-5-16-8-24-2-30h30c6 6 3 14-2 30z" fill="#cf7448" /><path d="M128 218v-20h34v20z" fill="#fff1d8" /><path d="M128 204h34v7h-34z" fill="#b5382f" />
        <path d="M38 292v-46h30v46M85 292v-46h30v46M132 292v-46h30v46" fill="none" stroke="#1f7a74" strokeWidth="4" />
        <g className="roller"><path d="M18-80h164v226H18z" fill="#c9d0d2" />{SLATS.map((n) => <path key={n} d={`M18 ${-74 + n * 15}h164v4H18z`} fill="#8b959a" />)}<path d="M18 138h164v10H18z" fill="#6f7a80" /><path d="M88 141h24v14H88z" fill="none" stroke="#4d565b" strokeWidth="4" /></g>
      </g>
      <path d="M0 292h200v8H0z" fill="#8f8172" />
    </svg>
  );
}
const LEAVES = [[24, 34], [44, 40], [64, 44], [84, 46], [104, 46], [124, 46], [144, 43], [164, 39], [180, 34]];
export function BrandDoor() {
  return (
    <svg className="door branddoor" viewBox="0 0 200 300" aria-hidden="true">
      <path d="M6 18h188v276H6z" fill="#3a2430" /><path d="M20 32h160v260H20z" fill="#ffd58a" />
      <path d="M52 292v-96h96v96" fill="#e79b45" /><path d="M44 196h112v9H44z" fill="#6d3a24" /><path d="M66 196v-44h68v44z" fill="#17151c" /><path d="M72 158h56v32H72z" fill="#1f7a74" /><path d="M78 184v-9h8v9M90 184v-16h8v16M102 184v-12h8v12M114 184v-21h8v21" fill="#fff1d8" />
      <g className="leaf left"><path d="M20 32h80v260H20z" fill="#8c1f2f" /><path d="M31 50h58v96H31zM31 164h58v112H31z" fill="#6d1524" /><path d="M37 56h46v84H37zM37 170h46v100H37z" fill="#a83240" /><circle cx="91" cy="156" r="5" fill="#ffc774" /></g>
      <g className="leaf right"><path d="M100 32h80v260h-80z" fill="#8c1f2f" /><path d="M111 50h58v96h-58zM111 164h58v112h-58z" fill="#6d1524" /><path d="M117 56h46v84h-46zM117 170h46v100h-46z" fill="#a83240" /><circle cx="109" cy="156" r="5" fill="#ffc774" /></g>
      <path d="M12 26c50 22 126 22 176 0" fill="none" stroke="#e2952f" strokeWidth="4" />{LEAVES.map(([x, y], i) => <path key={x} d={`M${x} ${y - 4}c-7 8-5 18 0 25 5-7 7-17 0-25`} fill={i % 2 ? "#2f7343" : "#4c9a53"} />)}
      <path d="M0 292h200v8H0z" fill="#8f8172" />
    </svg>
  );
}
