import { spellNames } from "../../../../lib/join";
import { joinRoute } from "../door";

export const maxDuration = 30;
export const POST = joinRoute(async (invite, request) => ({ names: await spellNames((await request.json().catch(() => null)) ?? {}) }), 4000);
