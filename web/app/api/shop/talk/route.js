import { suggest } from "../../../../lib/voices";
import { shopRoute, sound } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop, request) => ({ words: await suggest(shop, await sound(await request.formData())) }), { asks: true });
