// Flat geometry only. Clips are drawn from the playback time, so pausing really pauses them.

const ICONS = {
  play: <path d="M7 4.500v15l13-7.500z" fill="currentColor" stroke="none" />,
  pause: <path d="M6 4.500h4.500v15H6zM13.500 4.500H18v15h-4.500z" fill="currentColor" stroke="none" />,
  next: <><path d="M5 5v14l10-7z" fill="currentColor" stroke="none" /><path d="M18.500 5v14" /></>,
  prev: <><path d="M19 5v14L9 12z" fill="currentColor" stroke="none" /><path d="M5.500 5v14" /></>,
  heart: <path d="M12 20S3.500 15 3.500 9.200A4.600 4.600 0 0 1 12 6.700a4.600 4.600 0 0 1 8.500 2.500C20.500 15 12 20 12 20z" />,
  back: <><path d="M4.500 12a7.500 7.500 0 1 0 2.600-5.700" /><path d="M7.500 2.500v4.300h4.300" /></>,
  ahead: <><path d="M19.500 12a7.500 7.500 0 1 1-2.600-5.700" /><path d="M16.500 2.500v4.300h-4.300" /></>,
  up: <path d="M5 15l7-7 7 7" />,
  down: <path d="M5 9l7 7 7-7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};
export function Icon({ name, size = 24, filled }) {
  return <svg className={filled ? "icon filled" : "icon"} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{ICONS[name]}</svg>;
}

const COVERS = [
  // A bus window with the sun going down behind the hills
  <g key="a">
    <path fill="#cf2f5c" d="M0 0h400v400H0z" /><path fill="#a81f4a" d="M0 330h400v70H0z" />
    <rect x="52" y="48" width="296" height="250" rx="46" fill="#231530" />
    <clipPath id="pane"><rect x="66" y="62" width="268" height="222" rx="34" /></clipPath>
    <g clipPath="url(#pane)">
      <path fill="#12645d" d="M66 62h268v222H66z" /><path fill="#1f8a7d" d="M66 130h268v154H66z" /><path fill="#f3dcb2" d="M66 190h268v94H66z" />
      <circle cx="222" cy="190" r="62" fill="#f28b30" /><circle cx="222" cy="190" r="40" fill="#ffd35c" />
      <circle cx="112" cy="300" r="82" fill="#cf2f5c" /><circle cx="292" cy="318" r="96" fill="#231530" />
      <path fill="#231530" d="M194 62h12v222h-12z" />
    </g>
    <path fill="#f3dcb2" d="M52 352h64v12H52zM132 352h136v12H132zM284 352h64v12h-64z" />
  </g>,
  // A half moon rising over stacked terraces
  <g key="b">
    <path fill="#25347f" d="M0 0h400v400H0z" /><path d="M200 60a120 120 0 0 1 0 240z" fill="#f7e7c0" /><path d="M200 60a120 120 0 0 0 0 240z" fill="#3b4fae" />
    <path fill="#e9603f" d="M0 250h120v150H0z" /><path fill="#f3a83b" d="M120 300h110v100H120z" /><path fill="#1a1f4d" d="M230 270h170v130H230z" />
    <path fill="#f7e7c0" d="M30 285h24v34H30zM68 285h24v34H68zM256 300h30v30h-30zM346 300h30v30h-30z" />
  </g>,
  // Rails curving home
  <g key="c">
    <path fill="#0f5a50" d="M0 0h400v400H0z" />
    {[380, 316, 252, 188, 124, 60].map((r, i) => <circle key={r} cx="0" cy="400" r={r} fill={["#f3dcb2", "#e4572e", "#f3dcb2", "#231530", "#f0b429", "#cf2f5c"][i]} />)}
    <circle cx="318" cy="82" r="38" fill="#f0b429" />
  </g>,
];
export function Cover({ i }) {
  return <svg className="cover" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{COVERS[i]}</svg>;
}

const range = (n) => Array.from({ length: n }, (_, i) => i);
const part = (p, from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));

