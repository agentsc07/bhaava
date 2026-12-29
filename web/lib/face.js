import { dressFor } from "./style.js";
import { streetOf } from "../app/scene/worlds.js";

// A delivery app has no counter to stand at: it comes to the door.
const placeFor = (look) => (look?.front === "scooter" || look === "delivery" ? "doorstep" : "stall");
// What the ad needs to draw one shop, dressed as its campaign asks.
export const face = (data, shop, plan) => { const dress = dressFor(plan, shop); return { id: shop.id, name: shop.name, look: shop.look, keeper: shop.keeper, street: streetOf(shop.area, shop.street), place: placeFor(dress.look ?? shop.look), brand: data.brands.find((b) => b.id === shop.brand)?.name, ...dress }; };
