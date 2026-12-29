import { undo } from "../../../../lib/spoken";
import { json, language, shopRoute } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop, request) => { const { lang, id } = await json(request); return undo(shop.id, language(lang), id); }, { quick: true });
