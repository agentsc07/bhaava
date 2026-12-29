// The drawings a stall is put together from: one per piece id in pieces.js. Every piece in a slot takes the same place and room,
// so any mix fits. `colours` has no drawing: those are the palettes in scene.css.
import { ROOFS } from "./Roofs";
import { SHELVES } from "./Shelves";
import { FRONTS } from "./Fronts";
import { MAKING, SERVING } from "./Work";
import { VESSELS } from "./Vessels";
import * as TRADES from "./Trades";

export const LOOKS = {
  roof: { ...ROOFS, ...TRADES.roof }, shelf: { ...SHELVES, ...TRADES.shelf }, front: { ...FRONTS, ...TRADES.front },
  making: { ...MAKING, ...TRADES.making }, serving: { ...SERVING, ...TRADES.serving }, vessel: { ...VESSELS, ...TRADES.vessel },
};
