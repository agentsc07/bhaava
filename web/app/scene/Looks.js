// The drawings a stall is put together from: one per piece id in pieces.js. Every piece in a slot takes the same place and room,
// so any mix fits. `colours` has no drawing: those are the palettes in scene.css.
import { ROOFS } from "./Roofs";
import { SHELVES } from "./Shelves";
import { FRONTS } from "./Fronts";
import { MAKING, SERVING } from "./Work";
import { VESSELS } from "./Vessels";

export const LOOKS = { roof: ROOFS, shelf: SHELVES, front: FRONTS, making: MAKING, serving: SERVING, vessel: VESSELS };
