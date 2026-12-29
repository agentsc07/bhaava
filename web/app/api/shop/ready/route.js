import { markReady } from "../../../../lib/orders";
import { today } from "../../../../lib/spoken";
import { json, language, shopRoute } from "../door";

export const POST = shopRoute(async (shop, request) => { const { id, lang } = await json(request); await markReady(shop.id, id); return today(shop.id, language(lang)); }, { quick: true });
