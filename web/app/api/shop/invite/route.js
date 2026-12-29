import { neighbourLink } from "../../../../lib/join";
import { shopRoute } from "../door";

export const GET = shopRoute((shop) => ({ link: neighbourLink(shop.id) }), { quick: true });
