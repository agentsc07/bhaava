import { recordMore } from "../../../../lib/voices";
import { shopRoute } from "../door";

export const maxDuration = 60;
// Records for a few seconds. The page calls this again and again while something is waiting.
export const POST = shopRoute(() => recordMore());
