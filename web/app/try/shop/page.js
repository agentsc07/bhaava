import Shop from "../../shop/Shop";
import { SHOPS } from "../../../lib/seed.js";
import "../../scene/scene.css";
import "../../shop/shop.css";
import "../../shop/paper.css";

export const metadata = { title: "Try a sample shop | Bhaava", description: "Tell a shop’s stall what is new today, and hear it read back. Nothing is saved." };

// The shopkeeper's own page, for an invented shop. Everything it may ask for is listed in lib/visit.js.
export default function Page() { const { name, look, keeper, street } = SHOPS.find((s) => s.id === "lakshmi"); return <Shop sample first={{ name, lang: "en", face: { look, keeper, street } }} />; }
