import { LOOKS } from "../scene/Looks";

// A small picture of one piece, cut from the same drawing the stall uses. Its gradients are the stall's own, so it is only shown beside one.
const CUT = { roof: "2 318 148 62", shelf: "18 392 130 62", front: "8 574 142 132", making: "106 478 88 86", serving: "-8 514 34 52", vessel: "172 432 118 136" };
const CLOTH = ["--cloth", "--cloth-pale", "--paint", "--wall"];
export function Piece({ slot, id, colours }) {
  const drawing = slot === "colours" ? null : LOOKS[slot][id];
  return (
    <span className="piece" aria-hidden="true"><span className="stall" data-colours={slot === "colours" ? id : colours}>
      <svg viewBox={CUT[slot] ?? "0 0 88 56"} width="100%" height="100%">
        {!drawing ? CLOTH.map((name, i) => <rect key={name} x={i * 22} width="22.500" height="56" style={{ fill: `var(${name})` }} />)
          : slot === "making" ? <>{drawing.tool}{drawing.set}</> : slot === "serving" ? (typeof drawing.draw === "function" ? drawing.draw(0) : drawing.draw) : slot === "vessel" ? drawing.draw : drawing}
      </svg>
    </span></span>
  );
}
