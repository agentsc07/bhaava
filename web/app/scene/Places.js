// Two more places than a stall, for larger sellers: a doorstep with a delivery on it, and a kitchen table with the product on it.
// Each is a back (behind the person) and a front (what the product stands on). The sign, the board, the product and the vessel stay where the stall has them.
import { range } from "./draw";

const Scooter = ({ p }) => (
  <g transform="translate(346 704)">
    <ellipse cx="0" cy="0" rx="50" ry="4" fill="#17151c" opacity=".35" /><path d="M-44-78h40v36h-40z" className="cloth" /><path d="M-44-78h40v7h-40zM-28-60h12v10h-12z" className="trim" />
    <path d="M-44-22c0-12 7-17 18-17H-2c6 0 7 6 8 17h14l7-34h8l-8 38c-1 6-5 9-12 9h-36c-2-9-7-12-13-12s-10 4-12 12c-3-3-5-7-5-13z" fill={p.pop2} /><path d="M24-60c-3-4-7-5-11-4" stroke="#2a2228" strokeWidth="4" strokeLinecap="round" fill="none" /><circle cx="33" cy="-52" r="4.500" fill="#fff0c4" />
    {[-26, 32].map((x) => <g key={x}><circle cx={x} cy="-11" r="11" fill="#17151c" /><circle cx={x} cy="-11" r="4.500" fill={p.metal} /></g>)}
  </g>
);

export const PLACE = {
  doorstep: {
    back: (p) => (
      <>
        <path className="tint" d="M-1800 236H304V704H-1800z" style={{ fill: p.b }} /><path className="tint" d="M-1800 226H312v13H-1800zM-1800 660H304v44H-1800z" style={{ fill: p.trim }} />
        <path className="tint" d="M-108 372h76v110h-76zM-404 372h76v110h-76zM-620 372h76v110h-76z" style={{ fill: p.win }} /><path className="tint" d="M-114 366h88v7h-88zM-114 482h88v8h-88zM-73 372h6v110h-6zM-410 366h88v7h-88zM-410 482h88v8h-88zM-626 366h88v7h-88zM-626 482h88v8h-88z" style={{ fill: p.trim }} />
        {/* The door stands open and the light of the house falls out */}
        <path className="tint" d="M18 358h126v346H18z" style={{ fill: p.trim }} /><path d="M28 368h106v336H28z" fill="#5d3322" /><path d="M28 368h106v336H28z" fill="var(--glow)" opacity=".55" /><path className="tint" d="M28 368l22 14v322H28z" style={{ fill: p.pop2 }} /><path d="M33 392l12 7v96l-12-4zM33 520l12 4v110l-12 2z" fill="#17151c" opacity=".2" />
        <path className="tint" d="M-12 336h326v13H-12z" style={{ fill: p.metal }} />
        <path d={range(9).map((i) => `M${24 + i * 13.5} 358c-6 8-5 17 0 24 5-7 6-16 0-24z`).join("")} fill="#5d9a48" /><path d="M20 358h124M31 360v.1M58 360v.1M85 360v.1M112 360v.1M138 360v.1" stroke="#f2a232" strokeWidth="6" strokeLinecap="round" />
        <Scooter p={p} />
      </>
    ),
    front: (p) => (
      <>
        <path className="tint" d="M136 574h166v130H136z" style={{ fill: p.a }} /><path className="tint" d="M136 690h166v14H136zM150 592h138v80H150z" style={{ fill: p.c }} /><path className="tint" d="M129 558h180v17H129z" style={{ fill: p.trim }} /><path d="M129 572h180v4H129z" fill="#17151c" opacity=".2" />
        <path d="M22 704h112v10H22z" fill="#17151c" opacity=".25" /><path className="cloth" d="M30 706h98l8 12H20z" />
      </>
    ),
  },
  table: {
    // The wall has a real hole for its window: the street, its sky and its rain are the ones outside
    back: (p) => (
      <>
        <path className="tint" fillRule="evenodd" d="M-1800-1200H2200V704H-1800zM22 346H240V540H22z" style={{ fill: p.b }} />
        <path className="tint" d="M-1800 566H2200V704H-1800z" style={{ fill: p.c }} /><path className="tint" d="M-1800 704H2200V1800H-1800z" style={{ fill: p.road[1] }} /><path className="tint" d="M-1800 562H2200v7H-1800zM-1800 692H2200v12H-1800z" style={{ fill: p.trim }} />
        <path className="tint" fillRule="evenodd" d="M12 338H250V552H12zM22 346V540H240V346z" style={{ fill: p.trim }} /><path className="tint" d="M128 346h6v194h-6zM22 410h218v5H22z" style={{ fill: p.trim }} />
        <path className="cloth" d="M10 340h42c2 60-8 120-32 168l-10 34z" /><path className="cloth" d="M252 340h-42c-2 60 8 120 32 168l10 34z" /><path d="M24 342c0 60-4 110-9 160M38 342c0 50-6 90-16 128M238 342c0 60 4 110 9 160M224 342c0 50 6 90 16 128" stroke="#17151c" strokeWidth="1.500" opacity=".18" fill="none" /><path d="M2 336h258" stroke="#8a6a3a" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    front: () => (
      <>
        <path className="top" d="M2 570h15v150H2zM372 570h15v150h-15z" /><path d="M2 570h15v44H2zM372 570h15v44h-15z" fill="#17151c" opacity=".3" />
        <path className="cloth" d={`M-22 574H412v22${"q-15.500 16-31 0".repeat(14)}z`} /><path className="trim" d={`M-22 592${"q15.500 16 31 0".repeat(14)}v6${"q-15.500 16-31 0".repeat(14)}z`} />
        <path className="top" d="M-26 558H416v17H-26z" /><path d="M-26 558H416v4H-26z" fill="#fff" opacity=".16" />
      </>
    ),
  },
};
