import { recordChange } from "../../../../lib/spoken";
import { json, shopRoute } from "../door";

export const maxDuration = 60;
// Records this shop's waiting lines for a few seconds. The page calls it again while a new offer is being recorded.
export const POST = shopRoute(async (shop, request) => recordChange(shop.id, (await json(request)).retry === true), { quick: true });
