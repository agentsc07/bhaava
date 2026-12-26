import { consoleDoor } from "../../../access";
import { all } from "../../../../lib/db.js";

// The only place a shopkeeper's private key is handed out.
export async function GET(request) {
  if ((await consoleDoor(request)) !== "open") return Response.json({ error: "Sign in to the console first." }, { status: 401 });
  return Response.json(Object.fromEntries((await all("select id, key from shops")).map((s) => [s.id, `/shop?key=${encodeURIComponent(s.key)}`])), { headers: { "cache-control": "no-store" } });
}
