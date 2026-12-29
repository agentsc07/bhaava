import Shop from "../../shop/Shop";
import { SHOPS } from "../../../lib/seed.js";
import "../../shop/shop.css";

export const metadata = { title: "Try a sample shop | Bhaava", description: "Tell a shop’s stall what is new today, and hear it read back. Nothing is saved." };

// The shopkeeper's own page, for an invented shop. Everything it may ask for is listed in lib/visit.js.
export default function Page() { return <Shop sample first={{ name: SHOPS.find((s) => s.id === "lakshmi").name, lang: "en" }} />; }