function Rangoli({ p }) {
  // Each ring: petals, reach, width, line start and end, colour
  const rings = [
    [8, 0, 62, 24, 0, 0.18, "#f7c43d"],
    [8, 58, 122, 30, 0.16, 0.46, "#e0366f"],
    [16, 112, 156, 17, 0.42, 0.72, "#1c9a8b"],
    [16, 150, 186, 21, 0.68, 0.98, "#f28b30"],
  ];
  return (
    <>
      <path fill="#7d2f24" d="M-400-400H800V1000H-400z" />
      {range(9).map((r) => range(9).map((c) => <circle key={`${r}-${c}`} cx={40 + c * 40} cy={40 + r * 40} r="2.500" fill="#e9b9a0" />))}
      <g transform="translate(200 200) scale(.7)">
        {rings.map(([n, a, b, w, from, to, colour], k) => range(n).map((i) => {
          const d = `M0 ${-a}C${w} ${-a - (b - a) * 0.35} ${w * 0.8} ${-a - (b - a) * 0.75} 0 ${-b}C${-w * 0.8} ${-a - (b - a) * 0.75} ${-w} ${-a - (b - a) * 0.35} 0 ${-a}z`;
          const step = (to - from) / n;
          const drawn = part(p, from + i * step, from + (i + 1) * step);
          return (
            <g key={`${k}-${i}`} transform={`rotate(${((i + (k === 1 ? 0.5 : 0)) * 360) / n})`}>
              <path className="soft" d={d} fill={colour} opacity={drawn === 1 ? 1 : 0} />
              <path className="soft" d={d} fill="none" stroke="#fff6e6" strokeWidth="4" strokeLinejoin="round" pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - drawn} opacity={drawn ? 1 : 0} />
            </g>
          );
        }))}
        <circle r="11" fill="#fff6e6" />
      </g>
    </>
  );
}

function Kites({ t }) {
  const kites = [[118, 96, 46, "#e4572e", "#ffd35c", 0], [282, 60, 34, "#cf2f5c", "#fff6e6", 2], [226, 196, 58, "#ffd35c", "#25347f", 4], [92, 236, 24, "#fff6e6", "#e4572e", 5]];
  return (
    <>
      <path fill="#2f7fc1" d="M-400-400H800V1000H-400z" /><path fill="#5ba3d6" d="M-400 130H800V1000H-400z" /><path fill="#f6c67d" d="M-400 270H800V1000H-400z" />
      <circle cx="320" cy="300" r="54" fill="#f28b30" />
      {kites.map(([x, y, s, a, b, o], i) => {
        const dx = Math.sin(t * 0.7 + o) * 20, dy = Math.cos(t * 0.9 + o) * 12;
        return (
          <g key={i} className="kite" style={{ "--x": `${dx}px`, "--y": `${dy}px`, "--r": `${Math.sin(t * 0.8 + o) * 9}deg`, transformOrigin: `${200 + i * 8}px 420px` }}>
            <path d={`M${x} ${y}Q${x + 20} 320 ${190 + i * 12} 420`} fill="none" stroke="#fff6e6" strokeWidth="1.500" />
            <path fill={a} d={`M${x} ${y - s}L${x + s * 0.8} ${y}L${x} ${y + s}L${x - s * 0.8} ${y}z`} />
            <path fill={b} d={`M${x} ${y - s}L${x + s * 0.8} ${y}H${x}zM${x} ${y + s}L${x - s * 0.8} ${y}H${x}z`} />
            <path fill={a} d={`M${x} ${y + s - 4}l${s * 0.24} ${s * 0.38}h${-s * 0.48}z`} />
          </g>
        );
      })}
      <path fill="#7d2f24" d="M-60 352H90V800H-60zM300 336H480V800H300z" /><path fill="#25347f" d="M84 378H214V800H84z" /><path fill="#0f5a50" d="M208 362H306V800H208z" />
      <path fill="#231530" d="M-70 344H98v10H-70zM78 370h140v10H78zM204 354h106v10H204zM292 328h190v10H292z" />
      <path fill="#ffd35c" d="M16 372h18v24H16zM52 372h18v24H52zM106 398h18v22h-18zM334 358h18v24h-18zM368 358h18v24h-18z" />
    </>
  );
}

