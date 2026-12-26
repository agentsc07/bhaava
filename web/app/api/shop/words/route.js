import { keepWords } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const POST = shopRoute(async (shop, request) => keepWords(shop, (await request.json().catch(() => ({}))).words));
