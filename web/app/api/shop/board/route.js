import { board } from "../../../../lib/spoken";
import { pageLanguage, shopRoute } from "../door";

export const GET = shopRoute((shop, request) => board(shop.id, pageLanguage(request)), { quick: true });