function BlockPrint({ p }) {
  const cells = range(8).flatMap((r) => range(5).map((c) => [40 + (r % 2 ? 4 - c : c) * 80, -80 + r * 80]));
  const n = Math.floor(p * cells.length), at = cells[Math.min(n, cells.length - 1)];
  const motif = <><path d="M0-30C16-18 16-6 0 0C-16-6-16-18 0-30zM0 30C16 18 16 6 0 0C-16 6-16 18 0 30zM-30 0C-18-16-6-16 0 0C-6 16-18 16-30 0zM30 0C18-16 6-16 0 0C6 16 18 16 30 0z" /><circle r="4" cx="24" cy="24" /><circle r="4" cx="-24" cy="24" /><circle r="4" cx="24" cy="-24" /><circle r="4" cx="-24" cy="-24" /></>;
  return (
    <>
      <path fill="#f4ead6" d="M-400-400H800V1000H-400z" />
      <g transform="translate(72 72) scale(.64)">
      {cells.slice(0, n).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} fill={(Math.floor(i / 5) + i) % 2 ? "#27408b" : "#b8322e"}>{motif}</g>)}
      <g className="block" style={{ "--x": `${at[0]}px`, "--y": `${at[1]}px` }}>
        <rect x="-38" y="-38" width="76" height="76" rx="6" fill="#8a5530" /><rect x="-26" y="-26" width="52" height="52" rx="4" fill="#a86b3d" /><rect x="-9" y="-30" width="18" height="60" rx="9" fill="#5b3428" />
      </g>
      </g>
    </>
  );
}

export function Clip({ i, t, length }) {
  const p = t / (length * 0.9);
  return (
    <svg className="film" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {i === 0 ? <Rangoli p={p} /> : i === 1 ? <Kites t={t} /> : <BlockPrint p={Math.min(1, p)} />}
    </svg>
  );
}

// A chabutra is the raised step where a village sits down to talk; the masthead stands on one.
export function Plinth() {
  return <svg className="plinth" viewBox="0 0 390 30" width="100%" height="30" preserveAspectRatio="none" aria-hidden="true"><path d="M46 0h298v10H46z" fill="#c9a48f" /><path d="M23 10h344v10H23z" fill="#b2755b" /><path d="M0 20h390v10H0z" fill="#7d2c1a" /></svg>;
}

// Where the ball crossed the rope, in degrees round it, and whether it was a six. The last entry won the match.
const SHOTS = [[212, 1], [174, 0], [126, 0], [256, 0], [34, 1], [356, 0], [282, 0], [328, 1], [304, 1]]
  .map(([deg, six]) => [Math.round(195 + 178 * Math.cos((deg * Math.PI) / 180)), Math.round(120 + 110 * Math.sin((deg * Math.PI) / 180)), six]);
const LAST = SHOTS.at(-1);
export function Wheel() {
  return (
    <svg className="wheel" viewBox="0 0 390 240" role="img" aria-label="Map of the field showing where Keshri’s nine boundaries went. The last six went over the short side, top right.">
      <path fill="#2e5a34" d="M0 0h390v240H0z" /><ellipse cx="195" cy="120" rx="178" ry="110" fill="#467a41" stroke="#eef4e6" strokeWidth="2" /><ellipse cx="195" cy="120" rx="92" ry="62" fill="#54894b" />
      <path fill="#dcc796" d="M187 92h16v56h-16z" />
      {SHOTS.map(([x, y, six], i) => <path key={i} d={`M195 98L${x} ${y}`} stroke={i === 8 ? "#ffe27a" : "#fff"} strokeWidth={i === 8 ? 6 : 2.5} strokeDasharray={six ? undefined : "7 6"} strokeLinecap="round" />)}
      <circle cx={LAST[0]} cy={LAST[1]} r="8" fill="#a3281a" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
