import { apply } from "../../../lib/join";
import { joinRoute } from "./door";

export const POST = joinRoute(async (invite, request) => apply(invite, (await request.json().catch(() => null)) ?? {}), 8000);
