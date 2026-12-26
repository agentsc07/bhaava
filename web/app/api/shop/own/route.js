import { useOwn } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop, request) => useOwn(shop, (await request.json().catch(() => ({}))).on === true));
