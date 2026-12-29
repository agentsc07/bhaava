import { today } from "../../../../lib/spoken";
import { pageLanguage, shopRoute } from "../door";

export const GET = shopRoute((shop, request) => today(shop.id, pageLanguage(request)), { quick: true });
