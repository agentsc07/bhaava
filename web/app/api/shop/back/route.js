import { goBack } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const maxDuration = 60;
export const POST = shopRoute(async (shop) => goBack(shop));
