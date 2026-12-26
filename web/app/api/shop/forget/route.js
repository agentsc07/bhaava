import { forget, sweep } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const maxDuration = 60;
// `retry` only asks Sarvam again about copies it has not confirmed deleting; it changes nothing else.
export const POST = shopRoute(async (shop, request) => { (await request.json().catch(() => ({}))).retry ? await sweep(shop.id) : await forget(shop); });
