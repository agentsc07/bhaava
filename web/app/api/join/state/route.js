import { stateFor } from "../../../../lib/join";
import { say } from "../door";

export async function GET(request) {
  const state = await stateFor(request.headers.get("x-shop-key"));
  return state ? Response.json(state, { headers: { "cache-control": "no-store" } }) : say("key");
}
